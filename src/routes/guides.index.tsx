import { Link, createFileRoute } from "@tanstack/react-router";
import { guideListingDate, guidesNewestFirst } from "@/data/guides";

export const Route = createFileRoute("/guides/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Skincare & Beauty Buying Guides India | SkinAndShade" },
      { name: "description", content: "Explore skincare and beauty buying guides in India, from dry skin routines and affordable skincare to sunscreen and face serum comparisons." },
      { property: "og:title", content: "Skincare & Beauty Buying Guides India | SkinAndShade" },
      { property: "og:description", content: "Explore skincare and beauty buying guides in India, from dry skin routines and affordable skincare to sunscreen and face serum comparisons." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://skinandshade.shop/guides" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://skinandshade.shop/guides" }],
  }),
  component: GuidesPage,
});

function GuidesPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Guides</p>
      <h1 className="mt-4 text-4xl font-semibold text-primary sm:text-5xl">
        Beauty guides for everyday skin and hair concerns
      </h1>
      <p className="mt-4 text-muted-foreground">
        Dry skin, oily skin, frizzy hair or dry lips? Start with a simple explanation, practical steps and optional products to compare. Fashion articles are in our <Link to="/fashion" hash="fashion-articles" className="text-primary underline underline-offset-4">Fashion section</Link>.
      </p>

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {guidesNewestFirst("beauty").map((g) => (
          <li key={g.slug}>
            <Link
              to="/guides/$slug"
              params={{ slug: g.slug }}
              className="block rounded-2xl border border-border bg-card p-4 h-full transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring"
            >
              <p className="text-xs text-muted-foreground">
                {g.published ? "Published" : "Updated"} <time dateTime={guideListingDate(g)}>{new Date(guideListingDate(g) + "T00:00:00").toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}</time>{" "}
                · {g.readTime}
              </p>
              <h2 className="mt-2 text-xl font-semibold leading-snug text-card-foreground">
                {g.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{g.excerpt}</p>
              <span className="mt-4 inline-block border-b border-primary pb-0.5 text-sm font-medium text-primary">
                Read the guide →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

