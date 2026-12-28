import { describe, expect, it } from "vitest";
import { guides, guidesNewestFirst } from "@/data/guides";
import { AFFILIATE_TAG, amazonUrl, products } from "@/data/products";
import { collectionProducts, collections } from "@/data/collections";

describe("Search Console buying guides", () => {
  const beauty = ["budget-serums-that-actually-work", "best-face-moisturizers-for-dry-skin-winter-india", "best-body-lotions-for-dry-skin-in-winter-india"];
  it("has a distinct image-backed and tagged inline card for every referenced beauty product", () => {
    for (const slug of beauty) {
      const guide = guides.find(g => g.slug === slug)!;
      expect(guide.inlineProductPicks).toBe(true);
      expect(guide.blocks.flatMap(b => b.productAsin ? [b.productAsin] : []).sort()).toEqual([...guide.productAsins].sort());
      for (const asin of guide.productAsins) {
        const product = products.find(p => p.asin === asin)!;
        expect(product.image).toMatch(/^https:\/\//);
        expect(product.affiliateUrl ?? amazonUrl(asin)).toBe(`https://www.amazon.in/dp/${asin}?tag=${AFFILIATE_TAG}`);
      }
    }
  });
  it("lists the accessories article and its distinct tagged picks in Fashion", () => {
    const guide = guidesNewestFirst("fashion").find(g => g.slug === "womens-fashion-accessories-india-everyday-style")!;
    expect(guide.inlineFashionPicks).toBe(true);
    expect(guide.fashionPicks).toHaveLength(5);
    expect(new Set(guide.fashionPicks!.map(p => p.url)).size).toBe(5);
    for (const p of guide.fashionPicks!) {
      expect(p.image).toMatch(/^https:\/\//);
      expect(p.url).toMatch(/\/dp\/[A-Z0-9]{10}\?tag=skinandshadeweb-21$/);
    }
  });
  it("does not put body or hair serums and serum-infused moisturizers in the face serum collection", () => {
    const collection = collections.find(c => c.slug === "serums")!;
    expect(collectionProducts(collection).every(p => p.category === "Skincare" && !/body|hair|moisturizer/i.test(p.title))).toBe(true);
  });
});
