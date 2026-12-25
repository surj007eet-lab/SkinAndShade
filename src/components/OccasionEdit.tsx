import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { guides } from "@/data/guides";
import { products, amazonUrl } from "@/data/products";
import { AffiliateNotice } from "@/components/AffiliateNotice";

const party = "christmas-new-year-party-outfits-for-women-india";
const gifts = "affordable-beauty-gift-sets-for-women";
const wedding = "elegant-wedding-guest-outfits";

type OccasionItem = { asin: string; name: string; image: string; url: string; note: string };
export function occasionProducts(slug: string, preferred: readonly string[]): OccasionItem[] {
  const guide = guides.find(g => g.slug === slug);
  if (!guide) return [];
  const fashion = (guide.fashionPicks ?? []).flatMap(p => {
    const asin = p.url.match(/\/dp\/([A-Z0-9]{10})\b/)?.[1];
    return asin && p.image && p.url.includes("tag=skinandshadeweb-21")
      ? [{ asin, name: p.name, image: p.image, url: p.url, note: p.bestFor || p.benefit }] : [];
  });
  const beauty = guide.productAsins.flatMap(asin => {
    const p = products.find(x => x.asin === asin);
    return p?.image ? [{ asin, name: p.brand + " " + p.title, image: p.image, url: amazonUrl(asin), note: p.bestFor }] : [];
  });
  const list = [...fashion, ...beauty];
  const seen = new Set<string>();
  return [...preferred.flatMap(asin => list.filter(x => x.asin === asin)), ...list]
    .filter(p => { if (seen.has(p.asin) || seen.has(p.image)) return false; seen.add(p.asin); seen.add(p.image); return true; }).slice(0, 3);
}

// The holiday window ends at midnight in India; no stale Christmas/NYE promotion afterwards.
export function occasionCollections(now = Date.now()) {
  const isHoliday = now < Date.parse("2027-01-01T00:00:00+05:30");
  return [
    ...(isHoliday ? [
      { slug: party, title: "New Year party looks", text: "Dinner, dancing or a rooftop countdown? Compare dresses and jumpsuits.", asins: ["B0HHSJPR7N", "B0BF5XKSXW", "B0G92SFVSX"] },
      { slug: gifts, title: "Festive beauty gifts", text: "Compare thoughtful beauty sets and fragrances for a gift exchange.", asins: ["B0CSK7YP3H", "B09QD29JRP", "B07N74S6MZ"] },
    ] : [
      { slug: party, title: "Party & dinner looks", text: "Compare dresses and jumpsuits for your next evening out.", asins: ["B0HHSJPR7N", "B0BF5XKSXW", "B0G92SFVSX"] },
      { slug: gifts, title: "Beauty gifts", text: "Compare beauty sets and fragrances for a thoughtful gift.", asins: ["B0CSK7YP3H", "B09QD29JRP", "B07N74S6MZ"] },
    ]),
    { slug: wedding, title: "Wedding guest outfits", text: "Choose for the ceremony, reception and venue.", asins: ["B0H1W8GQMC", "B0HTV5FDND", "B0CDQBG1BV"] },
  ];
}
export function OccasionEdit() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const update = () => setNow(Date.now()); const timer = window.setInterval(update, 60_000); window.addEventListener("focus", update); return () => { window.clearInterval(timer); window.removeEventListener("focus", update); }; }, []);
  return (
    <section className="shopping-section" aria-labelledby="occasion-heading">
      <div className="shopping-heading"><div><h2 id="occasion-heading">Shop by occasion</h2><Link to="/deals" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4">Check the latest discounts on Amazon <ArrowRight size={14} aria-hidden /></Link></div><Link to="/fashion" className="shopping-more">Explore fashion <ArrowRight size={15} aria-hidden /></Link></div>
      <AffiliateNotice compact />
      <div className="grid gap-3 md:grid-cols-3">
        {occasionCollections(now).map(c => {
          const picks = occasionProducts(c.slug, c.asins);
          if (!picks.length) return null;
          return (
            <article key={c.slug} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-3 sm:p-4">
              <h3 className="text-xl font-semibold text-primary">{c.title}</h3>
              <p className="mt-1 min-h-10 text-sm text-muted-foreground">{c.text}</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {picks.map(p => (
                  <a key={p.asin} href={p.url} data-occasion-product={p.asin} target="_blank" rel="sponsored noopener noreferrer" aria-label={`View ${p.name} on Amazon`} className="group min-w-0 rounded-lg border border-border bg-background p-1 focus-visible:outline-2 focus-visible:outline-ring">
                    <div className="aspect-[3/4] rounded-md bg-white">
                      <img src={p.image} alt={p.name} loading="lazy" decoding="async" width={160} height={214} className="h-full w-full rounded-md object-contain transition-transform duration-300 group-hover:scale-[1.025]" />
                    </div>
                    <span className="mt-1 block break-words px-1 text-center text-xs leading-snug text-foreground">{p.name}</span>
                  </a>
                ))}
              </div>
              <Link to="/guides/$slug" params={{slug:c.slug}} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">Compare the picks <ArrowRight size={16} aria-hidden /></Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
