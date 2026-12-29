import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Heart } from "lucide-react";
import { products, amazonUrl } from "@/data/products";
import { guides } from "@/data/guides";
import { DealsBanner } from "@/components/DealsBanner";
import { OccasionEdit } from "@/components/OccasionEdit";
import { AffiliateNotice } from "@/components/AffiliateNotice";
import { ShoppingPick, ShoppingGrid } from "@/components/ShoppingPick";
import { jsonLd, SITE_URL, preferredImageMeta } from "@/lib/seo";

// Keep this preferred search thumbnail aligned with the current seasonal collection.
// Use an exact product photo already displayed on the homepage, not a generic logo.
const homeSearchImage = {
  url: "https://m.media-amazon.com/images/I/81KXBld22OL.jpg",
  width: 1687,
  height: 1406,
  alt: "Blossom pink puffer jacket from SkinAndShade’s winter wear collection",
};
const homeDescription = "SkinAndShade.shop is an independent shopping guide for women in India. Compare winter jackets, thermals, party outfits and skincare picks, then shop on Amazon India.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Women's Fashion, Winter Wear & Beauty | SkinAndShade" },
      { name: "description", content: homeDescription },
      { property: "og:title", content: "Women's Fashion, Winter Wear & Beauty | SkinAndShade" },
      { property: "og:description", content: homeDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://skinandshade.shop/" },
      { name: "twitter:card", content: "summary_large_image" },
      ...preferredImageMeta(homeSearchImage),
    ],
    links: [{ rel: "canonical", href: "https://skinandshade.shop/" }],
    scripts: [jsonLd({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Women's Fashion, Winter Wear & Beauty | SkinAndShade",
      description: homeDescription,
      inLanguage: "en-IN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: homeSearchImage.url,
        contentUrl: homeSearchImage.url,
        width: homeSearchImage.width,
        height: homeSearchImage.height,
        caption: homeSearchImage.alt,
      },
    })],
  }),
  component: Home,
});

const fashion = [
  { title: "Ethnic Wear", subtitle: "For celebrations and everyday elegance", href: "/fashion/ethnic", image: "https://m.media-amazon.com/images/I/61a7MDYVGuL._SX679_.jpg" },
  { title: "Western Wear", subtitle: "Easy looks for plans big and small", href: "/fashion/western", image: "https://m.media-amazon.com/images/I/91IZ1hG6TwL._SX679_.jpg" },
  { title: "Everyday Fashion", subtitle: "The pieces you'll reach for again", href: "/fashion/everyday", image: "https://m.media-amazon.com/images/I/81GtNzPZmlL._SX679_.jpg" },
  { title: "Formal Wear", subtitle: "Feel ready for the workday", href: "/fashion/formal", image: "https://m.media-amazon.com/images/I/91FXQLEjDZL._SX679_.jpg" },
  { title: "Winter Wear", subtitle: "Winter jackets, coats and cosy layers", href: "/fashion/winter", image: "https://m.media-amazon.com/images/I/81lFnX2WurL._SX679_.jpg" },
  { title: "Accessories", subtitle: "Small details, a fresh look", href: "/fashion/accessories", image: "https://m.media-amazon.com/images/I/71okMzeZh6L._SY695_.jpg" },
] as const;

const beautyCategories = [
  { title: "Skincare", subtitle: "A little care, every day", href: "/skincare", image: "" },
  { title: "Hair Care", subtitle: "For your wash-day routine", href: "/haircare", image: "" },
  { title: "Fragrance", subtitle: "Find a scent that feels like you", href: "/fragrance", image: "" },
  { title: "Beauty & Personal Care", subtitle: "Makeup, beauty gifts and everyday care", href: "/bath-body", image: "" },
] as const;

