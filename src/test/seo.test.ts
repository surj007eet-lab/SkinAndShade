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
