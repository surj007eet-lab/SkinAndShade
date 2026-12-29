import { createFileRoute } from "@tanstack/react-router";
import { CollectionPage } from "@/components/CollectionPage";
import { collections, collectionProducts } from "@/data/collections";
import { pageHead, jsonLd, breadcrumbSchema, collectionImageSchema } from "@/lib/seo";
export const Route = createFileRoute("/skincare")({
  staticData: { sitemap: true },
  head: () => {
    const collection = collections.find(c => c.slug === "skincare");
    const featured = collection && collectionProducts(collection).find(p => p.asin === "B07HQDXKW2");
    const preview = featured?.image ? {
      url: featured.image, alt: "CeraVe moisturizing cream for dry to very dry skin, 177ml",
      width: 1500, height: 1500,
    } : undefined;
    const title = collection?.title ?? "Beauty products";
    return {
      ...pageHead("/skincare", title, collection?.description ?? "Beauty catalogue options from SkinAndShade.", "website", preview),
      scripts: [
        jsonLd(breadcrumbSchema([{name: "Home", path: "/"}, {name: title, path: "/skincare"}])),
        ...(preview ? [jsonLd(collectionImageSchema("/skincare", title, preview))] : []),
      ],
    };
  },
  component: () => <CollectionPage slug="skincare" />,
});