const beautyAsins = ["B0H6MC7DGG", "B0BDVG99J5", "B0BVWDJTHF", "B00JLGCPCU", "B08M4QF7V9"];
const fashionPicks = [
  { name: "Paisley Print Kurta Set", note: "An easy ethnic look for family gatherings", image: "https://m.media-amazon.com/images/I/91ZUTlLx1jL._SX679_.jpg", href: "https://www.amazon.in/dp/B0DWXX7Y6Q?tag=skinandshadeweb-21", category: "Ethnic Wear" },
  { name: "Striped Vacation Dress", note: "A relaxed choice for warm-weather outings", image: "https://m.media-amazon.com/images/I/81tKqwLJ3wL._SX679_.jpg", href: "https://www.amazon.in/dp/B0H2QP1GDM?tag=skinandshadeweb-21", category: "Western Wear" },
  { name: "Relaxed Printed T-Shirt", note: "A simple piece to wear with your favourite jeans", image: "https://m.media-amazon.com/images/I/71IP8bwk5CL._SX679_.jpg", href: "https://www.amazon.in/dp/B0H23TQQXD?tag=skinandshadeweb-21", category: "Everyday Fashion" },
  { name: "Longline Blazer", note: "An extra layer for work and smart outfits", image: "https://m.media-amazon.com/images/I/81NraLgpCtL._SX679_.jpg", href: "https://www.amazon.in/dp/B0GSQJX35M?tag=skinandshadeweb-21", category: "Formal Wear" },
  { name: "Women's Puffer Jacket", note: "A practical outer layer for colder days", image: "https://m.media-amazon.com/images/I/81h3TrXIAFL._SX679_.jpg", href: "https://www.amazon.in/dp/B0CRDKR83C?tag=skinandshadeweb-21", category: "Winter Wear" },
] as const;

const stories = [
  { title: "What should I wear to a job interview?", intro: "Put together a neat outfit without buying a whole new wardrobe.", href: "/guides/what-to-wear-to-a-job-interview", tag: "Fashion" },
  { title: "Skin feeling dry again?", intro: "Small changes that can make your skincare routine easier.", href: "/guides/dry-skin-simple-moisturising-routine", tag: "Beauty" },
  { title: "Make more outfits with fewer clothes", intro: "See how a few useful pieces can work together all week.", href: "/guides/building-a-versatile-everyday-wardrobe", tag: "Style ideas" },
] as const;

