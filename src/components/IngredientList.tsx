"use client";

import Link from "next/link";
import { useState } from "react";
import { Info } from "lucide-react";
import { findIngredients, type GlossaryEntry } from "@/data/glossary";
import type { Product } from "@/lib/types";
import { IngredientModal } from "./IngredientInfo";

export function IngredientList({ product }: { product: Product }) {
  const [open, setOpen] = useState<{ entry: GlossaryEntry | null; name: string } | null>(null);

  if (product.ingredients.length === 0) {
    return (
      <section aria-labelledby="ingredients-title" className="rounded-3xl border border-dashed border-line bg-white p-5 sm:p-6">
        <h2 id="ingredients-title" className="text-2xl font-bold">
          Ingredients <span className="text-lg font-semibold text-brand-600">উপাদান</span>
        </h2>
        <p className="mt-2 text-[15px] italic text-ink-mute">Ingredient information unavailable. উপাদানের তথ্য নেই।</p>
      </section>
    );
  }

  const rows = product.ingredients.map((name) => ({ name, entries: findIngredients(name) }));
  const explained = rows.filter((r) => r.entries.length).length;

  return (
    <section aria-labelledby="ingredients-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 id="ingredients-title" className="text-2xl font-bold">
        Ingredients <span className="text-lg font-semibold text-brand-600">উপাদান</span>
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {explained} of {rows.length} found in the dictionary. Tap a name to read about it.{" "}
        <Link href="/ingredients" className="font-semibold text-brand-700 underline underline-offset-2">
          Search the ingredient dictionary
        </Link>
      </p>

      <ul className="mt-4 divide-y divide-line">
        {rows.map(({ name, entries }, i) => (
          <li key={`${name}-${i}`} className="py-3">
            <p className="text-[16px] font-semibold">{name}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(entries.length ? entries : [null]).map((entry) => (
                <button
                  key={entry?.id ?? "none"}
                  type="button"
                  onClick={() => setOpen({ entry, name })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-left text-sm font-medium text-brand-800 hover:border-brand-400 hover:bg-brand-50"
                >
                  <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {entry ? `${entry.bn}${entry.code ? ` · INS ${entry.code}` : ""}` : "Information unavailable"}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {open && <IngredientModal entry={open.entry} fallbackName={open.name} onClose={() => setOpen(null)} />}
    </section>
  );
}
