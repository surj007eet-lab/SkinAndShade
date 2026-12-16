# SkinAndShade browsing redesign

## Goal and scope
Redesign the existing SkinAndShade shopping-discovery experience for mobile-first visitors, using the current TanStack app, catalogue, guide records, images and installed dependencies. Keep existing product/guide data, URLs, titles, disclosures, dark mode and affiliate tracking intact. No new backend, paid service, dependency, campaign or deployment.

## Branch gate and production risk
- Active checkout: `edit/ast-3WCLU6F6` (clean). `ui-redesign-preview` exists locally and as `origin/ui-redesign-preview`; both it and local `main` currently point to `e5d5d5d`, matching the local `origin/main` reference. This confirms equality with the latest locally recorded `main`, not that the provider has no newer commits.
- The requested preview branch is not active. Lovable's Git branch setting/status is not visible to this session, and I cannot switch branches. Before source edits, select `ui-redesign-preview` as the active/synced branch in Project settings → Git (or the branch picker), confirm it is current with `main`, then reopen the project.
- No production changes have been made. No deployment, publish, merge, DNS or advertising action is planned. The app's production deployment status is not visible here.
- The local workflow files were inspected: publishing jobs use schedules/manual dispatch, while their push checks are restricted to `main` and their own workflow-file paths. No files under `.github/workflows/` or `automation/` are in scope. Preview-branch UI edits will not match those main-only path triggers; scheduled jobs continue independently from `main`. Live workflow run status cannot be verified here, and no job will be launched.

## Implementation plan
1. **Capture a baseline:** record screenshots, first Amazon-button positions, route titles/H1s, metadata, guide anchors, product counts, image loads, outbound URLs and link attributes before changing presentation.
2. **Shared header and search:** match the screenshots' single-row desktop header and centered mobile wordmark with menu/search controls. Add accessible local search over current products, brands, guides and existing categories; support keyboard dismissal, useful empty state and working current destinations. Preserve dark mode and `/fashion#fashion-articles`.
3. **Homepage:** retain the exact H1 and useful original prose. Follow the screenshot order: compact split hero with “Explore winter wear” and “Skincare”, four existing winter picks, then three relevant buying guides, followed by categories, beauty and the remaining guides. Select from current records only, avoid repeating those first three guides lower down, and keep affiliate disclosure above the first affiliate link.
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

## Reference-to-page mapping and image note
- `SkinAndShade-Home.png` → `src/routes/index.tsx`, shared header, winter product cards and guide links; match the cream canvas, shallow split hero, four-column winter picks and three guide links.
- `SkinAndShade-Mobile.png` → same homepage plus `src/components/SiteHeader.tsx`; match menu-left, centered wordmark, search-right, two-column picks and stacked guide links.
- `SkinAndShade-Collection.png` → `/fashion/winter` in `src/routes/fashion.$category.tsx`, shared product cards and filter controls; preserve all results while matching its chips, count and guide placement.
- `SkinAndShade-Guide.png` → `src/routes/guides.$slug.tsx` and shared product cards; use the actual guide's title, matching picks and anchors.

The four finalized screenshots are now available and will be used as visual references only, never embedded as page content. Their standalone winter lifestyle photo was not found among existing site assets; the existing bundled editorial image is a skincare still-life, not a suitable winter fashion banner. Unless a separate licensed photo is supplied, use the reference's warm split layout with a clean text-only image side and explicitly flag the missing winter hero asset. Product imagery remains sourced from the existing catalogue.

## Baseline and unsupported assumptions
- Confirmed in source: the shared header currently has navigation and dark mode but no local search; winter products are in the dynamic fashion-category route; guides are data-driven; canonical metadata uses `https://skinandshade.shop`. Keep this canonical domain and all SEO metadata unchanged.
- Project URLs list `https://skinandshade.lovable.app`; whether `skinandshade.shop` is mapped/owned is unverified. No canonical, sitemap, robots, DNS or domain changes are proposed.
- The preview baseline still needs browser capture after the branch condition is met; exact current CTA fold positions and live provider branch/workflow status have not been independently measured here.

## Preview and QA method
Use the existing local preview only; compare before/after screenshots at 1366×768, 1440×900, 768px wide, 360×800 and 390×844. Check overflow, clipping, focus, menu/search/filter/reset behavior, dark mode, crawlable links, product counts/order, image identity, unchanged metadata, guide anchors and affiliate attributes across the representative routes in the brief. Report actual CTA positions and any screen where a full button row falls below the fold. Stub analytics, never perform mass affiliate clicks, and do not publish, merge, deploy or touch automation files.
