import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, Tag } from "lucide-react";
import { AffiliateNotice } from "@/components/AffiliateNotice";
import { AmazonDealsLink, DealProductStrip, SeasonalDealCards } from "@/components/DealsBanner";
import { AMAZON_BEAUTY_DEALS_URL, AMAZON_FASHION_DEALS_URL } from "@/data/deals";
import { pageHead, jsonLd, breadcrumbSchema } from "@/lib/seo";
import { dailyDealPicks, fashionDealPicks, beautyDealPicks } from "@/data/deal-picks";
import { useDealOffers } from "@/lib/use-deal-offers";
import { isCurrentOffer } from "@/lib/deal-offers";

export const Route = createFileRoute("/deals")({
  staticData: { sitemap: true },
  head: () => ({
    ...pageHead("/deals", "Fashion & Beauty Deals in India", "Explore Amazon's current offers and SkinAndShade's shopping guides for women's fashion, winter wear, skincare and beauty essentials in India."),
    scripts: [jsonLd(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Deals", path: "/deals" }]))],
  }),
  component: DealsPage,
});

const categories = [
  { title: "Winter wear", description: "Check fabric, lining, layering room and size charts before choosing a jacket or thermal.", href: "/fashion/winter" },
  { title: "Fashion & occasion wear", description: "Start with versatile pieces that work for office days, weekends and celebrations.", href: "/fashion" },
  { title: "Skincare", description: "Compare ingredients, pack sizes and suitability for your own skin type before buying.", href: "/skincare" },
  { title: "Hair & personal care", description: "Check your routine, product size and the seller's return policy before stocking up.", href: "/haircare" },
] as const;

export function DealsPage() {
  const offers = useDealOffers();
  const verified = offers.filter(offer => isCurrentOffer(offer));
  const matching = new Map(verified.map(offer => [offer.asin, offer]));
  const currentPicks = [...fashionDealPicks, ...beautyDealPicks, ...dailyDealPicks]
    .filter(pick => matching.has(pick.asin))
    .sort((a, b) => matching.get(b.asin)!.percent - matching.get(a.asin)!.percent);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
        <Link to="/" className="underline underline-offset-4">Home</Link> / Deals
      </nav>
      <section className="grid overflow-hidden rounded-3xl border border-border bg-secondary sm:grid-cols-[1.35fr_1fr]" aria-labelledby="deals-title">
        <div className="p-6 sm:p-9">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary"><Tag size={16} aria-hidden /> The Deals Edit</div>
          <h1 id="deals-title" className="mt-3 text-3xl font-semibold leading-tight text-primary sm:text-5xl">Fashion &amp; beauty deals in India</h1>
          <p className="mt-4 text-sm leading-relaxed text-foreground sm:text-base">Find something worth shopping for. Explore Amazon's current offers, or browse our fashion and beauty guides to decide what suits your needs before you buy.</p>
          <div className="mt-5"><AffiliateNotice compact /></div>
          <div className="mt-3"><AmazonDealsLink /></div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Amazon manages its own offers and eligibility. Check the latest details on Amazon before ordering.</p>
        </div>
        <div className="flex items-center p-3 sm:p-5"><DealProductStrip items={dailyDealPicks} offers={offers}/></div>
      </section>
      <SeasonalDealCards />
      {currentPicks.length > 0 && (
        <section className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6" aria-labelledby="verified-deals-heading">
          <h2 id="verified-deals-heading" className="text-2xl font-semibold text-primary">Current catalogue savings</h2>
          <p className="mt-2 text-sm text-muted-foreground">Savings reported by Amazon for these selected listings. No selling prices shown.</p>
          {Array.from({ length: Math.ceil(currentPicks.length / 3) }, (_, index) => (
            <DealProductStrip key={index} items={currentPicks.slice(index * 3, index * 3 + 3)} offers={verified} />
          ))}
          <AffiliateNotice compact />
        </section>
      )}
      <section className="mt-5 grid gap-4 sm:grid-cols-2" aria-label="Amazon deals by category">
        {[
          { title: "Women's fashion offers", description: "Browse Amazon's fashion-filtered deals page for clothing and accessories.", url: AMAZON_FASHION_DEALS_URL, label: "View fashion deals on Amazon" },
          { title: "Beauty offers", description: "Browse Amazon's beauty-filtered deals page for skincare, makeup and personal care.", url: AMAZON_BEAUTY_DEALS_URL, label: "View beauty deals on Amazon" },
        ].map(deal => (
          <article key={deal.url} className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-primary">{deal.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{deal.description}</p>
            <div className="mt-3"><AffiliateNotice compact /></div>
            <a href={deal.url} target="_blank" rel="sponsored noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-primary px-5 py-3 text-sm font-semibold text-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
              {deal.label} <ExternalLink size={15} aria-hidden />
            </a>
          </article>
        ))}
      </section>
      <section className="mt-12" aria-labelledby="browse-deals-heading">
        <h2 id="browse-deals-heading" className="text-2xl font-semibold text-primary sm:text-3xl">Decide what to shop for</h2>
        <p className="mt-2 text-sm text-muted-foreground">Our shopping collections are editorial recommendations, not confirmed discounted listings.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {categories.map(category => (
            <a href={category.href} key={category.href} className="group rounded-2xl border border-border bg-card p-5 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
              <h3 className="text-lg font-semibold text-primary">{category.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore collection <ArrowRight size={15} aria-hidden /></span>
            </a>
          ))}
        </div>
      </section>
      <section className="mt-12 rounded-2xl border border-border bg-card p-5 sm:p-6" aria-labelledby="shopping-tips">
        <div>
          <h2 id="shopping-tips" className="text-xl font-semibold text-primary">A quick shopping checklist</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Check whether the listing is the exact size, colour or variant you want.</li>
            <li>Read the seller, delivery and return details and any offer conditions.</li>
            <li>Choose products you actually need; a promotion is not a reason to buy more.</li>
          </ul>
          <Link to="/guides" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4">Read beauty buying guides <ArrowRight size={15} aria-hidden /></Link>
        </div>
      </section>
    </main>
  );
}
