import { withCheckDigit } from "@/lib/barcode";
import type { ArtKind, Category, HalalInfo, NutrientValues, Product } from "@/lib/types";

/**
 * DEMO DATA ONLY.
 * Every record below is invented for the Nutri-Lens prototype. Brand names are fictional, the numbers are
 * plausible but made up, and none of it comes from a real product label. Barcodes use the GS1 "299" range
 * (reserved for restricted/internal use), so they will never match a real retail product.
 *
 * To move to real data, replace this file with a database or API call that returns `Product[]`.
 */

const SOURCE = "Demo sample created for the Nutri-Lens prototype. Not taken from a real product label.";
const UPDATED = "2026-11-20";

const r1 = (n: number) => Math.round(n * 10) / 10;

function derivePerServing(per100: NutrientValues, servingSize: number | null): NutrientValues {
  const scale = (v: number | null, digits: "int" | "one") => {
    if (v === null || servingSize === null) return null;
    const x = (v * servingSize) / 100;
    return digits === "int" ? Math.round(x) : r1(x);
  };
  return {
    calories: scale(per100.calories, "int"),
    carbs: scale(per100.carbs, "one"),
    sugar: scale(per100.sugar, "one"),
    protein: scale(per100.protein, "one"),
    fat: scale(per100.fat, "one"),
    satFat: scale(per100.satFat, "one"),
    sodium: scale(per100.sodium, "int"),
  };
}

interface Def {
  id: string;
  name: string;
  nameBn: string;
  brand: string;
  category: Category;
  seq: number;
  unit: "g" | "ml";
  servingSize: number;
  servingLabel: string;
  servingsPerPack: number | null;
  per100: NutrientValues;
  /** use when the label only declares per-serving values */
  perServingOnly?: NutrientValues;
  ingredients: string[];
  allergens: string[] | null;
  art: { kind: ArtKind; bg: string; pack: string };
}

function build(d: Def): Product {
  const hasPer100 = !d.perServingOnly;
  const blank: NutrientValues = {
    calories: null,
    carbs: null,
    sugar: null,
    protein: null,
    fat: null,
    satFat: null,
    sodium: null,
  };
  return {
    id: d.id,
    name: d.name,
    nameBn: d.nameBn,
    brand: d.brand,
    category: d.category,
    barcode: withCheckDigit(`299${String(d.seq).padStart(9, "0")}`),
    unit: d.unit,
    servingSize: d.servingSize,
    servingLabel: d.servingLabel,
    servingsPerPack: d.servingsPerPack,
    per100: hasPer100 ? d.per100 : blank,
    perServing: d.perServingOnly ?? derivePerServing(d.per100, d.servingSize),
    ingredients: d.ingredients,
    allergens: d.allergens,
    verification: "demo",
    origin: "demo-sample",
    source: SOURCE,
    lastUpdated: UPDATED,
    art: d.art,
  };
}

