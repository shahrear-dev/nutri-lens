"use client";

import Link from "next/link";
import { AlertTriangle, ShieldQuestion } from "lucide-react";
import { useApp } from "./AppProvider";
import { ALLERGY_TEXT, checkAllergy } from "@/lib/allergens";
import { ALLERGEN_OPTIONS, type Product } from "@/lib/types";

const bn = (a: string) => ALLERGEN_OPTIONS.find((o) => o.value === a)?.bn ?? a;
const list = (v: string[] | null | undefined, empty: string) => (v?.length ? v.join(", ") : empty);

export function AllergyPanel({ product }: { product: Product }) {
  const { prefs, ready } = useApp();
  const r = checkAllergy(product, prefs.avoidAllergens);
  const active = ready && r.selected.length > 0;

  return (
    <section aria-labelledby="allergy-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 id="allergy-title" className="text-2xl font-bold">
        Allergy check <span className="text-lg font-semibold text-brand-600">অ্যালার্জি মিলিয়ে দেখা</span>
      </h2>

      {!active ? (
        <p className="mt-2 text-[15px] text-ink-soft">
          <Link href="/preferences" className="font-semibold text-brand-700 underline underline-offset-2">
            Choose allergens to avoid
          </Link>{" "}
          and this product will be compared with your list. Your choices stay on this device.
        </p>
      ) : (
        <div className="mt-3 space-y-3" aria-live="polite">
          {r.unreliable && (
            <p className="flex gap-2 rounded-2xl border-2 border-dashed border-ochre-600 p-3 text-[15px] font-semibold text-ochre-700">
              <ShieldQuestion className="h-5 w-5 shrink-0" aria-hidden="true" />
              {ALLERGY_TEXT.unreliable}
            </p>
          )}
          {r.declared.map((h) => (
            <div key={h.allergen} role="alert" data-allergy="declared" className="rounded-2xl border-2 border-red-700 bg-red-50 p-4 text-red-900">
              <p className="flex gap-2 font-bold">
                <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
                {ALLERGY_TEXT.warning(h.allergen)}
              </p>
              <p className="mt-1 text-[15px] font-semibold">সতর্কতা: পণ্যের তথ্যে {bn(h.allergen)} লেখা আছে। আসল প্যাকেট দেখে নিন।</p>
              <p className="mt-2 text-sm">Found in: {h.found.join(" · ")}</p>
            </div>
          ))}
          {r.precaution.map((h) => (
            <div key={h.allergen} role="alert" data-allergy="precaution" className="rounded-2xl border-2 border-ochre-600 bg-ochre-50 p-4 text-ochre-700">
              <p className="flex gap-2 font-bold">
                <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
                {ALLERGY_TEXT.precaution(h.allergen)}
              </p>
              <p className="mt-1 text-[15px] font-semibold">
                “থাকতে পারে” সতর্কবার্তা: {bn(h.allergen)}। এটি উপাদান তালিকার অংশ নয়।
              </p>
            </div>
          ))}
          {r.ingredientsMissing ? (
            <p className="rounded-2xl border border-line bg-paper p-4 text-[15px] font-semibold">
              {ALLERGY_TEXT.missing}
              <span className="mt-1 block font-normal">উপাদানের তথ্য নেই, তাই মিলিয়ে দেখা যাচ্ছে না।</span>
            </p>
          ) : (
            r.unmatched.length > 0 && (
              <p data-allergy="none" className="rounded-2xl border border-line bg-paper p-4 text-[15px]">
                <span className="font-semibold">{r.unmatched.join(", ")}: </span>
                {ALLERGY_TEXT.noMatch}
                <span className="mt-1 block text-ink-soft">কোনো মিল পাওয়া যায়নি, তবে এতে পণ্যটি ওই উপাদানমুক্ত প্রমাণ হয় না। প্যাকেট দেখুন।</span>
              </p>
            )
          )}
        </div>
      )}

      <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
        <div>
          <dt className="inline font-semibold">Declared allergens: </dt>
          <dd className="inline">{product.allergens === null ? "Unavailable" : list(product.allergens, "None listed in this record")}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">May contain (precautionary): </dt>
          <dd className="inline">{list(product.mayContain, "No statement recorded")}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-ink-mute">Matching uses fixed word lists, which cannot cover every name. Always read the physical label.</p>
    </section>
  );
}
