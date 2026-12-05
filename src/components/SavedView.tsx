"use client";

import Link from "next/link";
import { Bookmark, GitCompareArrows, Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductCard } from "./ProductCard";
import { EmptyState, PageHeader, SkeletonGrid } from "./Feedback";
import { buttonClasses } from "@/lib/ui";

export function SavedView() {
  const { ready, saved, getProduct, toggleSaved } = useApp();
  const items = saved.map((id) => getProduct(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="Saved products"
        titleBn="সংরক্ষিত পণ্য"
        description="Products you saved. They are kept in this browser only."
        actions={
          items.length >= 2 ? (
            <Link href={`/compare?a=${items[0].id}&b=${items[1].id}`} className={buttonClasses("accent", "md")}>
              <GitCompareArrows className="h-[18px] w-[18px]" aria-hidden="true" />
              Compare your latest two
            </Link>
          ) : undefined
        }
      />

      <div className="mt-8">
        {!ready ? (
          <SkeletonGrid count={3} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-7 w-7" aria-hidden="true" />}
            title="Nothing saved yet"
            body="Tap the bookmark on any product to keep it here, so you can come back to it or compare it later."
            action={{ href: "/explore", label: "Explore products" }}
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-ink-soft" aria-live="polite">
              {items.length} saved {items.length === 1 ? "product" : "products"}
            </p>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <li key={p.id} className="flex flex-col gap-2">
                  <ProductCard product={p} />
                  <button
                    type="button"
                    onClick={() => toggleSaved(p.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white py-2 text-sm font-semibold text-ochre-700 transition-colors hover:border-ochre-600/40 hover:bg-ochre-50"
                    aria-label={`Remove ${p.name} from saved products`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remove from saved
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
