// The only offer information permitted to leave our server. Never include money,
// raw Amazon responses, affiliate credentials, tokens or arbitrary product input.
export const OFFER_REFRESH_MS = 30 * 60_000;
export type SavingBasis = "list" | "previous";
export type VerifiedOffer = {
  asin: string;
  percent: number;
  basis: SavingBasis;
  url: string;
  checkedAt: number;
  expiresAt: number;
};
export type OfferState = "ok" | "not_configured" | "auth_failed" | "access_denied" | "not_eligible" | "tag_mismatch" | "rate_limited" | "unavailable";
export type OfferSnapshot = { status: OfferState; offers: VerifiedOffer[]; checkedAt: number; expiresAt: number; configurationIssues?: readonly string[]; diagnostic?: { stage: "oauth" | "catalogue"; reason: string; httpStatus?: number } };

export function isAffiliateDetailUrl(value: unknown, asin: string): value is string {
  if (typeof value !== "string" || !/^[A-Z0-9]{10}$/.test(asin)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ["www.amazon.in", "amazon.in"].includes(url.hostname) &&
      !url.username && !url.password && !url.port &&
      new RegExp("/dp/" + asin + "(?:/|$)").test(url.pathname) &&
      url.searchParams.getAll("tag").length === 1 && url.searchParams.get("tag") === "skinandshadeweb-21";
  } catch {
    return false;
  }
}

export function isCurrentOffer(value: unknown, now = Date.now()): value is VerifiedOffer {
  if (!value || typeof value !== "object") return false;
  const offer = value as Partial<VerifiedOffer>;
  return typeof offer.asin === "string" && isAffiliateDetailUrl(offer.url, offer.asin) &&
    typeof offer.percent === "number" && Number.isInteger(offer.percent) && offer.percent > 0 && offer.percent <= 99 &&
    (offer.basis === "list" || offer.basis === "previous") &&
    typeof offer.checkedAt === "number" && Number.isFinite(offer.checkedAt) && offer.checkedAt <= now &&
    typeof offer.expiresAt === "number" && Number.isFinite(offer.expiresAt) &&
    offer.expiresAt > now && offer.expiresAt <= offer.checkedAt + OFFER_REFRESH_MS;
}

export function offerLabel(offer: VerifiedOffer) {
  return offer.basis === "list" ? `${offer.percent}% off list price` : `${offer.percent}% below previous price`;
}

export function formatOfferTime(time: number) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(time) + " IST";
}
