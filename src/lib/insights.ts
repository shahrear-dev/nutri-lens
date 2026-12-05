import { NUTRIENT_BY_KEY, type NutrientKey, type Preferences, type Product } from "./types";

/**
 * Transparent, rule-based insights. There is no AI scoring here: each insight is a plain comparison of a
 * declared value against a published reference level, and the rule is shown to the user.
 *
 * Reference levels: per 100 g, the UK Food Standards Agency front-of-pack colour-coding bands for foods.
 * They are used here only so the thresholds are public and checkable. They are not a Bangladeshi standard,
 * not personal advice, and not applied to beverages in this prototype.
 */

export const THRESHOLDS: Partial<Record<NutrientKey, { low: number; high: number; unit: string }>> = {
  sugar: { low: 5, high: 22.5, unit: "g" },
  fat: { low: 3, high: 17.5, unit: "g" },
  satFat: { low: 1.5, high: 5, unit: "g" },
  sodium: { low: 120, high: 600, unit: "mg" },
};

export type InsightLevel = "high" | "moderate" | "low" | "info" | "missing";

export interface Insight {
  key: NutrientKey;
  level: InsightLevel;
  headline: string;
  detail: string;
  /** true when this insight matches a focus area the user switched on */
  highlighted: boolean;
}

const ORDER: NutrientKey[] = ["sugar", "carbs", "sodium", "satFat", "fat", "calories", "protein"];

function focusKeys(prefs: Preferences): Set<NutrientKey> {
  const keys = new Set<NutrientKey>();
  if (prefs.sugarCarbs) {
    keys.add("sugar");
    keys.add("carbs");
  }
  if (prefs.sodium) keys.add("sodium");
  if (prefs.general) {
    (["calories", "protein", "fat", "satFat"] as NutrientKey[]).forEach((k) => keys.add(k));
  }
  return keys;
}

const num = (n: number) => String(Math.round(n * 10) / 10);

export function computeInsights(product: Product, prefs: Preferences): Insight[] {
  const focus = focusKeys(prefs);
  const out: Insight[] = [];

  for (const key of ORDER) {
    const meta = NUTRIENT_BY_KEY[key];
    const v100 = product.per100[key];
    const vServ = product.perServing[key];
    const highlighted = focus.has(key);
    const per = `per 100 ${product.unit}`;

    if (v100 === null && vServ === null) {
      out.push({
        key,
        level: "missing",
        headline: `${meta.label}: not declared`,
        detail: `This record doesn't include ${meta.label.toLowerCase()}, so no insight is shown. Missing is not the same as zero.`,
        highlighted,
      });
      continue;
    }

    if (v100 === null && vServ !== null) {
      out.push({
        key,
        level: "info",
        headline: `${meta.label}: ${num(vServ)} ${meta.unit} per serving`,
        detail: `No per-100 ${product.unit} value is recorded, so reference levels can't be applied.`,
        highlighted,
      });
      continue;
    }

    const value = v100 as number;
    const t = THRESHOLDS[key];

    if (!t) {
      const extra =
        key === "carbs" && product.per100.sugar !== null
          ? ` Of this, ${num(product.per100.sugar)} g is declared as sugar.`
          : "";
      out.push({
        key,
        level: "info",
        headline: `${meta.label}: ${num(value)} ${meta.unit} ${per}`,
        detail: `Shown as declared. There is no single reference level for ${meta.label.toLowerCase()}.${extra}`,
        highlighted,
      });
      continue;
    }

    if (product.unit === "ml") {
      out.push({
        key,
        level: "info",
        headline: `${meta.label}: ${num(value)} ${meta.unit} ${per}`,
        detail: "Reference levels are not applied to beverages in this prototype, so the value is shown as declared.",
        highlighted,
      });
      continue;
    }

    let level: InsightLevel;
    let band: string;
    if (value > t.high) {
      level = "high";
      band = `above the ${t.high} ${t.unit} reference level for "high"`;
    } else if (value <= t.low) {
      level = "low";
      band = `at or below the ${t.low} ${t.unit} reference level for "low"`;
    } else {
      level = "moderate";
      band = `between the "low" (${t.low} ${t.unit}) and "high" (${t.high} ${t.unit}) reference levels`;
    }
    const word = level === "high" ? "high" : level === "low" ? "low" : "in the middle band";
    out.push({
      key,
      level,
      headline: `${meta.label} is ${word}`,
      detail: `${num(value)} ${meta.unit} ${per}, ${band}.`,
      highlighted,
    });
  }

  return out.sort((a, b) => Number(b.highlighted) - Number(a.highlighted));
}

export function keyFacts(product: Product): { label: string; value: string | null; basis: string }[] {
  const useServing = product.per100.calories === null && product.per100.sugar === null && product.per100.sodium === null;
  const src = useServing ? product.perServing : product.per100;
  const basis = useServing ? "per serving" : `per 100 ${product.unit}`;
  return [
    { label: "Calories", value: src.calories === null ? null : `${Math.round(src.calories)} kcal`, basis },
    { label: "Sugar", value: src.sugar === null ? null : `${num(src.sugar)} g`, basis },
    { label: "Sodium", value: src.sodium === null ? null : `${Math.round(src.sodium)} mg`, basis },
  ];
}

export function hasAnyNutrition(product: Product): boolean {
  return [...Object.values(product.per100), ...Object.values(product.perServing)].some((v) => v !== null);
}
