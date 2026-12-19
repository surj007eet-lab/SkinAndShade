import { OFFER_REFRESH_MS, isAffiliateDetailUrl, isCurrentOffer, type OfferSnapshot, type OfferState, type VerifiedOffer } from "./deal-offers";
import { fashionDealPicks, beautyDealPicks, dailyDealPicks } from "@/data/deal-picks";

// Fixed catalogue batch, never a client-provided ASIN or proxy URL.
const CATALOGUE_ASINS = [...new Set([...fashionDealPicks, ...beautyDealPicks, ...dailyDealPicks].map(p => p.asin))];
const MARKETPLACE = "www.amazon.in";
const PARTNER_TAG = "skinandshadeweb-21";
const TOKEN_ENDPOINTS = {
  "3.1": "https://api.amazon.com/auth/o2/token",
  "3.2": "https://api.amazon.co.uk/auth/o2/token",
  "3.3": "https://api.amazon.co.jp/auth/o2/token",
} as const;
type Version = keyof typeof TOKEN_ENDPOINTS;
type Credentials = { id: string; secret: string; version: Version };
type Bindings = { AMAZON_CREATORS_CREDENTIAL_ID?: string; AMAZON_CREATORS_CREDENTIAL_SECRET?: string; AMAZON_CREATORS_CREDENTIAL_VERSION?: string };
type Fetcher = typeof fetch;
// Keep the Workers runtime fetch receiver intact; dependency-injected mocks
// still work in unit tests.
const workerFetch: Fetcher = (input, init) => globalThis.fetch(input, init);
async function timedFetch(fetcher: Fetcher, url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetcher(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => v && typeof v === "object" && !Array.isArray(v) ? v as Obj : {};
const list = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const normal = (v: unknown) => typeof v === "string" ? v.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
const time = (v: unknown) => typeof v === "string" && /(?:Z|[+-]\d{2}:\d{2})$/.test(v) ? Date.parse(v) : NaN;

type ConfigurationIssue = "credential_id_missing" | "credential_secret_missing" | "credential_version_missing" | "credential_version_unsupported";
type Configuration = { credentials: Credentials; issues: [] } | { credentials?: undefined; issues: ConfigurationIssue[] };

function readConfiguration(request?: Request): Configuration {
  // Read Nitro's request-scoped Cloudflare binding first, then its Worker-global
  // copy and Node compatibility environment. All sources stay server-only.
  const scoped = (request as (Request & { runtime?: { cloudflare?: { env?: Bindings } } }) | undefined)?.runtime?.cloudflare?.env;
  const worker = (globalThis as typeof globalThis & { __env__?: Bindings }).__env__;
  const local = typeof process !== "undefined" ? process.env : {};
  const read = (key: keyof Bindings) => [scoped?.[key], worker?.[key], local[key]]
    .find(value => typeof value === "string" && value.trim())?.trim() ?? "";
  const id = read("AMAZON_CREATORS_CREDENTIAL_ID");
  const secret = read("AMAZON_CREATORS_CREDENTIAL_SECRET");
  // India credential version confirmed by the owner. If a deployment removes
  // the dashboard's non-secret variable, retain the confirmed regional default.
  const version = read("AMAZON_CREATORS_CREDENTIAL_VERSION") || (id && secret ? "3.2" : "");
  const issues: ConfigurationIssue[] = [];
  if (!id) issues.push("credential_id_missing");
  if (!secret) issues.push("credential_secret_missing");
  if (!version) issues.push("credential_version_missing");
  else if (!Object.hasOwn(TOKEN_ENDPOINTS, version)) issues.push("credential_version_unsupported");
  if (issues.length) return { issues };
  return { credentials: { id, secret, version: version as Version }, issues: [] };
}

function empty(status: OfferState, now: number, ttl = 5 * 60_000): OfferSnapshot {
  return { status, offers: [], checkedAt: now, expiresAt: now + ttl };
}

function selectOffer(item: unknown, allowed: Set<string>, now: number): VerifiedOffer | undefined {
  const row = obj(item);
  const asin = row["asin"];
  const url = row["detailPageURL"];
  if (typeof asin !== "string" || !allowed.has(asin) || !isAffiliateDetailUrl(url, asin)) return undefined;

  for (const raw of list(obj(row["offersV2"])["listings"])) {
    const listing = obj(raw);
    const availability = normal(obj(listing["availability"])["type"]);
    if (listing["isBuyBoxWinner"] !== true || normal(obj(listing["condition"])["value"]) !== "NEW" ||
      !["INSTOCK", "INSTOCKSCARCE"].includes(availability) || listing["violatesMAP"] === true) continue;
    const type = normal(listing["type"]);
    if (type && type !== "LIGHTNINGDEAL") continue; // No subscription-only or unclear offers.
    const deal = listing["dealDetails"];
    let expiresAt = now + OFFER_REFRESH_MS;
    if (deal != null) {
      const details = obj(deal);
      const start = time(details["startTime"]);
      const end = time(details["endTime"]);
      // Only offers available to everyone, with an explicit verified active window.
      if (normal(details["accessType"]) !== "ALL" || !Number.isFinite(start) ||
        !Number.isFinite(end) || start > now || end <= now || start >= end ||
        (typeof details["percentClaimed"] === "number" && details["percentClaimed"] >= 100)) continue;
      expiresAt = Math.min(expiresAt, end);
    } else if (type === "LIGHTNINGDEAL") continue;

    const price = obj(listing["price"]);
    const savings = obj(price["savings"]);
    const amount = savings["percentage"];
    const basis = normal(obj(price["savingBasis"])["savingBasisType"]);
    // Do not calculate or infer percentages from currency amounts. Keep the
    // reference basis explicit and suppress unknown or ambiguous bases.
    if (typeof amount !== "number" || !Number.isInteger(amount) || amount < 1 || amount > 99 ||
      !["LISTPRICE", "WASPRICE"].includes(basis)) continue;
    return { asin, percent: amount, basis: basis === "LISTPRICE" ? "list" : "previous", url,
      checkedAt: now, expiresAt };
  }
  return undefined;
}

export function extractVerifiedOffers(payload: unknown, asins: readonly string[], now: number): VerifiedOffer[] {
  const result = obj(payload);
  // Amazon's own examples use both of these wrapper spellings.
  const rows = list(obj(result["itemsResult"] ?? result["itemResults"])["items"]);
  const allowed = new Set(asins);
  const offers = new Map<string, VerifiedOffer>();
  for (const row of rows) {
    const offer = selectOffer(row, allowed, now);
    if (offer && !offers.has(offer.asin)) offers.set(offer.asin, offer);
  }
  return [...offers.values()];
}

function responseStatus(status: number, auth = false): OfferState {
  if (status === 429) return "rate_limited";
  if (status === 401 || status === 403) return auth ? "auth_failed" : "access_denied";
  return auth && status === 400 ? "auth_failed" : "unavailable";
}

let token: { credentials: Credentials; value: string; expiresAt: number } | undefined;
function sameCredentials(a: Credentials, b: Credentials) {
  return a.id === b.id && a.secret === b.secret && a.version === b.version;
}

export async function retrieveOffers(credentials: Credentials, fetcher: Fetcher = workerFetch, clock = Date.now): Promise<OfferSnapshot> {
  let stage: "oauth" | "catalogue" = "oauth";
  let receivedStatus: number | undefined;
  const failure = (status: OfferState, reason: string, ttl?: number): OfferSnapshot => ({
    ...empty(status, clock(), ttl), diagnostic: { stage, reason, ...(receivedStatus !== undefined ? { httpStatus: receivedStatus } : {}) },
  });
  try {
    if (!token || !sameCredentials(token.credentials, credentials) || token.expiresAt <= clock()) {
      const auth = await timedFetch(fetcher, TOKEN_ENDPOINTS[credentials.version], {
        method: "POST", headers: { "Content-Type": "application/json" },
        redirect: "manual",
        body: JSON.stringify({ grant_type: "client_credentials", client_id: credentials.id,
          client_secret: credentials.secret, scope: "creatorsapi::default" }),
      }, 8000);
      receivedStatus = auth.status;
      if (!auth.ok) return failure(responseStatus(auth.status, true), auth.status >= 300 && auth.status < 400 ? "unexpected_redirect" : "http_error");
      const data = obj(await auth.json());
      const access = data["access_token"];
      const duration = data["expires_in"];
      if (typeof access !== "string" || !access || typeof duration !== "number" || !Number.isFinite(duration) || duration <= 60)
        return failure("auth_failed", "invalid_token_response");
      token = { credentials, value: access, expiresAt: clock() + Math.min(duration, 3600) * 1000 - 60_000 };
    }

    stage = "catalogue";
    receivedStatus = undefined;
    if (CATALOGUE_ASINS.length === 0 || CATALOGUE_ASINS.length > 10) return failure("unavailable", "invalid_catalogue_batch");
    const api = await timedFetch(fetcher, "https://creatorsapi.amazon/catalog/v1/getItems", {
      method: "POST", redirect: "manual",
      headers: { "Content-Type": "application/json", "x-marketplace": MARKETPLACE, Authorization: "Bearer " + token.value },
      body: JSON.stringify({ itemIds: CATALOGUE_ASINS, itemIdType: "ASIN", marketplace: MARKETPLACE, partnerTag: PARTNER_TAG,
        resources: ["offersV2.listings.price", "offersV2.listings.availability", "offersV2.listings.condition",
          "offersV2.listings.dealDetails", "offersV2.listings.isBuyBoxWinner", "offersV2.listings.type"] }),
    }, 10000);
    receivedStatus = api.status;
    if (!api.ok) {
      if (api.status === 401) token = undefined;
      // Whitelist machine-readable reasons; never echo Amazon's diagnostic text.
      const problem = obj(await api.json().catch(() => null));
      const reason = problem["reason"];
      if (reason === "AssociateNotEligible") return failure("not_eligible", "associate_not_eligible", OFFER_REFRESH_MS);
      if (reason === "InvalidAssociate" || reason === "InvalidPartnerTag") return failure("tag_mismatch", "partner_tag_mismatch", OFFER_REFRESH_MS);
      const safeReason = typeof reason === "string" && ["UnknownOperation", "CannotParse", "FieldValidationFailed", "AuthorizationFailed", "TokenExpired", "InvalidToken", "InvalidIssuer", "MissingClaim", "MissingKeyId", "UnsupportedClient"].includes(reason) ? reason : "http_error";
      return failure(responseStatus(api.status), safeReason, api.status === 429 ? 15 * 60_000 : 5 * 60_000);
    }
    const payload = obj(await api.json());
    const checkedAt = clock();
    const result = obj(payload["itemsResult"] ?? payload["itemResults"]);
    if (!Array.isArray(result["items"])) return failure("unavailable", "missing_item_results");
    const offers = extractVerifiedOffers(payload, CATALOGUE_ASINS, checkedAt);
    return { status: "ok", offers, checkedAt, expiresAt: checkedAt + OFFER_REFRESH_MS };
  } catch (error) {
    // Fixed categories only. Never log upstream bodies, exception messages,
    // tokens, currency values or secrets.
    const message = error instanceof Error ? error.message : "";
    const kind = error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name)
      ? "timeout" : receivedStatus !== undefined ? "invalid_response" :
        /illegal invocation|incorrect this/i.test(message) ? "runtime_fetch_receiver" :
        /dns|enotfound|name resolution|resolve host/i.test(message) ? "dns_failure" :
        /tls|ssl|certificate/i.test(message) ? "tls_failure" :
        /not implemented|not a function|is not defined/i.test(message) ? "runtime_unsupported" :
        /network connection lost|connection reset|connection refused/i.test(message) ? "network_connection_failure" :
        "transport_failure";
    return failure("unavailable", kind);
  }
}

let memory: OfferSnapshot | undefined;
let inFlight: Promise<OfferSnapshot> | undefined;
let memoryCredentials: Credentials | undefined;
async function makeCacheKey(credentials: Credentials) {
  const fingerprint = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(credentials.id + ":" + credentials.version + ":" + credentials.secret));
  const hex = Array.from(new Uint8Array(fingerprint), n => n.toString(16).padStart(2,"0")).join("");
  return new Request("https://skinandshade.shop/api/deal-offers-cache-v3/" + hex + "/" + CATALOGUE_ASINS.join("-"));
}
const edgeCache = () => (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;

function fresh(snapshot: OfferSnapshot | undefined, now: number): snapshot is OfferSnapshot {
  return Boolean(snapshot && Number.isFinite(snapshot.checkedAt) && Number.isFinite(snapshot.expiresAt) &&
    snapshot.checkedAt <= now && now < snapshot.expiresAt && snapshot.expiresAt <= snapshot.checkedAt + OFFER_REFRESH_MS &&
    Array.isArray(snapshot.offers));
}

function visible(snapshot: OfferSnapshot, now: number): OfferSnapshot {
  return { ...snapshot, offers: snapshot.status === "ok" ? snapshot.offers.filter(offer =>
    CATALOGUE_ASINS.includes(offer.asin) && isCurrentOffer(offer, now)) : [] };
}

export async function getCatalogueOffers(request?: Request): Promise<OfferSnapshot> {
  const { credentials, issues } = readConfiguration(request);
  if (!credentials) return { ...empty("not_configured", Date.now()), configurationIssues: issues };
  if (!memoryCredentials || !sameCredentials(memoryCredentials, credentials)) {
    memory = undefined;
    memoryCredentials = credentials;
  }
  if (fresh(memory, Date.now())) return visible(memory, Date.now());
  // Only a fixed internal cache key is used. There is no caller-controlled refresh,
  // query, ASIN list or endpoint. Cache failures don't break the site.
  if (!inFlight) {
    inFlight = (async () => {
      let cache: Cache | undefined;
      let cacheKey: Request | undefined;
      try {
        cache = edgeCache();
        if (cache) cacheKey = await makeCacheKey(credentials);
        const hit = cacheKey ? await cache?.match(cacheKey) : undefined;
        if (hit) {
          const saved = await hit.json() as OfferSnapshot;
          if (fresh(saved, Date.now())) return saved;
        }
      } catch { /* unavailable cache */ }
      const snapshot = await retrieveOffers(credentials);
      try {
        const ttl = Math.max(1, Math.floor((snapshot.expiresAt - Date.now()) / 1000));
        if (cacheKey) await cache?.put(cacheKey, new Response(JSON.stringify(snapshot), {
          headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=" + ttl },
        }));
      } catch { /* cache is optional */ }
      return snapshot;
    })();
  }
  try {
    memory = await inFlight;
    return visible(memory, Date.now());
  } finally {
    inFlight = undefined;
  }
}

export async function offerResponse(request?: Request) {
  const result = await getCatalogueOffers(request);
  return new Response(JSON.stringify(result), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff" },
  });
}
