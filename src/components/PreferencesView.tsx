"use client";

import Link from "next/link";
import { Activity, Droplets, ListChecks, RotateCcw, Wheat } from "lucide-react";
import type { ReactNode } from "react";
import { useApp } from "./AppProvider";
import { Notice, PageHeader } from "./Feedback";
import { ALLERGEN_OPTIONS, DEFAULT_PREFERENCES, type Preferences } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";
import { cn } from "@/lib/utils";

type BoolKey = "sugarCarbs" | "sodium" | "general";

const FOCUS: { key: BoolKey; title: string; bn: string; body: string; icon: ReactNode }[] = [
  {
    key: "sugarCarbs",
    title: "Monitoring sugar and carbohydrates",
    bn: "চিনি ও শর্করা",
    body: "Puts total sugar and carbohydrate information first on every product.",
    icon: <Wheat className="h-5 w-5" aria-hidden="true" />,
  },
  {
    key: "sodium",
    title: "Monitoring sodium",
    bn: "সোডিয়াম",
    body: "Puts sodium information first on every product.",
    icon: <Droplets className="h-5 w-5" aria-hidden="true" />,
  },
  {
    key: "general",
    title: "General nutrition awareness",
    bn: "সাধারণ পুষ্টি সচেতনতা",
    body: "Highlights calories, protein and fat so you can see the overall picture.",
    icon: <Activity className="h-5 w-5" aria-hidden="true" />,
  },
];

export function PreferencesView() {
  const { ready, prefs, setPrefs, toast } = useApp();

  const setBool = (key: BoolKey, value: boolean) => setPrefs({ ...prefs, [key]: value });
  const toggleAllergen = (a: string) =>
    setPrefs({
      ...prefs,
      avoidAllergens: prefs.avoidAllergens.includes(a) ? prefs.avoidAllergens.filter((x) => x !== a) : [...prefs.avoidAllergens, a],
    });
  const reset = () => {
    setPrefs({ ...DEFAULT_PREFERENCES } as Preferences);
    toast("Your focus areas were cleared", "info");
  };
  const anySet = prefs.sugarCarbs || prefs.sodium || prefs.general || prefs.avoidAllergens.length > 0;

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="My focus and allergies"
        titleBn="আমার মনোযোগের বিষয়"
        description="Choose what Nutri-Lens should highlight. These are optional and change only what is shown first."
      />

      <Notice className="mt-6" title="Highlights only">
        Your choices never change the numbers and never lead to advice or a diagnosis. They are saved in this browser, and nowhere else.
      </Notice>

      <div className={cn("mt-8 grid gap-8 lg:grid-cols-2", !ready && "opacity-60")} aria-busy={!ready}>
        <section aria-labelledby="focus-title">
          <h2 id="focus-title" className="text-2xl font-bold">
            Nutrition focus
          </h2>
          <ul className="mt-4 space-y-3">
            {FOCUS.map((f) => {
              const on = prefs[f.key];
              const id = `pref-${f.key}`;
              return (
                <li key={f.key}>
                  <label
                    htmlFor={id}
                    className={cn(
                      "flex cursor-pointer items-start gap-4 rounded-3xl border p-5 transition-colors",
                      on ? "border-brand-600 bg-brand-50" : "border-line bg-white hover:border-brand-300",
                    )}
                  >
                    <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", on ? "bg-brand-900 text-lime-300" : "bg-brand-100 text-brand-700")}>
                      {f.icon}
                    </span>
                    <span className="flex-1">
                      <span className="block text-[17px] font-semibold">
                        {f.title} <span className="text-sm font-semibold text-brand-600">{f.bn}</span>
                      </span>
                      <span className="mt-0.5 block text-[15px] text-ink-soft">{f.body}</span>
                    </span>
                    <input
                      id={id}
                      type="checkbox"
                      role="switch"
                      checked={on}
                      onChange={(e) => setBool(f.key, e.target.checked)}
                      className="mt-1 h-6 w-6 shrink-0 accent-brand-900"
                    />
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="allergen-pref-title">
          <h2 id="allergen-pref-title" className="text-2xl font-bold">
            Allergens I avoid · যেসব অ্যালার্জেন এড়াই
          </h2>
          <p className="mt-1 text-[15px] text-ink-soft">
            Pick the allergens you want to avoid. Each product page compares them with its ingredient list and, separately, its &ldquo;May contain&rdquo; statement. Your choices stay on this device and are never sent anywhere.
          </p>
          <fieldset className="mt-4">
            <legend className="sr-only">Allergens to avoid</legend>
            <div className="flex flex-wrap gap-2.5">
              {ALLERGEN_OPTIONS.map((a) => {
                const on = prefs.avoidAllergens.includes(a.value);
                const id = `allergen-${a.value.replace(/\W+/g, "-")}`;
                return (
                  <label
                    key={a.value}
                    htmlFor={id}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-[15px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-brand-400",
                      on ? "border-brand-900 bg-brand-900 text-white" : "border-line bg-white text-brand-900 hover:border-brand-400",
                    )}
                  >
                    <input id={id} type="checkbox" checked={on} onChange={() => toggleAllergen(a.value)} className="sr-only" />
                    {a.value} <span className={cn("text-sm font-normal", on ? "text-brand-200" : "text-ink-mute")}>{a.bn}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <Notice tone="warn" className="mt-5" title="This is not an allergy check">
            A result with no match does not confirm that a product is free from an allergen. Records can be incomplete and recipes
            change. Always read the physical label.
          </Notice>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <Link href="/explore" className={buttonClasses("primary", "md")}>
          <ListChecks className="h-[18px] w-[18px]" aria-hidden="true" />
          See it on products
        </Link>
        <button type="button" onClick={reset} disabled={!anySet} className={buttonClasses("outline", "md")}>
          <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
          Clear all
        </button>
        <p className="text-sm text-ink-mute">Changes are saved automatically.</p>
      </div>
    </div>
  );
}
