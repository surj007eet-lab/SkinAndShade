import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { extractVerifiedOffers, retrieveOffers, offerResponse } from "@/lib/amazon-creator-offers.server";
import { OFFER_REFRESH_MS, isCurrentOffer } from "@/lib/deal-offers";
import { DealProductStrip } from "@/components/DealsBanner";
import { fashionDealPicks, dailyDealPicks, beautyDealPicks } from "@/data/deal-picks";

const now = Date.parse("2026-12-18T17:30:00Z");
const pick = fashionDealPicks[0]!;
const itemIds = [...fashionDealPicks, ...beautyDealPicks, ...dailyDealPicks].map(p => p.asin);
const detailUrl = pick.url + "&linkCode=ogi";
const base = {
  availability: { type: "IN_STOCK" }, condition: { value: "New" },
  isBuyBoxWinner: true, violatesMAP: false,
  price: { money: { amount: 900, displayAmount: "₹900" },
    savingBasis: { savingBasisType: "LIST_PRICE", money: {amount: 1200} },
    savings: { percentage: 25, money: { amount: 300 } } },
};
function payload(listing: unknown = base, asin = pick.asin, url = detailUrl) {
  return { itemsResult: { items: [{ asin, detailPageURL: url, offersV2: { listings: [listing] } }] } };
}
const parse = (listing: unknown = base) => extractVerifiedOffers(payload(listing), itemIds, now);
const active = { accessType: "ALL", startTime: new Date(now-60_000).toISOString(), endTime: new Date(now+60_000).toISOString() };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type":"application/json" } });

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.useRealTimers(); });
describe("Amazon Creators API safe savings", () => {
  it("extracts only a verified percentage, known reference basis, exact affiliate link and timestamps", () => {
    const offers = parse();
    expect(offers).toEqual([{ asin: pick.asin, percent: 25, basis: "list", url: detailUrl, checkedAt: now, expiresAt: now + OFFER_REFRESH_MS }]);
    expect(JSON.stringify(offers)).not.toMatch(/₹|money|amount|900|1200|price/i);
  });

  it("accepts the documented alternative response wrapper and previous price basis", () => {
    const data = payload({ ...base, price: {...base.price, savingBasis: {savingBasisType: "WAS_PRICE"}}});
    expect(extractVerifiedOffers({ itemResults:data.itemsResult }, itemIds, now)[0]?.basis).toBe("previous");
  });

  it("rejects expired, future, private and exhausted promotions", () => {
    for (const dealDetails of [
      {...active,endTime:new Date(now).toISOString()},
      {...active,startTime:new Date(now+1).toISOString()},
      {...active,accessType:"PRIME_EXCLUSIVE"},
      {...active,accessType:"PRIME_EARLY_ACCESS"},
      {...active,percentClaimed:100},
      {accessType:"ALL"},
    ]) expect(parse({...base,dealDetails})).toEqual([]);
    expect(parse({...base,dealDetails:active,type:"LIGHTNING_DEAL"})[0]?.expiresAt).toBe(now+60_000);
  });

  it("rejects non-featured, used, out-of-stock and subscription-only listings", () => {
    for (const listing of [
      {...base,isBuyBoxWinner:false}, {...base,condition:{value:"Used"}},
      {...base,availability:{type:"OUT_OF_STOCK"}}, {...base,type:"SUBSCRIBE_AND_SAVE"},
      {...base,violatesMAP:true}, {...base,type:"LIGHTNING_DEAL"}, {...base,price:{...base.price,savings:{money:{amount:300}}}},
      {...base,price:{...base.price,savingBasis:{savingBasisType:"UNKNOWN"}}},
      {...base,price:{...base.price,savings:{percentage:110}}},
    ]) expect(parse(listing)).toEqual([]);
  });

  it("rejects unrelated ASINs, external destinations or wrong tracking tags", () => {
    expect(extractVerifiedOffers(payload(base,"B000000000"),itemIds,now)).toEqual([]);
    expect(extractVerifiedOffers(payload(base,pick.asin,"https://example.com/dp/"+pick.asin+"?tag=skinandshadeweb-21"),itemIds,now)).toEqual([]);
    expect(extractVerifiedOffers(payload(base,pick.asin,detailUrl.replace("skinandshadeweb-21","wrong-21")),itemIds,now)).toEqual([]);
  });

  it("uses the regional OAuth endpoint, India marketplace, fixed catalogue and approved request fields", async () => {
    const mock = vi.fn<typeof fetch>().mockResolvedValueOnce(json({access_token:"test-token",expires_in:3600}))
      .mockResolvedValueOnce(json(payload()));
    const result = await retrieveOffers({id:"fixture-id",secret:"fixture-secret",version:"3.2"},mock,()=>now);
    expect(mock.mock.calls[0]?.[0]).toBe("https://api.amazon.co.uk/auth/o2/token");
    expect(JSON.parse(String(mock.mock.calls[0]?.[1]?.body))).toMatchObject({client_id:"fixture-id",scope:"creatorsapi::default"});
    expect(mock.mock.calls[1]?.[0]).toBe("https://creatorsapi.amazon/catalog/v1/getItems");
    expect(JSON.parse(String(mock.mock.calls[1]?.[1]?.body))).toMatchObject({marketplace:"www.amazon.in",partnerTag:"skinandshadeweb-21",itemIds});
    expect(result.status).toBe("ok");
    expect(result.offers).toHaveLength(1);
    expect(JSON.stringify(result)).not.toMatch(/fixture-secret|test-token|₹|money/);
  });

  it("returns no offers on rejected authentication, denied catalogue access and throttling", async () => {
    const fail = vi.fn<typeof fetch>().mockResolvedValueOnce(json({message:"secret upstream text"},403));
    expect(await retrieveOffers({id:"fail",secret:"fixture",version:"3.2"},fail,()=>now)).toMatchObject({status:"auth_failed",offers:[]});
    for (const [status, expected] of [[403,"access_denied"],[429,"rate_limited"]] as const) {
      const mock = vi.fn<typeof fetch>().mockResolvedValueOnce(json({access_token:"token",expires_in:3600}))
        .mockResolvedValueOnce(json({message:"private upstream text"},status));
      expect(await retrieveOffers({id:"fixture-"+status,secret:"fixture",version:"3.2"},mock,()=>now)).toMatchObject({status:expected,offers:[]});
    }
  });

  it("distinguishes Amazon's documented eligibility and tag validation errors without exposing messages", async () => {
    for (const [code, reason, expected] of [[403,"AssociateNotEligible","not_eligible"],[400,"InvalidPartnerTag","tag_mismatch"]] as const) {
      const mock = vi.fn<typeof fetch>().mockResolvedValueOnce(json({access_token:"token",expires_in:3600}))
        .mockResolvedValueOnce(json({reason,message:"private account details"}, code));
      const result = await retrieveOffers({id:"fixture-"+reason,secret:"fixture",version:"3.2"},mock,()=>now);
      expect(result).toMatchObject({status:expected,offers:[]});
      expect(JSON.stringify(result)).not.toContain("private account details");
    }
  });

  it("falls back safely when credentials are absent and never serves a cacheable response", async () => {
    vi.stubEnv("AMAZON_CREATORS_CREDENTIAL_ID","");
    vi.stubEnv("AMAZON_CREATORS_CREDENTIAL_SECRET","");
    vi.stubEnv("AMAZON_CREATORS_CREDENTIAL_VERSION","");
    const result = await offerResponse();
    expect(result.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await result.json()).toMatchObject({status:"not_configured",offers:[],configurationIssues:["credential_id_missing","credential_secret_missing","credential_version_missing"]});
  });

  it("reads request-scoped Worker bindings without exposing their contents", async () => {
    vi.stubEnv("AMAZON_CREATORS_CREDENTIAL_ID","");
    vi.stubEnv("AMAZON_CREATORS_CREDENTIAL_SECRET","");
    vi.stubEnv("AMAZON_CREATORS_CREDENTIAL_VERSION","");
    const req = Object.assign(new Request("https://skinandshade.shop/api/deal-offers"), {
      runtime: { cloudflare: { env: { AMAZON_CREATORS_CREDENTIAL_ID:"test-id", AMAZON_CREATORS_CREDENTIAL_SECRET:"test-secret", AMAZON_CREATORS_CREDENTIAL_VERSION:"invalid-version" } } },
    });
    const result = await offerResponse(req);
    const body = await result.json();
    expect(body).toMatchObject({status:"not_configured",offers:[],configurationIssues:["credential_version_unsupported"]});
    expect(JSON.stringify(body)).not.toMatch(/test-id|test-secret|invalid-version/);
  });

  it("distinguishes safe OAuth and catalogue failure stages without leaking messages", async () => {
    const authCrash = vi.fn<typeof fetch>().mockRejectedValueOnce(new TypeError("private upstream secret"));
    const oauth = await retrieveOffers({id:"stage-test-1",secret:"secret",version:"3.2"},authCrash,()=>now);
    expect(oauth).toMatchObject({status:"unavailable", diagnostic:{stage:"oauth",reason:"transport_failure"}});
    expect(JSON.stringify(oauth)).not.toContain("private upstream secret");
    const catalogueCrash = vi.fn<typeof fetch>().mockResolvedValueOnce(json({access_token:"token",expires_in:3600}))
      .mockResolvedValueOnce(json({reason:"FieldValidationFailed",message:"private upstream secret"},400));
    const catalogue = await retrieveOffers({id:"stage-test-2",secret:"secret",version:"3.2"},catalogueCrash,()=>now);
    expect(catalogue).toMatchObject({status:"unavailable", diagnostic:{stage:"catalogue",reason:"FieldValidationFailed",httpStatus:400}});
    expect(JSON.stringify(catalogue)).not.toContain("private upstream secret");
  });

  it("uses the runtime fetch receiver and safely rejects unexpected redirects", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(function(this: typeof globalThis) {
      expect(this).toBe(globalThis);
      return Promise.resolve(new Response("", { status: 302, headers: { Location:"https://example.com" } }));
    });
    const result = await retrieveOffers({id:"receiver-test",secret:"secret",version:"3.2"});
    expect(spy).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({status:"unavailable",diagnostic:{stage:"oauth",reason:"unexpected_redirect",httpStatus:302}});
  });

  it("renders a genuine badge only during its validity and uses the returned link unchanged", () => {
    vi.useFakeTimers(); vi.setSystemTime(now);
    const verified = parse({...base,dealDetails:active});
    const {rerender} = render(<DealProductStrip items={[pick]} offers={verified} />);
    expect(screen.getByText("25% off list price")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href",detailUrl);
    expect(screen.getByText(/Savings checked/)).toBeInTheDocument();
    expect(screen.queryByText("₹900")).not.toBeInTheDocument();
    vi.setSystemTime(now+60_000);
    expect(isCurrentOffer(verified[0],Date.now())).toBe(false);
    rerender(<DealProductStrip items={[pick]} offers={verified} />);
    expect(screen.queryByText("25% off list price")).not.toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href",pick.url);
  });
});
