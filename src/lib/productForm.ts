import { isValidGtin } from "./barcode";
import {
  CATEGORIES,
  DEFAULT_ART,
  EMPTY_NUTRIENTS,
  NUTRIENTS,
  type Category,
  type NutrientKey,
  type NutrientValues,
  type Origin,
  type Product,
  type Verification,
} from "./types";

export type AllergenMode = "unknown" | "none" | "listed";

export interface FormValues {
  name: string;
  nameBn: string;
  brand: string;
  category: Category | "";
  barcode: string;
  unit: "g" | "ml";
  servingSize: string;
  servingLabel: string;
  servingsPerPack: string;
  perServing: Record<NutrientKey, string>;
  per100: Record<NutrientKey, string>;
  ingredients: string;
  allergenMode: AllergenMode;
  allergens: string[];
  mayContain: string[];
  halalSeen: "unknown" | "mark-shown" | "not-found";
  halalImage: string | null;
}

const blankNutrientStrings = (): Record<NutrientKey, string> => ({
  calories: "",
  carbs: "",
  sugar: "",
  protein: "",
  fat: "",
  satFat: "",
  sodium: "",
});

export function emptyForm(overrides: Partial<FormValues> = {}): FormValues {
  return {
    name: "",
    nameBn: "",
    brand: "",
    category: "",
    barcode: "",
    unit: "g",
    servingSize: "",
    servingLabel: "",
    servingsPerPack: "",
    perServing: blankNutrientStrings(),
    per100: blankNutrientStrings(),
    ingredients: "",
    allergenMode: "unknown",
    allergens: [],
    mayContain: [],
    halalSeen: "unknown",
    halalImage: null,
    ...overrides,
  };
}

const toStr = (n: number | null) => (n === null ? "" : String(n));
const mapStr = (v: NutrientValues): Record<NutrientKey, string> => ({
  calories: toStr(v.calories),
  carbs: toStr(v.carbs),
  sugar: toStr(v.sugar),
  protein: toStr(v.protein),
  fat: toStr(v.fat),
  satFat: toStr(v.satFat),
  sodium: toStr(v.sodium),
});

export function valuesFromProduct(p: Product): FormValues {
  return {
    name: p.name,
    nameBn: p.nameBn ?? "",
    brand: p.brand,
    category: p.category,
    barcode: "", // a scan draft never reuses the sample's barcode
    unit: p.unit,
    servingSize: toStr(p.servingSize),
    servingLabel: p.servingLabel ?? "",
    servingsPerPack: toStr(p.servingsPerPack),
    perServing: mapStr(p.perServing),
    per100: mapStr(p.per100),
    ingredients: p.ingredients.join(", "),
    allergenMode: p.allergens === null ? "unknown" : p.allergens.length === 0 ? "none" : "listed",
    allergens: p.allergens ?? [],
    mayContain: p.mayContain ?? [],
    // a scan draft never inherits halal information from a sample record
    halalSeen: "unknown",
    halalImage: null,
  };
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Returns null for blank, NaN for invalid, otherwise the number. Accepts Bangla digits. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  if (s === "") return null;
  if (!/^\d+(\.\d+)?$/.test(s)) return Number.NaN;
  return Number(s);
}

