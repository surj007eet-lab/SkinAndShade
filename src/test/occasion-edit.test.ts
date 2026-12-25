import { describe, expect, it } from "vitest";
import { occasionCollections, occasionProducts } from "@/components/OccasionEdit";

describe("homepage occasion shopping", () => {
  it("prioritises the timely New Year occasion, then gifts and weddings", () => {
    const collections = occasionCollections(Date.parse("2026-12-25T12:00:00+05:30"));
    expect(collections.map(c => c.title)).toEqual(["New Year party looks", "Festive beauty gifts", "Wedding guest outfits"]);
    expect(collections.map(c => occasionProducts(c.slug,c.asins)[0]?.asin)).toEqual(["B0HHSJPR7N","B0CSK7YP3H","B0H1W8GQMC"]);
    for (const c of collections) {
      const items = occasionProducts(c.slug, c.asins);
      expect(items).toHaveLength(3);
      expect(new Set(items.map(p => p.asin)).size).toBe(3);
      expect(new Set(items.map(p => p.image)).size).toBe(3);
      expect(items.every(p => p.url.includes("tag=skinandshadeweb-21") && p.image.startsWith("https://"))).toBe(true);
    }
  });
  it("removes time-sensitive holiday headlines after New Year IST", () => {
    expect(occasionCollections(Date.parse("2027-01-01T00:00:00+05:30"))[0]?.title).toBe("Party & dinner looks");
  });
});

import { featuredVisualSort, listingAsin } from "@/data/visual-merchandising";
it("leads with the reviewed image order while preserving all unreviewed catalogue products", () => {
  const items = [{asin:"unknown-first"},{asin:"B0BF5XKSXW"},{asin:"unknown-second"},{asin:"B0HHSJPR7N"}];
  expect(featuredVisualSort(items,p=>p.asin,"christmas-new-year-party-outfits-for-women-india").map(p=>p.asin))
    .toEqual(["B0HHSJPR7N","B0BF5XKSXW","unknown-first","unknown-second"]);
  expect(items[0].asin).toBe("unknown-first");
  expect(listingAsin("https://www.amazon.in/dp/B0HHSJPR7N?tag=skinandshadeweb-21")).toBe("B0HHSJPR7N");
});
