import { toBnDigits } from "@/lib/utils";

/**
 * Hero illustration: a nutrition panel being "read" by a scan frame, with a Bangla explanation.
 * The numbers are illustrative and do not describe any real product.
 */
const ROWS = [
  { label: "Calories", bn: "ক্যালরি", value: "462 kcal", strong: true },
  { label: "Total fat", bn: "মোট চর্বি", value: "17.0 g" },
  { label: "Saturated fat", bn: "সম্পৃক্ত চর্বি", value: "6.8 g", indent: true },
  { label: "Sodium", bn: "সোডিয়াম", value: "680 mg", focus: true },
  { label: "Total sugar", bn: "মোট চিনি", value: "21.5 g" },
  { label: "Protein", bn: "প্রোটিন", value: "6.2 g" },
];

export function LabelLens() {
  return (
    <figure className="relative mx-auto w-full max-w-[26rem]" aria-label="Illustrative example of a scanned nutrition panel">
      <div className="relative overflow-hidden rounded-[28px] border-2 border-brand-950 bg-white p-5 shadow-[10px_10px_0_0_#C5E94F]">
        <p className="font-display text-3xl font-extrabold leading-none text-brand-950">Nutrition facts</p>
        <p className="mt-1 text-sm text-ink-soft">Per 100 g · illustrative example</p>
        <div className="mt-3 border-t-[6px] border-brand-950" />

        <ul>
          {ROWS.map((r) => (
            <li
              key={r.label}
              className={`relative flex items-baseline justify-between border-b border-brand-950/25 py-2 ${
                r.focus ? "my-1 rounded-xl bg-lime-300/45 px-2 ring-2 ring-lime-500" : ""
              }`}
            >
              <span className={r.indent ? "pl-4 text-[15px] text-ink-soft" : "text-[15px] font-semibold"}>
                {r.label} <span className="text-sm font-normal text-ink-mute">{r.bn}</span>
              </span>
              <span className={r.strong ? "font-display text-xl font-bold" : "font-semibold"}>{r.value}</span>
              {r.focus && (
                <>
                  <span className="absolute -left-1 -top-1 h-3.5 w-3.5 rounded-tl-md border-l-[3px] border-t-[3px] border-brand-950" />
                  <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-tr-md border-r-[3px] border-t-[3px] border-brand-950" />
                  <span className="absolute -bottom-1 -left-1 h-3.5 w-3.5 rounded-bl-md border-b-[3px] border-l-[3px] border-brand-950" />
                  <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-br-md border-b-[3px] border-r-[3px] border-brand-950" />
                </>
              )}
            </li>
          ))}
        </ul>

        {/* One-time scan sweep */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 h-14 animate-scanline bg-gradient-to-b from-transparent via-lime-400/45 to-transparent" />
        </div>
      </div>

      <figcaption className="relative z-10 -mt-3 ml-6 mr-2 rounded-2xl border border-brand-900/15 bg-brand-900 p-4 text-white sm:ml-10">
        <p className="text-[15px] font-medium leading-relaxed">
          সোডিয়াম: প্রতি {toBnDigits(100)} গ্রামে {toBnDigits(680)} মিগ্রা। লবণ থেকেই খাবারে সোডিয়াম আসে।
        </p>
        <p className="mt-1 text-sm text-brand-200">Sodium: 680 mg per 100 g. Salt is where most sodium in food comes from.</p>
      </figcaption>
    </figure>
  );
}
