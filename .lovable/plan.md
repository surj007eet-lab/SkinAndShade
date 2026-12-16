# SkinAndShade browsing redesign

## Goal and scope
Redesign the existing SkinAndShade shopping-discovery experience for mobile-first visitors, using the current TanStack app, catalogue, guide records, images and installed dependencies. Keep existing product/guide data, URLs, titles, disclosures, dark mode and affiliate tracking intact. No new backend, paid service, dependency, campaign or deployment.

## Branch gate and production risk
- Current branch: `edit/ast-3WCLU6F6` (clean); the only local branches are this branch and `main`. The requested `ui-redesign-preview` branch is not present.
- The brief requires work only on `ui-redesign-preview` and says to stop otherwise. I will not edit source until the project is opened on that branch; I cannot switch branches from this session.
- No production changes have been made. Planned work is preview-only; publishing, merging, DNS changes and advertising changes are excluded. No live Amazon or Ads conversion events will be triggered during testing.

## Implementation plan
1. **Capture a baseline:** record screenshots, first Amazon-button positions, route titles/H1s, metadata, guide anchors, product counts, image loads, outbound URLs and link attributes before changing presentation.
2. **Shared header and search:** compact desktop navigation; accessible mobile menu; local search over current products, brands, guides and existing categories; keyboard dismissal, useful empty state and working current destinations. Preserve dark-mode toggle and `/fashion#fashion-articles`.
3. **Homepage:** retain the exact H1 and original useful shopping prose. Reorder into compact seasonal hero, existing winter/beauty picks, categories, relevant guides and the lower shopping/disclosure section. Select from existing records only, keep disclosure before affiliate links, and surface guides from the current guide data without duplicating the first three.
4. **Collections and cards:** make winter/category browsing denser and responsive; show live counts, all existing products, search, reset and filters derived only from supported catalogue facts. Combine jacket/coat filters if the current data cannot distinguish them reliably; keep unclassified items available. Place related guides after the first product row without hiding or reordering the remaining products. Use an accessible mobile filter drawer. Keep exact affiliate hrefs, `target`, `rel`, image identity and anchors.
5. **Guide pages:** add contextual quick picks from existing `productAsins`, block ASINs or `fashionPicks` only when their match is unambiguous. Preserve every title, slug, heading ID, section, source, internal link and inline product; retain existing special cases and avoid duplicate full-card sections.
6. **Visual/accessibility pass:** use existing semantic palette, fonts and dark-mode tokens; adjust shared card/spacing styles, image sizing/loading, visible focus, labels, touch targets and reduced-motion behavior. No fabricated badges, ratings, prices, claims or imagery.
7. **Verify:** add focused regression coverage for any new selection/filter logic; run the project tests and lint, use the automatic preview build result, and exercise the real UI in a local browser at the requested desktop, tablet and phone sizes. Compare screenshots and CTA positions to baseline. Stub tracking and inspect anchors without visiting Amazon or sending analytics events.

## Files expected to change
- `src/routes/index.tsx`
- `src/components/SiteHeader.tsx`, `src/components/SiteFooter.tsx`, `src/components/ProductCard.tsx`, `src/components/CollectionPage.tsx`
- `src/routes/fashion.$category.tsx`, `src/routes/fashion.index.tsx`; `src/routes/fashion.ethnic.tsx` and `src/routes/fashion.western.tsx` only if shared presentation needs parity
- `src/routes/guides.index.tsx`, `src/routes/guides.$slug.tsx`
- `src/styles.css`
- Minimal new local presentation component(s), if needed, and a focused test under `src/test/`

Do not edit product/guide/collection data, `src/routes/__root.tsx`, SEO helpers, sitemap/robots, generated route tree, verification files, build configuration, automations, workflow files or social state.

## Reference-to-page mapping and missing inputs
- `SkinAndShade-Home.png` → `src/routes/index.tsx` plus shared cards/footer.
- `SkinAndShade-Mobile.png` → homepage and `src/components/SiteHeader.tsx` mobile menu/search.
- `SkinAndShade-Collection.png` → `/fashion/winter` in `src/routes/fashion.$category.tsx`, shared product card and filter controls.
- `SkinAndShade-Guide.png` → `src/routes/guides.$slug.tsx` and shared product card.

The four named mockups are not present in the uploaded folder; it contains older, unrelated screenshots and two product images. The written brief will be the design reference unless the named mockups are supplied later. Therefore, their exact first-four product order and visual details cannot be confirmed; selections will follow the written product types and verified current records.

## Baseline and unsupported assumptions
- Confirmed in source: the shared header currently has navigation and dark mode but no local search; winter products are in the dynamic fashion-category route; guides are data-driven; existing canonical metadata uses `https://skinandshade.shop`.
- Project settings list `https://skinandshade.lovable.app` as the published address. Whether `skinandshade.shop` is currently mapped/owned is unverified. No canonical, sitemap, robots, DNS or domain changes are proposed.
- The preview baseline still needs browser capture after the branch condition is met; exact current CTA fold positions and live domain mapping have not been independently measured here.

## Preview and QA method
Use the existing local preview only; compare before/after screenshots at 1366×768, 1440×900, 768px wide, 360×800 and 390×844. Check overflow, clipping, focus, menu/search/filter/reset behavior, dark mode, crawlable links, product counts/order, image identity, metadata, guide anchors and affiliate attributes across the representative routes listed in the brief. Report actual CTA positions and any screen where a full button row falls below the fold. Use browser stubs for analytics, never perform mass affiliate clicks, and do not publish or merge.
