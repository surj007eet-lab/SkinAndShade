import { describe, expect, it } from "vitest";
import { activeCampaigns, AMAZON_DEALS_URL, AMAZON_FASHION_DEALS_URL, AMAZON_BEAUTY_DEALS_URL, isValidCampaign, seasonalCampaigns, WEBSITE_TRACKING_ID, type SeasonalCampaign } from "@/data/deals";

const campaign: SeasonalCampaign = {
  id: "test-event",
  title: "Seasonal shopping event",
  description: "Explore the event on Amazon.",
  url: "https://www.amazon.in/deals?tag=skinandshadeweb-21",
  startsAt: "2026-12-20T00:00:00+05:30",
  endsAt: "2026-12-21T00:00:00+05:30",
  approvalSource: "Test fixture (not a real campaign)",
  approved: true,
};

describe("Deals configuration", () => {
  it("uses the dedicated website tracking ID on the evergreen link", () => {
    const url = new URL(AMAZON_DEALS_URL);
    expect(url.hostname).toBe("www.amazon.in");
    expect(url.pathname).toBe("/deals");
    expect(url.searchParams.get("tag")).toBe(WEBSITE_TRACKING_ID);
  });
  it("preserves both owner-supplied category SiteStripe links", () => {
    expect(AMAZON_BEAUTY_DEALS_URL).toBe("https://link.amazon/B06xoSYxy");
    expect(AMAZON_FASHION_DEALS_URL).toBe("https://link.amazon/B0hkVh73E");
  });
  it("shows approved promotions only during their exact configured time window", () => {
    expect(activeCampaigns(Date.parse(campaign.startsAt)-1,[campaign])).toEqual([]);
    expect(activeCampaigns(Date.parse(campaign.startsAt),[campaign])).toEqual([campaign]);
    expect(activeCampaigns(Date.parse(campaign.endsAt)-1,[campaign])).toEqual([campaign]);
    expect(activeCampaigns(Date.parse(campaign.endsAt),[campaign])).toEqual([]);
  });
  it("rejects unapproved, expired-window, ambiguous-date and mis-tagged promotions", () => {
    for (const bad of [
      {...campaign, approved: false},
      {...campaign, approvalSource: ""},
      {...campaign, endsAt: campaign.startsAt},
      {...campaign, endsAt: "2026-12-21"},
      {...campaign, url: "https://www.amazon.in/deals?tag=old-21"},
      {...campaign, url: "https://www.amazon.in.example.org/deals?tag=skinandshadeweb-21"},
      {...campaign, title: "₹199 offer"},
      {...campaign, description: "50% off"},
    ]) expect(isValidCampaign(bad)).toBe(false);
  });
  it("only accepts eligible production campaign entries", () => {
    expect(seasonalCampaigns.every(isValidCampaign)).toBe(true);
  });
});
