"""Reviewed brand-free editorial labels and visual order for real catalogue images.

Order expresses visual merchandising judgment, not popularity, discount or sales.
New ASINs need a reviewed label and a place in their guide's visual order.
"""
from automation.campaign_tracks import PARTY, GIFTS, WEDDING

# Visually distinctive photographs first; rotate eligible sets in product_assets.
VISUAL_ORDER = {
    "new-years-eve-party-outfits-women-india-2027": ["B0HHSJPR7N","B0G92SFVSX","B0BF5XKSXW","B083BWSPHP","B0DPX3NJN8","B0D7HXF7L4","B0FCMKRLPL","B0H6BX87C9","B0CQ8GC7TC","B007E9JC7W"],
    PARTY: ["B0HHSJPR7N","B0BF5XKSXW","B0G92SFVSX","B0DPX3NJN8","B0D7HXF7L4"],
    "best-thermal-wear-for-women-india": ["B0FSDY199X","B0DJLTRZXV","B014SQJEVC","B0CDRBJB8X","B08M3KRYF9","B098Q7NC2X"],
    "winter-travel-accessories-for-women-india": ["B0DK3KK7J9","B0HCYWZX7H","B0B8P47GZN","B0CDRBJB8X","B0FLWH83PX","B0CR9XFHZ4","B0HMLKH621","B0DH8K9ZM3","B083BWSPHP","B0HM43JG5P"],
    "winter-cardigans-sweaters-for-women-india": ["B0HCYWZX7H","B0HDDC3DCM","B0HJJTZWDN","B0H6BX87C9"],
    GIFTS: ["B0CSK7YP3H","B09QD29JRP","B07N74S6MZ","B0CHW268JT","B07DXVJSQ5","B0FSKGNCQB"],
    "dry-lips-everyday-care": ["B0BJ6XPC77","B007E9JC7W","B07VLKB66C","B00DRE5HGS","B00433ZYH4","B003Q8RTAW"],
    "best-winter-jackets-for-women-india": ["B0FPBN6YP2","B0FKHL27DG","B0BB7RTTSW","B0DK3KK7J9","B0FLWH83PX","B07SLX89R2","B08CNR87BZ","B07V3VT1BG"],
    "best-face-moisturizers-for-dry-skin-winter-india": ["B0HBWXCGQS","B0FNN5KGC5","B07HQDXKW2","B09ND6NT2C","B01HMLB0LW"],
    "fleece-lined-winter-leggings-stockings-for-women-india": ["B0DHGLHCGB","B0DS2SLBKC","B0HR4GZWQ2","B0CQ8GC7TC","B0B8P47GZN"],
    "best-body-lotions-for-dry-skin-in-winter-india": ["B0H99LJM4X","B07VV5R3FB","B0CL43S318","B0CBKLKPSV"],
    WEDDING: ["B0H1W8GQMC","B0HTV5FDND","B0CDQBG1BV","B0FS7TVBV5","B0FFBL5S74","B0HJMCHJG3","B083BWSPHP"],
    "winter-office-outfits-for-women-india": ["B0HQJDHMJ2","B0HJJTZWDN","B0CS9XPGF5","B0HQ1PFKCX","B0FZBDJPF7","B0HMHYXMQB","B0H5K9ZR63","B0HNVWFVTJ","B0HCYWZX7H","B0H6BX87C9","B0FKHL27DG","B0FLWH83PX","B0HHHM8D4G"],
}
# ASIN: (brand-free label, catchy editorial headline, short relevant styling/detail cue)
EDITORIAL = {
"B0FCMKRLPL":("Silver glitter evening clutch","Small detail. Big sparkle.","Check phone fit and clasp"),
"B0HHSJPR7N":("Red shimmer evening dress","Own the evening","A bold look for a dressy dinner"),
"B0G92SFVSX":("Sequin bodycon dress","Bring on the sparkle","A fitted silhouette for party plans"),
"B0BF5XKSXW":("V-neck jumpsuit","One piece. Big impact.","Style it for dinner and beyond"),
"B0DPX3NJN8":("Brown backless dress","Understated after dark","An indoor dinner look without sequins"),
"B0D7HXF7L4":("Off-white sleeveless dress","Keep it elegant","Add a favourite layer on colder evenings"),
"B0FSDY199X":("Full-sleeve thermal innerwear set","Warm layers, effortless looks","A coordinated base for cold-weather travel"),
"B0DJLTRZXV":("Cotton-viscose thermal set","Your invisible winter layer","Compare upper and lower layers for travel"),
"B014SQJEVC":("Three-quarter sleeve thermal top","Layer without the bulk","A base under office shirts and kurtas"),
"B0CDRBJB8X":("Round-neck full-sleeve thermal vest","Start with the essentials","A full-sleeve base layer"),
"B08M3KRYF9":("Full-sleeve V-neck thermal top","Warmth under your favourite knit","Check neckline and sleeve coverage"),
"B098Q7NC2X":("Slim-fit three-quarter sleeve thermal top","A neat winter base","Compare fit beneath everyday kurtas"),
"B0HM43JG5P":("Winter hat, neck warmer & gloves set","Pack all three","A coordinated winter accessory set"),
"B0HMLKH621":("Multicolour knitted winter muffler","Wrap up in colour","A cosy accent for everyday commutes"),
"B0CR9XFHZ4":("Cushioned winter socks","The layer you might forget","Check sock thickness for your shoes"),
"B0DH8K9ZM3":("Plush ear muffs","Cute cold-weather detail","A playful accessory for city walks"),
"B083BWSPHP":("Embroidered shawl","A little elegance, a little warmth","A layer for dinners and celebrations"),
"B0HCYWZX7H":("Full-sleeve cardigan sweater","The versatile knit","Layer it for office and everyday plans"),
"B0HJJTZWDN":("Button-front cardigan with pockets","A polished winter knit","Try it with neutral pieces"),
"B0H6BX87C9":("Acrylic cardigan","Soft neutral layers","Wear over a collared shirt or tee"),
"B0HDDC3DCM":("Pullover knitwear","Cosy by design","Consider for everyday looks and travel"),
"B09QD29JRP":("Lavender body-care gift set","A gift with a little luxury","Compare the bath and body contents"),
"B07N74S6MZ":("Cocoa shea bath gift set","Make gifting feel special","A bath and body collection"),
"B0CSK7YP3H":("Assorted perfume gift set","For the fragrance lover","Compare the included scents"),
"B0CHW268JT":("Unisex perfume duo","Two scents, one gift","Compare notes and pack details"),
"B07DXVJSQ5":("Six-piece facial-care kit","A little pamper time","Check included products and suitability"),
"B0FSKGNCQB":("Keratin shampoo & conditioner combo","A hair-care gift idea","Compare ingredients and pack details"),
"B003Q8RTAW":("Tube lip balm","A pocket-sized essential","A tube format for your everyday bag"),
"B007E9JC7W":("Original care lip balm","Keep it simple","A convenient stick format"),
"B07VLKB66C":("Original lip therapy balm","A winter bag essential","Compare balm texture and format"),
"B0BJ6XPC77":("Ceramide & hyaluronic lip balm","Give lips some attention","Check the current pack and protection label"),
"B00DRE5HGS":("Lip defense balm","Before you head outdoors","Compare the protection label"),
"B00433ZYH4":("Lip moisturiser","Small but useful","Check the label and stick format"),
"B0FPBN6YP2":("Women's winter jacket","Polished winter dressing","Style with trousers or ankle boots"),
"B07SLX89R2":("Navy jacket","Classic cold-weather colour","Pair with denim or neutral trousers"),
"B0DK3KK7J9":("Sporty winter jacket","Casual layers on the go","Try with joggers or jeans"),
"B0FLWH83PX":("Lightweight jacket","Easy everyday layers","Consider for milder winter days"),
"B08CNR87BZ":("Everyday winter jacket","A neutral wardrobe layer","Style for casual commutes"),
"B0BB7RTTSW":("Casual fashion jacket","Weekend layering, sorted","Pair with high-waisted jeans"),
"B0FKHL27DG":("Women's layered winter jacket","A sharper winter silhouette","Style with a knit and boots"),
"B07V3VT1BG":("Zip-up hooded sweatshirt","Off-duty winter comfort","Layer indoors or under an outer coat"),
"B01HMLB0LW":("Moisturising cream","Keep your routine simple","Compare texture and pack size"),
"B07HQDXKW2":("Rich moisturising cream","For a richer cream texture","Check ingredients and suitability"),
"B0HBWXCGQS":("Serum-infused gel moisturiser","Light texture, winter routine","Compare gel and cream formats"),
"B09ND6NT2C":("Face & body moisturising cream","One more texture to compare","Check the label for intended use"),
"B0FNN5KGC5":("Marula oil face moisturiser","A winter skincare shortlist","Compare the ingredients and pack"),
"B0CQ8GC7TC":("Thermal fleece leggings","For chilliest commutes","Compare lining and fit"),
"B0B8P47GZN":("Winter leggings","Layer your everyday look","Try under a long top"),
"B0HR4GZWQ2":("Translucent-look stockings","The sheer-look finish","Check whether warmth meets your needs"),
"B0DHGLHCGB":("Dual-tone thermal leggings","Keep the dress, add a layer","Compare the sheer-effect finish"),
"B0DS2SLBKC":("Thermal-style translucent leggings","Dress up on cooler nights","Try with a longer coat"),
"B0CBKLKPSV":("Deep moisture body lotion twin pack","Make body care part of winter","Compare the twin pack"),
"B0CL43S318":("Coconut milk body lotion twin pack","A daily winter ritual","Check texture and pack details"),
"B0H99LJM4X":("Cocoa butter body lotion","Cosy body-care vibes","Compare the lotion's texture"),
"B07VV5R3FB":("Milk & saffron body lotion","A winter routine idea","Compare ingredients and size"),
"B0HTV5FDND":("Velvet embroidered sharara","Velvet for the evening","A festive silhouette for reception plans"),
"B0HJMCHJG3":("Embroidered straight kurta","Daytime ceremony elegance","Pair with trousers you already own"),
"B0FFBL5S74":("Embroidered Anarkali","A graceful festive look","Style for an evening ceremony"),
"B0FS7TVBV5":("Embroidered sharara","Ready for the sangeet","Check fit and room to move"),
"B0CDQBG1BV":("Banarasi-style saree","Timeless festive dressing","Choose for the ceremony or reception"),
"B0H1W8GQMC":("Embroidered lehenga with dupatta","Make an entrance","Let the embroidery do the work"),
"B0FZBDJPF7":("Grey textured buttoned overcoat","Tailored for winter","Style with a black turtleneck"),
"B0HQJDHMJ2":("Beige belted longline trench coat","A polished office silhouette","Try with knee-high boots"),
"B0CS9XPGF5":("Yellow smart-casual blazer","Brighten a workday","Keep the rest of the outfit neutral"),
"B0HNVWFVTJ":("Contrast-collared sweatshirt","Relaxed office layering","Pair with straight trousers"),
"B0HQ1PFKCX":("Printed winter co-ord set","A coordinated winter look","Check the included garments"),
"B0HMHYXMQB":("Tailored business blazer","Meeting-ready layers","Check shoulder room and lining"),
"B0H5K9ZR63":("Beige women's blazer","Neutrals for work","Layer a thermal underneath if needed"),
"B0HHHM8D4G":("Daffodil winter wear","A fresh winter option","Check the exact garment and fabric"),
}

def visual_rank(slug, asin):
    order=VISUAL_ORDER.get(slug,[])
    return order.index(asin) if asin in order else len(order)+100

def copy_for_photo(asin):
    if asin not in EDITORIAL: raise RuntimeError("Slot held: review brand-free editorial text for "+asin)
    return EDITORIAL[asin]
