import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { guides } from "@/data/guides";
import { ShoppingPick } from "@/components/ShoppingPick";
import { ProductCard } from "@/components/ProductCard";
import { amazonUrl, products } from "@/data/products";

describe("shopping discovery cards", () => {
  it("retains the exact existing affiliate destination and product image", () => {
    const url = "https://link.amazon/B0i5nPEKY";
    const image = "https://m.media-amazon.com/images/I/81h3TrXIAFL._SX679_.jpg";
    const markup = renderToStaticMarkup(
      <ShoppingPick name="Puffer jacket" benefit="Layering for cooler days." url={url} image={image} />,
    );
    expect(markup).toContain(`href="${url}"`);
    expect(markup).toContain(`src="${image}"`);
    expect(markup).toContain('rel="sponsored noopener noreferrer"');
    expect(markup).toContain('target="_blank"');
  });

  it("does not invent a product image for missing assets", () => {
    const markup = renderToStaticMarkup(
      <ShoppingPick name="Catalogue option" benefit="Check product details." url="https://www.amazon.in/" />,
    );
    expect(markup).toContain("View product photos on Amazon");
    expect(markup).not.toContain("<img");
    expect(markup).not.toContain("shopping-photo");
  });

  it("uses the catalogue affiliate URL or the existing ASIN link helper", () => {
    const product = products.find((p) => p.image && !p.affiliateUrl)!;
    const markup = renderToStaticMarkup(<ProductCard product={product} />);
    expect(markup).toContain(`href="${amazonUrl(product.asin)}"`);
    expect(markup).toContain('rel="sponsored noopener noreferrer"');
  });
});

it("shows a use case, fit advice and the trade-off before leaving the site", () => {
  const markup = renderToStaticMarkup(
    <ShoppingPick name="Thermal top" benefit="Hides under work shirts." bestFor="Office"
      topPick fabric="Cotton blend" fit="Measure your bust." drawback="Shorter sleeves."
      url="https://www.amazon.in/" />,
  );
  expect(markup).toContain("SkinAndShade top pick");
  expect(markup).toContain("Best for:");
  expect(markup).toContain("Cotton blend");
  expect(markup).toContain("Measure your bust.");
  expect(markup).toContain("Shorter sleeves.");
});

it("provides a photo for every published fashion guide pick", () => {
  const missing = guides.flatMap(guide => (guide.fashionPicks ?? []).filter(pick => !pick.image).map(pick => `${guide.slug}: ${pick.name}`));
  expect(missing).toEqual([]);
});
