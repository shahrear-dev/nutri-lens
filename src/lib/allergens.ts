/**
 * Allergen matching against a record's own text. Fixed word lists only: no guessing and no AI.
 * Declared ingredients/allergens and precautionary "May contain" statements are always kept apart.
 */
import { hasWord, normaliseText } from "@/data/glossary";
import type { Product } from "./types";

interface Rule {
  terms: string[];
  bn: string[];
  /** phrases removed before matching, so "coconut milk" is not read as dairy milk */
  ignore?: string[];
}

export const ALLERGEN_RULES: Record<string, Rule> = {
  Milk: {
    terms: ["milk", "casein", "caseinate", "caseinates", "whey", "lactose", "butter", "buttermilk", "ghee", "cream", "cheese", "yoghurt", "yogurt", "curd", "paneer"],
    bn: ["দুধ", "ঘি", "মাখন", "পনির", "ছানা"],
    ignore: ["coconut milk", "soy milk", "soya milk", "almond milk", "oat milk", "rice milk", "cocoa butter", "peanut butter", "shea butter", "cream of tartar"],
  },
  "Wheat (gluten)": {
    terms: ["wheat", "wholewheat", "gluten", "maida", "atta", "semolina", "suji"],
    bn: ["গম", "ময়দা", "আটা", "সুজি"],
    ignore: ["gluten free", "gluten-free", "buckwheat"],
  },
  Soy: { terms: ["soy", "soya", "soybean", "soybeans", "tofu"], bn: ["সয়া", "সয়া"] },
  Egg: { terms: ["egg", "eggs", "albumen", "albumin", "ovalbumin"], bn: ["ডিম"] },
  Peanut: { terms: ["peanut", "peanuts", "groundnut", "groundnuts"], bn: ["চিনাবাদাম", "চীনাবাদাম"] },
  "Tree nuts": {
    terms: ["tree nuts", "nuts", "almond", "almonds", "cashew", "cashews", "walnut", "walnuts", "pistachio", "pistachios", "hazelnut", "hazelnuts", "pecan", "pecans", "macadamia"],
    bn: ["কাজু", "পেস্তা", "আখরোট", "কাঠবাদাম"],
  },
  Fish: { terms: ["fish", "anchovy", "anchovies", "tuna", "sardine", "salmon", "hilsa", "ilish"], bn: ["মাছ", "ইলিশ"], ignore: ["চিংড়ি মাছ"] },
  Shellfish: { terms: ["shellfish", "shrimp", "shrimps", "prawn", "prawns", "crab", "lobster", "chingri"], bn: ["চিংড়ি", "কাঁকড়া"] },
  Sesame: { terms: ["sesame", "tahini"], bn: ["তিল"] },
};

/** The first word in `text` that stands for the allergen, or null. */
export function matchTerm(text: string, allergen: string): string | null {
  const rule = ALLERGEN_RULES[allergen];
  if (!rule) return null;
  let t = normaliseText(text).normalize("NFC");
  for (const phrase of rule.ignore ?? []) t = t.split(phrase.normalize("NFC")).join(" ");
  return rule.terms.find((w) => hasWord(t, w)) ?? rule.bn.find((w) => t.includes(w.normalize("NFC"))) ?? null;
}

export interface AllergenHit {
  allergen: string;
  /** where it was found, quoted from the record */
  found: string[];
}

export interface AllergyResult {
  selected: string[];
  /** found in the ingredient list or the declared allergen statement */
  declared: AllergenHit[];
  /** found only in a "May contain" statement */
  precaution: AllergenHit[];
  /** selected allergens with no match anywhere */
  unmatched: string[];
  ingredientsMissing: boolean;
  unreliable: boolean;
}

export function checkAllergy(product: Product, selected: string[]): AllergyResult {
  const declared: AllergenHit[] = [];
  const precaution: AllergenHit[] = [];
  const unmatched: string[] = [];

  for (const allergen of selected) {
    const found: string[] = [];
    for (const line of product.ingredients) if (matchTerm(line, allergen)) found.push(`Ingredient: ${line}`);
    for (const a of product.allergens ?? []) if (a === allergen || matchTerm(a, allergen)) found.push(`Allergen statement: ${a}`);
    const may = (product.mayContain ?? []).filter((a) => a === allergen || matchTerm(a, allergen));

    if (found.length) declared.push({ allergen, found });
    if (may.length) precaution.push({ allergen, found: may.map((m) => `May contain: ${m}`) });
    if (!found.length && !may.length) unmatched.push(allergen);
  }

  return {
    selected,
    declared,
    precaution,
    unmatched,
    ingredientsMissing: product.ingredients.length === 0,
    unreliable: product.verification !== "verified",
  };
}

export const ALLERGY_TEXT = {
  warning: (a: string) =>
    `WARNING: This product information lists ${a}, which matches an item on your avoid list. Please verify the physical packaging.`,
  precaution: (a: string) =>
    `PRECAUTION: The packaging information says "May contain ${a}", which matches an item on your avoid list. This is a cross-contact statement, not a listed ingredient. Please verify the physical packaging.`,
  noMatch:
    "No match found in the available information. This does not confirm that the product is free from this allergen. Always check the physical packaging.",
  missing: "Ingredient information unavailable. We cannot check this product against your preferences.",
  unreliable: "This record is demo or unverified data. Do not rely on it for allergy decisions.",
};
