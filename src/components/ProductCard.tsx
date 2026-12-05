"use client";

import Link from "next/link";
import { GitCompareArrows } from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORY_BN } from "@/lib/types";
import { keyFacts } from "@/lib/insights";
import { cn } from "@/lib/utils";
import { ProductArt } from "./ProductArt";
import { VerificationBadge } from "./Badges";
import { SaveIconButton } from "./SaveButton";
import { BasketButton } from "./BasketButton";

interface Props {
  product: Product;
  compare?: { selected: boolean; disabled: boolean; onToggle: () => void };
  className?: string;
}

export function ProductCard({ product, compare, className }: Props) {
  const facts = keyFacts(product);
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300",
        compare?.selected && "border-brand-600 ring-2 ring-brand-300",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-50">
        <ProductArt product={product} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute right-3 top-3 z-10">
          <SaveIconButton productId={product.id} name={product.name} />
        </div>
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-brand-900">
          {product.category} · {CATEGORY_BN[product.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm text-ink-mute">{product.brand}</p>
        <h3 className="mt-0.5 text-lg font-semibold leading-snug">
          <Link
            href={`/products/${product.id}`}
            className="rounded after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-3xl"
          >
            {product.name}
          </Link>
        </h3>
        {product.nameBn && <p className="text-sm text-ink-soft">{product.nameBn}</p>}

        <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-xs text-ink-mute">{f.label}</dt>
              <dd className={cn("text-sm font-semibold", f.value === null && "font-normal italic text-ink-mute")}>
                {f.value ?? "Not declared"}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-1 text-xs text-ink-mute">{facts[0].basis}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <VerificationBadge status={product.verification} />
          {compare && (
            <label
              className={cn(
                "relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                compare.selected
                  ? "border-brand-900 bg-brand-900 text-white"
                  : "border-line bg-white text-brand-800 hover:border-brand-400",
                compare.disabled && !compare.selected && "cursor-not-allowed opacity-50",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={compare.selected}
                disabled={compare.disabled && !compare.selected}
                onChange={compare.onToggle}
                aria-label={`Compare ${product.name}`}
              />
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
              {compare.selected ? "Selected" : "Compare"}
            </label>
          )}
        </div>
        <div className="relative z-10 mt-3 self-start">
          <BasketButton product={product} compact />
        </div>
      </div>
    </article>
  );
}
