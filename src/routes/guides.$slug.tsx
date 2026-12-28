import { featuredVisualSort, listingAsin } from "@/data/visual-merchandising";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { guides } from "@/data/guides";
import { products } from "@/data/products";
import { ShoppingGrid, ShoppingPick } from "@/components/ShoppingPick";
import { ProductCard } from "@/components/ProductCard";
import { AffiliateNotice } from "@/components/AffiliateNotice";
import { breadcrumbSchema, jsonLd, pageHead, pageUrl, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/guides/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => { const guide = guides.find(g => g.slug === params.slug); if (!guide) throw notFound(); return guide; },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { ...pageHead(`/guides/${params.slug}`, "Guide unavailable", "This guide is unavailable."), meta: [...pageHead(`/guides/${params.slug}`, "Guide unavailable", "This guide is unavailable.").meta, { name: "robots", content: "noindex" }] };
    return { ...pageHead(`/guides/${params.slug}`, loaderData.title, loaderData.excerpt, "article"), scripts: [
      jsonLd({ "@context": "https://schema.org", "@type": "Article", headline: loaderData.title, description: loaderData.excerpt, dateModified: loaderData.updated, publisher: { "@type": "Organization", name: "SkinAndShade", "@id": `${SITE_URL}/#organization` }, mainEntityOfPage: pageUrl(`/guides/${params.slug}`) }),
      jsonLd(breadcrumbSchema([{ name: "Home", path: "/" }, { name: loaderData.kind === "fashion" ? "Fashion" : "Beauty guides", path: loaderData.kind === "fashion" ? "/fashion" : "/guides" }, { name: loaderData.title, path: `/guides/${params.slug}` }])),
    ] };
  },
  component: GuidePage,
});
function GuidePage() {
  const guide = Route.useLoaderData();
  const fashionPicks = featuredVisualSort([...new Map((guide.fashionPicks ?? []).map(p => [p.url, p])).values()], p=>listingAsin(p.url), guide.slug);
  const asins = [...new Set([...guide.productAsins, ...guide.blocks.flatMap(block => block.productAsin ? [block.productAsin] : [])])];
  const catalogue = featuredVisualSort(asins.flatMap(asin => products.filter(p => p.asin === asin)),p=>p.asin,guide.slug);
  const fullCompare = guide.slug === "dry-lips-everyday-care" || fashionPicks.some(p => p.topPick);
  const topCount = fullCompare ? Math.max(fashionPicks.length, catalogue.length) : 4;
  const hasPicks = fashionPicks.length > 0 || catalogue.length > 0;
  const inlinePicks = guide.inlineFashionPicks || guide.inlineProductPicks;
  const hasMore = (fashionPicks.length || catalogue.length) > topCount;
  return <main id="main-content" className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-primary"><Link to="/">Home</Link><span aria-hidden>/</span>{guide.kind === "fashion" ? <Link to="/fashion" hash="fashion-articles">Fashion articles</Link> : <Link to="/guides">Beauty guides</Link>}<span aria-hidden>/</span><span className="text-muted-foreground">{guide.title}</span></nav>
    <article>
      <p className="mt-4 text-xs text-muted-foreground">Editorially updated <time dateTime={guide.updated}>{new Date(guide.updated + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</time> · {guide.readTime}</p>
      <h1 className="mt-3 text-2xl font-semibold leading-tight text-primary sm:text-4xl">{guide.title}</h1>
      <p className="mt-2 text-sm leading-relaxed sm:text-base text-muted-foreground">{guide.excerpt}</p>
      {guide.slug === "new-years-eve-party-outfits-women-india-2027" && <aside className="mt-5 max-w-3xl rounded-2xl border border-border bg-card p-4 sm:p-5" aria-labelledby="already-have-an-outfit">
        <h2 id="already-have-an-outfit" className="text-lg font-semibold text-primary">Already have an outfit?</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">For an indoor dinner, add a <a href="#7-cosy-winter-gathering-acrylic-cardigan" className="font-semibold text-primary underline">removable cardigan</a>. For a family countdown, dress up a plain kurta with an <a href="#8-ethnic-dinner-embroidered-shawl" className="font-semibold text-primary underline">embroidered wrap</a>. Heading outside? Try <a href="#6-rooftop-countdown-thermal-fleece-leggings" className="font-semibold text-primary underline">fleece leggings</a> under your outfit and check that your shoes still fit.</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Check the estimated arrival for your exact size and PIN code before buying. If it won't arrive by 31 December, restyle what you already own.</p>
        <Link to="/guides/$slug" params={{slug: "new-year-dinner-outfits-women-india-2027"}} className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">Four no-sequin outfits for dinner or a house party →</Link>
      </aside>}
      {inlinePicks && hasPicks && <div className="mt-5"><AffiliateNotice compact /></div>}
      {hasPicks && !inlinePicks && <section className="mt-5" aria-labelledby="quick-picks">
        <h2 id="quick-picks" className="text-2xl font-semibold text-primary">Products at a glance</h2>
        {guide.shopperPrompt && <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{guide.shopperPrompt}</p>}
        <AffiliateNotice compact />
        <ShoppingGrid>{fashionPicks.length ? fashionPicks.slice(0, topCount).map(p => <ShoppingPick key={p.url} {...p}/>) : catalogue.slice(0, topCount).map(p => <ProductCard key={p.asin} product={p}/>)}</ShoppingGrid>
        {hasMore && <a href="#more-picks" className="shopping-more mr-3">See {((fashionPicks.length || catalogue.length) - topCount)} more picks ↓</a>}
        <a href="#guide-details" className="shopping-more">Read the buying guide ↓</a>
      </section>}
      {guide.blocks.some(block => block.heading) && (
        <nav aria-label="On this page" className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">On this page</h2>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {guide.blocks.map((block) => block.heading ? (
              <li key={block.heading}>
                <a href={`#${block.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} className="text-sm leading-relaxed text-muted-foreground underline decoration-border underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">
                  {block.heading}
                </a>
              </li>
            ) : null)}
          </ol>
        </nav>
      )}
      <div id="guide-details" className="mt-10 max-w-3xl space-y-9 scroll-mt-24">
        {guide.blocks.map((block, i) => {
          const headingId = block.heading?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const inlinePick = guide.inlineFashionPicks && block.fashionPickAsin ? fashionPicks.find(p => listingAsin(p.url) === block.fashionPickAsin) : undefined;
          const inlineProduct = guide.inlineProductPicks && block.productAsin ? catalogue.find(p => p.asin === block.productAsin) : undefined;
          return (
            <section key={i} aria-labelledby={headingId}>
              {block.heading && <h2 id={headingId} className="mb-3 scroll-mt-24 text-2xl font-semibold leading-snug text-foreground sm:text-3xl">{block.heading}</h2>}
              <p className="text-[15px] leading-8 text-muted-foreground">{block.body}</p>
              {inlineProduct && <div className="mt-4 max-w-sm"><ProductCard product={inlineProduct} /></div>}
              {inlinePick && <div className="mt-4 max-w-sm">
                {inlinePick.image && <img src={inlinePick.image} alt={inlinePick.name} loading="lazy" decoding="async" width={679} height={679} referrerPolicy="no-referrer" className="aspect-square w-full rounded-xl border border-border bg-white object-contain" />}
                <a className="shopping-button shopping-buy mt-3 inline-flex" href={inlinePick.url} target="_blank" rel="sponsored noopener noreferrer" aria-label={`View ${inlinePick.name} on Amazon (opens in a new tab)`}>View on Amazon ↗</a>
              </div>}
            </section>
          );
        })}
      </div>
      {hasMore && !inlinePicks && <section id="more-picks" className="mt-12 scroll-mt-24" aria-label="More products to compare">
        <h2 className="text-2xl font-semibold text-primary">More products to compare</h2>
        <AffiliateNotice compact />
        <div className="mt-6 grid items-stretch gap-5 sm:grid-cols-2">
          {fashionPicks.length ? fashionPicks.slice(topCount).map(p => <ShoppingPick key={p.url} {...p}/>) : catalogue.slice(topCount).map(p => <ProductCard key={p.asin} product={p}/>)}
        </div>
      </section>}
      {(!guide.fashionPicks || guide.slug === "womens-fashion-accessories-india-everyday-style") && guide.sources.length > 0 && <section className="mt-12"><h2 className="text-2xl font-semibold text-primary">Sources and scope</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{guide.kind === "fashion" ? "Sources support styling context. Check the exact product listing for current details." : "Sources support general skincare and sun-safety advice, not these products' efficacy. This is buying information, not medical advice."}</p><ul className="mt-4 space-y-3">{guide.sources.map(s => <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="text-primary underline">{s.title} <span className="text-xs">(external source)</span></a></li>)}</ul><p className="mt-4"><Link to="/editorial-policy" className="text-primary underline">Our editorial policy</Link> · <Link to="/editorial-policy" className="text-primary underline">Report a correction</Link></p></section>}
    </article>
    <section className="mt-12"><h2 className="text-2xl font-semibold text-primary">Continue reading</h2><ul className="mt-4 space-y-3">{guide.related.map(slug => { const related = guides.find(g => g.slug === slug); return related ? <li key={slug}><Link to="/guides/$slug" params={{slug}} className="text-primary underline">{related.title}</Link></li> : null; })}</ul>{guide.kind === "fashion" ? <p className="mt-5"><Link to="/fashion" className="text-primary underline">Explore fashion collections</Link> · <Link to="/fashion/ethnic" className="text-primary underline">Ethnic wear</Link> · <Link to="/fashion/western" className="text-primary underline">Western wear</Link></p> : <p className="mt-5"><Link to="/skincare" className="text-primary underline">Skincare</Link> · <Link to="/sunscreen" className="text-primary underline">Sunscreen</Link> · <Link to="/serums" className="text-primary underline">Serums</Link> · <Link to="/moisturizers" className="text-primary underline">Moisturizers</Link></p>}</section>
  </main>;
}


