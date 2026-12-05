import { Minus } from "lucide-react";
import { NUTRIENTS, type Product } from "@/lib/types";
import { formatNutrient } from "@/lib/utils";
import { cn } from "@/lib/utils";

function Cell({ value, unit }: { value: number | null; unit: "kcal" | "g" | "mg" }) {
  const text = formatNutrient(value, { unit });
  if (text === null) {
    return (
      <span className="inline-flex items-center justify-end gap-1 text-sm italic text-ink-mute" title="Not declared. This is not the same as zero.">
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        Not declared
      </span>
    );
  }
  return <span className="font-semibold tabular-nums">{text}</span>;
}

export function NutritionTable({ product, compact }: { product: Product; compact?: boolean }) {
  const servingText =
    product.servingSize !== null
      ? `${product.servingSize} ${product.unit}${product.servingLabel ? ` (${product.servingLabel})` : ""}`
      : "Not declared";

  return (
    <div className={cn("rounded-3xl border-2 border-brand-950 bg-white", compact ? "p-4" : "p-5 sm:p-6")}>
      <h3 className="font-display text-2xl font-extrabold leading-none text-brand-950">Nutrition facts</h3>
      <p className="mt-1 text-sm text-ink-soft">পুষ্টি তথ্য</p>

      <dl className="mt-3 grid gap-x-6 gap-y-1 border-y border-brand-950/25 py-2 text-sm sm:grid-cols-2">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Serving size</dt>
          <dd className={cn("text-right font-semibold", product.servingSize === null && "font-normal italic text-ink-mute")}>
            {servingText}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Servings per pack</dt>
          <dd className={cn("text-right font-semibold", product.servingsPerPack === null && "font-normal italic text-ink-mute")}>
            {product.servingsPerPack === null ? "Not declared" : product.servingsPerPack}
          </dd>
        </div>
      </dl>

      <table className="mt-1 w-full text-[15px]">
        <caption className="sr-only">
          Nutrition values per serving and per 100 {product.unit} for {product.name}. "Not declared" means the value is
          unknown, not zero.
        </caption>
        <thead>
          <tr className="border-b-[6px] border-brand-950 text-left text-sm text-ink-soft">
            <th scope="col" className="py-2 pr-2 font-medium">
              Nutrient
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-medium">
              Per serving
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-medium">
              Per 100 {product.unit}
            </th>
          </tr>
        </thead>
        <tbody>
          {NUTRIENTS.map((n) => (
            <tr key={n.key} className="border-b border-brand-950/20 last:border-b-0">
              <th scope="row" className={cn("py-2.5 pr-2 text-left font-medium", n.key === "satFat" && "pl-4 font-normal text-ink-soft")}>
                {n.label}
                <span className="ml-1.5 text-sm font-normal text-ink-mute">{n.labelBn}</span>
              </th>
              <td className="py-2.5 pl-2 text-right">
                <Cell value={product.perServing[n.key]} unit={n.unit} />
              </td>
              <td className="py-2.5 pl-2 text-right">
                <Cell value={product.per100[n.key]} unit={n.unit} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 border-t-2 border-brand-950 pt-3 text-xs leading-relaxed text-ink-mute">
        "Not declared" means the value is missing from this record. It is not the same as 0. A value shown as 0 was recorded as zero.
      </p>
    </div>
  );
}
