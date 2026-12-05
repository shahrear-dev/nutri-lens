export type Category = "Biscuits" | "Snacks" | "Noodles" | "Beverages" | "Dairy";

export const CATEGORIES: Category[] = ["Biscuits", "Snacks", "Noodles", "Beverages", "Dairy"];

export const CATEGORY_BN: Record<Category, string> = {
  Biscuits: "বিস্কুট",
  Snacks: "স্ন্যাক্স",
  Noodles: "নুডলস",
  Beverages: "পানীয়",
  Dairy: "দুগ্ধজাত",
};

export type NutrientKey = "calories" | "carbs" | "sugar" | "protein" | "fat" | "satFat" | "sodium";

/** `null` means "not declared / unknown". `0` means the label states zero. These are never mixed up. */
export type NutrientValues = Record<NutrientKey, number | null>;

export interface NutrientMeta {
  key: NutrientKey;
  label: string;
  labelBn: string;
  unit: "kcal" | "g" | "mg";
}

export const NUTRIENTS: NutrientMeta[] = [
  { key: "calories", label: "Calories", labelBn: "ক্যালরি", unit: "kcal" },
  { key: "carbs", label: "Carbohydrates", labelBn: "শর্করা", unit: "g" },
  { key: "sugar", label: "Total sugar", labelBn: "মোট চিনি", unit: "g" },
  { key: "protein", label: "Protein", labelBn: "প্রোটিন", unit: "g" },
  { key: "fat", label: "Total fat", labelBn: "মোট চর্বি", unit: "g" },
  { key: "satFat", label: "Saturated fat", labelBn: "সম্পৃক্ত চর্বি", unit: "g" },
  { key: "sodium", label: "Sodium", labelBn: "সোডিয়াম", unit: "mg" },
];

export const NUTRIENT_BY_KEY = Object.fromEntries(NUTRIENTS.map((n) => [n.key, n])) as Record<
  NutrientKey,
  NutrientMeta
>;

export const EMPTY_NUTRIENTS: NutrientValues = {
  calories: null,
  carbs: null,
  sugar: null,
  protein: null,
  fat: null,
  satFat: null,
  sodium: null,
};

/** unverified demo sample, community submission awaiting review, or a record a reviewer has confirmed */
export type Verification = "demo" | "pending" | "verified";

/** where the record came from */
export type Origin = "demo-sample" | "community" | "demo-scan";

export type ArtKind = "pouch" | "pillow" | "bottle" | "carton" | "cup";

export interface Product {
  id: string;
  name: string;
  nameBn?: string;
  brand: string;
  category: Category;
  barcode: string | null;
  /** unit used for the per-100 column and the serving size */
  unit: "g" | "ml";
  servingSize: number | null;
  servingLabel: string | null;
  servingsPerPack: number | null;
  perServing: NutrientValues;
  per100: NutrientValues;
  ingredients: string[];
  /** `null` = no allergen information recorded. `[]` = the record lists no allergens. */
  allergens: string[] | null;
  verification: Verification;
  origin: Origin;
  source: string;
  /** ISO date (YYYY-MM-DD) */
  lastUpdated: string;
  /** compressed data URL of a user-supplied label photo */
  image?: string | null;
  art?: { kind: ArtKind; bg: string; pack: string };
  /** precautionary "May contain" statement. Missing/null = not recorded. Kept apart from `allergens`. */
  mayContain?: string[] | null;
  /** missing = no halal information in this record */
  halal?: HalalInfo | null;
  /** only set when a dated price with a stated source exists */
  price?: { bdt: number; asOf: string; source: string } | null;
}

export type HalalClaim = "mark-shown" | "verified" | "not-found" | "unverified";

export interface HalalInfo {
  claim: HalalClaim;
  /** packaging image showing the declaration */
  image?: string | null;
  organization?: string | null;
  reference?: string | null;
  /** where the declaration or certificate evidence came from */
  evidence?: string | null;
  /** ISO date */
  lastChecked?: string | null;
}

export interface Preferences {
  sugarCarbs: boolean;
  sodium: boolean;
  general: boolean;
  avoidAllergens: string[];
}

export const DEFAULT_PREFERENCES: Preferences = {
  sugarCarbs: false,
  sodium: false,
  general: false,
  avoidAllergens: [],
};

export const ALLERGEN_OPTIONS: { value: string; bn: string }[] = [
  { value: "Milk", bn: "দুধ" },
  { value: "Wheat (gluten)", bn: "গম (গ্লুটেন)" },
  { value: "Soy", bn: "সয়া" },
  { value: "Egg", bn: "ডিম" },
  { value: "Peanut", bn: "চিনাবাদাম" },
  { value: "Tree nuts", bn: "গাছের বাদাম" },
  { value: "Fish", bn: "মাছ" },
  { value: "Shellfish", bn: "চিংড়ি ও শেলফিশ" },
  { value: "Sesame", bn: "তিল" },
];

export const DEFAULT_ART: Record<Category, { kind: ArtKind; bg: string; pack: string }> = {
  Biscuits: { kind: "pouch", bg: "#E1F0E6", pack: "#175A3E" },
  Snacks: { kind: "pouch", bg: "#FCEBB8", pack: "#9A6700" },
  Noodles: { kind: "pillow", bg: "#FADDD0", pack: "#9C3D1B" },
  Beverages: { kind: "bottle", bg: "#D7ECF3", pack: "#1F6A86" },
  Dairy: { kind: "carton", bg: "#E8E6F4", pack: "#4C4693" },
};
