"use client";

import { useState } from "react";
import { forAmount, forServings, formatAmount, packServings, teaspoons } from "@/lib/nutrition";
import type { Product } from "@/lib/types";

function Spoon({ fill }: { fill: number }) {
  return (
    <svg viewBox="0 0 24 56" className="h-12 w-5" aria-hidden="true">
      <defs>
        <clipPath id={`bowl-${Math.round(fill * 100)}`}>
          <ellipse cx="12" cy="13" rx="10" ry="12" />
        </clipPath>
      </defs>
      <rect x="10" y="22" width="4" height="32" rx="2" fill="#93a89c" />
      <ellipse cx="12" cy="13" rx="10" ry="12" fill="#eef4f0" />
      <rect x="0" y={25 - 24 * fill} width="24" height={24 * fill} fill="#d9b45b" clipPath={`url(#bowl-${Math.round(fill * 100)})`} />
      <ellipse cx="12" cy="13" rx="10" ry="12" fill="none" stroke="#93a89c" strokeWidth="1.5" />
    </svg>
  );
}

export function SugarTeaspoons({ product }: { product: Product }) {
  const [choice, setChoice] = useState("1");
  const [custom, setCustom] = useState("");
  const pack = packServings(product);

  const options: [string, string][] = [["1", "1 serving"]];
  if (product.perServing.sugar === null && product.servingSize === null) options.length = 0;
  else {
    options.push(["2", "2 servings"], ["3", "3 servings"]);
    if (pack !== null) options.push(["pack", `Whole package (${pack} ${pack === 1 ? "serving" : "servings"})`]);
  }
  if (product.per100.sugar !== null) options.push(["custom", `Custom amount (${product.unit})`]);

  const active = options.some(([v]) => v === choice) ? choice : (options[0]?.[0] ?? "");
  const amount = Number(custom);
  const grams =
    active === "custom"
      ? custom.trim() !== "" && amount > 0
        ? forAmount(product, "sugar", amount)
        : null
      : active
        ? forServings(product, "sugar", active === "pack" ? pack! : Number(active))
        : null;
  const tsp = teaspoons(grams);
  const waiting = active === "custom" && !(amount > 0);
  const full = tsp === null ? 0 : Math.floor(tsp);
  const part = tsp === null ? 0 : tsp - full;

  return (
    <section aria-labelledby="sugar-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 id="sugar-title" className="text-2xl font-bold">
        Sugar in teaspoons <span className="text-lg font-semibold text-brand-600">চা-চামচে চিনি</span>
      </h2>
      {options.length === 0 ? (
        <p className="mt-3 text-[15px] font-semibold text-ink-soft">Sugar information unavailable · চিনির তথ্য নেই</p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold">
              Serving size
              <select className="field mt-1 block w-auto" value={active} onChange={(e) => setChoice(e.target.value)}>
                {options.map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {active === "custom" && (
              <label className="text-sm font-semibold">
                Amount in {product.unit}
                <input className="field mt-1 block w-32" type="number" min="1" inputMode="decimal" value={custom} onChange={(e) => setCustom(e.target.value)} />
              </label>
            )}
          </div>
          {waiting ? (
            <p className="mt-4 text-[15px] text-ink-mute">Enter an amount to see the conversion.</p>
          ) : grams === null || tsp === null ? (
            <p className="mt-4 text-[15px] font-semibold text-ink-soft">Sugar information unavailable · চিনির তথ্য নেই</p>
          ) : (
            <div aria-live="polite">
              <p className="mt-4 text-xl font-bold">
                {formatAmount(grams, "sugar")} sugar ≈ {tsp} {tsp === 1 ? "teaspoon" : "teaspoons"}
              </p>
              <p className="text-[15px] text-ink-soft">
                প্রায় {tsp.toLocaleString("bn-BD")} চা-চামচ
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5" role="img" aria-label={`About ${tsp} teaspoons`}>
                {Array.from({ length: Math.min(full, 20) }, (_, i) => (
                  <Spoon key={i} fill={1} />
                ))}
                {part > 0 && full < 20 && <Spoon fill={part} />}
                {tsp === 0 && <Spoon fill={0} />}
                {full > 20 && <span className="font-semibold">+{full - 20} more</span>}
              </div>
            </div>
          )}
        </>
      )}
      <p className="mt-3 text-xs text-ink-mute">Approximate conversion: 1 teaspoon ≈ 4 g of sugar. আনুমানিক হিসাব।</p>
    </section>
  );
}
