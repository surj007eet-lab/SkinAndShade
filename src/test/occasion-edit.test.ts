import { describe, expect, it } from "vitest";
import { occasionCollections, occasionProducts } from "@/components/OccasionEdit";

describe("homepage occasion shopping", () => {
  it("prioritises the timely New Year occasion, then gifts and weddings", () => {
    const collections = occasionCollections(Date.parse("2026-12-25T12:00:00+05:30"));
    expect(collections.map(c => c.title)).toEqual(["New Year party looks", "Festive beauty gifts", "Wedding guest outfits"]);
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
