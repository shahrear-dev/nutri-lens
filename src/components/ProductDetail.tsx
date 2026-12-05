"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft, Barcode, CalendarDays, Database, GitCompareArrows, PackageSearch, ShieldCheck } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductArt } from "./ProductArt";
import { VerificationBadge, verificationHint } from "./Badges";
import { SaveTextButton } from "./SaveButton";
import { NutritionTable } from "./NutritionTable";
import { InsightsPanel } from "./InsightsPanel";
import { AllergyPanel } from "./AllergyWarning";
import { HalalPanel } from "./HalalPanel";
import { SugarTeaspoons } from "./SugarTeaspoons";
import { PackageReality } from "./PackageReality";
import { SimilarProducts } from "./SimilarProducts";
import { BasketButton } from "./BasketButton";
import { IngredientList } from "./IngredientList";
import { Disclaimer, EmptyState, Notice } from "./Feedback";
import { hasAnyNutrition } from "@/lib/insights";
import { CATEGORY_BN } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { buttonClasses } from "@/lib/ui";

export function ProductDetail({ id }: { id: string }) {
  const { ready, getProduct, addRecent } = useApp();
  const product = getProduct(id);

  useEffect(() => {
    if (product) addRecent(product.id);
  }, [product, addRecent]);

  if (!ready && !product) {
    return (
      <div className="container-page py-10" aria-busy="true">
        <div className="h-8 w-40 animate-pulse rounded-full bg-brand-100" />
        <div className="mt-6 h-72 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<PackageSearch className="h-7 w-7" aria-hidden="true" />}
          title="We couldn't find that product"
          body="The link may be old, or the product was one you submitted and then removed. Browse the catalogue to find another."
          action={{ href: "/explore", label: "Explore products" }}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-900">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to products
      </Link>

      <header className="mt-4 grid gap-6 md:grid-cols-[18rem_1fr] md:gap-8">
        <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-brand-50 md:aspect-square">
          <ProductArt product={product} />
        </div>
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge status={product.verification} />
            <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-800">
              {product.category} · {CATEGORY_BN[product.category]}
            </span>
          </div>
          <p className="mt-3 text-ink-soft">{product.brand}</p>
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{product.name}</h1>
          {product.nameBn && <p className="mt-0.5 text-xl font-semibold text-brand-600">{product.nameBn}</p>}

          <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Barcode className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden="true" />
              <dt className="text-ink-mute">Barcode</dt>
              <dd className={product.barcode ? "font-semibold tabular-nums" : "italic text-ink-mute"}>
                {product.barcode ?? "Not provided"}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden="true" />
              <dt className="text-ink-mute">Last updated</dt>
              <dd className="font-semibold">{formatDate(product.lastUpdated)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-3 md:mt-auto">
            <BasketButton product={product} />
            <SaveTextButton productId={product.id} name={product.name} />
            <Link href={`/compare?a=${product.id}`} className={buttonClasses("accent", "md")}>
              <GitCompareArrows className="h-[18px] w-[18px]" aria-hidden="true" />
              Compare with another
            </Link>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="flex gap-3 rounded-2xl border border-line bg-white p-4 text-sm">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Data source</p>
            <p className="text-ink-soft">{product.source}</p>
          </div>
        </div>
        <div className="flex gap-3 rounded-2xl border border-line bg-white p-4 text-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Verification status: {product.verification === "pending" ? "Pending verification" : product.verification === "verified" ? "Verified" : "Demo data"}</p>
            <p className="text-ink-soft">{verificationHint(product.verification)}</p>
          </div>
        </div>
      </div>

      {product.verification === "demo" && (
        <Notice tone="demo" title="Demo record" className="mt-4">
          This product, brand and every number on it were invented for the prototype. They do not describe a real product.
        </Notice>
      )}
      {product.verification === "pending" && (
        <Notice tone="warn" title="Pending verification" className="mt-4">
          {product.origin === "demo-scan"
            ? "This record came from a simulated scan and was edited by you. It has not been checked against a real label."
            : "This community submission has not been reviewed yet, so treat the values as unconfirmed."}{" "}
          It is saved only in this browser.
        </Notice>
      )}

      <div className="mt-8">
        <AllergyPanel key={product.id} product={product} />
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          {hasAnyNutrition(product) ? (
            <NutritionTable product={product} />
          ) : (
            <div className="rounded-3xl border border-dashed border-line bg-white p-6 text-[15px] italic text-ink-mute">
              No nutrition values are recorded for this product.
            </div>
          )}
          <PackageReality product={product} />
        </div>
        <div className="space-y-6">
          <SugarTeaspoons key={product.id} product={product} />
          <HalalPanel product={product} />
          <InsightsPanel product={product} />
        </div>
      </div>

      <div className="mt-6">
        <IngredientList product={product} />
      </div>

      <Disclaimer className="mt-6" />

      <SimilarProducts key={product.id} product={product} />
    </div>
  );
}
