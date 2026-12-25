// Visual merchandising is editorial judgment, not a claim of popularity,
// product performance or a discount. Unreviewed items keep their prior order.
const byGuide: Record<string, readonly string[]> = {
  "christmas-new-year-party-outfits-for-women-india": [
    "B0HHSJPR7N",
    "B0BF5XKSXW",
    "B0G92SFVSX",
    "B0DPX3NJN8",
    "B0D7HXF7L4"
  ],
  "best-thermal-wear-for-women-india": [
    "B0FSDY199X",
    "B0DJLTRZXV",
    "B014SQJEVC",
    "B0CDRBJB8X",
    "B08M3KRYF9",
    "B098Q7NC2X"
  ],
  "winter-travel-accessories-for-women-india": [
    "B0HMLKH621",
    "B0DH8K9ZM3",
    "B083BWSPHP",
    "B0HM43JG5P",
    "B0CR9XFHZ4"
  ],
  "winter-cardigans-sweaters-for-women-india": [
    "B0HCYWZX7H",
    "B0HDDC3DCM",
    "B0HJJTZWDN",
    "B0H6BX87C9"
  ],
  "affordable-beauty-gift-sets-for-women": [
    "B0CSK7YP3H",
    "B09QD29JRP",
    "B07N74S6MZ",
    "B0CHW268JT",
    "B07DXVJSQ5",
    "B0FSKGNCQB"
  ],
  "dry-lips-everyday-care": [
    "B0BJ6XPC77",
    "B007E9JC7W",
    "B07VLKB66C",
    "B00DRE5HGS",
    "B00433ZYH4",
    "B003Q8RTAW"
  ],
  "best-winter-jackets-for-women-india": [
    "B0FPBN6YP2",
    "B0FKHL27DG",
    "B0BB7RTTSW",
    "B0DK3KK7J9",
    "B0FLWH83PX",
    "B07SLX89R2",
    "B08CNR87BZ",
    "B07V3VT1BG"
  ],
  "best-face-moisturizers-for-dry-skin-winter-india": [
    "B0HBWXCGQS",
    "B0FNN5KGC5",
    "B07HQDXKW2",
    "B09ND6NT2C",
    "B01HMLB0LW"
  ],
  "fleece-lined-winter-leggings-stockings-for-women-india": [
    "B0DHGLHCGB",
    "B0DS2SLBKC",
    "B0HR4GZWQ2",
    "B0CQ8GC7TC",
    "B0B8P47GZN"
  ],
  "best-body-lotions-for-dry-skin-in-winter-india": [
    "B0H99LJM4X",
    "B07VV5R3FB",
    "B0CL43S318",
    "B0CBKLKPSV"
  ],
  "elegant-wedding-guest-outfits": [
    "B0H1W8GQMC",
    "B0HTV5FDND",
    "B0CDQBG1BV",
    "B0FS7TVBV5",
    "B0FFBL5S74",
    "B0HJMCHJG3",
    "B083BWSPHP"
  ],
  "winter-office-outfits-for-women-india": [
    "B0HQJDHMJ2",
    "B0HJJTZWDN",
    "B0CS9XPGF5",
    "B0HQ1PFKCX",
    "B0FZBDJPF7",
    "B0HMHYXMQB",
    "B0H5K9ZR63",
    "B0HNVWFVTJ",
    "B0HCYWZX7H",
    "B0H6BX87C9",
    "B0FKHL27DG",
    "B0FLWH83PX",
    "B0HHHM8D4G"
  ]
};
const featuredOrder: readonly string[] = ["B0HHSJPR7N", "B0H1W8GQMC", "B0HTV5FDND", "B0BF5XKSXW", "B0G92SFVSX", "B0CSK7YP3H", "B09QD29JRP", "B07N74S6MZ", "B0DK3L3BH2", "B0HQJDHMJ2", "B0HCYWZX7H", "B0FSDY199X", "B0HMLKH621", "B0DH8K9ZM3", "B083BWSPHP", "B0H6MC7DGG", "B0BDVG99J5", "B0HBWXCGQS", "B0BJ6XPC77", "B0H99LJM4X", "B0DPX3NJN8", "B0D7HXF7L4", "B0DJLTRZXV", "B014SQJEVC", "B0CDRBJB8X", "B08M3KRYF9", "B098Q7NC2X", "B0HM43JG5P", "B0CR9XFHZ4", "B0HDDC3DCM", "B0HJJTZWDN", "B0H6BX87C9", "B0CHW268JT", "B07DXVJSQ5", "B0FSKGNCQB", "B007E9JC7W", "B07VLKB66C", "B00DRE5HGS", "B00433ZYH4", "B003Q8RTAW", "B0FPBN6YP2", "B0FKHL27DG", "B0BB7RTTSW", "B0DK3KK7J9", "B0FLWH83PX", "B07SLX89R2", "B08CNR87BZ", "B07V3VT1BG", "B0FNN5KGC5", "B07HQDXKW2", "B09ND6NT2C", "B01HMLB0LW", "B0DHGLHCGB", "B0DS2SLBKC", "B0HR4GZWQ2", "B0CQ8GC7TC", "B0B8P47GZN", "B07VV5R3FB", "B0CL43S318", "B0CBKLKPSV", "B0CDQBG1BV", "B0FS7TVBV5", "B0FFBL5S74", "B0HJMCHJG3", "B0CS9XPGF5", "B0HQ1PFKCX", "B0FZBDJPF7", "B0HMHYXMQB", "B0H5K9ZR63", "B0HNVWFVTJ", "B0HHHM8D4G"];

export function listingAsin(url: string): string {
  return url.match(/\/dp\/([A-Z0-9]{10})\b/)?.[1] ?? "";
}
export function featuredVisualSort<T>(items: readonly T[], asinOf: (item:T)=>string, slug?:string): T[] {
  const order = slug && byGuide[slug] ? byGuide[slug] : featuredOrder;
  const ranks = new Map(order.map((asin,index)=>[asin,index]));
  return [...items].sort((a,b)=>(ranks.get(asinOf(a)) ?? Number.MAX_SAFE_INTEGER)-(ranks.get(asinOf(b)) ?? Number.MAX_SAFE_INTEGER));
}
export function visualMerchandisingRank(asin:string): number {
  const rank=featuredOrder.indexOf(asin);
  return rank===-1?Number.MAX_SAFE_INTEGER:rank;
}
