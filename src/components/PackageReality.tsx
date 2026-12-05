import { forPack, formatAmount, forServings, packServings, packSize } from "@/lib/nutrition";
import { NUTRIENTS, type Product } from "@/lib/types";

export function PackageReality({ product }: { product: Product }) {
  const n = packServings(product);
  const size = packSize(product);

  return (
    <section aria-labelledby="pack-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 id="pack-title" className="text-2xl font-bold">
        Serving size reality check <span className="text-lg font-semibold text-brand-600">পুরো প্যাকেটের হিসাব</span>
      </h2>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        {[
          ["Serving size", product.servingSize === null ? "Unavailable" : `${product.servingSize} ${product.unit}`],
          ["Servings per package", n === null ? "Unavailable" : String(n)],
          ["Total package", size === null ? "Unavailable" : `${size} ${product.unit}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-brand-50 p-3">
            <dt className="text-ink-mute">{k}</dt>
            <dd className="text-lg font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      {n === null ? (
        <p className="mt-3 text-[15px] text-ink-soft">
          The number of servings in this package is not recorded, so no package total is calculated. প্যাকেটে কয়টি পরিবেশন আছে তা জানা নেই।
        </p>
      ) : (
        <div className="mt-4" role="img" aria-label={`One serving compared with the whole package of ${n} servings`}>
          {(
            [
              ["1 serving", Math.min(1, 1 / n)],
              [`Whole package · ${n} ${n === 1 ? "serving" : "servings"}`, 1],
            ] as const
          ).map(([label, share]) => (
            <div key={label} className="mb-2">
              <p className="text-sm font-semibold">{label}</p>
              <div className="h-4 overflow-hidden rounded-full bg-brand-100">
                <div className="h-full rounded-full bg-brand-700 transition-all" style={{ width: `${share * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <table className="mt-3 w-full text-[15px]">
        <thead>
          <tr className="border-b-2 border-brand-950 text-left text-sm text-ink-soft">
            <th className="py-2 font-medium">Nutrient</th>
            <th className="py-2 text-right font-medium">Per serving</th>
            <th className="py-2 text-right font-medium">Whole package</th>
          </tr>
        </thead>
        <tbody>
          {NUTRIENTS.map((m) => (
            <tr key={m.key} className="border-b border-line">
              <th scope="row" className="py-2 text-left font-medium">
                {m.label} <span className="text-sm font-normal text-ink-mute">{m.labelBn}</span>
              </th>
              <td className="py-2 pl-2 text-right tabular-nums">{formatAmount(forServings(product, m.key, 1), m.key)}</td>
              <td className="py-2 pl-2 text-right font-semibold tabular-nums">{formatAmount(forPack(product, m.key), m.key)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-ink-mute">
        Totals are calculated by multiplying declared values, so rounding on the label can cause small differences. Where only per-100 {product.unit} values are declared, they are scaled to the serving size.
      </p>
    </section>
  );
}
