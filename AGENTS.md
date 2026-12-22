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

## Product Bank: owner-approved intake and research
- The existing Google Sheets Product Bank, tab `Products`, is the primary intake for new products; use the configured `GOOGLE_SHEET_ID` and service account. Do not ask the owner to retype product links already in the sheet.
- Owner may supply column G (Product link: full Amazon India product URL), H (Affiliate Link: owner's original affiliate URL) and I (Image URL: exact direct product image URL). Effective 22 December 2026, the owner also authorizes the research agent to independently discover new products, populate G and I with verified links for new rows (image use must be authorized), and generate N using the verified ASIN and website tracking ID. Do not overwrite owner-supplied G/H/I; leave H blank for independently sourced products unless the owner provided an original affiliate link. Column B (ASIN) is derived from G. Resolve columns by header name. Blank Status means Pending.
- Resolve ASIN from the product URL, verify product identity and image match; enrich Product Name, Brand, Category, Subcategory, and Product Description from verified product facts. Preserve supplied affiliate and image links. Do not invent missing specs, prices, ratings, personal testing or bestseller ranks. If verification fails, retain the row for review; don't publish guesses.
- Check ASIN, affiliate URL, image and visually identical variants against the existing catalogue and other pending rows; reuse existing products rather than creating duplicates. Group distinct relevant products into useful India-focused SEO guides; avoid repeating existing search intents. Retain real product photos and affiliate disclosure; omit generic guide illustrations and repetitive testing labels.
- After confirmed live publication, record actual Status, Published Date and Website URL; never mark a draft, preview or unverified deployment Published. Prepare product-specific Pinterest title, description and creative direction, and promote via existing approved channels only. Do not publish a Pinterest Sandbox trial as a live Pin. Continue existing article rotation when the product sheet is empty. No new subscriptions or paid ads.

- Social campaigns for new or expanded guides must feature the newly added products by accurate brand/name and practical use, not just repeat generic article captions. Keep an explicit campaign revision in state to avoid repeat promotion of the same update. Do not present stock visuals as actual product photos. Use supplied product images for promotional assets only where authorized by the image/license terms. Use seasonal search-intent keywords; verify trends and metrics before claiming measured demand.

## Daily research and SEO (owner-approved, 22 December 2026)
- Research current Amazon India bestseller/category rank or other verifiable product-level sales/popularity signals AND independent Indian market demand (Google Trends India, search queries/related searches, credible current fashion/beauty sources) before selecting products. Document the actual source URLs, date, evidence, limitations and target keywords in the day's report. Do not treat an Amazon search result, sponsored placement, rating count or a seasonal assumption as proof of bestseller status. If evidence is unavailable or ambiguous, hold for review instead of claiming a trend; no circumvention of access restrictions or unauthorized scraping.
- Favor specific purchase-intent Indian long-tail queries with plausible search-result competition, verified seasonal relevance, and useful unmet intent. Review existing guides and Search Console data where accessible. Never invent search volume, keyword difficulty, ranking, ratings, testing or sales; no ranking guarantees.
- Add only distinct verified, available and relevant beauty/fashion items to the Product Bank; enrich existing guides when appropriate instead of competing with our own pages. Publish a useful original guide or substantive update and its verified product cards when evidence and product assets are sufficient. Record actual publication date (IST), live URL and status only after successful build/deploy and live verification; record pending/review/blocked honestly otherwise.
- Keep social schedules and website-first promotion in place; coordinate with existing hourly publishing recovery and campaign revision state, avoiding duplicate posts or jobs. Pinterest and YouTube remain manual until owner explicitly confirms production access; Amazon API remains on hold until eligibility returns. No prices, new paid subscriptions or paid ads.

## Website tracking
- Keep owner inputs G/H/I unchanged. Use the Website Affiliate Link column N for website publication after confirming its ASIN matches G and its tag is skinandshadeweb-21. Generate https://www.amazon.in/dp/ASIN?tag=skinandshadeweb-21 from the verified product ASIN if needed. Never copy a legacy short link into a new website entry. Preserve the original link in H. Use website URLs with source-specific UTM parameters for promotional posts.

## Amazon Deals and price-display policy (owner-approved)
- Never display product prices on SkinAndShade, even after obtaining Amazon API access. Do not scrape Amazon offers, publish monetary discount amounts or coupon codes, or use price-bearing/unapproved promotional graphics. Product percentage savings may come only from the Creators API server-side verified offer integration, with a known reference basis, freshness and eligibility checks; no guessed or manually calculated percentages.
- The Deals hub links to the Amazon-maintained offers pages and existing SkinAndShade collections; it must not claim a product is discounted without authorized confirmation. Maintain seasonal campaign entries in `src/data/deals.ts` only when Amazon's official approved promotional destination, dates, and authorization are confirmed. Hide them at expiry and remove withdrawn or ended entries. See `DEALS-MAINTENANCE.md`.
