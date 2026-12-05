"use client";

import Link from "next/link";
import { CheckCircle2, CircleDashed, Info, SlidersHorizontal, TriangleAlert } from "lucide-react";
import { useApp } from "./AppProvider";
import { computeInsights, THRESHOLDS, type InsightLevel } from "@/lib/insights";
import { NUTRIENT_BY_KEY, type Product } from "@/lib/types";
import { cn } from "@/lib/utils";

const LEVEL_STYLE: Record<InsightLevel, { chip: string; label: string; Icon: typeof Info }> = {
  high: { chip: "border-ochre-600/30 bg-ochre-50 text-ochre-700", label: "High", Icon: TriangleAlert },
  moderate: { chip: "border-line bg-paper text-ink-soft", label: "Middle", Icon: Info },
  low: { chip: "border-brand-300 bg-brand-50 text-brand-800", label: "Low", Icon: CheckCircle2 },
  info: { chip: "border-line bg-paper text-ink-soft", label: "As declared", Icon: Info },
  missing: { chip: "border-dashed border-line bg-white text-ink-mute", label: "Not declared", Icon: CircleDashed },
};

export function InsightsPanel({ product }: { product: Product }) {
  const { prefs, ready } = useApp();
  const insights = computeInsights(product, prefs);
  const hasFocus = prefs.sugarCarbs || prefs.sodium || prefs.general;

  return (
    <section aria-labelledby="insights-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="insights-title" className="text-2xl font-bold">
            What the numbers say
          </h2>
          <p className="text-sm text-ink-soft">Rule-based and transparent. No score, no verdict.</p>
        </div>
        <Link href="/preferences" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-medium text-brand-800 hover:border-brand-400">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {ready && hasFocus ? "Change my focus" : "Set my focus"}
        </Link>
      </div>

      <ul className="mt-5 space-y-3">
        {insights.map((i) => {
          const s = LEVEL_STYLE[i.level];
          return (
            <li
              key={i.key}
              className={cn(
                "rounded-2xl border p-4",
                i.highlighted ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-300" : "border-line",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", s.chip)}>
                  <s.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.label}
                </span>
                <h3 className="text-[16px] font-semibold">
                  {i.headline}{" "}
                  <span className="text-sm font-normal text-ink-mute">{NUTRIENT_BY_KEY[i.key].labelBn}</span>
                </h3>
                {i.highlighted && (
                  <span className="ml-auto rounded-full bg-brand-900 px-2.5 py-0.5 text-xs font-semibold text-white">In your focus</span>
                )}
              </div>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{i.detail}</p>
            </li>
          );
        })}
      </ul>

      <details className="mt-5 rounded-2xl border border-line bg-paper p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-brand-900">How these rules work</summary>
        <div className="mt-3 space-y-2 leading-relaxed text-ink-soft">
          <p>
            For foods, each value per 100 g is compared with reference bands from the UK Food Standards Agency front-of-pack scheme.
            They are used only so the cut-offs are public. They are not a Bangladeshi standard and not personal advice.
          </p>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line text-ink-mute">
                <th className="py-1.5 font-medium">Per 100 g</th>
                <th className="py-1.5 font-medium">Low if at or below</th>
                <th className="py-1.5 font-medium">High if above</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(THRESHOLDS).map(([key, t]) => (
                <tr key={key} className="border-b border-line/60 last:border-0">
                  <td className="py-1.5">{NUTRIENT_BY_KEY[key as keyof typeof NUTRIENT_BY_KEY].label}</td>
                  <td className="py-1.5">
                    {t.low} {t.unit}
                  </td>
                  <td className="py-1.5">
                    {t.high} {t.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Beverages, values with no per-100 figure, and nutrients without a reference level are shown as declared. Missing values
            are never guessed or treated as zero.
          </p>
        </div>
      </details>
    </section>
  );
}
