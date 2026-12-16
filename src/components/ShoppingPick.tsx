import { useState, type ReactNode } from "react";

export function ShoppingGrid({children}: {children: ReactNode}) {
  return <div className="shopping-grid">{children}</div>;
}
export function ShoppingPick({name, benefit, check, url, image, headingLevel = 3}: {name: string; benefit: string; check?: string; url: string; image?: string; headingLevel?: 3 | 4}) {
  const [failed,setFailed]=useState(false);
  const H = headingLevel === 4 ? "h4" : "h3";
  return <article className="shopping-pick">
    <div className="shopping-photo">{image && !failed ? <img src={image} alt={name} loading="lazy" decoding="async" width={679} height={679} referrerPolicy="no-referrer" onError={()=>setFailed(true)}/> : <span>View product photos on Amazon</span>}</div>
    <div className="shopping-card-copy"><H>{name}</H><p>{benefit.split(/(?<=\.)\s+/)[0]}</p>
    <a className="shopping-button shopping-buy" href={url} target="_blank" rel="sponsored noopener noreferrer" aria-label={`Check ${name} price on Amazon (opens in a new tab)`}>Check Amazon price ↗</a>
    {(check || benefit.includes(". ")) && <details className="shopping-details"><summary>Product details</summary><p>{benefit}</p>{check && <p>{check}</p>}</details>}</div>
  </article>;
}
