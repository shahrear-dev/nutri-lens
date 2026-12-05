"use client";

import { ShoppingBasket } from "lucide-react";
import { useApp } from "./AppProvider";
import type { Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";

export function BasketButton({ product, compact }: { product: Product; compact?: boolean }) {
  const { addToBasket, basket } = useApp();
  const count = basket.items.filter((i) => i.productId === product.id).reduce((s, i) => s + i.qty, 0);
  return (
    <button
      type="button"
      onClick={() => addToBasket(product)}
      aria-label={`Add ${product.name} to basket`}
      className={buttonClasses("outline", compact ? "sm" : "md")}
    >
      <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
      {compact ? "Add" : "Add to basket"}
      {count > 0 && <span className="rounded-full bg-brand-900 px-1.5 text-xs text-white">{count}</span>}
    </button>
  );
}