export const DEMO_PRODUCTS: Product[] = [
  build({
    id: "kashful-glucose-biscuit",
    name: "Glucose Biscuit",
    nameBn: "গ্লুকোজ বিস্কুট",
    brand: "Kashful Foods",
    category: "Biscuits",
    seq: 1001,
    unit: "g",
    servingSize: 25,
    servingLabel: "4 biscuits",
    servingsPerPack: 8,
    per100: { calories: 450, carbs: 74, sugar: 22, protein: 7, fat: 14, satFat: 6.5, sodium: 290 },
    ingredients: [
      "Wheat flour",
      "Sugar",
      "Palm oil",
      "Invert sugar syrup",
      "Milk solids",
      "Raising agents (sodium bicarbonate, ammonium bicarbonate)",
      "Salt",
      "Emulsifier (soy lecithin)",
      "Artificial flavour (vanilla)",
    ],
    allergens: ["Wheat (gluten)", "Milk", "Soy"],
    art: { kind: "pouch", bg: "#E1F0E6", pack: "#175A3E" },
  }),
  build({
    id: "rupsha-choco-cream-biscuit",
    name: "Choco Cream Sandwich Biscuit",
    nameBn: "চকো ক্রিম স্যান্ডউইচ বিস্কুট",
    brand: "Rupsha Bakers",
    category: "Biscuits",
    seq: 1002,
    unit: "g",
    servingSize: 30,
    servingLabel: "2 biscuits",
    servingsPerPack: 5,
    per100: { calories: 490, carbs: 68, sugar: 36, protein: 5, fat: 22, satFat: 11, sodium: 180 },
    ingredients: [
      "Sugar",
      "Wheat flour",
      "Palm oil",
      "Cocoa powder",
      "Glucose syrup",
      "Skimmed milk powder",
      "Emulsifier (soy lecithin)",
      "Raising agent (sodium bicarbonate)",
      "Salt",
      "Artificial flavour",
    ],
    allergens: ["Wheat (gluten)", "Milk", "Soy"],
    art: { kind: "pouch", bg: "#EADFD3", pack: "#5B3A21" },
  }),
  build({
    id: "kashful-wholewheat-biscuit",
    name: "Wholewheat Tea Biscuit",
    nameBn: "হোলহুইট চা-বিস্কুট",
    brand: "Kashful Foods",
    category: "Biscuits",
    seq: 1003,
    unit: "g",
    servingSize: 30,
    servingLabel: "2 biscuits",
    servingsPerPack: 6,
    per100: { calories: 470, carbs: 64, sugar: 16, protein: 7.5, fat: 19, satFat: 9, sodium: 410 },
    ingredients: [
      "Wholewheat flour",
      "Palm oil",
      "Sugar",
      "Wheat bran",
      "Raising agents (sodium bicarbonate)",
      "Salt",
      "Malt extract",
    ],
    allergens: ["Wheat (gluten)"],
    art: { kind: "pouch", bg: "#EFE8CF", pack: "#6B5A1E" },
  }),
  build({
    id: "dhansiri-spicy-chanachur",
    name: "Spicy Chanachur Mix",
    nameBn: "ঝাল চানাচুর মিক্স",
    brand: "Dhansiri Snacks",
    category: "Snacks",
    seq: 2001,
    unit: "g",
    servingSize: 30,
    servingLabel: "about 3 tablespoons",
    servingsPerPack: 5,
    // Saturated fat is deliberately left undeclared (null) to demonstrate "missing is not zero".
    per100: { calories: 520, carbs: 45, sugar: 2.5, protein: 14, fat: 32, satFat: null, sodium: 780 },
    ingredients: [
      "Chickpea flour (besan)",
      "Vegetable oil",
      "Fried lentils",
      "Rice flakes (chira)",
      "Salt",
      "Spices (chilli, cumin, turmeric)",
      "Citric acid",
    ],
    // Allergen statement not recorded for this demo entry.
    allergens: null,
    art: { kind: "pouch", bg: "#FCEBB8", pack: "#9A6700" },
  }),
  build({
    id: "bogura-potato-crackers",
    name: "Salted Potato Crackers",
    nameBn: "লবণাক্ত আলুর ক্র্যাকার",
    brand: "Bogura Bites",
    category: "Snacks",
    seq: 2002,
    unit: "g",
    servingSize: 25,
    servingLabel: "1 small pack",
    servingsPerPack: 4,
    per100: { calories: 510, carbs: 58, sugar: 3, protein: 6, fat: 28, satFat: 12, sodium: 640 },
    ingredients: [
      "Potato",
      "Palm oil",
      "Maize starch",
      "Salt",
      "Yeast extract",
      "Maltodextrin",
      "Flavour enhancer (monosodium glutamate)",
      "Antioxidant (TBHQ)",
    ],
    allergens: [],
    art: { kind: "pouch", bg: "#F6DDD6", pack: "#A8412A" },
  }),
  build({
    id: "shorishar-masala-noodles",
    name: "Instant Masala Noodles",
    nameBn: "ইনস্ট্যান্ট মশলা নুডলস",
    brand: "Shorishar Kitchen",
    category: "Noodles",
    seq: 3001,
    unit: "g",
    servingSize: 75,
    servingLabel: "1 pack with seasoning",
    servingsPerPack: 1,
    per100: { calories: 440, carbs: 62, sugar: 3.5, protein: 9, fat: 17, satFat: 8, sodium: 1650 },
    ingredients: [
      "Wheat flour",
      "Palm oil",
      "Salt",
      "Maltodextrin",
      "Sugar",
      "Flavour enhancer (monosodium glutamate)",
      "Spices",
      "Yeast extract",
      "Hydrolysed vegetable protein (soy)",
      "Caramel colour",
    ],
    allergens: ["Wheat (gluten)", "Soy"],
    art: { kind: "pillow", bg: "#FADDD0", pack: "#9C3D1B" },
  }),
  build({
    id: "tetulia-chicken-noodles",
    name: "Chicken Flavour Noodles",
    nameBn: "চিকেন ফ্লেভার নুডলস",
    brand: "Tetulia Foods",
    category: "Noodles",
    seq: 3002,
    unit: "g",
    servingSize: 70,
    servingLabel: "1 pack with seasoning",
    servingsPerPack: 1,
    per100: { calories: 455, carbs: 63, sugar: 2.8, protein: 10, fat: 18, satFat: 8.5, sodium: 1480 },
    ingredients: [
      "Wheat flour",
      "Palm oil",
      "Salt",
      "Chicken flavour powder",
      "Maltodextrin",
      "Flavour enhancer (monosodium glutamate)",
      "Spices",
      "Preservative (sodium benzoate)",
    ],
    allergens: ["Wheat (gluten)", "Soy", "Egg"],
    art: { kind: "pillow", bg: "#F8E6C7", pack: "#B4620C" },
  }),
  build({
    id: "mohua-mango-drink",
    name: "Mango Fruit Drink",
    nameBn: "আম ফলের পানীয়",
    brand: "Mohua Beverages",
    category: "Beverages",
    seq: 4001,
    unit: "ml",
    servingSize: 250,
    servingLabel: "1 glass",
    servingsPerPack: 4,
    per100: { calories: 52, carbs: 12.8, sugar: 12, protein: 0.2, fat: 0.1, satFat: 0, sodium: 12 },
    ingredients: [
      "Water",
      "Sugar",
      "Mango pulp (14%)",
      "Acidity regulator (citric acid)",
      "Pectin",
      "Preservative (sodium benzoate)",
      "Artificial flavour",
    ],
    allergens: [],
    art: { kind: "bottle", bg: "#FCE9B2", pack: "#C77700" },
  }),
  build({
    id: "surma-lemon-fizz-zero",
    name: "Lemon Fizz Zero Sugar",
    nameBn: "লেবু ফিজ (চিনি ছাড়া)",
    brand: "Surma Drinks",
    category: "Beverages",
    seq: 4002,
    unit: "ml",
    servingSize: 250,
    servingLabel: "1 glass",
    servingsPerPack: 2,
    // Sugar is a declared zero here, which is different from "not declared".
    per100: { calories: 1, carbs: 0.3, sugar: 0, protein: 0, fat: 0, satFat: 0, sodium: 8 },
    ingredients: [
      "Carbonated water",
      "Acidity regulator (citric acid)",
      "Artificial sweeteners (sucralose, acesulfame potassium)",
      "Natural flavour (lemon)",
      "Preservative (sodium benzoate)",
    ],
    allergens: [],
    art: { kind: "bottle", bg: "#E4F4C8", pack: "#4F8A10" },
  }),
  build({
    id: "nodi-uht-full-cream-milk",
    name: "UHT Full Cream Milk",
    nameBn: "ইউএইচটি ফুল ক্রিম দুধ",
    brand: "Nodi Dairy",
    category: "Dairy",
    seq: 5001,
    unit: "ml",
    servingSize: 200,
    servingLabel: "1 cup",
    servingsPerPack: 5,
    per100: { calories: 65, carbs: 4.7, sugar: 4.7, protein: 3.3, fat: 3.5, satFat: 2.3, sodium: 45 },
    ingredients: ["Full cream milk (100%)"],
    allergens: ["Milk"],
    art: { kind: "carton", bg: "#E8E6F4", pack: "#4C4693" },
  }),
  build({
    id: "nodi-plain-yoghurt",
    name: "Plain Yoghurt",
    nameBn: "টক দই",
    brand: "Nodi Dairy",
    category: "Dairy",
    seq: 5002,
    unit: "g",
    servingSize: 150,
    servingLabel: "1 cup",
    servingsPerPack: 1,
    per100: { calories: 62, carbs: 4.6, sugar: 4.4, protein: 3.6, fat: 3.3, satFat: 2.1, sodium: 48 },
    ingredients: ["Full cream milk", "Starter culture (lactic cultures)"],
    allergens: ["Milk"],
    art: { kind: "cup", bg: "#DFEFF5", pack: "#2A7C9B" },
  }),
  {
    id: "meghna-assorted-toffee",
    name: "Assorted Toffee (incomplete record)",
    nameBn: "মিক্সড টফি (অসম্পূর্ণ তথ্য)",
    brand: "Meghna Sweets",
    category: "Snacks",
    barcode: withCheckDigit("299000002003"),
    unit: "g",
    servingSize: null,
    servingLabel: null,
    servingsPerPack: null,
    perServing: { calories: null, carbs: null, sugar: null, protein: null, fat: null, satFat: null, sodium: null },
    per100: { calories: 390, carbs: null, sugar: null, protein: null, fat: null, satFat: null, sodium: null },
    ingredients: [],
    allergens: null,
    verification: "demo",
    origin: "demo-sample",
    source: SOURCE,
    lastUpdated: UPDATED,
    art: { kind: "pouch", bg: "#EDE3F2", pack: "#6D3B85" },
  },
  build({
    id: "nodi-sweet-doi-cup",
    name: "Sweet Doi Cup",
    nameBn: "মিষ্টি দই কাপ",
    brand: "Nodi Dairy",
    category: "Dairy",
    seq: 5003,
    unit: "g",
    servingSize: 80,
    servingLabel: "1 cup",
    servingsPerPack: 1,
    per100: { calories: 0, carbs: 0, sugar: 0, protein: 0, fat: 0, satFat: 0, sodium: 0 }, // ignored (perServingOnly)
    // This label declares per-serving values only, so the per-100 g column stays "not declared".
    perServingOnly: { calories: 112, carbs: 17.6, sugar: 15.2, protein: 3, fat: 3.4, satFat: 2.1, sodium: 42 },
    ingredients: ["Full cream milk", "Sugar", "Starter culture (lactic cultures)", "Stabiliser"],
    allergens: ["Milk"],
    art: { kind: "cup", bg: "#F6E3EA", pack: "#A23F66" },
  }),
];

