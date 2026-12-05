"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useApp } from "./AppProvider";
import { cn } from "@/lib/utils";
import { buttonClasses } from "@/lib/ui";

export function SaveIconButton({ productId, name, className }: { productId: string; name: string; className?: string }) {
  const { isSaved, toggleSaved } = useApp();
  const saved = isSaved(productId);
  return (
    <button
      type="button"
      onClick={() => toggleSaved(productId)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved products` : `Save ${name}`}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border transition-colors",
        saved
          ? "border-brand-900 bg-brand-900 text-lime-300"
          : "border-white/70 bg-white/90 text-brand-900 hover:bg-white hover:text-brand-600",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="h-[18px] w-[18px]" aria-hidden="true" /> : <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />}
    </button>
  );
}

export function SaveTextButton({ productId, name }: { productId: string; name: string }) {
  const { isSaved, toggleSaved } = useApp();
  const saved = isSaved(productId);
  return (
    <button
      type="button"
      onClick={() => toggleSaved(productId)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved products` : `Save ${name}`}
      className={buttonClasses(saved ? "primary" : "outline", "md")}
    >
      {saved ? <BookmarkCheck className="h-[18px] w-[18px]" aria-hidden="true" /> : <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />}
      {saved ? "Saved" : "Save"}
    </button>
  );
}
