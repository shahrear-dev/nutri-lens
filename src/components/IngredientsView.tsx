"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { searchGlossary, type GlossaryEntry } from "@/data/glossary";
import { IngredientModal } from "./IngredientInfo";
import { Notice, PageHeader } from "./Feedback";

export function IngredientsView() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<GlossaryEntry | null>(null);
  const results = searchGlossary(query);

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader title="Ingredient decoder" titleBn="উপাদান অভিধান" description="Search an ingredient name or additive number, such as “INS 621”, “E330” or “লেসিথিন”." />
      <div className="relative mt-6">
        <label htmlFor="ing-search" className="sr-only">
          Search ingredients
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-mute" aria-hidden="true" />
        <input id="ing-search" type="search" className="field h-14 rounded-2xl pl-12 text-base" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search ingredients · উপাদান খুঁজুন" autoComplete="off" />
      </div>
      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">
        {results.length} {results.length === 1 ? "entry" : "entries"}
      </p>

      {results.length === 0 ? (
        <Notice className="mt-4" title="Information unavailable">
          “{query}” is not in the dictionary. We do not guess what it is or what it does.
        </Notice>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => setOpen(e)} className="h-full w-full rounded-2xl border border-line bg-white p-4 text-left transition-colors hover:border-brand-400">
                {e.code && <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">INS {e.code}</span>}
                <span className="mt-1.5 block font-semibold">{e.name}</span>
                <span className="block text-[15px] text-brand-600">{e.bn}</span>
                <span className="mt-1 block text-sm text-ink-soft">{e.purpose}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <IngredientModal entry={open} fallbackName={open.name} onClose={() => setOpen(null)} />}
    </div>
  );
}
