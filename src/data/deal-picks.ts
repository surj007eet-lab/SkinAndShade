import { guides } from "@/data/guides";
import { amazonUrl, products } from "@/data/products";

export type DealProduct = { asin:string; name:string; image:string; url:string };

// Reuse the existing selected catalogue entries. Missing/stale images are not
// substituted with fabricated artwork. Every image links to its own listing.
function fashionPick(asin:string): DealProduct | undefined {
  const pick = guides.flatMap(guide => guide.fashionPicks ?? []).find(p =>
    p.image && p.url.includes("/dp/" + asin) && p.url.includes("tag=skinandshadeweb-21"));
  if (!pick?.image) return undefined;
  return { asin, name:pick.name, image:pick.image, url:pick.url };
}
function beautyPick(asin:string): DealProduct | undefined {
  const product = products.find(p => p.asin === asin && p.image);
  if (!product?.image) return undefined;
  return { asin, name:product.brand + " " + product.title, image:product.image, url:product.affiliateUrl || amazonUrl(product.asin) };
}
const available = (items:(DealProduct | undefined)[]) => items.filter((p):p is DealProduct => Boolean(p));

export const fashionDealPicks = available([
  fashionPick("B0HHSJPR7N"), // SERA evening dress
  fashionPick("B0FZBDJPF7"), // grey overcoat
  fashionPick("B0FFBL5S74"), // MOKOSH Anarkali
]);
export const beautyDealPicks = available([
  beautyPick("B01HMLB0LW"), // Cetaphil moisturiser
  beautyPick("B0BDVG99J5"), // Dot & Key barrier repair
  beautyPick("B0BJ6XPC77"), // Minimalist lip balm
]);
export const dailyDealPicks = available([
  fashionPick("B0DK3L3BH2"), // blossom pink puffer
  fashionPick("B0HJMCHJG3"), // Maadwara kurta
  beautyPick("B07HQDXKW2"), // CeraVe cream
]);