/** Splits an ingredient list on commas/newlines/semicolons, but not on commas inside brackets. */
export function splitIngredients(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if ((ch === "," || ch === "\n" || ch === ";" || ch === "،") && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function nutrientsFrom(strings: Record<NutrientKey, string>): NutrientValues {
  const out: NutrientValues = { ...EMPTY_NUTRIENTS };
  for (const n of NUTRIENTS) {
    const v = parseNumber(strings[n.key]);
    out[n.key] = v === null || Number.isNaN(v) ? null : v;
  }
  return out;
}

export function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Lenient: invalid numbers become null. Use `validate` before saving. */
export function buildProduct(
  v: FormValues,
  meta: { id: string; origin: Origin; source: string; image: string | null; verification?: Verification },
): Product {
  const category: Category = v.category === "" ? "Snacks" : v.category;
  const size = parseNumber(v.servingSize);
  const perPack = parseNumber(v.servingsPerPack);
  const barcode = v.barcode.trim();
  return {
    id: meta.id,
    name: v.name.trim() || "Untitled product",
    nameBn: v.nameBn.trim() || undefined,
    brand: v.brand.trim() || "Brand not entered",
    category,
    barcode: barcode === "" ? null : barcode,
    unit: v.unit,
    servingSize: size === null || Number.isNaN(size) ? null : size,
    servingLabel: v.servingLabel.trim() || null,
    servingsPerPack: perPack === null || Number.isNaN(perPack) ? null : perPack,
    perServing: nutrientsFrom(v.perServing),
    per100: nutrientsFrom(v.per100),
    ingredients: splitIngredients(v.ingredients),
    allergens: v.allergenMode === "unknown" ? null : v.allergenMode === "none" ? [] : v.allergens,
    mayContain: v.mayContain.length ? v.mayContain : null,
    halal:
      v.halalSeen === "unknown"
        ? null
        : {
            claim: v.halalSeen,
            image: v.halalSeen === "mark-shown" ? v.halalImage : null,
            evidence:
              v.halalSeen === "mark-shown"
                ? `Reported by the submitter${v.halalImage ? " with a packaging photo" : " without a photo"}. Not checked.`
                : "Submitter did not find a halal declaration on the pack. Not checked.",
            lastChecked: null,
          },
    verification: meta.verification ?? "pending",
    origin: meta.origin,
    source: meta.source,
    lastUpdated: todayIso(),
    image: meta.image,
    art: DEFAULT_ART[category],
  };
}

export type Errors = Record<string, string>;

const GRAMS: NutrientKey[] = ["carbs", "sugar", "protein", "fat", "satFat"];

export function validate(v: FormValues, opts: { barcodeTaken: (code: string) => boolean }): Errors {
  const e: Errors = {};

  const name = v.name.trim();
  if (!name) e.name = "Enter the product name as printed on the pack.";
  else if (name.length < 2) e.name = "The name needs at least 2 characters.";
  else if (name.length > 80) e.name = "Keep the name under 80 characters.";

  const brand = v.brand.trim();
  if (!brand) e.brand = "Enter the brand or manufacturer.";
  else if (brand.length < 2) e.brand = "The brand needs at least 2 characters.";
  else if (brand.length > 60) e.brand = "Keep the brand under 60 characters.";

  if (!CATEGORIES.includes(v.category as Category)) e.category = "Choose a category.";

  const code = v.barcode.trim();
  if (code) {
    if (!/^\d+$/.test(code)) e.barcode = "A barcode has digits only. Remove spaces or letters.";
    else if (![8, 12, 13, 14].includes(code.length)) e.barcode = "Barcodes have 8, 12, 13 or 14 digits. Check for a missing digit.";
    else if (!isValidGtin(code)) e.barcode = "That barcode's check digit doesn't match. Re-read the digits under the bars.";
    else if (opts.barcodeTaken(code)) e.barcode = "A product with this barcode is already in the catalogue.";
  }

  const size = parseNumber(v.servingSize);
  if (Number.isNaN(size)) e.servingSize = "Use a number such as 25 or 12.5.";
  else if (size !== null && (size <= 0 || size > 2000)) e.servingSize = "Serving size should be between 1 and 2000.";

  const perPack = parseNumber(v.servingsPerPack);
  if (Number.isNaN(perPack)) e.servingsPerPack = "Use a number such as 4.";
  else if (perPack !== null && (perPack <= 0 || perPack > 500)) e.servingsPerPack = "Enter a number between 1 and 500.";

  let anyNutrition = false;
  let anyPerServing = false;
  for (const n of NUTRIENTS) {
    for (const col of ["perServing", "per100"] as const) {
      const raw = v[col][n.key];
      const num = parseNumber(raw);
      const field = `${col}.${n.key}`;
      if (num === null) continue;
      anyNutrition = true;
      if (col === "perServing") anyPerServing = true;
      if (Number.isNaN(num)) {
        e[field] = "Use a number only, such as 12.5.";
        continue;
      }
      if (n.key === "calories") {
        const cap = col === "per100" ? 900 : 2000;
        if (num > cap) e[field] = `Calories can't be more than ${cap} here. Check the number.`;
      } else if (n.key === "sodium") {
        const cap = col === "per100" ? 40000 : 40000;
        if (num > cap) e[field] = "That sodium amount is too high to be right. Check the unit (mg).";
      } else if (GRAMS.includes(n.key)) {
        if (col === "per100" && num > 100) e[field] = "Per 100 g or ml, this can't be more than 100 g.";
        if (col === "perServing" && size !== null && !Number.isNaN(size) && v.unit === "g" && num > size)
          e[field] = `A serving of ${size} g can't contain ${num} g of this.`;
      }
    }
  }

  if (anyPerServing && (size === null || Number.isNaN(size))) {
    if (!e.servingSize) e.servingSize = "Enter the serving size to record per-serving values.";
  }

  for (const col of ["perServing", "per100"] as const) {
    const sugar = parseNumber(v[col].sugar);
    const carbs = parseNumber(v[col].carbs);
    if (sugar !== null && carbs !== null && !Number.isNaN(sugar) && !Number.isNaN(carbs) && sugar > carbs && !e[`${col}.sugar`]) {
      e[`${col}.sugar`] = "Sugar is part of carbohydrates, so it can't be higher than the carbohydrate value.";
    }
    const sat = parseNumber(v[col].satFat);
    const fat = parseNumber(v[col].fat);
    if (sat !== null && fat !== null && !Number.isNaN(sat) && !Number.isNaN(fat) && sat > fat && !e[`${col}.satFat`]) {
      e[`${col}.satFat`] = "Saturated fat is part of total fat, so it can't be higher than total fat.";
    }
  }

  const ingredients = splitIngredients(v.ingredients);
  if (v.ingredients.length > 2000) e.ingredients = "That list is very long. Keep it under 2000 characters.";
  if (!anyNutrition && ingredients.length === 0) {
    e.nutrition = "Add the ingredients or at least one nutrition value so the record is useful.";
  }

  if (v.allergenMode === "listed" && v.allergens.length === 0) {
    e.allergens = "Select at least one allergen, or choose another option.";
  }

  return e;
}
