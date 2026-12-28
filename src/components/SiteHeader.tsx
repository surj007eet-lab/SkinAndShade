import { Link } from "@tanstack/react-router";
import { ChevronDown, Moon, Sun, Menu, Search, X } from "lucide-react";
import { guides } from "@/data/guides";
import { collections } from "@/data/collections";
import { products } from "@/data/products";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
] as const;

export const CATEGORY_NAV = [
  { to: "/skincare", label: "Skincare" },
  { to: "/haircare", label: "Hair Care" },
  { to: "/fragrance", label: "Fragrance" },
  { to: "/bath-body", label: "Beauty & Personal Care" },
] as const;

export function SiteHeader() {
  const [dark, setDark] = useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [searchOpen,setSearchOpen]=useState(false);
  const [query,setQuery]=useState("");
  const searchRef=useRef<HTMLInputElement>(null);
  const results = query.trim() ? [
    {name:"Deals & seasonal offers",text:"sale discounts offers Amazon fashion beauty",href:"/deals",type:"Page"},
    ...collections.map(c=>({name:c.title, text:c.description, href:"/"+c.slug, type:"Collection"})),
    ...["winter","formal","everyday","ethnic","western","accessories"].map(c=>({name:c+" fashion",text:c==="winter"?"jackets coats sweater thermals office wear":"",href:"/fashion/"+c,type:"Collection"})),
    ...guides.map(g=>({name:g.title,text:g.excerpt,href:"/guides/"+g.slug,type:"Guide"})),
    ...products.flatMap(p=>{const c=collections.find(c=>c.matches(p));return c?[{name:p.brand+" "+p.title,text:p.bestFor,href:"/"+c.slug,type:"Product in "+c.title}]:[]}),
    ...guides.flatMap(g=>(g.fashionPicks??[]).map(p=>({name:p.name,text:p.benefit,href:"/guides/"+g.slug,type:"Product in guide"})))
  ].filter(p=>(p.name+" "+p.text).toLowerCase().includes(query.trim().toLowerCase())).slice(0,12) : [];
  useEffect(()=>{if(searchOpen)searchRef.current?.focus()},[searchOpen]);
  const fashionMenu = useRef<HTMLDetailsElement>(null);
  const beautyMenu = useRef<HTMLDetailsElement>(null);
  const guidesMenu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const closeOnOutside = (event: PointerEvent) => {
      if (!fashionMenu.current?.contains(event.target as Node)) fashionMenu.current?.removeAttribute("open");
      if (!beautyMenu.current?.contains(event.target as Node)) beautyMenu.current?.removeAttribute("open");
      if (!guidesMenu.current?.contains(event.target as Node)) guidesMenu.current?.removeAttribute("open");
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false); setSearchOpen(false);
        fashionMenu.current?.removeAttribute("open");
        beautyMenu.current?.removeAttribute("open");
        guidesMenu.current?.removeAttribute("open");
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private mode */
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="shopping-header mx-auto max-w-[1260px] px-4 sm:px-6">
        <button className="shopping-mobile-menu" aria-label={mobileOpen?"Close menu":"Open menu"} aria-expanded={mobileOpen} onClick={()=>{setMobileOpen(v=>!v);setSearchOpen(false)}}>{mobileOpen?<X size={22}/>:<Menu size={22}/>}</button>
        <Link to="/" className="font-display text-2xl font-semibold tracking-tight text-primary">
          Skin<span className="italic text-accent">And</span>Shade
        </Link>
        <nav className={`shopping-nav ${mobileOpen?"shopping-nav-open":""}`} aria-label="Main" onClick={e=>{if((e.target as HTMLElement).closest("a"))setMobileOpen(false)}}>
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
              activeProps={{ className: "bg-secondary text-secondary-foreground" }}
            >
              {item.label}
            </Link>
          ))}
          <details ref={guidesMenu} onToggle={(e) => { if (e.currentTarget.open) { fashionMenu.current?.removeAttribute("open"); beautyMenu.current?.removeAttribute("open"); } }} className="group relative shrink-0">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              Guides <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
              <li><Link to="/guides" onClick={() => guidesMenu.current?.removeAttribute("open")} className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary">Beauty Guides</Link></li>
              <li><a href="/fashion#fashion-articles" onClick={() => guidesMenu.current?.removeAttribute("open")} className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary">Fashion Guides</a></li>
            </ul>
          </details>
          <details ref={fashionMenu} onToggle={(e) => { if (e.currentTarget.open) { beautyMenu.current?.removeAttribute("open"); guidesMenu.current?.removeAttribute("open"); } }} className="group relative shrink-0">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              Fashion <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
              {[
                { id: "ethnic", label: "Ethnic Wear" },
                { id: "western", label: "Western Wear" },
                { id: "everyday", label: "Everyday Fashion" },
                { id: "formal", label: "Formal Wear" },
                { id: "winter", label: "Winter Wear" },
                { id: "accessories", label: "Accessories" },
              ].map((item) => (
                <li key={item.id}>
                  <a href={item.id === "fashion-articles" ? "/fashion#fashion-articles" : item.id === "western" ? "/fashion/western" : item.id === "ethnic" ? "/fashion/ethnic" : `/fashion/${item.id}`} onClick={(e) => (e.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open")} className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">{item.label}</a>
                </li>
              ))}
            </ul>
          </details>
          <details ref={beautyMenu} onToggle={(e) => { if (e.currentTarget.open) { fashionMenu.current?.removeAttribute("open"); guidesMenu.current?.removeAttribute("open"); } }} className="group relative shrink-0">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              Beauty <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
              {CATEGORY_NAV.map((c) => (
                <li key={c.to}>
                  <Link
                    to={c.to}
                    onClick={(e) => (e.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open")}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
                    activeProps={{ className: "bg-secondary text-secondary-foreground" }}
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
          <Link to="/fashion/$category" params={{category:"winter"}} className="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">Winter wear</Link>
          <Link to="/deals" activeOptions={{ exact: true }} activeProps={{ className: "bg-secondary" }} className="shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">Deals</Link>
          <button
            type="button"
            onClick={toggle}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-1 shrink-0 rounded-full border border-border p-2 text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
        <button className="shopping-search-toggle" aria-label={searchOpen?"Close search":"Search products and guides"} aria-expanded={searchOpen} onClick={()=>{setSearchOpen(v=>!v);setMobileOpen(false)}}><Search size={19}/><span>Search products and guides</span></button>
      </div>
      {searchOpen && <div className="shopping-search-panel"><label htmlFor="site-search" className="sr-only">Search products and guides</label><input id="site-search" ref={searchRef} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products, brands and guides" className="w-full min-h-11 rounded-lg border border-border bg-background px-3"/><div role="status" className="text-sm text-muted-foreground my-2">{query.trim()?results.length?"Matching products and pages":"No matches. Try another term.":"Try jackets, moisturizers or office wear."}</div><ul>{results.map((r,i)=><li key={r.href+r.name+i}><a href={r.href} className="block rounded p-2 hover:bg-secondary" onClick={()=>{setSearchOpen(false);setQuery("")}}>{r.name}<small className="block text-muted-foreground">{r.type}</small></a></li>)}</ul></div>}
    </header>
  );
}

