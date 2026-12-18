// Amazon maintains the offers shown on its destination page. Do not scrape them.
export const WEBSITE_TRACKING_ID = "skinandshadeweb-21";
export const AMAZON_DEALS_URL = "https://www.amazon.in/deals?tag=" + WEBSITE_TRACKING_ID;

// Owner-supplied SiteStripe destination, filtered to beauty offers.
export const AMAZON_BEAUTY_DEALS_URL = "https://link.amazon/B06xoSYxy";
// Owner-supplied SiteStripe destination, filtered to women's fashion offers.
export const AMAZON_FASHION_DEALS_URL = "https://link.amazon/B0hkVh73E";

export interface SeasonalCampaign {
  id: string;
  title: string;
  description: string;
  url: string;
  startsAt: string;
  endsAt: string;
  // A record of the official Associates promotion and its verified dates.
  approvalSource: string;
  approved: boolean;
}

// Only add verified, currently authorized Amazon promotions with known expiry.
// No product prices, discount amounts, coupon codes or unapproved creatives.
// The evergreen Deals link remains available when this list is empty.
export const seasonalCampaigns: readonly SeasonalCampaign[] = [];

const dated = (value: string) => /T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value);

export function isValidCampaign(campaign: SeasonalCampaign): boolean {
  if (
    !campaign.approved || !campaign.approvalSource.trim() ||
    !campaign.title.trim() || !campaign.description.trim() ||
    !dated(campaign.startsAt) || !dated(campaign.endsAt) ||
    !Number.isFinite(Date.parse(campaign.startsAt)) ||
    !Number.isFinite(Date.parse(campaign.endsAt)) ||
    Date.parse(campaign.startsAt) >= Date.parse(campaign.endsAt) ||
    /[₹$€£%]|\b(?:INR|Rs\.?|MRP|coupon code)\b/i.test(campaign.title + " " + campaign.description)
  ) return false;
  try {
    const url = new URL(campaign.url);
    return url.protocol === "https:" &&
      (url.hostname === "amazon.in" || url.hostname === "www.amazon.in") &&
      !url.username && !url.password && !url.port &&
      url.searchParams.getAll("tag").length === 1 &&
      url.searchParams.get("tag") === WEBSITE_TRACKING_ID;
  } catch {
    return false;
  }
}

export function activeCampaigns(now: number, campaigns = seasonalCampaigns) {
  return campaigns.filter(c => isValidCampaign(c) &&
    Date.parse(c.startsAt) <= now && now < Date.parse(c.endsAt));
}
