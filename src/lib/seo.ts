export const SITE_URL = "https://skinandshade.shop";
export const SITE_NAME = "SkinAndShade";
export const pageUrl = (path: string) => `${SITE_URL}${path === "/" ? "/" : path.replace(/\/$/, "")}`;

export type SearchImage = { url: string; alt: string; width: number; height: number };

export function preferredImageMeta(image: SearchImage) {
  return [
    { property: "og:image", content: image.url },
    { property: "og:image:width", content: String(image.width) },
    { property: "og:image:height", content: String(image.height) },
    { property: "og:image:alt", content: image.alt },
    { name: "twitter:image", content: image.url },
    { name: "twitter:image:alt", content: image.alt },
    { name: "robots", content: "max-image-preview:large" },
  ];
}

export function collectionImageSchema(path: string, name: string, image: SearchImage) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl(path)}#webpage`,
    url: pageUrl(path),
    name,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    primaryImageOfPage: {
      "@type": "ImageObject", url: image.url, contentUrl: image.url,
      width: image.width, height: image.height, caption: image.alt,
    },
  };
}

export function pageHead(path: string, title: string, description: string, type = "website", preview?: SearchImage) {
  const fullTitle = title.toLowerCase().includes(SITE_NAME.toLowerCase()) ? title : `${title} — ${SITE_NAME}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: pageUrl(path) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      ...(preview ? preferredImageMeta(preview) : []),
    ],
    links: [{ rel: "canonical", href: pageUrl(path) }],
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.name, item: pageUrl(item.path),
    })),
  };
}

export const jsonLd = (data: unknown) => ({
  type: "application/ld+json",
  children: JSON.stringify(data).replace(/</g, "\\u003c"),
});