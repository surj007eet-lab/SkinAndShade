import { guides } from "./guides";
import { AFFILIATE_TAG, amazonUrl } from "./products";

// A collection placement refers back to the already-published guide product.
// Add a newly approved guide-only Product Bank item here in its appropriate
// collection; never copy a pending or rejected bank row into a shopping grid.
const placements = {
  winter: [
    ["lohri-makar-sankranti-pongal-outfit-ideas-women-2027", "B07TVFFPRB"],
    ["best-thermal-wear-for-women-india", "B08JQHYQ5J"],
    ["winter-cardigans-sweaters-for-women-india", "B0CKNCTSG2"],
    ["best-winter-jackets-for-women-india", "B0C6XQBZP1"],
    ["fleece-lined-winter-leggings-stockings-for-women-india", "B0CG8SQY91"],
    ["best-winter-jackets-for-women-india", "B0FPBN6YP2"],
    ["best-winter-jackets-for-women-india", "B07SLX89R2"],
    ["best-winter-jackets-for-women-india", "B0BB7RTTSW"],
    ["best-winter-jackets-for-women-india", "B07V3VT1BG"],
    ["fleece-lined-winter-leggings-stockings-for-women-india", "B0B8P47GZN"],
    ["fleece-lined-winter-leggings-stockings-for-women-india", "B0CQ8GC7TC"],
    ["fleece-lined-winter-leggings-stockings-for-women-india", "B0HR4GZWQ2"],
    ["fleece-lined-winter-leggings-stockings-for-women-india", "B0DHGLHCGB"],
    ["fleece-lined-winter-leggings-stockings-for-women-india", "B0CHK45R97"],
  ],
  accessories: [
    ["lohri-makar-sankranti-pongal-outfit-ideas-women-2027", "B0GHRGBPTT"],
    ["lohri-makar-sankranti-pongal-outfit-ideas-women-2027", "B0D6GM9ZXZ"],
    ["winter-travel-accessories-for-women-india", "B0DN1XZV6Q"],
    ["winter-travel-accessories-for-women-india", "B083BWSPHP"],
    ["new-year-party-accessories-for-women-india", "B0D92HZ16C"],
    ["new-year-party-accessories-for-women-india", "B09QCZP5Q5"],
    ["new-year-party-accessories-for-women-india", "B0DNCWJ1PS"],
    ["new-year-party-accessories-for-women-india", "B079KH4GDG"],
    ["new-year-party-accessories-for-women-india", "B0F99KR75F"],
    ["new-year-party-accessories-for-women-india", "B09F9BMG2B"],
    ["new-year-party-accessories-for-women-india", "B0C85MPRNZ"],
  ],
  ethnic: [
    ["lohri-makar-sankranti-pongal-outfit-ideas-women-2027", "B0C59BXJS2"],
    ["lohri-makar-sankranti-pongal-outfit-ideas-women-2027", "B0DRKC3113"],
    ["elegant-wedding-guest-outfits", "B0HJMCHJG3"],
    ["elegant-wedding-guest-outfits", "B0FFBL5S74"],
    ["elegant-wedding-guest-outfits", "B0FS7TVBV5"],
    ["elegant-wedding-guest-outfits", "B0HTV5FDND"],
    ["elegant-wedding-guest-outfits", "B0CDQBG1BV"],
    ["elegant-wedding-guest-outfits", "B0H1W8GQMC"],
    ["new-year-dinner-outfits-women-india-2027", "B0HK91TKBT"],
    ["elegant-wedding-guest-outfits", "B0HMJMBCN9"],
    ["elegant-wedding-guest-outfits", "B0HDLQQ2QC"],
    ["elegant-wedding-guest-outfits", "B09HQVH5GB"],
    ["elegant-wedding-guest-outfits", "B0D8GYHB4M"],
  ],
  western: [
    ["christmas-new-year-party-outfits-for-women-india", "B0FNN9X5ZQ"],
    ["christmas-new-year-party-outfits-for-women-india", "B0FP3HSCJ7"],
    ["christmas-new-year-party-outfits-for-women-india", "B0FPQQ4H1D"],
    ["christmas-new-year-party-outfits-for-women-india", "B08W23G44F"],
    ["christmas-new-year-party-outfits-for-women-india", "B0DPX3NJN8"],
    ["new-year-dinner-outfits-women-india-2027", "B0FLK651CH"],
    ["new-year-dinner-outfits-women-india-2027", "B0H3LLC473"],
    ["christmas-new-year-party-outfits-for-women-india", "B0HHSJPR7N"],
    ["christmas-new-year-party-outfits-for-women-india", "B0BF5XKSXW"],
    ["christmas-new-year-party-outfits-for-women-india", "B0D7HXF7L4"],
    ["new-year-dinner-outfits-women-india-2027", "B0DSW9DC1V"],
    ["new-years-eve-party-outfits-women-india-2027", "B0G92SFVSX"],
    ["new-year-dinner-outfits-women-india-2027", "B0GFX9BZC6"],
  ],
} as const;

// These ASINs share the same product image/variant; the existing collection
// listing is retained rather than adding another card for the guide variant.
export const guideCollectionVariantAliases = { B08CNR87BZ: "B08CNT1S7T", B0G93WPHLH: "B0G92SFVSX" } as const;

export type GuideCollection = keyof typeof placements;
type ExistingPick = { asin: string; image?: string };
export const imageIdentity = (url?: string) =>
  url?.match(/\/I\/([^._?/#]+)/)?.[1] ?? url?.split("?")[0] ?? "";

export function guideCollectionPicks(collection: GuideCollection, existing: readonly ExistingPick[] = []) {
  const ids = new Set(existing.map(p => p.asin));
  const images = new Set(existing.map(p => imageIdentity(p.image)).filter(Boolean));
  return placements[collection].flatMap(([slug, asin]) => {
    const guide = guides.find(g => g.slug === slug);
    const pick = guide?.fashionPicks?.find(p => p.url === amazonUrl(asin));
    if (!pick?.image || !/^https:\/\//.test(pick.image) || !pick.url.endsWith(`?tag=${AFFILIATE_TAG}`)) return [];
    const image = imageIdentity(pick.image);
    if (ids.has(asin) || images.has(image) || Object.hasOwn(guideCollectionVariantAliases, asin)) return [];
    ids.add(asin);
    images.add(image);
    return [{ ...pick, image: pick.image, asin, guideSlug: slug }];
  });
}
