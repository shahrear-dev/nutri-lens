/** Pure calculations: sugar in teaspoons, whole-package totals, basket totals and similar-product sorting. */
import { NUTRIENTS, type NutrientKey, type NutrientValues, type Product } from "./types";

export const GRAMS_PER_TEASPOON = 4;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);
export const round1 = (n: number) => Math.round(n * 10) / 10;

export function teaspoons(grams: number | null): number | null {
  return isNum(grams) ? round1(grams / GRAMS_PER_TEASPOON) : null;
}

/** Declared per-serving value × servings; falls back to the per-100 value × serving size. null = unavailable. */
export function forServings(p: Product, key: NutrientKey, servings: number): number | null {
  const s = p.perServing[key];
  if (isNum(s)) return s * servings;
  const h = p.per100[key];
  if (isNum(h) && isNum(p.servingSize)) return (h * p.servingSize * servings) / 100;
  return null;
}

/** For an amount typed in g/ml. */
export function forAmount(p: Product, key: NutrientKey, amount: number): number | null {
  const h = p.per100[key];
  if (isNum(h)) return (h * amount) / 100;
  const s = p.perServing[key];
  if (isNum(s) && isNum(p.servingSize) && p.servingSize > 0) return (s * amount) / p.servingSize;
  return null;
}

/** Servings in a package, only when the record declares it. Never assumed. */
export function packServings(p: Product): number | null {
  return isNum(p.servingsPerPack) && p.servingsPerPack > 0 ? p.servingsPerPack : null;
}

export function packSize(p: Product): number | null {
  const n = packServings(p);
  return n !== null && isNum(p.servingSize) ? round1(p.servingSize * n) : null;
}

export function forPack(p: Product, key: NutrientKey): number | null {
  const n = packServings(p);
  return n === null ? null : forServings(p, key, n);
}

export function formatAmount(value: number | null, key: NutrientKey): string {
  if (value === null) return "Unavailable";
  const unit = NUTRIENTS.find((n) => n.key === key)!.unit;
  return `${unit === "g" ? round1(value) : Math.round(value)} ${unit}`;
}

/* ---------- basket ---------- */

export type BasketUnit = "pack" | "serving";
export interface BasketItem {
  productId: string;
  list: string;
  qty: number;
  unit: BasketUnit;
}

export const itemValue = (p: Product, item: BasketItem, key: NutrientKey): number | null => {
  if (item.unit === "serving") return forServings(p, key, item.qty);
  const one = forPack(p, key);
  return one === null ? null : one * item.qty;
};

export interface Total {
  /** sum of the known values; null when no item has this value */
  value: number | null;
  /** number of items left out because the value is unavailable */
  missing: number;
}

export function basketTotals(rows: { product: Product; item: BasketItem }[]): Record<NutrientKey, Total> {
  const out = {} as Record<NutrientKey, Total>;
  for (const n of NUTRIENTS) {
    let value: number | null = null;
    let missing = 0;
    for (const r of rows) {
      const v = itemValue(r.product, r.item, n.key);
      if (v === null) missing++;
      else value = (value ?? 0) + v;
    }
    out[n.key] = { value, missing };
  }
  return out;
}

/* ---------- similar products ---------- */

export type SortKey = "sugar" | "sodium" | "satFat" | "price";
export type Basis = "per100" | "perServing";

export function sortValue(p: Product, key: SortKey, basis: Basis): number | null {
  if (key === "price") return p.price?.bdt ?? null;
  const values: NutrientValues = p[basis];
  return values[key];
}

/** Lowest first. Products without the value always go last and are never treated as zero. */
export function sortByLowest(list: Product[], key: SortKey, basis: Basis): Product[] {
  return [...list].sort((a, b) => {
    const x = sortValue(a, key, basis);
    const y = sortValue(b, key, basis);
    if (x === null && y === null) return a.name.localeCompare(b.name);
    if (x === null) return 1;
    if (y === null) return -1;
    return x - y;
  });
}