function Home() {
  const beautyPicks = beautyAsins.map(asin => products.find(p => p.asin === asin)).filter((p): p is (typeof products)[number] => Boolean(p));
  const winterGuides = ["16-winter-jackets-coats-for-women", "winter-office-outfits-for-women-india", "best-thermal-wear-for-women-india"].flatMap(slug => guides.filter(g => g.slug === slug));
  const picks = winterGuides.flatMap(g=>g.fashionPicks ?? []).filter(p=>p.image);
  const recentStories = [...guides].sort((a,b)=>b.updated.localeCompare(a.updated)).filter(g=>!winterGuides.some(w=>w.slug===g.slug) && !stories.some(story=>story.href==="/guides/"+g.slug)).slice(0,3).map(g=>({title:g.title,intro:g.excerpt,href:"/guides/"+g.slug,tag:g.kind==="fashion"?"Fashion":"Beauty"}));
  // Visually reviewed catalogue leads, while retaining distinct winter categories.
  const winterHeroAsins = ["B0DK3L3BH2", "B0HQJDHMJ2", "B0HCYWZX7H", "B0FSDY199X"];
  const visualWinterPicks = winterHeroAsins.flatMap(asin => picks.filter(p => p.url.includes("/dp/"+asin)));
  const seasonalPicks = [...new Map(visualWinterPicks.concat([/puffer/i,/coat/i,/sweater|cardigan|knit/i,/thermal/i].flatMap(pattern=>picks.find(p=>pattern.test(p.name)) ?? []),picks).map(p=>[p.url,p])).values()].slice(0,4);
  return (
    <main className="pb-20">
      <section className="shopping-hero mx-auto mt-4 max-w-[1260px]">
        <div className="shopping-hero-copy">
          <h1 className="text-primary">Women’s Fashion &amp; Beauty <em>Finds in India.</em></h1>
          <p className="mt-2 text-sm text-muted-foreground">SkinAndShade.shop is an independent Indian shopping guide. Compare winter wear, party outfits and skincare here; buy directly on Amazon India.</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <Link to="/fashion/$category" params={{category:"winter"}} className="shopping-button">Explore winter wear <ArrowRight size={16}/></Link>
            <Link to="/skincare" className="shopping-button shopping-secondary">Skincare <ArrowRight size={16}/></Link>
          </div>
        </div>
        <div className="shopping-hero-art"><img src="/winter-style-inspiration.jpg" alt="Illustrative winter outfit inspiration" fetchPriority="high" width={620} height={150} className="shopping-hero-image"/><span>Style inspiration</span></div>
      </section>
      <OccasionEdit />
      <section className="shopping-section" aria-labelledby="seasonal-heading">
        <div className="shopping-heading"><h2 id="seasonal-heading">Winter picks</h2><Link to="/fashion/$category" params={{category:"winter"}} className="shopping-more">View all →</Link></div>
        <AffiliateNotice compact />
        <ShoppingGrid>{seasonalPicks.map(p => <ShoppingPick key={p.url} {...p}/>)}</ShoppingGrid>
      </section>
      <section className="shopping-section" aria-labelledby="winter-guides">
        <div className="shopping-heading"><h2 id="winter-guides">Winter buying guides</h2><a href="/fashion#fashion-articles" className="shopping-more">All guides →</a></div>
        <div className="grid gap-3 md:grid-cols-3">{winterGuides.map(g => <Link key={g.slug} to="/guides/$slug" params={{slug:g.slug}} className="shopping-guide-link">{g.fashionPicks?.find(p=>p.image)?.image && <img src={g.fashionPicks.find(p=>p.image)?.image} alt="" width={96} height={96} loading="lazy"/>}<span>{g.title}<small>Read guide →</small></span></Link>)}</div>
      </section>
      <DealsBanner />
      <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-6" aria-labelledby="fashion-heading">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">Find your look</p><h2 id="fashion-heading" className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">What are you dressing for?</h2><p className="mt-3 max-w-2xl text-muted-foreground">A family function, a workday or a quiet weekend? Start with what feels right for you.</p></div><Link to="/fashion" className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4">See all fashion <ArrowRight size={16}/></Link></div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {fashion.map(c => <a key={c.title} href={c.href} className="group overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg"><div className="aspect-[3/4] overflow-hidden bg-[#f7eef0]"><img src={c.image} alt={c.title} loading="lazy" decoding="async" width={679} height={850} className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"/></div><div className="p-3"><h3 className="font-semibold text-primary">{c.title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{c.subtitle}</p></div></a>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-6" aria-labelledby="fashion-picks-heading">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">Outfit inspiration</p><h2 id="fashion-picks-heading" className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">A few pieces to start with</h2><p className="mt-3 max-w-2xl text-muted-foreground">You don't need to change your whole wardrobe. Sometimes one useful piece makes getting dressed easier.</p></div><Link to="/fashion" className="text-sm font-semibold text-primary underline underline-offset-4">Browse fashion collections</Link></div>
        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {[fashionPicks[4],fashionPicks[0],fashionPicks[3],fashionPicks[1],fashionPicks[2]].map(p => <article key={p.href} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"><a href={p.href} target="_blank" rel="sponsored noopener noreferrer" className="block aspect-[4/5] bg-[#f8eff1]"><img src={p.image} alt={p.name} loading="lazy" decoding="async" width={679} height={850} className="h-full w-full object-contain p-3"/></a><div className="flex flex-1 flex-col p-4"><span className="text-[11px] font-semibold uppercase tracking-wide text-primary">{p.category}</span><h3 className="mt-2 font-semibold leading-snug text-primary">{p.name}</h3><p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{p.note}</p><a href={p.href} target="_blank" rel="sponsored noopener noreferrer" className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-3 py-2 text-center text-xs font-semibold text-primary-foreground">View on Amazon ↗</a></div></article>)}
        </div>
      </section>

      <section className="mt-20 bg-[#f8eef0] py-16" aria-labelledby="beauty-heading">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">A little everyday care</p><h2 id="beauty-heading" className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">Skincare & everyday beauty essentials</h2><p className="mt-3 max-w-2xl text-muted-foreground">From a dry-skin day to a busy hair-wash morning, find the products and simple advice that fit your routine.</p></div><Link to="/guides" className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4">Explore beauty guides <ArrowRight size={16}/></Link></div>
          <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">
            {beautyCategories.map(c => <Link key={c.title} to={c.href} className="group overflow-hidden rounded-2xl bg-white p-4 shadow-sm transition-shadow hover:shadow-md"><div className="flex aspect-[5/4] items-center justify-center overflow-hidden rounded-xl bg-[#f9f0f1]"><img src={products.find(p => p.category === c.title && p.image)?.image ?? ""} alt={c.title + " product selection"} loading="lazy" decoding="async" width={640} height={640} className="h-full w-full object-contain p-3"/></div><h3 className="mt-4 text-lg font-semibold text-primary">{c.title}</h3><p className="mt-1 text-sm text-muted-foreground">{c.subtitle}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">Explore <ArrowRight size={14}/></span></Link>)}
          </div>
          <h3 className="mt-12 text-2xl font-semibold text-primary">Five everyday beauty essentials to compare</h3>
          <p className="mt-2 text-sm text-muted-foreground">A small selection from different routines, not a bestseller ranking. Check ingredients, sizes and current prices on Amazon.</p>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {beautyPicks.map(p => <article key={p.asin} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm"><a href={p.affiliateUrl ?? amazonUrl(p.asin)} target="_blank" rel="sponsored noopener noreferrer" className="aspect-[4/5] bg-white p-3"><img src={p.image} alt={p.title} loading="lazy" decoding="async" width={640} height={640} className="h-full w-full object-contain"/></a><div className="flex flex-1 flex-col p-4"><p className="text-xs font-semibold text-primary">{p.category}</p><h4 className="mt-2 text-sm font-semibold leading-6 text-primary">{p.brand} {p.title}</h4><p className="mt-2 flex-1 text-xs leading-5 text-muted-foreground">{p.bestFor}</p><a href={p.affiliateUrl ?? amazonUrl(p.asin)} target="_blank" rel="sponsored noopener noreferrer" className="mt-4 rounded-full border border-primary px-3 py-2 text-center text-xs font-semibold text-primary">View on Amazon ↗</a></div></article>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6" aria-labelledby="guides-heading">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">Good to know</p><h2 id="guides-heading" className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">Fashion & beauty buying guides</h2><p className="mt-3 max-w-2xl text-muted-foreground">Real questions deserve clear answers. These guides are here to make everyday choices feel easier.</p></div><Link to="/guides" className="text-sm font-semibold text-primary underline underline-offset-4">More beauty guides</Link></div>
        <div className="mt-7 grid gap-5 md:grid-cols-3">{[...recentStories,...stories].map(s => <a key={s.href} href={s.href} className="group rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-lg"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary"><BookOpen size={15}/>{s.tag}</div><h3 className="mt-4 text-xl font-semibold leading-snug text-primary">{s.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{s.intro}</p><span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">Read the guide <ArrowRight size={16}/></span></a>)}</div>
      </section>

      <section className="mx-auto max-w-6xl px-5 sm:px-6"><p className="mb-6 text-sm leading-7 text-muted-foreground">Some mornings, choosing what to wear takes longer than getting ready. On others, your skin feels dry or your hair has a mind of its own. SkinAndShade brings everyday fashion ideas and beauty essentials together, so you can start with what you actually need. Browse kurta sets for family gatherings, comfortable office wear, casual outfits for weekends and winter wear for women. In beauty, explore skincare, hair care, fragrance and personal-care options without feeling that you need to buy everything at once. Our guides explain common questions in simple language, from choosing a moisturiser to building an outfit around clothes you already own. We share product details and styling ideas to help you compare options, not promises that every item will work for everyone. When something catches your eye, open its Amazon listing to check the current price, size, ingredients, seller and reviews before you decide.</p><div className="grid gap-6 rounded-3xl border border-border bg-card p-7 sm:grid-cols-[auto_1fr] sm:p-9"><Heart className="h-8 w-8 text-accent"/><div><h2 className="text-2xl font-semibold text-primary">A thoughtful way to shop</h2><p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">We bring outfit ideas, product information and simple buying tips together so you can choose what works for you. Prices, sizes and availability may change. Always check the latest details with the seller before ordering.</p><Link to="/editorial-policy" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4">How we choose what to share <ArrowRight size={15}/></Link></div></div></section>
    </main>
  );
}

