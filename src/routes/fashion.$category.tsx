import { featuredVisualSort } from "@/data/visual-merchandising";
import { guides } from "@/data/guides";
import { guideCollectionPicks } from "@/data/guide-collection-picks";
import { useState } from "react";
import { ShoppingGrid, ShoppingPick } from "@/components/ShoppingPick";
import { AffiliateNotice } from "@/components/AffiliateNotice";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead, jsonLd, breadcrumbSchema, collectionImageSchema } from "@/lib/seo";

const everydayProducts = [
  {asin:"B0BS9W3H2J",brand:"Rock Paper Scissors",title:"Stretchable Leggings",detail:"Stretchable leggings for daily outfits; check sizing and fabric.",tip:"Style with a longline top or tunic.",affiliate:"https://www.amazon.in/dp/B0BS9W3H2J?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81GLK1cOQ3L._SX679_.jpg"},
  {asin:"B0G4S2612T",brand:"Leriya Fashion",title:"Western Co-ord Set",detail:"Casual coordinated outfit; verify included pieces and sizing.",tip:"Wear as a set or mix with neutral separates.",affiliate:"https://www.amazon.in/dp/B0G4S2612T?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91IZ1hG6TwL._SX679_.jpg"},
  {asin:"B0CJRC1YPN",brand:"TOPLOT",title:"Black Everyday Fashion Piece",detail:"Black fashion item; check exact garment type, fit and material on Amazon.",tip:"Pair with denim or contrasting basics.",affiliate:"https://www.amazon.in/dp/B0CJRC1YPN?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91ilUJhOM8L._SX679_.jpg"},
  {asin:"B0CTJQJ7ZM",brand:"London Hills",title:"Zip-Front Tracksuit",detail:"Matching zip-front top and trousers; compare the size chart for both pieces.",tip:"Wear the top with plain trousers when you don’t want the full set.",affiliate:"https://www.amazon.in/dp/B0CTJQJ7ZM?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61Wyb3bAE2L._SY550_.jpg"},
  {asin:"B0H727T2ZK",brand:"Brand not confirmed",title:"Cotton Sports Bra Pack",detail:"Women's sports bra pack; confirm fabric, pack quantity and support.",tip:"Check bust measurements and preferred fit.",affiliate:"https://www.amazon.in/dp/B0H727T2ZK?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61gvemmCgtL._SX679_.jpg"},
  {asin:"B0HBB9NZNY",brand:"RIEKA",title:"Embroidered Quarter-Sleeve Top",detail:"Embroidered everyday garment; verify exact cut and fabric.",tip:"Combine with simple trousers or jeans.",affiliate:"https://www.amazon.in/dp/B0HBB9NZNY?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91URFGQ2jUL._SX679_.jpg"},
  {asin:"B0GK6W3XV3",brand:"SHIENZY",title:"Printed Nightwear",detail:"Printed sleepwear; verify garment type, fabric and size.",tip:"Consider for comfortable homewear.",affiliate:"https://www.amazon.in/dp/B0GK6W3XV3?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71g80PFV2vL._SX679_.jpg"},
  {asin:"B0H23TQQXD",brand:"Celary",title:"Relaxed Printed T-Shirt",detail:"Printed relaxed-fit T-shirt; verify material and fit.",tip:"Pair with jeans or casual trousers.",affiliate:"https://www.amazon.in/dp/B0H23TQQXD?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71IP8bwk5CL._SX679_.jpg"},
  {asin:"B0HHPYLX3P",brand:"BALACTOR",title:"Cotton Hipster Underwear",detail:"Hipster-style underwear; check fabric, size and pack quantity.",tip:"Compare the size chart before choosing.",affiliate:"https://www.amazon.in/dp/B0HHPYLX3P?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/41E48OIYMLL.jpg"},
  {asin:"B0H4Z28CWT",brand:"PREFIT",title:"Ribbed Tank Top",detail:"Women's ribbed tank top; check fabric and measurements.",tip:"Layer beneath an open shirt or pair with wide-leg trousers.",affiliate:"https://www.amazon.in/dp/B0H4Z28CWT?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81tM7yQb+kL._SX679_.jpg"},
  {asin:"B0G6DXCP75",brand:"NAINVISH",title:"Printed Safari-Style Everyday Wear",detail:"Printed clothing from NAINVISH. Check the listing for garment type, fabric, measurements and colour.",tip:"Try with simple accessories to keep the print in focus.",affiliate:"https://www.amazon.in/dp/B0G6DXCP75?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81i0qvJAmsL._SX679_.jpg"},
  {asin:"B0HMLM6Z4G",brand:"Salbay",title:"Striped Button-Down Workwear",detail:"Striped button-down style suitable for smart-casual outfit planning. Confirm the garment type and fit on Amazon.",tip:"Pair stripes with plain trousers or denim.",affiliate:"https://www.amazon.in/dp/B0HMLM6Z4G?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71bZUlZbtJL._SX679_.jpg"},
  {asin:"B0G6ZSDP3H",brand:"Youthnic",title:"Women’s Light Green Rayon Yoke Embroidery Straight Short Kurti",detail:"Light green rayon short kurti with yoke embroidery, suitable for office or college outfit planning. Check size, length and care instructions on Amazon.",tip:"Pair with straight trousers or jeans for a simple everyday look.",affiliate:"https://www.amazon.in/dp/B0G6ZSDP3H?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71aZJp5w0aL._SY879_.jpg"},
  {asin:"B0FLQF93S8",brand:"FableStreet",title:"Cotton Collared Oversized Shirt - White",detail:"White oversized collared shirt described as cotton. Check the size chart, fabric composition and care details on Amazon.",tip:"Style with tailored trousers for work or denim for casual wear.",affiliate:"https://www.amazon.in/dp/B0FLQF93S8?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81GtNzPZmlL._SX679_.jpg"},
  {asin:"B09K44FLG1",brand:"Miss Chase",title:"Multicoloured Sleeveless Outfit",detail:"Multicoloured sleeveless women's outfit from Miss Chase. Verify exact style and selected size before buying.",tip:"Keep footwear and accessories understated to complement the colours.",affiliate:"https://www.amazon.in/dp/B09K44FLG1?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/A1HMW+56DKL._SX679_.jpg"},
] as const;

