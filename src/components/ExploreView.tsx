"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GitCompareArrows, PackageSearch, Search, X } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductCard } from "./ProductCard";
import { EmptyState, Notice, PageHeader, SkeletonGrid } from "./Feedback";
import { CATEGORIES, CATEGORY_BN, type Category, type Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";
import { cn } from "@/lib/utils";

type OriginFilter = "all" | "demo" | "pending";

function matches(p: Product, q: string): boolean {
  if (!q) return true;
  const hay = [p.name, p.nameBn ?? "", p.brand, p.barcode ?? "", p.category, CATEGORY_BN[p.category]].join(" ").toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => hay.includes(t));
}

export function ExploreView() {
  const router = useRouter();
  const params = useSearchParams();
  const { ready, products } = useApp();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const initialCat = params.get("cat");
  const [category, setCategory] = useState<Category | "All">(
    CATEGORIES.includes(initialCat as Category) ? (initialCat as Category) : "All",
  );
  const [origin, setOrigin] = useState<OriginFilter>("all");
  const [selected, setSelected] = useState<string[]>([]);

  // Keep the address bar in sync so a search can be shared or bookmarked.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (category !== "All") sp.set("cat", category);
    const qs = sp.toString();
    router.replace(qs ? `/explore?${qs}` : "/explore", { scroll: false });
  }, [query, category, router]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: products.length };
    CATEGORIES.forEach((k) => (c[k] = products.filter((p) => p.category === k).length));
    return c;
  }, [products]);

  const results = useMemo(
    () =>
      products.filter(
        (p) =>
          matches(p, query) &&
          (category === "All" || p.category === category) &&
          (origin === "all" || (origin === "demo" ? p.verification === "demo" : p.verification !== "demo")),
      ),
    [products, query, category, origin],
  );

  const toggleCompare = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? s : [...s, id]));

  const reset = () => {
    setQuery("");
    setCategory("All");
    setOrigin("all");
  };

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="Explore products"
        titleBn="পণ্য খুঁজুন"
        description="Search by name, brand or barcode, in English or Bangla, and filter by category."
        actions={
          <Link href="/submit" className={buttonClasses("outline", "md")}>
            Submit a product
          </Link>
        }
      />

      <Notice tone="demo" title="Sample catalogue" className="mt-6">
        The records marked <strong>Demo data</strong> are invented examples with fictional brands. Products you add appear here too,
        marked <strong>Pending verification</strong>.
      </Notice>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6">
        <label htmlFor="explore-search" className="sr-only">
          Search products
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-mute" aria-hidden="true" />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “noodles”, “Nodi”, “দই” or a barcode"
            className="field h-14 rounded-2xl pl-12 pr-12 text-base"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-mute hover:bg-brand-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  active ? "border-brand-900 bg-brand-900 text-white" : "border-line bg-white text-brand-800 hover:border-brand-400",
                )}
              >
                {c === "All" ? "All" : `${c} · ${CATEGORY_BN[c]}`}
                <span className={cn("ml-1.5 text-xs", active ? "text-lime-300" : "text-ink-mute")}>{counts[c]}</span>
              </button>
            );
          })}
        </div>
        <div>
          <label htmlFor="origin" className="sr-only">
            Filter by verification status
          </label>
          <select id="origin" value={origin} onChange={(e) => setOrigin(e.target.value as OriginFilter)} className="field h-10 w-auto py-0 pr-8 text-sm">
            <option value="all">All records</option>
            <option value="demo">Demo data</option>
            <option value="pending">Pending verification</option>
          </select>
        </div>
      </div>

      <p className="mt-5 text-sm text-ink-soft" aria-live="polite">
        {ready ? `${results.length} ${results.length === 1 ? "product" : "products"}` : "Loading products"}
        {query.trim() && ` for “${query.trim()}”`}
        {category !== "All" && ` in ${category}`}
      </p>

      <div className="mt-4 pb-24">
        {!ready ? (
          <SkeletonGrid count={6} />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-7 w-7" aria-hidden="true" />}
            title="No products match that search"
            body={
              origin === "pending"
                ? "You haven't submitted any products yet. Add one and it will show up here as pending verification."
                : "Check the spelling, try a shorter word, or clear the filters. You can also add the product yourself."
            }
            action={origin === "pending" ? { href: "/submit", label: "Submit a product" } : { label: "Clear search and filters", onClick: reset }}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                compare={{
                  selected: selected.includes(p.id),
                  disabled: selected.length >= 2,
                  onToggle: () => toggleCompare(p.id),
                }}
              />
            ))}
          </div>
        )}
      </div>

      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-24 z-40 px-4 lg:bottom-6">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-full border-2 border-brand-950 bg-white py-2 pl-5 pr-2 shadow-[4px_4px_0_0_#C5E94F]">
            <p className="text-sm font-semibold">
              {selected.length === 1 ? "Pick one more to compare" : "2 products ready to compare"}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSelected([])} className={buttonClasses("ghost", "sm")}>
                Clear
              </button>
              <Link
                href={`/compare?a=${selected[0]}${selected[1] ? `&b=${selected[1]}` : ""}`}
                className={buttonClasses("primary", "sm")}
              >
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                Compare
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
