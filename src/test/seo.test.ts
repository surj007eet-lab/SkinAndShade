import { describe, expect, it } from "vitest";
import { pageHead, pageUrl, SITE_URL } from "@/lib/seo";

describe("published site address", () => {
  it("uses skinandshade.shop for canonical page URLs", () => {
    expect(SITE_URL).toBe("https://skinandshade.shop");
    expect(pageUrl("/guides/example")).toBe(
      "https://skinandshade.shop/guides/example",
    );
  });

  it("uses the same absolute address for canonical and Open Graph URLs", () => {
    const head = pageHead("/about", "About", "About SkinAndShade");
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: "https://skinandshade.shop/about",
    });
    expect(head.meta).toContainEqual({
      property: "og:url",
      content: "https://skinandshade.shop/about",
    });
  });
});

describe("homepage brand and seasonal thumbnail", () => {
  it("declares the same genuine catalogue image in the search metadata and homepage schema", async () => {
    const { Route } = await import("@/routes/index");
    const { guides } = await import("@/data/guides");
    const head = Route.options.head!({} as never)!;
    const meta = head.meta ?? [];
    const image = meta.find((entry) => entry && "property" in entry && entry.property === "og:image");
    const schema = JSON.parse(head.scripts![0]!.children as string);
    expect(image).toEqual({
      property: "og:image",
      content: schema.primaryImageOfPage.contentUrl,
    });
    expect(guides.some((guide) => guide.fashionPicks?.some((pick) => pick.image === schema.primaryImageOfPage.contentUrl))).toBe(true);
    expect(schema.about["@id"]).toBe("https://skinandshade.shop/#organization");
    expect(schema.description).toContain("Amazon India");
    expect(meta).toContainEqual({ name: "robots", content: "max-image-preview:large" });
    expect(head.links).toContainEqual({ rel: "canonical", href: "https://skinandshade.shop/" });
  });
});
