import { amazonUrl, type Product } from "@/data/products";
import { Button } from "@/components/ui/button";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-2 sm:p-3">
      <div className="aspect-square overflow-hidden rounded-xl bg-secondary">
        {product.image ? (
          <img src={product.image} alt={`${product.brand} ${product.title}`} loading="lazy" decoding="async" width={640} height={640} sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw" className="h-full w-full object-contain p-1 sm:p-2 transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">Product image not available</div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-primary">{product.brand}</span>
        <span className="text-xs text-muted-foreground">{product.category}</span>
      </div>
      <h3 className="mt-2 break-words text-sm leading-snug text-card-foreground sm:text-base">{product.title}</h3>
      <p className="mt-1 mb-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">{product.bestFor}</p>
      <Button asChild className="mt-auto min-h-11 w-full rounded-md px-2 py-2 h-auto whitespace-normal">
        <a href={product.affiliateUrl ?? amazonUrl(product.asin)} target="_blank" rel="sponsored noopener noreferrer" aria-label={`View ${product.brand} ${product.title} on Amazon (opens in a new tab)`}>Check Amazon price ↗</a>
      </Button>
      <details className="shopping-details"><summary>Product details</summary>
        <p>{product.description}</p><p><strong>Style tip:</strong> {product.styleTip}</p><p><strong>Why consider it:</strong> {product.whyConsider}</p>
      </details>
    </article>
  );
}