/** A drawn placeholder panel. It deliberately imitates no real certification body or logo. */
const DEMO_HALAL_PANEL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="#f4efe2"/><rect x="24" y="24" width="592" height="372" rx="18" fill="none" stroke="#6b5a1e" stroke-width="3" stroke-dasharray="10 8"/><text x="320" y="82" font-family="sans-serif" font-size="26" text-anchor="middle" fill="#4a3f15">DEMO PACKAGING PANEL</text><circle cx="320" cy="220" r="96" fill="#fff" stroke="#175a3e" stroke-width="8"/><text x="320" y="214" font-family="sans-serif" font-size="38" font-weight="700" text-anchor="middle" fill="#175a3e">হালাল</text><text x="320" y="256" font-family="sans-serif" font-size="30" font-weight="700" text-anchor="middle" fill="#175a3e">HALAL</text><text x="320" y="364" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#4a3f15">Illustration only. Not a real certification mark.</text></svg>',
)}`;

const DEMO_EXTRAS: Record<string, { mayContain?: string[]; halal?: HalalInfo; price?: number }> = {
  "kashful-glucose-biscuit": {
    mayContain: ["Peanut", "Tree nuts"],
    halal: {
      claim: "mark-shown",
      image: DEMO_HALAL_PANEL,
      evidence: "Drawn demo illustration of a packaging panel. Not a photo of a real package.",
      lastChecked: UPDATED,
    },
    price: 40,
  },
  "rupsha-choco-cream-biscuit": { mayContain: ["Peanut"], halal: { claim: "not-found" }, price: 35 },
  "kashful-wholewheat-biscuit": { mayContain: ["Milk"], price: 55 },
  "tetulia-chicken-noodles": { halal: { claim: "unverified", evidence: "Demo note with no packaging image or certificate attached." } },
};

for (const p of DEMO_PRODUCTS) {
  const x = DEMO_EXTRAS[p.id];
  if (!x) continue;
  p.mayContain = x.mayContain ?? null;
  p.halal = x.halal ?? null;
  p.price = x.price ? { bdt: x.price, asOf: UPDATED, source: "Invented demo price per pack" } : null;
}

export function getDemoProduct(id: string): Product | undefined {
  return DEMO_PRODUCTS.find((p) => p.id === id);
}
