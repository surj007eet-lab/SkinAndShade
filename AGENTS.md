<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Product catalogue lives in `src/data/products.ts` (typed array, not JSON) because each entry carries curated copy (description, whyPicked, bestFor) alongside scraped fields; guides live in `src/data/guides.ts` as structured blocks.
- List + detail pairs use sibling routes (`guides.index.tsx` + `guides.$slug.tsx`), never a parent route with page content — a parent without `<Outlet />` hides the child.
- Header, footer and the dark-mode toggle live in `src/routes/__root.tsx` via `SiteHeader`/`SiteFooter` so every page shares them.
- Sitemap is router-derived: every route sets staticData.sitemap; guide pages are added from src/data/guides.ts in src/routes/sitemap[.]xml.ts — keeps the sitemap in sync without a manual list.

- Before adding products to any shopping collection, check existing listings across the catalogue and category routes for duplicate ASINs, affiliate URLs, normalized Amazon image IDs (ignore image resizing suffixes and query strings), and visually identical products or variants. Do not add repeated product cards even when ASINs differ; retain the existing listing and select a distinct product. Guide references to catalogue products are allowed.

## Product Bank: three-link intake (owner-approved)
- The existing Google Sheets Product Bank, tab `Products`, is the primary intake for new products; use the configured `GOOGLE_SHEET_ID` and service account. Do not ask the owner to retype product links already in the sheet.
- Owner input only: column G (Product link) accepts a full Amazon India product URL; column H (Affiliate Link) accepts the owner's Amazon affiliate URL; column I (Image URL) accepts the exact direct product image URL. Column B (ASIN) is derived from the product link. Resolve by header name rather than outdated column positions. All other fields may be blank. Blank Status means Pending.
- Resolve ASIN from the product URL, verify product identity and image match; enrich Product Name, Brand, Category, Subcategory, and Product Description from verified product facts. Preserve supplied affiliate and image links. Do not invent missing specs, prices, ratings, personal testing or bestseller ranks. If verification fails, retain the row for review; don't publish guesses.
- Check ASIN, affiliate URL, image and visually identical variants against the existing catalogue and other pending rows; reuse existing products rather than creating duplicates. Group distinct relevant products into useful India-focused SEO guides; avoid repeating existing search intents. Retain real product photos and affiliate disclosure; omit generic guide illustrations and repetitive testing labels.
- After confirmed live publication, record actual Status, Published Date and Website URL; never mark a draft, preview or unverified deployment Published. Prepare product-specific Pinterest title, description and creative direction, and promote via existing approved channels only. Do not publish a Pinterest Sandbox trial as a live Pin. Continue existing article rotation when the product sheet is empty. No new subscriptions or paid ads.

- Social campaigns for new or expanded guides must feature the newly added products by accurate brand/name and practical use, not just repeat generic article captions. Keep an explicit campaign revision in state to avoid repeat promotion of the same update. Do not present stock visuals as actual product photos. Use supplied product images for promotional assets only where authorized by the image/license terms. Use seasonal search-intent keywords; verify trends and metrics before claiming measured demand.

## Website tracking
- Keep owner inputs G/H/I unchanged. Use the Website Affiliate Link column N for website publication after confirming its ASIN matches G and its tag is skinandshadeweb-21. Generate https://www.amazon.in/dp/ASIN?tag=skinandshadeweb-21 from the verified product ASIN if needed. Never copy a legacy short link into a new website entry. Preserve the original link in H. Use website URLs with source-specific UTM parameters for promotional posts.

## Amazon Deals and price-display policy (owner-approved)
- Never display product prices on SkinAndShade, even after obtaining Amazon API access. Do not scrape Amazon offers, publish monetary discount amounts or coupon codes, or use price-bearing/unapproved promotional graphics. Product percentage savings may come only from the Creators API server-side verified offer integration, with a known reference basis, freshness and eligibility checks; no guessed or manually calculated percentages.
- The Deals hub links to the Amazon-maintained offers pages and existing SkinAndShade collections; it must not claim a product is discounted without authorized confirmation. Maintain seasonal campaign entries in `src/data/deals.ts` only when Amazon's official approved promotional destination, dates, and authorization are confirmed. Hide them at expiry and remove withdrawn or ended entries. See `DEALS-MAINTENANCE.md`.
