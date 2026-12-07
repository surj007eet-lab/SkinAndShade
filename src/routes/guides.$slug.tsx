import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { guides } from "@/data/guides";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { AffiliateNotice } from "@/components/AffiliateNotice";
import { breadcrumbSchema, jsonLd, pageHead, pageUrl, SITE_URL } from "@/lib/seo";
import editorialImage from "@/assets/skincare-editorial.jpg";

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
  return <main id="main-content" className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-primary"><Link to="/">Home</Link><span aria-hidden>/</span><Link to={guide.kind === "fashion" ? "/fashion" : "/guides"}>{guide.kind === "fashion" ? "Fashion" : "Beauty guides"}</Link><span aria-hidden>/</span><span className="text-muted-foreground">{guide.title}</span></nav>
    <article>
      <p className="mt-8 text-xs text-muted-foreground">Editorially updated <time dateTime={guide.updated}>{new Date(guide.updated + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</time> · {guide.readTime} · Not personally tested</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight text-primary sm:text-5xl">{guide.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{guide.excerpt}</p>
      <div className="mt-5"><AffiliateNotice /></div>
      {!guide.fashionPicks && guide.updated !== "2026-11-04" && <figure className="mt-8"><img src={editorialImage} width={1536} height={1024} loading="lazy" alt="Unbranded cleanser bottle, moisturizer jar and sunscreen tube on a blush surface" className="aspect-[3/2] w-full rounded-lg object-cover"/><figcaption className="mt-2 text-xs text-muted-foreground">Illustrative image, not a photograph of the products listed below.</figcaption></figure>}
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
      <div className="mt-10 max-w-3xl space-y-9">
        {guide.blocks.map((block, i) => {
          const inlinePick = guide.slug === "winter-office-outfits-for-women-india" && block.heading ? guide.fashionPicks?.[Number(block.heading.match(/^([1-5])\.\s/)?.[1] ?? 0) - 1] : guide.slug === "16-winter-jackets-coats-for-women" && block.heading ? guide.fashionPicks?.find(p => block.heading?.replace(/^\d+\.\s*/, "") === p.name) : undefined;
          const headingId = block.heading?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          return (
            <section key={i} aria-labelledby={headingId}>
              {block.heading && <h2 id={headingId} className="mb-3 scroll-mt-24 text-2xl font-semibold leading-snug text-foreground sm:text-3xl">{block.heading}</h2>}
              <p className="text-[15px] leading-8 text-muted-foreground">{block.body}</p>
              {inlinePick?.image && <img src={inlinePick.image} alt={inlinePick.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="mt-4 max-h-96 w-full rounded-xl bg-white object-contain" />}
              {inlinePick && <a href={inlinePick.url} target="_blank" rel="sponsored noopener noreferrer" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Check price on Amazon ↗</a>}
            </section>
          );
        })}
      </div>
      {guide.fashionPicks && <section className="mt-12" aria-label="Fashion products to compare">
        <h2 className="text-2xl font-semibold text-primary">Products to compare</h2>
        <p className="mt-3 text-sm text-muted-foreground">These are optional examples, not personally tested picks. Check the current product details and price on Amazon before ordering.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {guide.fashionPicks.map(p => <article key={p.url} className="rounded-2xl border border-border bg-card p-6">
            {p.image && <img src={p.image} alt={p.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" width={679} height={679} className="mb-5 aspect-square w-full rounded-xl bg-white object-contain" />}
            <h3 className="text-lg font-semibold text-primary">{p.name}</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground"><strong className="text-foreground">Why consider it:</strong> {p.benefit}</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground"><strong className="text-foreground">Before buying:</strong> {p.check}</p>
            <a href={p.url} target="_blank" rel="sponsored noopener noreferrer" className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Check price on Amazon ↗</a>
          </article>)}
        </div>
      </section>}
      {!guide.fashionPicks && <section className="mt-12"><h2 className="text-2xl font-semibold text-primary">Catalogue options for this guide</h2><p className="mt-3 text-sm text-muted-foreground">Listed specifications have not been independently reverified. No current prices, test scores or treatment results are claimed.</p><div className="mt-4"><AffiliateNotice /></div><div className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-2">{guide.productAsins.map(asin => { const p = products.find(p => p.asin === asin); return p ? <ProductCard key={asin} product={p}/> : null; })}</div></section>}
      {!guide.fashionPicks && guide.sources.length > 0 && <section className="mt-12"><h2 className="text-2xl font-semibold text-primary">Sources and scope</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Sources support general skincare and sun-safety advice, not these products' efficacy. This is buying information, not medical advice. No personal testing or clinical review is claimed.</p><ul className="mt-4 space-y-3">{guide.sources.map(s => <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="text-primary underline">{s.title} <span className="text-xs">(external source)</span></a></li>)}</ul><p className="mt-4"><Link to="/editorial-policy" className="text-primary underline">Our editorial policy</Link> · <Link to="/editorial-policy" className="text-primary underline">Report a correction</Link></p></section>}
    </article>
    <section className="mt-12"><h2 className="text-2xl font-semibold text-primary">Continue reading</h2><ul className="mt-4 space-y-3">{guide.related.map(slug => { const related = guides.find(g => g.slug === slug); return related ? <li key={slug}><Link to="/guides/$slug" params={{slug}} className="text-primary underline">{related.title}</Link></li> : null; })}</ul>{guide.kind === "fashion" ? <p className="mt-5"><Link to="/fashion" className="text-primary underline">Explore fashion collections</Link> · <Link to="/fashion/ethnic" className="text-primary underline">Ethnic wear</Link> · <Link to="/fashion/western" className="text-primary underline">Western wear</Link></p> : <p className="mt-5"><Link to="/skincare" className="text-primary underline">Skincare</Link> · <Link to="/sunscreen" className="text-primary underline">Sunscreen</Link> · <Link to="/serums" className="text-primary underline">Serums</Link> · <Link to="/moisturizers" className="text-primary underline">Moisturizers</Link></p>}</section>
  </main>;
}
