import { useState, type ReactNode } from "react";

export function ShoppingGrid({children}: {children: ReactNode}) {
  return <div className="shopping-grid">{children}</div>;
}
export function ShoppingPick({id, name, benefit, check, url, image, bestFor, topPick, fabric, fit, drawback, styleTip, headingLevel = 3}: {id?: string; name: string; benefit: string; check?: string; url: string; image?: string; bestFor?: string; topPick?: boolean; fabric?: string | undefined; fit?: string | undefined; drawback?: string | undefined; styleTip?: string; headingLevel?: 3 | 4}) {
  const [failed,setFailed]=useState(false);
  const H = headingLevel === 4 ? "h4" : "h3";
  return <article id={id} className="shopping-pick scroll-mt-24">
    {image && !failed && <div className="shopping-photo"><img src={image} alt={name} loading="lazy" decoding="async" width={679} height={679} referrerPolicy="no-referrer" onError={()=>setFailed(true)}/></div>}
    <div className="shopping-card-copy">
    {topPick && <p className="text-xs font-semibold text-primary">SkinAndShade top pick</p>}
    <H>{name}</H>
    {bestFor && <p><strong>Best for:</strong> {bestFor}</p>}
    <p>{benefit}</p>
    {(!image || failed) && <p className="text-xs text-muted-foreground">View product photos on Amazon</p>}
    {drawback && <p><strong>Trade-off:</strong> {drawback}</p>}
    <a className="shopping-button shopping-buy" href={url} target="_blank" rel="sponsored noopener noreferrer" aria-label={`Check ${name} price on Amazon (opens in a new tab)`}>Check Amazon price ↗</a>
    {(check || styleTip || fabric || fit) && <details className="shopping-details"><summary>Fit, fabric &amp; styling</summary>
      {fabric && <p><strong>Fabric:</strong> {fabric}</p>}
      {fit && <p><strong>Fit tip:</strong> {fit}</p>}
      {styleTip && <p><strong>Style tip:</strong> {styleTip}</p>}
      {check && <p><strong>Before ordering:</strong> {check}</p>}
    </details>}</div>
  </article>;
}