const formalProducts = [
  {"asin":"B0CS9XPGF5","brand":"ROCKSY","title":"Women's Yellow Smart Casual Formal Blazer","detail":"Regular-fit yellow blazer for smart-casual or formal styling.","tip":"Keep the remaining outfit neutral; check shoulder fit over a thin knit.","affiliate":"https://www.amazon.in/dp/B0CS9XPGF5?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/61vsEskgFkL._AC_AIweblab1392912,T3_FMavif_SF979.5,1318.5_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0HMHYXMQB","brand":"TrendArco","title":"Women's Tailored Business Blazer","detail":"Tailored blazer option for professional outfits and meetings.","tip":"Style with a shirt and trousers; check pocket construction, lining and measurements.","affiliate":"https://www.amazon.in/dp/B0HMHYXMQB?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/51nWNVlu2uL._AC_AIweblab1392912,T3_FMavif_SF879.0,1318.5_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0H5K9ZR63","brand":"Symbol Premium","title":"Women's Beige Blazer","detail":"Beige blazer that coordinates with dark trousers and neutral shirts.","tip":"Check shoulder room, closure and lining; layer a thermal underneath if needed.","affiliate":"https://www.amazon.in/dp/B0H5K9ZR63?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/71ZgEBi6R5L._AC_AIweblab1392912,T3_FMavif_SF1014.0,1318.5_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {asin:"B0GBWJ557Z",brand:"Classy Fashion",title:"White Collared Polyester Formal Top",detail:"White collared polyester garment; check the exact fit and sleeve details on the retailer listing.",tip:"Pair with dark tailored trousers for a clean office outfit.",affiliate:"https://www.amazon.in/dp/B0GBWJ557Z?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91FXQLEjDZL._SX679_.jpg"},
  {asin:"B0GSQJX35M",brand:"TOOCHKI",title:"Lightweight Longline Blazer",detail:"Longline blazer for office layering; confirm lining, measurements and closure.",tip:"Wear over a plain shirt with straight-leg trousers.",affiliate:"https://www.amazon.in/dp/B0GSQJX35M?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81NraLgpCtL._SX679_.jpg"},
  {asin:"B0GNMX2JSY",brand:"LITZO",title:"Women's Western Workwear",detail:"Workwear fashion item; check the garment style, material and fit on Amazon.",tip:"Coordinate with understated accessories for a work-ready look.",affiliate:"https://www.amazon.in/dp/B0GNMX2JSY?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81n5TOZ-CbL._SX679_.jpg"},
  {asin:"B0GQSP9QQG",brand:"TOOCHKI",title:"High-Waisted Straight Formal Trousers",detail:"High-waisted straight-cut trousers described as stretchable; check the size chart.",tip:"Pair with a tucked-in blouse or structured shirt.",affiliate:"https://www.amazon.in/dp/B0GQSP9QQG?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61L6W-1iZaL._SX679_.jpg"},
  {asin:"B0CSG5R4N2",brand:"Symbol Premium",title:"Women's Regular-Fit Shirt — Peach",detail:"Peach regular-fit women's shirt; check fabric and sleeve details on the listing.",tip:"Combine with neutral trousers for everyday office wear.",affiliate:"https://www.amazon.in/dp/B0CSG5R4N2?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91nVujywkTL._SX679_.jpg"},
  {asin:"B0HDJK4TST",brand:"Gufrina",title:"Tailored Collared Western Wear",detail:"Tailored collared women's workwear item; verify the exact garment type and fit.",tip:"Style with plain formal bottoms and simple footwear.",affiliate:"https://www.amazon.in/dp/B0HDJK4TST?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/916m1351wpL._SX679_.jpg"},
  {asin:"B0G4WLQR3S",brand:"KERI PERRY",title:"High-Waisted Stretchable Trousers",detail:"High-waisted trousers described as stretchable; compare waist and inseam measurements.",tip:"Pair with a button-down shirt or blazer.",affiliate:"https://www.amazon.in/dp/B0G4WLQR3S?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71XQJ+e8NNL._SX679_.jpg"},
  {asin:"B0D4Z95Z53",brand:"Allen Solly",title:"Women's Regular-Fit Navy Top",detail:"Navy regular-fit women's clothing item; confirm exact style and material on Amazon.",tip:"Navy pairs well with beige, grey or black workwear.",affiliate:"https://www.amazon.in/dp/B0D4Z95Z53?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81bStZCLb8L._SX679_.jpg"},
  {asin:"B0G38Y5HS6",brand:"BlissClub",title:"Ultimate Regular-Fit Trousers",detail:"Regular-fit trousers for smart-casual outfits; verify fabric, cut and size.",tip:"Wear with a collared shirt or relaxed blazer.",affiliate:"https://www.amazon.in/dp/B0G38Y5HS6?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/814gwT2+2JL._SX679_.jpg"},
  {asin:"B0GTYRSMMB",brand:"Selvia",title:"Women's Brown Formal Trousers",detail:"Brown women's trousers; check rise, length and material before ordering.",tip:"Pair with ivory or cream tops for a coordinated work look.",affiliate:"https://www.amazon.in/dp/B0GTYRSMMB?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/8119SoiSoWL._SX679_.jpg"},
  {asin:"B0GQGDQWXX",brand:"IUGA",title:"Women's Sleeveless Collared Western Wear",detail:"Sleeveless collared style for smart-casual and office outfits. Check fabric, fit and length on the listing.",tip:"Pair with tailored trousers and a light layer when needed.",affiliate:"https://www.amazon.in/dp/B0GQGDQWXX?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81HLTL1mL+L._SX679_.jpg"},
  {asin:"B0CM17ZQMG",brand:"Leriya Fashion",title:"Two-Piece Payjama Set",detail:"Coordinated two-piece set described as a payjama style. Check included pieces, fabric and suitability for your workplace.",tip:"Try with minimal accessories for a coordinated outfit.",affiliate:"https://www.amazon.in/dp/B0CM17ZQMG?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91wM8WIGEvL._SX679_.jpg"},
  {asin:"B0GNMX3FCH",brand:"LITZO",title:"Women's Oversized Workwear Shirt",detail:"Oversized women's shirt for relaxed workwear styling. Compare shoulder, bust and length measurements.",tip:"Balance the loose fit with straight or tapered trousers.",affiliate:"https://www.amazon.in/dp/B0GNMX3FCH?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81pD5htGe7L._SX679_.jpg"},
  {asin:"B0GFM6SLTC",brand:"Rangkathaa",title:"Women's Corporate & Meeting Wear",detail:"A workwear option marketed for professional meetings. Confirm the garment type, cut and fabric on Amazon.",tip:"Choose accessories and footwear appropriate for your office dress code.",affiliate:"https://www.amazon.in/dp/B0GFM6SLTC?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81SbGk0dOoL._SX679_.jpg"},
  {asin:"B0D9BS36XH",brand:"Selvia",title:"Women's Brown Bodycon Western Dress",detail:"Brown bodycon-style western dress. Check the length, fabric stretch and fit before ordering.",tip:"Consider a structured blazer for a smart occasion outfit.",affiliate:"https://www.amazon.in/dp/B0D9BS36XH?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81vNw9iqEgL._SX679_.jpg"},
] as const;

const winterProducts = [
  {"asin":"B0HJJTZWDN","brand":"Ladywillington","title":"Women's Rainbow Cardigan with Pockets","detail":"A colourful cardigan for layering over understated shirts or kurtas.","tip":"Pair with neutral trousers for a smart-casual office; check knit composition, length and pocket details.","affiliate":"https://www.amazon.in/dp/B0HJJTZWDN?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/616p5bHWIcL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0HNVWFVTJ","brand":"FYLTR","title":"Women's Contrast-Collared Sweatshirt","detail":"Contrast-collared sweatshirt for a layered smart-casual look.","tip":"Pair with straight trousers on relaxed workdays; check sleeve fit, fabric and dress code.","affiliate":"https://www.amazon.in/dp/B0HNVWFVTJ?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81LRWfjV7lL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0HQ1PFKCX","brand":"GREENVERSE","title":"Women's Printed Winter Co-ord Set","detail":"Printed winter outfit in a coordinated ethnic style.","tip":"Wear with closed shoes and a simple bag; check included garments and fabric composition.","affiliate":"https://www.amazon.in/dp/B0HQ1PFKCX?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/51uoMEY2w+L._AC_AIweblab1392912,T3_FMavif_SF799.5,1200.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0HHHM8D4G","brand":"Kvetoo","title":"Daffodil Winter Wear","detail":"Kvetoo winter clothing option in the Daffodil range.","tip":"Check the exact garment type, length, fit and fabric on the listing before choosing an office outfit.","affiliate":"https://www.amazon.in/dp/B0HHHM8D4G?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/A1hK+kya5PL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0HCYWZX7H","brand":"Pivl","title":"Women's Full Sleeve Cardigan Sweater","detail":"Button-front cardigan with full sleeves, based on the supplied product description.","tip":"Layer over a shirt or kurta; check neckline, size and care instructions.","affiliate":"https://www.amazon.in/dp/B0HCYWZX7H?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91PrOBdzQEL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0CDRBJB8X","brand":"Bodycare","title":"Insider Women's Round Neck Full Sleeve Thermal Vest","affiliate":"https://www.amazon.in/dp/B0CDRBJB8X?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91+OnvZo09L._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock","detail":"Full-sleeve quilted thermal vest with a round neck; useful under sweaters and closed-neck tops.","tip":"For colder commutes, wear under a knit and wind-resistant outer layer."},
  {"asin":"B0DJLTRZXV","brand":"Boldfit","title":"Women's Cotton-Viscose Thermal Wear","affiliate":"https://www.amazon.in/dp/B0DJLTRZXV?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/71QlTUDIn4L._AC_AIweblab1392912,T3_FMavif_SF1018.5,1018.5_PQ65_.jpg?aicid=detailPage-mediaBlock","detail":"Thermal innerwear for everyday winter layering; confirm exact garment type and composition on the listing.","tip":"Choose a close but comfortable fit under everyday clothes."},
  {"asin":"B014SQJEVC","brand":"Jockey","title":"2503 Women's Three-Quarter Sleeve Thermal Top","affiliate":"https://www.amazon.in/dp/B014SQJEVC?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/A1GgmyiNTXL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock","detail":"Cotton-rich, low-neck thermal top in the 2503 style; three-quarter sleeves suit layering beneath many work outfits.","tip":"Pair with a kurta or office shirt when you want less visible sleeve coverage."},
  {"asin":"B08M3KRYF9","brand":"Lux Cottswool","title":"Women's Full Sleeve V-Neck Thermal Top","affiliate":"https://www.amazon.in/dp/B08M3KRYF9?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81PB2fxKxQL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock","detail":"Full-sleeve V-neck thermal upper, listed as a single top in a cotton-polyester blend.","tip":"Layer under a sweater or V-neck knit; add separate bottoms if needed."},
  {"asin":"B098Q7NC2X","brand":"Amazon Brand – Symbol","title":"Women's Slim Fit Three-Quarter Sleeve Thermal Top","affiliate":"https://www.amazon.in/dp/B098Q7NC2X?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/A13dOwJgejL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock","detail":"Snug-fit thermal top with three-quarter sleeves and side vents for layering.","tip":"Consider for milder winter days beneath a shirt or light cardigan."},
  {"asin":"B0FSDY199X","brand":"Celary","title":"Women's Full Sleeve Thermal Innerwear Set","affiliate":"https://www.amazon.in/dp/B0FSDY199X?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/41MTwymZhFL._AC_AIweblab1392912,T3_FMavif_SF823.5,1201.5_PQ65_.jpg?aicid=detailPage-mediaBlock","detail":"Cotton-blend base-layer set with full-sleeve top and bottoms.","tip":"Use both pieces under trousers and a sweater for cold mornings."},
  {"asin":"B0DK3KK7J9","brand":"Boldfit","title":"Boldfit Women's Burgundy & Pink Hooded Puffer Jacket","detail":"Two-tone quilted styling, hood and zip-front design. Check insulation, fabric and sizing on Amazon.","tip":"Pair with joggers or jeans and sneakers.","affiliate":"https://www.amazon.in/dp/B0DK3KK7J9?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81+yMvtbujL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0FLWH83PX","brand":"Alan Jones Clothing","title":"Alan Jones Women's Brown Fleece Zip-Up Jacket","detail":"Textured brown fleece styling with a stand collar and full zip. Check fabric, fit and care instructions on Amazon.","tip":"Pair with blue jeans or layer under a coat on colder days.","affiliate":"https://www.amazon.in/dp/B0FLWH83PX?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/A1HUg4U15gL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B0FKHL27DG","brand":"Qube by Fort Collins","title":"Qube by Fort Collins Women's Brown Tailored Long Coat","detail":"Notched lapels, button-front styling and a tailored silhouette. Check fabric, lining and measurements on Amazon.","tip":"Layer over a cream turtleneck with formal trousers or jeans.","affiliate":"https://www.amazon.in/dp/B0FKHL27DG?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/61gThXB6qDL._AC_AIweblab1392912,T3_FMavif_SF985.5,1318.5_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {asin:"B0GCJNWDYM",brand:"BODYCARE",title:"Women's Round-Neck Sleeveless Thermal Vest",detail:"Sleeveless thermal base layer with a round neckline. Check the listing for fabric, fit and care details.",tip:"Layer beneath sweaters, shirts or jackets for an extra base layer.",affiliate:"https://www.amazon.in/dp/B0GCJNWDYM?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91hgOFC4QhL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {asin:"B0HDYCRG3C",brand:"Navyas Fashion",title:"Women's Sleeveless Reversible Waistcoat",detail:"Sleeveless reversible waistcoat for layering. Check the listing for fabric, fit, closure and reversible-side details.",tip:"Layer over a blouse or shirt with jeans or tailored trousers.",affiliate:"https://www.amazon.in/dp/B0HDYCRG3C?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91UVcc3TunL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {asin:"B097HGPTQ1",brand:"aarbee",title:"Sleeveless Woollen Cardigan",detail:"Sleeveless woollen cardigan for layering. Check fabric composition, sizing and care instructions on Amazon.",tip:"Layer over a long-sleeve top or blouse for extra warmth.",affiliate:"https://www.amazon.in/dp/B097HGPTQ1?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91u8LnKLn4L._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {"asin":"B08CNT1S7T","brand":"","title":"Light Grey Long Hooded Puffer Jacket","detail":"Long quilted silhouette and fur-look hood trim. Check fabric, lining and sizing on Amazon.","tip":"Pair with black trousers and boots.","affiliate":"https://www.amazon.in/dp/B08CNT1S7T?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91N7QQXbHQL.jpg"},
  {"asin":"B0FTTBNW58","brand":"","title":"Chocolate Brown Hooded Puffer Jacket","detail":"Hood, snap-front styling and side pockets. Check fabric, lining and sizing on Amazon.","tip":"Wear with dark denim.","affiliate":"https://www.amazon.in/dp/B0FTTBNW58?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/610CMbJodbL.jpg"},
  {"asin":"B0FQC37G2T","brand":"","title":"Wine Double-Breasted Quilted Long Jacket","detail":"Diamond quilting and tailored lapels. Check fabric, lining and sizing on Amazon.","tip":"Layer over a cream knit for work.","affiliate":"https://www.amazon.in/dp/B0FQC37G2T?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91MRBDtLRIL.jpg"},
  {"asin":"B0HLSVCPNP","brand":"","title":"Pink Floral Reversible Quilted Jacket","detail":"Floral print and contrasting collar. Check fabric, lining and sizing on Amazon.","tip":"Pair with plain jeans or a kurta.","affiliate":"https://www.amazon.in/dp/B0HLSVCPNP?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81DnDOWCM0L.jpg"},
  {"asin":"B0HHZTNTQG","brand":"","title":"Burgundy Diamond Quilted Jacket","detail":"Zip front and fur-look hood trim. Check fabric, lining and sizing on Amazon.","tip":"Wear with blue jeans.","affiliate":"https://www.amazon.in/dp/B0HHZTNTQG?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81H8JqPb+AL.jpg"},
  {"asin":"B0FZBDJPF7","brand":"","title":"Grey Textured Buttoned Overcoat","detail":"Tailored lapels and textured finish. Check fabric, lining and sizing on Amazon.","tip":"Pair with a black turtleneck and trousers.","affiliate":"https://www.amazon.in/dp/B0FZBDJPF7?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91VJJLrgohL.jpg"},
  {"asin":"B0HCJ88N8V","brand":"","title":"Lavender Long Coat","detail":"Long button-front silhouette. Check fabric, lining and sizing on Amazon.","tip":"Style with a cream sweater and boots.","affiliate":"https://www.amazon.in/dp/B0HCJ88N8V?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/71AGcwplFfL.jpg"},
  {"asin":"B0FPBQKYHN","brand":"","title":"Brown Fur-Collar Long Coat","detail":"Fur-look collar and button front. Check fabric, lining and sizing on Amazon.","tip":"Pair with a neutral knit and dark trousers.","affiliate":"https://www.amazon.in/dp/B0FPBQKYHN?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91OSr5ALrTL.jpg"},
  {"asin":"B0HMHVQGN8","brand":"","title":"Blue Denim Jacket with White Fur-Look Trim","detail":"Contrasting collar and cuffs. Check fabric, lining and sizing on Amazon.","tip":"Pair with white or black jeans.","affiliate":"https://www.amazon.in/dp/B0HMHVQGN8?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/912dfrMiXSL.jpg"},
  {"asin":"B0HQJDHMJ2","brand":"","title":"Beige Belted Longline Trench Coat","detail":"Waist belt and button-front styling. Check fabric, lining and sizing on Amazon.","tip":"Wear with knee-high boots.","affiliate":"https://www.amazon.in/dp/B0HQJDHMJ2?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81KYq4sh5kL.jpg"},
  {"asin":"B0FKHHFM4V","brand":"","title":"Caramel Brown Belted Coat","detail":"Wide lapels, fur-look collar and waist belt. Check fabric, lining and sizing on Amazon.","tip":"Layer over a dark dress.","affiliate":"https://www.amazon.in/dp/B0FKHHFM4V?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/A1WRv-YS1yL.jpg"},
  {"asin":"B0HP1FGZSC","brand":"","title":"Storm Grey Belted Trench Coat","detail":"Classic collar, buttons and waist belt. Check fabric, lining and sizing on Amazon.","tip":"Pair with tailored trousers and a handbag.","affiliate":"https://www.amazon.in/dp/B0HP1FGZSC?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81Lcx-JgqmL.jpg"},
  {"asin":"B0GH58C7M1","brand":"","title":"Classic Blue Denim Jacket","detail":"Button front and chest pockets. Check fabric, lining and sizing on Amazon.","tip":"Layer over a white top.","affiliate":"https://www.amazon.in/dp/B0GH58C7M1?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91cq5E97b1L.jpg"},
  {"asin":"B0HM43Y2KS","brand":"","title":"Light Blue Relaxed Denim Jacket","detail":"Relaxed silhouette and collared neckline. Check fabric, lining and sizing on Amazon.","tip":"Wear over a knit with dark jeans.","affiliate":"https://www.amazon.in/dp/B0HM43Y2KS?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/81Hz7PeUPbL.jpg"},
  {"asin":"B0HLT59349","brand":"","title":"Mustard Floral Reversible Quilted Jacket","detail":"Printed panels and contrast edging. Check fabric, lining and sizing on Amazon.","tip":"Pair with plain ethnic separates.","affiliate":"https://www.amazon.in/dp/B0HLT59349?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/91PCjvSAKPL.jpg"},
  {
    asin: "B0D83YQ8HV",
    brand: "PIVL",
    title: "Women's Rust Printed Winter Jacket",
    detail: "The rust print adds colour to a casual winter outfit. Check the lining, fabric and size chart on Amazon before choosing.",
    tip: "Wear it over a plain cream top with dark jeans to let the print stand out.",
    affiliate: "https://www.amazon.in/dp/B0D83YQ8HV?tag=skinandshadeweb-21",
    image: "https://m.media-amazon.com/images/I/81-yzpjo4EL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock",
  },
  {
    asin: "B09B2DFG5Y",
    brand: "Symbol",
    title: "Women's Camel Quilted Hooded Jacket",
    detail: "The camel shade works with light and dark outfits, and the hood has a faux-fur trim. Check the chest and sleeve measurements before choosing a size.",
    tip: "Layer over a brown knit and finish with straight-leg jeans and ankle boots.",
    affiliate: "https://www.amazon.in/dp/B09B2DFG5Y?tag=skinandshadeweb-21",
    image: "https://m.media-amazon.com/images/I/91gHKCGTlhL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock",
  },
  {
    asin: "B0DK3MXSJP",
    brand: "Boldfit",
    title: "Women's Blossom Pink Puffer Jacket",
    detail: "The stand collar and full zip let you style it open or closed. Check the size chart if you plan to wear a sweater underneath.",
    tip: "Wear it over a white tee with black joggers for a casual winter outfit.",
    affiliate: "https://www.amazon.in/dp/B0DK3MXSJP?tag=skinandshadeweb-21",
    image: "https://m.media-amazon.com/images/I/512iNIwz8zL._AC_AIweblab1392912,T3_FMavif_SF1018.5,1018.5_PQ65_.jpg?aicid=detailPage-mediaBlock",
  },
  {
    asin: "B0G7K9S9XG",
    brand: "Monte Carlo",
    title: "Women's Cream Zip-Front Puffer Jacket",
    detail: "The cream shade and quilted finish work with neutral winter layers. Check the fit, lining and care instructions on the Amazon listing.",
    tip: "Pair with a black turtleneck and dark denim to bring out the lighter colour.",
    affiliate: "https://www.amazon.in/dp/B0G7K9S9XG?tag=skinandshadeweb-21",
    image: "https://m.media-amazon.com/images/I/81vJBqU364L._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock",
  },
  {asin:"B0HJRZTPGK",brand:"VENATORIA",title:"Women's Knitted Sweater Tracksuit",detail:"Knitted two-piece outfit for cold-weather styling. Check the listing for included pieces, fabric and size details.",tip:"Style the set together or pair each piece with wardrobe basics.",affiliate:"https://www.amazon.in/dp/B0HJRZTPGK?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81Nn827f2CL._SX679_.jpg"},
  {asin:"B0DH55BDMR",brand:"London Hills",title:"Women's Track Pants",detail:"Women's track pants for relaxed everyday outfits. Check fabric weight and fit before choosing them for winter.",tip:"Pair with a warm sweatshirt or knitwear.",affiliate:"https://www.amazon.in/dp/B0DH55BDMR?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51nmZCyLrzL._SY879_.jpg"},
  {asin:"B0FQC9Z6YC",brand:"GLASGO",title:"Women's Printed Sweatshirt",detail:"Printed sweatshirt for casual winter layering. Review the size chart and fabric composition on Amazon.",tip:"Wear with plain jeans or trousers to balance the print.",affiliate:"https://www.amazon.in/dp/B0FQC9Z6YC?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61r3y7-vEmL._SL1280_.jpg"},
  {asin:"B0HMLKH621",brand:"Dhiranjan",title:"Multicolour Knitted Winter Muffler",detail:"Knitted multicolour muffler for winter outfits. Check dimensions and material on Amazon before ordering.",tip:"Wrap over a coat or sweater for an extra layer.",affiliate:"https://www.amazon.in/dp/B0HMLKH621?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51GeOf7gN-L.jpg"},
  {asin:"B0HDDC3DCM",brand:"Style Dusk",title:"Women's Pullover Knitwear",detail:"Pullover knitwear for everyday winter layering. Confirm fabric, fit and care instructions on Amazon.",tip:"Pair with straight-leg trousers or jeans.",affiliate:"https://www.amazon.in/dp/B0HDDC3DCM?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81qRChMJdML._SX679_.jpg"},
  {asin:"B0BNTYD88Y",brand:"GODFREY",title:"Women's Knitted High-Neck Full-Sleeve Sweater",detail:"Knitted high-neck sweater with full sleeves for everyday winter layering. Check the fabric, fit and care instructions on Amazon before choosing a size.",tip:"Wear it with straight-leg trousers or jeans, or layer a coat over it on colder days.",affiliate:"https://www.amazon.in/dp/B0BNTYD88Y?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91tI2S7PAdL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock"},
  {asin:"B0H6BX87C9",brand:"Amazon Brand",title:"Women's Acrylic Cardigan",detail:"Acrylic cardigan for layering over everyday outfits. Check the listing for fit, fastening and care instructions.",tip:"Layer over a long-sleeve tee or shirt.",affiliate:"https://www.amazon.in/dp/B0H6BX87C9?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/A1riLD7RNhL._SX679_.jpg"},
  {asin:"B0DS2SLBKC",brand:"Kaththai",title:"Thermal-Style Translucent Leggings",detail:"Winter leggings described as thermal-style and translucent. Check the material, lining and sizing before ordering.",tip:"Wear under a longer top or winter dress.",affiliate:"https://www.amazon.in/dp/B0DS2SLBKC?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51r7FP5Ht9L._SX679_.jpg"},
  {asin:"B0CRDKR83C",brand:"KOTTY",title:"Women's Puffer Jacket",detail:"Puffer-style jacket for outerwear layering. Compare fit, closure and insulation details on Amazon.",tip:"Leave room for a sweater underneath.",affiliate:"https://www.amazon.in/dp/B0CRDKR83C?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81h3TrXIAFL._SX679_.jpg"},
  {asin:"B0HK3M3931",brand:"NETCLICK",title:"Women's Full-Zip Sweatshirt",detail:"Cotton-labelled full-zip sweatshirt for casual layering. Check fabric composition and sizing.",tip:"Wear open over a tee for flexible layering.",affiliate:"https://www.amazon.in/dp/B0HK3M3931?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81Xg3aDr0uL._SX679_.jpg"},
  {asin:"B0FBMDJVKF",brand:"BLACKSTEP",title:"Women's Regular-Fit Pullover Sweatshirt",detail:"Pullover sweatshirt in a regular-fit style. Review measurements and material before buying.",tip:"Pair with jeans or joggers for everyday wear.",affiliate:"https://www.amazon.in/dp/B0FBMDJVKF?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51YYUbfgZ8L.jpg"},
  {asin:"B07V4VX8KN",brand:"Alan Jones Clothing",title:"Women's Wine-Coloured Sweatshirt",detail:"Wine-coloured sweatshirt for casual cold-weather outfits. Check the product page for fabric and fit.",tip:"Combine with neutral trousers or denim.",affiliate:"https://www.amazon.in/dp/B07V4VX8KN?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/A1m-yPAdOiL._SX679_.jpg"},
  {asin:"B0CN3HT3PL",brand:"Alan Jones Clothing",title:"Women's Full-Zip Layer",detail:"Full-zip winter layering piece. Check the listing for fabric, collar and size details.",tip:"Wear over a base layer for adjustable coverage.",affiliate:"https://www.amazon.in/dp/B0CN3HT3PL?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91T+aac1DAL._SX679_.jpg"},
  {asin:"B0F3JLLYCV",brand:"Unspecified",title:"Women's Brown Drawstring Joggers",detail:"Brown drawstring-waist athletic joggers. Verify fabric weight and fit before treating them as winter wear.",tip:"Pair with a sweatshirt for a casual outfit.",affiliate:"https://www.amazon.in/dp/B0F3JLLYCV?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81eZBwlHeAL._SX679_.jpg"},
  {asin:"B017MBDLGE",brand:"Unspecified",title:"Quilted Winter Thermal Innerwear Set",detail:"Quilted thermal innerwear set intended as a base layer. Confirm included pieces and material on Amazon.",tip:"Check the size chart for comfortable layering.",affiliate:"https://www.amazon.in/dp/B017MBDLGE?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51-dwQIPXVL._SY741_.jpg"},
  {asin:"B0CR9XFHZ4",brand:"Supersox",title:"Thermal-Control Cushioned Socks",detail:"Socks advertised with thermal-control and cushioning features. Check pack quantity and fabric on the listing.",tip:"Wear with closed footwear for winter outfits.",affiliate:"https://www.amazon.in/dp/B0CR9XFHZ4?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91BGjOT9h0L._SX679_.jpg"},

  {
    asin: "B0HK83YWTG",
    brand: "LADYWILLINGTON",
    title: "Women's Rainbow-Pocket Long Cardigan",
    detail: "Long cardigan sweater with colourful pocket detailing. Check the selected colour, size, fabric composition and care instructions on Amazon before ordering.",
    tip: "Layer over a plain fitted top with jeans or straight-leg trousers so the colourful pockets stand out.",
    affiliate: "https://www.amazon.in/dp/B0HK83YWTG?tag=skinandshadeweb-21",
    image: "https://m.media-amazon.com/images/I/71+MPBGFbjL._AC_AIweblab1392912,T3_FMavif_SF1018.5,849.0_PQ65_.jpg?aicid=detailPage-mediaBlock",
  },
] as const;

const accessoryProducts = [
  {"asin":"B0FCMKRLPL","brand":"SLARA","title":"Silver Glitter Evening Clutch with Crystal Clasp","detail":"Listed as a 23 × 15 × 5 cm resin clutch with a clasp and sling chain; check the selected silver variant, phone fit and delivery estimate. A reviewer reported breakage on the rose-gold variant, so inspect the fastening and handle.","tip":"Add a silver accent to a simple black dress, saree or evening outfit; the compact shape suits carrying essentials.","affiliate":"https://www.amazon.in/dp/B0FCMKRLPL?tag=skinandshadeweb-21","image":"https://m.media-amazon.com/images/I/71j7uucrhFL._SY575_.jpg"},
  {asin:"B0FWY2XLXT",brand:"XFSAFDM",title:"Layered Crossover Adjustable Accessory",detail:"Layered crossover accessory with an adjustable design; check exact type and dimensions on Amazon.",tip:"Check the fit and fastening before choosing.",affiliate:"https://www.amazon.in/dp/B0FWY2XLXT?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61u4BM-4-DL._SX679_.jpg"},
  {asin:"B078YQWP4Y",brand:"Oviya",title:"Rhodium-Plated Crystal Bracelet",detail:"Crystal bracelet with a rhodium-plated finish described in the listing. Check dimensions and materials.",tip:"Wear with understated jewellery for a balanced look.",affiliate:"https://www.amazon.in/dp/B078YQWP4Y?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91TFqPEPItL._SX695_.jpg"},
  {asin:"B09W2KTVR8",brand:"Unspecified",title:"Elegant Lightweight Pendant",detail:"Pendant accessory described as lightweight; check metal composition and chain details.",tip:"Pair with a simple neckline to highlight the pendant.",affiliate:"https://www.amazon.in/dp/B09W2KTVR8?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/811G78LtuVL._SX695_.jpg"},
  {asin:"B081824HH5",brand:"Om Jewells",title:"Imitation Jewellery Accessory",detail:"Imitation jewellery item; check the exact design, included pieces and dimensions on Amazon.",tip:"Coordinate with your outfit's neckline and colours.",affiliate:"https://www.amazon.in/dp/B081824HH5?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/91Yl1nDShPL._SX695_.jpg"},
  {asin:"B0DH8K9ZM3",brand:"RR DESIGN",title:"Women's Plush Ear Muffs",detail:"Plush ear muffs for cold-weather outfits. Check fit and material on the product page.",tip:"Pair with a winter coat or sweater.",affiliate:"https://www.amazon.in/dp/B0DH8K9ZM3?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/81pMlHTcyUL._SX679_.jpg"},
  {asin:"B0HM43JG5P",brand:"Evolon Deals",title:"Winter Hat, Neck Warmer & Touchscreen Gloves Set",detail:"Three-piece set with a knit hat, neck warmer and touchscreen gloves. Check the selected colour and size.",tip:"Choose a glove fit that lets you move your fingers comfortably.",affiliate:"https://www.amazon.in/dp/B0HM43JG5P?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71aqYTjI2kL._SX679_.jpg"},
  {asin:"B0FBFYGHTX",brand:"CREATIONS",title:"Fashion Hair Clutcher",detail:"Hair clutcher accessory; check dimensions and colour variations on Amazon.",tip:"Use to secure a casual updo.",affiliate:"https://www.amazon.in/dp/B0FBFYGHTX?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71QBXLDbnoL._SL1500_.jpg"},
  {asin:"B0CJ36VHJ9",brand:"Radhu Kabby",title:"Assorted Hairpins Set",detail:"Hairpins in assorted designs; check the listing for the number of pieces and sizes.",tip:"Mix styles for everyday hair arrangements.",affiliate:"https://www.amazon.in/dp/B0CJ36VHJ9?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/811ffImZ6tL._SX679_PIbundle-5,TopRight,0,0_AA679SH20_.jpg"},
  {asin:"B0D6C4HHRT",brand:"ChicTresses",title:"Black & Off-White Hair Accessories Pack",detail:"Hair accessories pack in black and off-white shades. Confirm included items and materials.",tip:"Match with neutral casual or formal outfits.",affiliate:"https://www.amazon.in/dp/B0D6C4HHRT?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51sOX3YOywL._SX679_PIbundle-2,TopRight,0,0_AA679SH20_.jpg"},
  {asin:"B0FNDJPV7G",brand:"Unspecified",title:"Women's Fashion Accessory",detail:"Fashion accessory; check the retailer listing for its exact type, size and materials.",tip:"Confirm the item details before choosing it for an outfit.",affiliate:"https://www.amazon.in/dp/B0FNDJPV7G?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61mAoCEXlWL._SX679_.jpg"},
  {asin:"B0H2DMFH6V",brand:"KASHIVAL",title:"Strapless Adhesive Silicone Accessory",detail:"Reusable silicone adhesive clothing accessory; review use, care and sizing instructions.",tip:"Check compatibility with your intended outfit.",affiliate:"https://www.amazon.in/dp/B0H2DMFH6V?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61SIorycC2L._SX679_.jpg"},
  {asin:"B07L92XRZC",brand:"Zeneme",title:"Silver-Plated Jewellery Chain",detail:"Silver-plated jewellery chain; verify length and material details on Amazon.",tip:"Wear on its own or with a compatible pendant.",affiliate:"https://www.amazon.in/dp/B07L92XRZC?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/61+egCURM3L._SY695_.jpg"},
  {asin:"B0GDQTNX45",brand:"VIRADHAM",title:"Women's Adjustable Concho Belt",detail:"Adjustable concho-style belt for dresses and other outfits. Check length and fastening.",tip:"Use over a dress to define the waist.",affiliate:"https://www.amazon.in/dp/B0GDQTNX45?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/51N+F1midEL.jpg"},
  {asin:"B0CHRHXDQ9",brand:"LeCalla",title:"Sterling Silver Bracelet",detail:"Bracelet listed as sterling silver and hallmarked. Confirm metal specifications, dimensions and hallmark details on Amazon.",tip:"Check wrist measurements and fastening before ordering.",affiliate:"https://www.amazon.in/dp/B0CHRHXDQ9?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71okMzeZh6L._SY695_.jpg"},
  {asin:"B0GY5QFS59",brand:"Elegent",title:"Rhinestone Headpiece & Headband",detail:"Rhinestone headpiece accessory for dressy styling. Review size, attachment and finish on the product page.",tip:"Pair with a simple hairstyle to highlight the headpiece.",affiliate:"https://www.amazon.in/dp/B0GY5QFS59?tag=skinandshadeweb-21",image:"https://m.media-amazon.com/images/I/71Ka7dXLwuL._SX679_.jpg"},
] as const;

const categories: Record<string, { title: string; description: string }> = {
  everyday: { title: "Everyday Fashion", description: "Browse everyday clothing, shoes and wardrobe essentials with practical buying considerations." },
  formal: { title: "Formal Wear", description: "Compare women's office wear in India, including formal shirts, blazers and tailored trousers, with styling ideas for winter and everyday work." },
  winter: { title: "Winter Wear", description: "Compare winter wear for women in India: puffer jackets, long coats, sweaters, cardigans and thermals. Explore stylish winter outfits and Amazon finds." },
  accessories: { title: "Fashion Accessories", description: "Shop women’s fashion accessories in India, including jewellery, hair accessories, belts and seasonal accessories. Compare fit, materials and practical styling ideas." },
};

export const Route = createFileRoute("/fashion/$category")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    if (!Object.prototype.hasOwnProperty.call(categories, params.category)) throw notFound();
    return categories[params.category];
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ name: "robots", content: "noindex" }] };
    const path = `/fashion/${params.category}`;
    const preview = params.category === "winter" ? {
      url: "https://m.media-amazon.com/images/I/81KYq4sh5kL.jpg",
      alt: "Beige belted longline trench coat from the winter wear collection",
      width: 1515,
      height: 1263,
    } : undefined;
    const title = params.category === "winter" ? "Winter Wear for Women in India | Jackets, Coats & More" : `${loaderData.title} for Women in India`;
    return {
      ...pageHead(path, title, loaderData.description, "website", preview),
      scripts: [
        jsonLd(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Fashion", path: "/fashion" }, { name: loaderData.title, path }])),
        ...(preview ? [jsonLd(collectionImageSchema(path, title, preview))] : []),
      ],
    };
  },
  component: FashionCategoryPage,
});

