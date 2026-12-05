"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GitCompareArrows, Info, Minus, TriangleAlert } from "lucide-react";
import { useApp } from "./AppProvider";
import { ProductArt } from "./ProductArt";
import { VerificationBadge } from "./Badges";
import { ReportBuilder } from "./ReportBuilder";
import { EmptyState, Notice, PageHeader } from "./Feedback";
import { NUTRIENTS, type NutrientKey, type Product } from "@/lib/types";
import { formatNutrient } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Basis = "per100" | "perServing";

function servingText(p: Product) {
  return p.servingSize === null ? "Not declared" : `${p.servingSize} ${p.unit}${p.servingLabel ? ` (${p.servingLabel})` : ""}`;
}

function ProductHead({ product, label }: { product: Product | undefined; label: string }) {
  if (!product) {
    return (
      <div className="grid h-full place-items-center rounded-3xl border border-dashed border-brand-300 bg-white p-6 text-center text-ink-mute">
        Choose {label}
      </div>
    );
  }
  return (
    <div className="flex gap-4 rounded-3xl border border-line bg-white p-4">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-brand-50">
        <ProductArt product={product} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-ink-mute">{product.brand}</p>
        <h2 className="text-lg font-semibold leading-snug">
          <Link href={`/products/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
        </h2>
        <div className="mt-1.5">
          <VerificationBadge status={product.verification} />
        </div>
      </div>
    </div>
  );
}

export function CompareView() {
  const router = useRouter();
  const params = useSearchParams();
  const { ready, products, getProduct } = useApp();
  const [a, setA] = useState(params.get("a") ?? "");
  const [b, setB] = useState(params.get("b") ?? "");
  const [basis, setBasis] = useState<Basis>("per100");

  useEffect(() => {
    const sp = new URLSearchParams();
    if (a) sp.set("a", a);
    if (b) sp.set("b", b);
    const qs = sp.toString();
    router.replace(qs ? `/compare?${qs}` : "/compare", { scroll: false });
  }, [a, b, router]);

  const pa = a ? getProduct(a) : undefined;
  const pb = b ? getProduct(b) : undefined;
  const same = a !== "" && a === b;

  const analysis = useMemo(() => {
    if (!pa || !pb) return null;
    const rows: {
      key: NutrientKey;
      va: number;
      vb: number;
      diff: number;
    }[] = [];
    const skipped: { key: NutrientKey; reason: string }[] = [];
    for (const n of NUTRIENTS) {
      const va = pa[basis][n.key];
      const vb = pb[basis][n.key];
      if (va === null && vb === null) skipped.push({ key: n.key, reason: "Not declared for either product" });
      else if (va === null) skipped.push({ key: n.key, reason: `Not declared for ${pa.name}` });
      else if (vb === null) skipped.push({ key: n.key, reason: `Not declared for ${pb.name}` });
      else rows.push({ key: n.key, va, vb, diff: va - vb });
    }
    return { rows, skipped };
  }, [pa, pb, basis]);

  const unitsDiffer = pa && pb && pa.unit !== pb.unit;
  const servingsDiffer = pa && pb && (pa.servingSize !== pb.servingSize || pa.unit !== pb.unit);
  const basisLabel = (p: Product) => (basis === "per100" ? `per 100 ${p.unit}` : "per serving");

  const options = products;

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="Compare products"
        titleBn="তুলনা করুন"
        description="Pick two products. Only values that both of them declare are compared."
      />

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {([
          { id: "cmp-a", label: "First product", value: a, set: setA, other: b },
          { id: "cmp-b", label: "Second product", value: b, set: setB, other: a },
        ] as const).map((s) => (
          <div key={s.id}>
            <label htmlFor={s.id} className="mb-1.5 block text-sm font-semibold">
              {s.label}
            </label>
            <select id={s.id} className="field h-12" value={s.value} onChange={(e) => s.set(e.target.value)} disabled={!ready && options.length === 0}>
              <option value="">Select a product</option>
              {options.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === s.other}>
                  {p.brand} · {p.name}
                  {p.verification === "pending" ? " (pending)" : ""}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {a && !pa && ready && (
        <Notice tone="warn" className="mt-4" title="First product not found">
          The product in the link is no longer available. Choose another.
        </Notice>
      )}
      {b && !pb && ready && (
        <Notice tone="warn" className="mt-4" title="Second product not found">
          The product in the link is no longer available. Choose another.
        </Notice>
      )}
      {same && <Notice tone="warn" className="mt-4">Choose two different products to compare.</Notice>}

      {!pa || !pb ? (
        <div className="mt-8">
          <div className="grid gap-4 md:grid-cols-2">
            <ProductHead product={pa} label="a first product" />
            <ProductHead product={pb} label="a second product" />
          </div>
          <div className="mt-6">
            <EmptyState
              icon={<GitCompareArrows className="h-7 w-7" aria-hidden="true" />}
              title="Select two products to compare"
              body="You can also tick “Compare” on any two products in Explore, or open a product and choose “Compare with another”."
              action={{ href: "/explore", label: "Browse products" }}
            />
          </div>
        </div>
      ) : (
        analysis && (
          <div className="mt-8 space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <ProductHead product={pa} label="" />
              <ProductHead product={pb} label="" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label="Compare on" className="inline-flex rounded-full border border-line bg-white p-1">
                {([
                  ["per100", "Per 100 g / ml"],
                  ["perServing", "Per serving"],
                ] as const).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={basis === val}
                    onClick={() => setBasis(val)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      basis === val ? "bg-brand-900 text-white" : "text-brand-800 hover:bg-brand-50",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setA(b);
                  setB(a);
                }}
                className="text-sm font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
              >
                Swap products
              </button>
            </div>

            {/* Serving sizes */}
            <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
              {[pa, pb].map((p) => (
                <div key={p.id} className="bg-white p-4 text-sm">
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-0.5 text-ink-soft">
                    Serving size:{" "}
                    <span className={p.servingSize === null ? "italic text-ink-mute" : "font-semibold text-ink"}>{servingText(p)}</span>
                  </p>
                  <p className="text-ink-soft">
                    Values shown {basisLabel(p)}
                    {p.unit === "ml" ? " (liquid)" : ""}
                  </p>
                </div>
              ))}
            </div>

            {unitsDiffer && (
              <Notice tone="warn" title="Grams and millilitres" className="">
                One product is measured in grams and the other in millilitres. The numbers are shown side by side, but a gram of food
                and a millilitre of drink are not directly equal, so read the gaps with care.
              </Notice>
            )}
            {basis === "perServing" && servingsDiffer && !unitsDiffer && (
              <Notice tone="info" title="Different serving sizes">
                The serving sizes differ, so per-serving values reflect different amounts of food. Switch to per 100 {pa.unit} for an
                equal-weight comparison.
              </Notice>
            )}

            {/* Table */}
            {analysis.rows.length === 0 ? (
              <EmptyState
                icon={<Info className="h-7 w-7" aria-hidden="true" />}
                title="No shared values to compare"
                body={
                  basis === "per100"
                    ? "These two products don't both declare any per-100 values. Try comparing per serving."
                    : "These two products don't both declare any per-serving values. Try comparing per 100 g or ml."
                }
              />
            ) : (
              <div className="overflow-x-auto rounded-3xl border-2 border-brand-950 bg-white">
                <table className="w-full min-w-[34rem] text-[15px]">
                  <caption className="sr-only">
                    Side-by-side nutrition comparison of {pa.name} and {pb.name}, {basis === "per100" ? "per 100 g or ml" : "per serving"}.
                  </caption>
                  <thead>
                    <tr className="border-b-[6px] border-brand-950 text-left text-sm">
                      <th scope="col" className="p-4 font-medium text-ink-soft">
                        Nutrient
                      </th>
                      <th scope="col" className="p-4 text-right font-semibold">
                        {pa.name}
                      </th>
                      <th scope="col" className="p-4 text-right font-semibold">
                        {pb.name}
                      </th>
                      <th scope="col" className="p-4 font-medium text-ink-soft">
                        Difference
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.rows.map((r) => {
                      const meta = NUTRIENTS.find((n) => n.key === r.key)!;
                      const max = Math.max(r.va, r.vb, 0.0001);
                      const equal = Math.abs(r.diff) < 1e-9;
                      const lower = r.diff < 0 ? pa : pb;
                      const absDiff = formatNutrient(Math.abs(r.diff), meta);
                      return (
                        <tr key={r.key} className="border-b border-brand-950/15 align-top last:border-0">
                          <th scope="row" className="p-4 text-left font-medium">
                            {meta.label}
                            <span className="block text-sm font-normal text-ink-mute">{meta.labelBn}</span>
                          </th>
                          {[r.va, r.vb].map((v, i) => (
                            <td key={i} className="p-4 text-right">
                              <span className="font-semibold tabular-nums">{formatNutrient(v, meta)}</span>
                              <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
                                <span
                                  className={cn("block h-full rounded-full", i === 0 ? "bg-brand-700" : "bg-lime-500")}
                                  style={{ width: `${(v / max) * 100}%` }}
                                />
                              </span>
                            </td>
                          ))}
                          <td className="p-4 text-sm">
                            {equal ? (
                              <span className="text-ink-soft">Same</span>
                            ) : (
                              <>
                                <span className="font-semibold tabular-nums">{absDiff}</span>
                                <span className="block text-ink-soft">lower in {lower.name}</span>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {analysis.skipped.length > 0 && (
              <section aria-labelledby="skipped-title" className="rounded-3xl border border-dashed border-line bg-white p-5">
                <h2 id="skipped-title" className="flex items-center gap-2 text-lg font-semibold">
                  <Minus className="h-5 w-5 text-ink-mute" aria-hidden="true" />
                  Not compared
                </h2>
                <ul className="mt-2 space-y-1 text-[15px] text-ink-soft">
                  {analysis.skipped.map((s) => (
                    <li key={s.key}>
                      <span className="font-semibold text-ink">{NUTRIENTS.find((n) => n.key === s.key)!.label}:</span> {s.reason}.
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-ink-mute">A missing value is never treated as zero, so it can't be compared.</p>
              </section>
            )}

            <Notice title="How to read this comparison">
              <p>
                Each row shows which product has the lower number for that nutrient. Lower is not automatically better: it depends on
                what you are looking for, so Nutri-Lens does not pick an overall winner or give a score.
              </p>
              <p className="mt-1.5 flex items-start gap-1.5 text-ink-soft">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Sample records are demo data, so these numbers are for trying out the screen only.
              </p>
            </Notice>
          </div>
        )
      )}

      <ReportBuilder preselected={[a, b]} />
    </div>
  );
}
