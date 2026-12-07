import { products, type Product } from "./products";

export interface Collection {
  slug: string;
  title: string;
  description: string;
  introduction: string;
  guideSlugs: string[];
  matches: (product: Product) => boolean;
}

export const collections: Collection[] = [
  { slug: "skincare", title: "Skincare", description: "Compare skincare products in India, including cleansers, moisturizers for dry skin, sunscreen and face serums, with practical buying guides.", introduction: "Start with a cleanser, moisturizer and sun protection that suit your skin. Extra ingredients are optional, not a substitute for the basics. These are catalogue options to compare, not treatments or personally tested recommendations.", guideSlugs: ["dry-skin-simple-moisturising-routine", "simple-skincare-routine-under-1000"], matches: p => p.category === "Skincare" },
  { slug: "sunscreen", title: "Sunscreen", description: "Compare two SPF 50 sunscreen listings and learn how to read SPF, UVA protection and water-resistance labels.", introduction: "A comfortable texture matters, but appearance alone cannot tell you how well a sunscreen protects. Verify broad-spectrum protection, SPF 30 or higher and water resistance on the current pack; reapply as directed. Neither option here has been independently tested by SkinAndShade.", guideSlugs: ["sunscreen-101-india"], matches: p => /sunscreen/i.test(p.title) },
  { slug: "serums", title: "Face serums", description: "Compare face serum listings, understand their limitations and decide whether an extra skincare step is worth your budget.", introduction: "Serums are optional. Compare the exact ingredient list, concentration where stated, pack size and seller rather than assuming a higher price or more actives means better results. A wash and a toner are not leave-on serums.", guideSlugs: ["budget-serums-that-actually-work"], matches: p => /serum|ampoule/i.test(p.title) },
  { slug: "moisturizers", title: "Moisturizers", description: "Compare face moisturizers for dry skin in India, including creams for winter skincare routines. Learn what to check before choosing a moisturizer.", introduction: "When choosing a moisturizer for dry skin in winter, consider a cream rather than choosing solely by a trending ingredient. Check fragrance and your own tolerances on the current label. No product can be guaranteed suitable for sensitive skin; stop use if it irritates.", guideSlugs: ["simple-skincare-routine-under-1000"], matches: p => p.category === "Skincare" && /moisturizer|creme|cream/i.test(p.title) },
  { slug: "haircare", title: "Hair care", description: "Compare shampoo, conditioner and hair-care set listings, with notes on pack formats and what to verify on Amazon.", introduction: "Choose by whether you need a cleanser, a conditioner for lengths or a multi-product set. Hair fall and persistent scalp symptoms are not interchangeable with dry hair or dandruff; seek professional advice rather than relying on a cosmetic product promise.", guideSlugs: [], matches: p => p.category === "Hair Care" },
  { slug: "fragrance", title: "Fragrance", description: "Compare perfume mist and eau de toilette formats from the SkinAndShade fragrance catalogue.", introduction: "Compare fragrance format, pack size and the exact variant. Longevity and scent preference are personal; these products have not been tested by SkinAndShade. Check the seller and returns terms before ordering.", guideSlugs: [], matches: p => p.category === "Fragrance" },
  { slug: "bath-body", title: "Personal Care", description: "Browse body lotion, menstrual-care products, foot-care accessories and personal-grooming tools, and check pack details and sellers before buying.", introduction: "This collection brings together everyday personal-care products, including body lotion, sanitary pads, foot-care accessories and grooming tools. Compare pack details, materials, attachments and care instructions on the current Amazon listing. These products have not been personally tested by SkinAndShade.", guideSlugs: [], matches: p => p.category === "Personal Care" },

];

export const collectionProducts = (collection: Collection) => products.filter(collection.matches);