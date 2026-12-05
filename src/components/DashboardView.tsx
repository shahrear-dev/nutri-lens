"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Bookmark, Clock, FilePlus2, Layers, Search, ScanLine, SlidersHorizontal } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductCard } from "./ProductCard";
import { EmptyState, SkeletonGrid } from "./Feedback";
import { computeInsights } from "@/lib/insights";
import { CATEGORIES, CATEGORY_BN, type Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardView() {
  const router = useRouter();
  const { ready, products, submissions, saved, recent, prefs, getProduct } = useApp();
  const [query, setQuery] = useState("");

  const recentProducts = recent.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));
  const savedProducts = saved.map((id) => getProduct(id)).filter((p): p is Product => Boolean(p));

  const overview = useMemo(() => {
    const byCategory = CATEGORIES.map((c) => ({ c, n: recentProducts.filter((p) => p.category === c).length }));
    const maxN = Math.max(1, ...byCategory.map((x) => x.n));
    let sodiumHigh = 0;
    let sugarHigh = 0;
    for (const p of recentProducts) {
      const ins = computeInsights(p, prefs);
      if (ins.find((i) => i.key === "sodium")?.level === "high") sodiumHigh++;
      if (ins.find((i) => i.key === "sugar")?.level === "high") sugarHigh++;
    }
    return { byCategory, maxN, sodiumHigh, sugarHigh };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recent, products, prefs]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(query.trim() ? `/explore?q=${encodeURIComponent(query.trim())}` : "/explore");
  };

  const focusOn = prefs.sugarCarbs || prefs.sodium || prefs.general || prefs.avoidAllergens.length > 0;

  return (
    <div className="container-page py-8 sm:py-10">
      {/* Welcome */}
      <section className="label-rule pt-6">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              {ready ? greeting() : "Welcome"}. <span className="text-brand-600">স্বাগতম।</span>
            </h1>
            <p className="mt-2 max-w-xl text-ink-soft">Search a product, scan a label, or pick up where you left off.</p>
          </div>
          <Link href="/scan" className={buttonClasses("accent", "lg")}>
            <ScanLine className="h-5 w-5" aria-hidden="true" />
            Quick scan
          </Link>
        </div>

        <form role="search" onSubmit={onSearch} className="relative mt-6 max-w-2xl">
          <label htmlFor="dash-search" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-mute" aria-hidden="true" />
          <input
            id="dash-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product, brand or barcode"
            className="field h-14 rounded-full pl-12 pr-32 text-base"
            autoComplete="off"
          />
          <button type="submit" className={buttonClasses("primary", "sm", "absolute right-2 top-1/2 -translate-y-1/2")}>
            Search
          </button>
        </form>
      </section>

      {/* Overview */}
      <section aria-labelledby="overview-title" className="mt-10">
        <h2 id="overview-title" className="text-2xl font-bold">
          Your discoveries
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <dl className="grid grid-cols-2 gap-3">
            {[
              { label: "Viewed", value: ready ? recentProducts.length : "–", Icon: Clock },
              { label: "Saved", value: ready ? savedProducts.length : "–", Icon: Bookmark },
              { label: "You submitted", value: ready ? submissions.length : "–", Icon: FilePlus2 },
              { label: "In the catalogue", value: products.length, Icon: Layers },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl border border-line bg-white p-5">
                <s.Icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
                <dd className="mt-2 font-display text-4xl font-extrabold tabular-nums text-brand-950">{s.value}</dd>
                <dt className="text-sm text-ink-soft">{s.label}</dt>
              </div>
            ))}
          </dl>

          <div className="rounded-3xl border border-line bg-white p-5">
            <h3 className="text-lg font-semibold">Products you viewed, by category</h3>
            {recentProducts.length === 0 ? (
              <p className="mt-3 text-[15px] text-ink-mute">Open a product and this chart will start filling in.</p>
            ) : (
              <>
                <ul className="mt-4 space-y-2.5">
                  {overview.byCategory.map(({ c, n }) => (
                    <li key={c} className="grid grid-cols-[7.5rem_1fr_1.5rem] items-center gap-3 text-sm">
                      <span className="font-medium">
                        {c} <span className="text-ink-mute">{CATEGORY_BN[c]}</span>
                      </span>
                      <span className="h-3 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
                        <span className="block h-full rounded-full bg-brand-700" style={{ width: `${(n / overview.maxN) * 100}%` }} />
                      </span>
                      <span className="text-right font-semibold tabular-nums">{n}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-line pt-3 text-sm text-ink-soft">
                  Of the products you viewed, {overview.sugarHigh} {overview.sugarHigh === 1 ? "has" : "have"} sugar above the "high"
                  reference level and {overview.sodiumHigh} {overview.sodiumHigh === 1 ? "has" : "have"} sodium above it (per 100 g, foods only).
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-dashed border-brand-300 bg-brand-50/60 px-5 py-4">
          <p className="flex items-center gap-2 text-[15px] text-brand-900">
            <SlidersHorizontal className="h-5 w-5 text-brand-600" aria-hidden="true" />
            {focusOn ? "Your focus areas are on and shape what is highlighted." : "No focus areas chosen. Pick what Nutri-Lens should highlight."}
          </p>
          <Link href="/preferences" className={buttonClasses("outline", "sm")}>
            {focusOn ? "Review my focus" : "Choose focus areas"}
          </Link>
        </div>
      </section>

      {/* Recent */}
      <section aria-labelledby="recent-title" className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 id="recent-title" className="text-2xl font-bold">
            Recently viewed
          </h2>
          <Link href="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
            Explore all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4">
          {!ready ? (
            <SkeletonGrid count={3} />
          ) : recentProducts.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-7 w-7" aria-hidden="true" />}
              title="You haven't viewed any products yet"
              body="Products you open will show up here so you can get back to them quickly."
              action={{ href: "/explore", label: "Explore products" }}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentProducts.slice(0, 3).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Saved */}
      <section aria-labelledby="saved-title" className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 id="saved-title" className="text-2xl font-bold">
            Saved products
          </h2>
          {savedProducts.length > 0 && (
            <Link href="/saved" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
              See all {savedProducts.length} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        <div className="mt-4">
          {!ready ? (
            <SkeletonGrid count={3} />
          ) : savedProducts.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-7 w-7" aria-hidden="true" />}
              title="No saved products"
              body="Use the bookmark on a product to save it here."
              action={{ href: "/explore", label: "Find something to save" }}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedProducts.slice(0, 3).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contributions */}
      {ready && submissions.length > 0 && (
        <section aria-labelledby="mine-title" className="mt-12">
          <h2 id="mine-title" className="text-2xl font-bold">
            Your submissions
          </h2>
          <p className="mt-1 text-sm text-ink-soft">Pending verification. Saved in this browser only.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {submissions.slice(0, 3).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
