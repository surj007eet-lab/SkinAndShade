import { describe, expect, it } from "vitest";
import { guideCollectionPicks, imageIdentity, guideCollectionVariantAliases } from "@/data/guide-collection-picks";
import { amazonUrl } from "@/data/products";

describe("published Product Bank collection placements", () => {
  it("exposes each of the 46 distinct guide-backed products in its collection", () => {
    const groups = {
      winter: 13,
      accessories: 9,
      ethnic: 11,
      western: 13,
    } as const;
    const seenAsins = new Set<string>();
    const seenImages = new Set<string>();
    for (const collection of Object.keys(groups) as (keyof typeof groups)[]) {
      const items = guideCollectionPicks(collection);
      expect(items).toHaveLength(groups[collection]);
      for (const item of items) {
        expect(item.url).toBe(amazonUrl(item.asin));
        expect(item.image).toMatch(/^https:\/\//);
        expect(seenAsins.has(item.asin)).toBe(false);
        expect(seenImages.has(imageIdentity(item.image))).toBe(false);
        seenAsins.add(item.asin);
        seenImages.add(imageIdentity(item.image));
      }
    }
    expect(seenAsins.size).toBe(46);
    expect(seenAsins.has("B08CNR87BZ")).toBe(false);
    expect(guideCollectionVariantAliases.B08CNR87BZ).toBe("B08CNT1S7T");
    expect(seenAsins.has("B0G93WPHLH")).toBe(false);
    expect(guideCollectionVariantAliases.B0G93WPHLH).toBe("B0G92SFVSX");
    const sequin = guideCollectionPicks("western").find(p => p.asin === "B0G92SFVSX");
    expect(sequin?.alternative?.asin).toBe("B0G93WPHLH");
    expect(sequin?.alternative?.url).toContain("/clp/B0G93WPHLH?");
    expect(sequin?.alternative?.url).toContain("tag=skinandshadeweb-21");
  });
  it("keeps existing exact ASINs and normalized image IDs from duplicating cards", () => {
    const items = guideCollectionPicks("winter");
    const existing = [{ asin: items[0].asin, image: items[0].image }, { asin: "B000000000", image: `https://m.media-amazon.com/images/I/${imageIdentity(items[1].image)}.jpg` }];
    expect(guideCollectionPicks("winter", existing)).toHaveLength(11);
  });
});
