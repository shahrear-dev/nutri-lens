"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";
import { EmptyState, Notice, PageHeader, SkeletonGrid } from "./Feedback";
import { ProductArt } from "./ProductArt";
import { VerificationBadge } from "./Badges";
import { basketTotals, formatAmount, itemValue, packServings, type BasketItem, type BasketUnit } from "@/lib/nutrition";
import { NUTRIENTS, type Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";

const ALL = "__all";

export function BasketView() {
  const { ready, basket, getProduct, updateBasketItem, removeBasketItem, addList, removeList } = useApp();
  const [view, setView] = useState(ALL);
  const [name, setName] = useState("");
  const shown = view !== ALL && !basket.lists.includes(view) ? ALL : view;

  const rows = basket.items
    .filter((i) => shown === ALL || i.list === shown)
    .map((item) => ({ item, product: getProduct(item.productId) }))
    .filter((r): r is { item: BasketItem; product: Product } => Boolean(r.product));
  const totals = basketTotals(rows);

  const amount = (i: BasketItem) => `${i.qty} ${i.unit}${i.qty === 1 ? "" : "s"}`;

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader title="Shopping basket" titleBn="কেনাকাটার ঝুড়ি" description="Organise products into shopping lists and add up the values their records declare." />
      <Notice className="mt-6" title="An organiser, not an assessment">
        Totals add up declared label values for the quantities you chose. They are not a dietary or health assessment. Saved in this browser only.
      </Notice>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div role="group" aria-label="Shopping lists" className="flex flex-wrap gap-2">
          {[ALL, ...basket.lists].map((l) => (
            <button key={l} type="button" aria-pressed={shown === l} onClick={() => setView(l)} className={buttonClasses(shown === l ? "primary" : "outline", "sm")}>
              {l === ALL ? "Everything" : l}
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = name.trim();
            if (!n) return;
            addList(n);
            setView(n);
            setName("");
          }}
        >
          <label htmlFor="new-list" className="sr-only">New shopping list name</label>
          <input id="new-list" className="field h-9 w-44 py-1 text-sm" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="New list name" />
          <button type="submit" className={buttonClasses("outline", "sm")}>Create list</button>
        </form>
      </div>
      {shown !== ALL && basket.lists.length > 1 && (
        <button type="button" onClick={() => removeList(shown)} className="mt-2 text-sm font-semibold text-ochre-700 underline">
          Delete the list “{shown}” and its items
        </button>
      )}

      {!ready ? (
        <div className="mt-6"><SkeletonGrid /></div>
      ) : rows.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={<ShoppingBasket className="h-7 w-7" aria-hidden="true" />} title="Nothing here yet" body="Use “Add to basket” on a product in Explore or on its page." action={{ href: "/explore", label: "Explore products" }} />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
          <ul className="space-y-3">
            {rows.map(({ item, product }) => (
              <li key={`${item.productId}|${item.list}`} data-item={item.productId} className="rounded-3xl border border-line bg-white p-4">
                <div className="flex gap-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-brand-50">
                    <ProductArt product={product} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${product.id}`} className="font-semibold hover:underline">{product.name}</Link>
                    <p className="text-sm text-ink-soft">{product.brand}</p>
                    <VerificationBadge status={product.verification} className="mt-1" />
                  </div>
                  <button type="button" onClick={() => removeBasketItem(item)} aria-label={`Remove ${product.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ochre-700">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" aria-label={`Decrease quantity of ${product.name}`} disabled={item.qty <= 1} onClick={() => updateBasketItem(item, { qty: item.qty - 1 })} className={buttonClasses("outline", "sm", "w-9 !px-0")}>
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="w-8 text-center font-bold tabular-nums">{item.qty}</span>
                  <button type="button" aria-label={`Increase quantity of ${product.name}`} disabled={item.qty >= 99} onClick={() => updateBasketItem(item, { qty: item.qty + 1 })} className={buttonClasses("outline", "sm", "w-9 !px-0")}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <select aria-label={`Quantity unit for ${product.name}`} className="field h-9 w-auto py-0 text-sm" value={item.unit} onChange={(e) => updateBasketItem(item, { unit: e.target.value as BasketUnit })}>
                    <option value="pack" disabled={packServings(product) === null}>packs{packServings(product) === null ? " (size unknown)" : ""}</option>
                    <option value="serving">servings</option>
                  </select>
                  {basket.lists.length > 1 && (
                    <select aria-label={`Shopping list for ${product.name}`} className="field h-9 w-auto py-0 text-sm" value={item.list} onChange={(e) => updateBasketItem(item, { list: e.target.value })}>
                      {basket.lists.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  )}
                </div>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-brand-800">Contribution to totals ({amount(item)})</summary>
                  <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                    {NUTRIENTS.map((n) => (
                      <div key={n.key} className="flex justify-between gap-2">
                        <dt className="text-ink-soft">{n.label}</dt>
                        <dd className="font-semibold">{formatAmount(itemValue(product, item, n.key), n.key)}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </li>
            ))}
          </ul>

          <section aria-labelledby="totals-title" className="rounded-3xl border-2 border-brand-950 bg-white p-5 lg:sticky lg:top-24">
            <h2 id="totals-title" className="text-2xl font-bold">Combined totals <span className="text-lg text-brand-600">মোট</span></h2>
            <p className="text-sm text-ink-soft">{shown === ALL ? "All lists" : shown} · {rows.length} {rows.length === 1 ? "entry" : "entries"}</p>
            <dl className="mt-3">
              {NUTRIENTS.map((n) => (
                <div key={n.key} data-total={n.key} className="flex justify-between gap-3 border-b border-line py-2">
                  <dt>{n.label} <span className="text-sm text-ink-mute">{n.labelBn}</span></dt>
                  <dd className="text-right font-bold tabular-nums">
                    {formatAmount(totals[n.key].value, n.key)}
                    {totals[n.key].missing > 0 && totals[n.key].value !== null && (
                      <span className="block text-xs font-normal text-ochre-700">Incomplete: {totals[n.key].missing} without this value</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
