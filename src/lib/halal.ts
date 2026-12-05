/** Halal *label* information. Nutri-Lens never certifies a product and never infers a status from ingredients. */
import type { Product } from "./types";

export type HalalStatus = "mark-shown" | "verified" | "not-found" | "unavailable" | "unverified";

export const HALAL_STATUS: Record<HalalStatus, { en: string; bn: string; explainEn: string; explainBn: string }> = {
  "mark-shown": {
    en: "Halal mark shown on packaging",
    bn: "প্যাকেটে হালাল চিহ্ন দেখানো আছে",
    explainEn: "Halal mark displayed on the available product packaging. Nutri-Lens does not independently certify this product.",
    explainBn: "প্রাপ্ত প্যাকেজিংয়ে হালাল চিহ্ন দেখা যাচ্ছে। Nutri-Lens নিজে এই পণ্যকে সনদ দেয় না।",
  },
  verified: {
    en: "Certification information verified",
    bn: "সনদের তথ্য যাচাই করা হয়েছে",
    explainEn: "Certification information has been verified against the available certification evidence. Please check the current packaging and certification details.",
    explainBn: "প্রাপ্ত সনদ-প্রমাণের সঙ্গে তথ্য মিলিয়ে দেখা হয়েছে। বর্তমান প্যাকেট ও সনদের বিবরণ দেখে নিন।",
  },
  "not-found": {
    en: "Halal declaration not found in available information",
    bn: "প্রাপ্ত তথ্যে হালাল ঘোষণা পাওয়া যায়নি",
    explainEn: "No halal declaration was found in the information we have. This does not mean the product is non-halal.",
    explainBn: "আমাদের কাছে থাকা তথ্যে হালাল ঘোষণা পাওয়া যায়নি। এর মানে পণ্যটি হারাম, তা নয়।",
  },
  unavailable: {
    en: "Halal information unavailable",
    bn: "হালাল সংক্রান্ত তথ্য নেই",
    explainEn: "This record has no halal label information. Check the physical packaging.",
    explainBn: "এই রেকর্ডে হালাল লেবেলের কোনো তথ্য নেই। আসল প্যাকেট দেখে নিন।",
  },
  unverified: {
    en: "Unverified halal information",
    bn: "যাচাই না করা হালাল তথ্য",
    explainEn: "Halal information has been reported for this product but has not been checked. Do not treat it as certification.",
    explainBn: "এই পণ্যের হালাল তথ্য জানানো হয়েছে, কিন্তু যাচাই করা হয়নি। একে সনদ হিসেবে ধরবেন না।",
  },
};

/** Downgrades any claim that lacks the evidence it needs. */
export function halalStatus(p: Product): HalalStatus {
  const h = p.halal;
  if (!h) return "unavailable";
  const community = p.verification === "pending";
  if (h.claim === "verified") {
    return !community && p.verification !== "demo" && h.organization && h.evidence && h.lastChecked ? "verified" : "unverified";
  }
  if (h.claim === "mark-shown") return !community && h.image ? "mark-shown" : "unverified";
  return h.claim;
}
