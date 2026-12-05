"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "./AppProvider";
import { VerificationBadge } from "./Badges";
import { BasketButton } from "./BasketButton";
import { formatAmount, sortByLowest, type Basis, type SortKey } from "@/lib/nutrition";
import { NUTRIENTS, type Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";

const SORTS: [SortKey, string][] = [
  ["sugar", "Lowest sugar"],
  ["sodium", "Lowest sodium"],
  ["satFat", "Lowest saturated fat"],
  ["price", "Lowest price"],
];

export function SimilarProducts({ product }: { product: Product }) {
  const { products } = useApp();
  const [sort, setSort] = useState<SortKey>("sugar");
  const [basis, setBasis] = useState<Basis>("per100");
  const others = products.filter((p) => p.category === product.category && p.id !== product.id);
  const priced = others.filter((p) => p.price).length >= 2;
  const key: SortKey = sort === "price" && !priced ? "sugar" : sort;
  const rows = sortByLowest(others, key, basis);

  return (
    <section aria-labelledby="similar-title" className="mt-14">
      <h2 id="similar-title" className="text-2xl font-bold">
        Compare Similar Products <span className="text-lg font-semibold text-brand-600">একই ধরনের পণ্য</span>
      </h2>
      {others.length === 0 ? (
        <p className="mt-2 text-ink-soft">No other products in this category yet.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold">
              Sort by
              <select className="field mt-1 block w-auto" value={key} onChange={(e) => setSort(e.target.value as SortKey)}>
                {SORTS.map(([v, label]) => (
                  <option key={v} value={v} disabled={v === "price" && !priced}>
                    {label}
                    {v === "price" && !priced ? " (not enough price data)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Values
              <select className="field mt-1 block w-auto" value={basis} onChange={(e) => setBasis(e.target.value as Basis)}>
                <option value="per100">Per 100 g / ml</option>
                <option value="perServing">Per serving</option>
              </select>
            </label>
            <Link href={`/compare?a=${product.id}&b=${rows[0].id}`} className={buttonClasses("outline", "md")}>
              Full comparison and PDF
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-white">
            <table className="w-full text-sm" style={{ minWidth: `${(rows.length + 2) * 9}rem` }}>
              <thead>
                <tr className="border-b-4 border-brand-950 align-top">
                  <th scope="col" className="p-3 text-left">Nutrient</th>
                  <th scope="col" className="bg-brand-50 p-3 text-right">
                    {product.name}
                    <span className="block font-normal text-ink-mute">This product</span>
                  </th>
                  {rows.map((p) => (
                    <th key={p.id} scope="col" data-similar={p.id} className="p-3 text-right">
                      <Link href={`/products/${p.id}`} className="underline underline-offset-2">{p.name}</Link>
                      <span className="block font-normal text-ink-mute">{p.brand}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {NUTRIENTS.map((n) => (
                  <tr key={n.key} className="border-b border-line">
                    <th scope="row" className="p-3 text-left font-medium">
                      {n.label} <span className="block font-normal text-ink-mute">{n.labelBn}</span>
                    </th>
                    {[product, ...rows].map((p, i) => (
                      <td key={p.id} className={`p-3 text-right tabular-nums ${i === 0 ? "bg-brand-50" : ""}`}>
                        {formatAmount(p[basis][n.key], n.key)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-b border-line">
                  <th scope="row" className="p-3 text-left font-medium">Price per pack</th>
                  {[product, ...rows].map((p) => (
                    <td key={p.id} className="p-3 text-right">
                      {p.price ? (
                        <>
                          ৳{p.price.bdt}
                          <span className="block text-xs text-ink-mute">{p.price.source}</span>
                        </>
                      ) : (
                        "Unavailable"
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="p-3 text-left font-medium">Record</th>
                  {[product, ...rows].map((p) => (
                    <td key={p.id} className="p-3 text-right">
                      <VerificationBadge status={p.verification} />
                      <span className="mt-2 flex justify-end"><BasketButton product={p} compact /></span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-ink-mute">
            Sorted by the number only. Products without that value are listed last. A lower number is not a verdict about a product; the choice is yours.
          </p>
        </>
      )}
    </section>
  );
}