// Reuse the buyer advice on an existing guide pick when the collection shows the same listing.
const buyingAdvice = new Map(guides.flatMap(guide => (guide.fashionPicks ?? []).filter(p => p.bestFor).map(p => [p.url, p] as const)));

function FashionCategoryPage() {
  const { category } = Route.useParams();
  return <FashionCategoryContent key={category} category={category}/>;
}
function FashionCategoryContent({category}: {category:string}) {
  const [query,setQuery]=useState("");
  const [groupFilter,setGroupFilter]=useState("all");
  const details = categories[category];
  if (!details) {
    return <main className="mx-auto max-w-6xl px-4 py-16"><h1 className="text-3xl font-semibold text-primary">Category not found</h1><Link to="/fashion" className="mt-6 inline-block underline">Browse Fashion categories</Link></main>;
  }
  if (category === "everyday" || category === "formal" || category === "winter" || category === "accessories") {
    const baseProducts = category === "formal" ? formalProducts : category === "winter" ? winterProducts : category === "accessories" ? accessoryProducts : everydayProducts;
    const extraPicks = category === "winter" || category === "accessories"
      ? guideCollectionPicks(category, baseProducts).map(p => ({ asin: p.asin, brand: "", title: p.name, detail: p.check, tip: p.benefit, affiliate: p.url, image: p.image }))
      : [];
    const currentProducts = featuredVisualSort([...baseProducts, ...extraPicks],p=>p.asin);
    const isFormal = category === "formal";
    const isWinter = category === "winter";
    const isAccessories = category === "accessories";
    const bestFor = (title: string) => {
      const name = title.toLowerCase();
      if (/bracelet|pendant|jewellery|jewelry|chain|headpiece|rhinestone/.test(name)) return "Adding a jewellery accent to an outfit.";
      if (/evening clutch|clutch bag|handbag|purse/.test(name)) return "New Year parties, wedding receptions and dressy dinners.";
      if (/hair|clutcher|hairpin/.test(name)) return "Everyday hairstyles and finishing touches.";
      if (/glove|ear muff|muffler|sock/.test(name)) return "Cold-weather accessories and layering.";
      if (/belt/.test(name)) return "Adding shape to dresses and layered outfits.";
      if (/legging|thermal|innerwear/.test(name)) return "Layering and comfortable winter outfits.";
      if (/jacket|cardigan|sweater|pullover|sweatshirt|knitwear/.test(name)) return "Layering for cooler days.";
      if (/blazer|shirt|trouser/.test(name) && category === "formal") return "Office outfits and smart-casual occasions.";
      if (/dress|suit|co-ord|tracksuit/.test(name)) return "Putting together an easy coordinated look.";
      if (/shoe|sandal|flat|heel/.test(name)) return "Completing an everyday outfit.";
      if (/jogger|track pant/.test(name)) return "Relaxed casual outfits.";
      return category === "formal" ? "Workwear and smart occasions." : category === "winter" ? "Cold-weather outfit planning." : category === "accessories" ? "Finishing touches for everyday looks." : "Versatile everyday styling.";
    };
    const winterGroup = (title: string) => {
      if (/jacket|coat|parka/i.test(title)) return 0;
      if (/cardigan|sweater|knit|pullover|sweatshirt|waistcoat/i.test(title)) return 1;
      if (/thermal|innerwear|legging|stocking|vest/i.test(title)) return 2;
      return 3;
    };
    const groups = isWinter
      ? ["Winter Jackets & Coats for Women", "Sweaters, Cardigans & Sweatshirts", "Thermal Wear & Base Layers", "Other Winter Essentials"].map((title, index) => ({
          title, products: currentProducts.filter(p => winterGroup(p.title) === index),
        }))
      : [{ title: details.title + " Picks", products: currentProducts }];
    const activeFilter = isWinter ? groupFilter : "all";
    const filteredGroups = groups.map((group,index)=>({...group,index,products:group.products.filter(p=>(activeFilter==="all" || activeFilter===String(index)) && `${p.brand} ${p.title}`.toLowerCase().includes(query.trim().toLowerCase()))}));
    const visibleCount=filteredGroups.reduce((n,g)=>n+g.products.length,0);
    return (
    <main key={category} className="mx-auto max-w-[1260px] px-4 pb-16 pt-4 sm:px-6">
      <Link to="/fashion" className="text-sm font-semibold text-primary underline">← All Fashion categories</Link>
      <div className="shopping-collection-hero">      <p className="mt-0 text-xs font-semibold uppercase tracking-widest text-accent">Fashion / {isFormal ? "Formal Wear" : isWinter ? "Winter Wear" : isAccessories ? "Fashion Accessories" : "Everyday Fashion"}</p>
      <h1 className="mt-3 text-2xl sm:text-4xl font-semibold text-primary">{isWinter ? "Winter Wear for Women in India" : isFormal ? "Office & Formal Wear for Women" : details.title}</h1>
</div>
      {isAccessories && <Link to="/guides/$slug" params={{slug:"womens-fashion-accessories-india-everyday-style"}} className="shopping-guide-link mt-4 inline-block">5 ways to style everyday outfits with women’s fashion accessories →</Link>}
      {isAccessories && <Link to="/guides/$slug" params={{slug:"new-year-party-accessories-for-women-india"}} className="shopping-guide-link mt-4 inline-block">Party accessories: clutches, jewellery and footwear →</Link>}
      <section className="mt-4" aria-label={isFormal ? "Formal Wear Picks" : isWinter ? "Winter Wear Picks" : isAccessories ? "Fashion Accessories Picks" : "Everyday Fashion Picks"}>
        <div className="shopping-heading"><h2 className="text-2xl font-semibold text-primary">{isWinter ? "Women's Winter Wear Collection" : details.title + " Picks"}</h2><span role="status" className="text-sm text-primary">{visibleCount} of {currentProducts.length} items</span></div>
        {isWinter && <div className="shopping-filters" aria-label="Winter wear filters">{["All","Jackets & coats","Knitwear","Thermals","Other"].map((label,i)=><button type="button" key={label} aria-pressed={activeFilter===(i===0?"all":String(i-1))} onClick={()=>setGroupFilter(i===0?"all":String(i-1))}>{label}</button>)}</div>}
        <div className="flex flex-wrap items-center gap-2 my-3"><label className="sr-only" htmlFor="fashion-search">Search this collection</label><input id="fashion-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products or brands" className="min-h-11 flex-1 min-w-0 rounded-lg border border-border bg-background px-3"/>{(query || activeFilter!=="all") && <button className="shopping-more min-h-11" onClick={()=>{setQuery("");setGroupFilter("all")}}>Clear filters</button>}</div>
        <AffiliateNotice compact/>
        {visibleCount===0 && <p className="my-4">No matching products. Try clearing filters.</p>}
        {filteredGroups.map((group) => (
          <div key={group.title} id={isWinter ? `winter-group-${group.index}` : undefined} className="mt-5 scroll-mt-24" hidden={!group.products.length}>
            {isWinter && <h3 className="text-xl font-semibold text-primary">{group.title}</h3>}
            <ShoppingGrid>{group.products.slice(0,4).map(p=><ShoppingPick key={p.asin} id={"product-"+p.asin} headingLevel={isWinter?4:3} name={p.brand && p.brand!=="Unspecified" ? p.brand+" "+p.title : p.title} benefit={buyingAdvice.get(p.affiliate)?.benefit ?? p.tip} bestFor={buyingAdvice.get(p.affiliate)?.bestFor ?? bestFor(p.title)} fabric={buyingAdvice.get(p.affiliate)?.fabric} fit={buyingAdvice.get(p.affiliate)?.fit} drawback={buyingAdvice.get(p.affiliate)?.drawback} check={buyingAdvice.get(p.affiliate)?.check ?? p.detail} url={p.affiliate} image={p.image}/>)}</ShoppingGrid>
            {isWinter && group.index===0 && activeFilter==="all" && !query && <div className="grid gap-2 md:grid-cols-3 mb-4"><Link to="/guides/$slug" params={{slug:"winter-office-outfits-for-women-india"}} className="shopping-guide-link">Winter office outfits →</Link><Link to="/guides/$slug" params={{slug:"best-thermal-wear-for-women-india"}} className="shopping-guide-link">Thermal wear guide →</Link><Link to="/guides/$slug" params={{slug:"16-winter-jackets-coats-for-women"}} className="shopping-guide-link">Winter jackets and coats →</Link></div>}
            {group.products.length>4 && <ShoppingGrid>{group.products.slice(4).map(p=><ShoppingPick key={p.asin} id={"product-"+p.asin} headingLevel={isWinter?4:3} name={p.brand && p.brand!=="Unspecified" ? p.brand+" "+p.title : p.title} benefit={buyingAdvice.get(p.affiliate)?.benefit ?? p.tip} bestFor={buyingAdvice.get(p.affiliate)?.bestFor ?? bestFor(p.title)} fabric={buyingAdvice.get(p.affiliate)?.fabric} fit={buyingAdvice.get(p.affiliate)?.fit} drawback={buyingAdvice.get(p.affiliate)?.drawback} check={buyingAdvice.get(p.affiliate)?.check ?? p.detail} url={p.affiliate} image={p.image}/>)}</ShoppingGrid>}
          </div>
        ))}
      </section>
      <section className="mt-8 max-w-3xl">      <p className="mt-5 max-w-3xl text-muted-foreground">{isFormal ? "Explore office wear for women, including formal shirts, blazers and trousers. For winter office outfits, layer a knit top or coat over your workwear. Check fabric, measurements and garment details on Amazon before ordering." : isWinter ? "Explore winter wear for women in India, from puffer jackets and long coats to sweaters, cardigans and thermal layers. For cold mornings, layer a thermal base with knitwear and a jacket; for milder days, a cardigan or sweatshirt may be enough. For office outfits, try a tailored coat over trousers and a knit top. Compare fabric, lining, measurements and current product details on Amazon before ordering." : isAccessories ? "Explore jewellery, hair accessories, belts, gloves and finishing touches. Check product dimensions, materials and current details on Amazon before ordering." : "Explore casual tops, leggings, coordinated outfits, footwear and everyday essentials. Compare sizes, materials and current product details on Amazon before ordering."}</p>
      {(isFormal || isWinter) && <p className="mt-6"><Link to="/guides/$slug" params={{ slug: "winter-office-outfits-for-women-india" }} className="font-semibold text-primary underline">Explore winter office wear ideas and shopping picks</Link></p>}
      {isWinter && <p className="mt-6"><Link to="/guides/$slug" params={{ slug: "best-thermal-wear-for-women-india" }} className="font-semibold text-primary underline">Compare 6 thermal wear options for women</Link></p>}
      {(isWinter || isAccessories) && <p className="mt-6"><Link to="/guides/$slug" params={{ slug: "winter-travel-accessories-for-women-india" }} className="font-semibold text-primary underline">Winter trip coming up? Compare 5 practical travel accessories</Link></p>}
      {isWinter && <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
        <Link to="/guides/$slug" params={{ slug: "fleece-lined-winter-leggings-stockings-for-women-india" }} className="font-semibold text-primary underline">Fleece or sheer-look stockings? Compare five picks</Link>
        <Link to="/guides/$slug" params={{ slug: "christmas-new-year-party-outfits-for-women-india" }} className="font-semibold text-primary underline">Sequins or a jumpsuit? Compare holiday outfits</Link>
      </div>}
      {isWinter && <Link to="/guides/$slug" params={{ slug: "16-winter-jackets-coats-for-women" }} className="mt-6 inline-block font-semibold text-primary underline">Read our guide to 16 winter jackets and coats</Link>}
</section>
      {isWinter && <section className="mt-12 max-w-3xl space-y-4" aria-labelledby="winter-buying-tips">
        <h2 id="winter-buying-tips" className="text-2xl font-semibold text-primary">How to choose winter wear for women</h2>
        <p className="text-muted-foreground"><strong>Jackets and coats:</strong> Compare lining, closures and room for layers. A long coat can work with office trousers, while a puffer jacket is a casual layering option.</p>
        <p className="text-muted-foreground"><strong>Sweaters and thermals:</strong> Check fabric composition, care instructions and size charts. Choose layers according to your local weather and daily activities.</p>
        <p className="text-muted-foreground">For more outfit ideas, explore our <Link to="/fashion/$category" params={{category:"formal"}} className="font-semibold text-primary underline">formal wear collection</Link> and <Link to="/fashion/$category" params={{category:"everyday"}} className="font-semibold text-primary underline">everyday fashion picks</Link>.</p>
      </section>}
    </main>
  );
  }
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6">
      <Link to="/fashion" className="text-sm font-semibold text-primary underline underline-offset-4">← All Fashion categories</Link>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-accent">Fashion / {details.title}</p>
      <h1 className="mt-3 text-4xl font-semibold text-primary sm:text-5xl">{details.title}</h1>
      <p className="mt-5 max-w-2xl text-muted-foreground">{details.description}</p>
      <div className="mt-10 rounded-2xl border border-border bg-card p-7">
        <h2 className="text-xl font-semibold text-primary">Products coming soon</h2>
        <p className="mt-3 text-sm text-muted-foreground">We are preparing this collection. No products have been published in this category yet.</p>
      </div>
    </main>
  );
}


