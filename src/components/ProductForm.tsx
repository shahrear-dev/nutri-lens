"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Camera, Clock3, ImagePlus, Trash2, Upload } from "lucide-react";
import { ProductArt } from "./ProductArt";
import { VerificationBadge } from "./Badges";
import { InlineError, Notice } from "./Feedback";
import { NutritionTable } from "./NutritionTable";
import { keyFacts, hasAnyNutrition } from "@/lib/insights";
import { fileToCompressedDataUrl } from "@/lib/image";
import {
  buildProduct,
  validate,
  type AllergenMode,
  type Errors,
  type FormValues,
} from "@/lib/productForm";
import { ALLERGEN_OPTIONS, CATEGORIES, CATEGORY_BN, NUTRIENTS, type NutrientKey, type Origin, type Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";
import { cn } from "@/lib/utils";

interface Props {
  initial: FormValues;
  initialImage?: string | null;
  origin: Origin;
  source: string;
  submitLabel: string;
  barcodeTaken: (code: string) => boolean;
  onSubmit: (product: Product) => void;
  onCancel?: { label: string; run: () => void };
  /** shown above the form, e.g. the "values below were simulated" note */
  intro?: ReactNode;
}

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-mute">optional</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-mute">
          {hint}
        </p>
      )}
      {error && <InlineError id={`${id}-error`}>{error}</InlineError>}
    </div>
  );
}

const describedBy = (id: string, hint?: string, error?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export function ProductForm({ initial, initialImage = null, origin, source, submitLabel, barcodeTaken, onSubmit, onCancel, intro }: Props) {
  const uid = useId();
  const [v, setV] = useState<FormValues>(initial);
  const [image, setImage] = useState<string | null>(initialImage);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setV((s) => ({ ...s, [key]: value }));
    if (submitted) setErrors((e) => ({ ...e, [key as string]: "" }));
  };
  const setNutrient = (col: "perServing" | "per100", key: NutrientKey, value: string) => {
    setV((s) => ({ ...s, [col]: { ...s[col], [key]: value } }));
    if (submitted) setErrors((e) => ({ ...e, [`${col}.${key}`]: "", nutrition: "" }));
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoBusy(true);
    setPhotoError(null);
    const res = await fileToCompressedDataUrl(file);
    setPhotoBusy(false);
    if (res.ok) setImage(res.dataUrl);
    else setPhotoError(res.error);
    if (fileRef.current) fileRef.current.value = "";
  };

  const preview = useMemo(() => buildProduct(v, { id: "preview", origin, source, image }), [v, origin, source, image]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(v, { barcodeTaken });
    setSubmitted(true);
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      window.setTimeout(() => {
        const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        (first ?? formRef.current?.querySelector<HTMLElement>('[role="alert"]'))?.focus();
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 0);
      return;
    }
    const id = `user-${Date.now().toString(36)}`;
    onSubmit(buildProduct(v, { id, origin, source, image }));
  };

  const errCount = Object.values(errors).filter(Boolean).length;
  const facts = keyFacts(preview);
  const sizeUnit = v.unit;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-10" aria-label="Product details">
        {intro}

        {submitted && errCount > 0 && (
          <div role="alert" tabIndex={-1} className="rounded-2xl border border-ochre-600/40 bg-ochre-50 p-4 text-[15px] text-ochre-700">
            <p className="font-semibold">
              {errCount === 1 ? "1 thing needs fixing before you can continue" : `${errCount} things need fixing before you can continue`}
            </p>
            <p className="mt-0.5 text-sm">The fields are marked below.</p>
          </div>
        )}
        {errors.nutrition && <InlineError>{errors.nutrition}</InlineError>}

        {/* Basics */}
        <fieldset className="space-y-5">
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Product</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={`${uid}-name`} label="Product name" error={errors.name}>
              <input
                id={`${uid}-name`}
                className="field"
                value={v.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={describedBy(`${uid}-name`, undefined, errors.name)}
                autoComplete="off"
                maxLength={90}
                placeholder="e.g. Glucose Biscuit"
              />
            </Field>
            <Field id={`${uid}-nameBn`} label="Name in Bangla" optional>
              <input
                id={`${uid}-nameBn`}
                className="field"
                value={v.nameBn}
                onChange={(e) => set("nameBn", e.target.value)}
                autoComplete="off"
                maxLength={90}
                placeholder="যেমন: গ্লুকোজ বিস্কুট"
              />
            </Field>
            <Field id={`${uid}-brand`} label="Brand" error={errors.brand}>
              <input
                id={`${uid}-brand`}
                className="field"
                value={v.brand}
                onChange={(e) => set("brand", e.target.value)}
                aria-invalid={Boolean(errors.brand)}
                aria-describedby={describedBy(`${uid}-brand`, undefined, errors.brand)}
                autoComplete="off"
                maxLength={70}
              />
            </Field>
            <Field id={`${uid}-category`} label="Category" error={errors.category}>
              <select
                id={`${uid}-category`}
                className="field"
                value={v.category}
                onChange={(e) => set("category", e.target.value as FormValues["category"])}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={describedBy(`${uid}-category`, undefined, errors.category)}
              >
                <option value="">Choose a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c} · {CATEGORY_BN[c]}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id={`${uid}-barcode`}
              label="Barcode"
              optional
              hint="The 8 to 14 digits printed under the bars."
              error={errors.barcode}
            >
              <input
                id={`${uid}-barcode`}
                className="field tabular-nums"
                inputMode="numeric"
                value={v.barcode}
                onChange={(e) => set("barcode", e.target.value.replace(/\s+/g, ""))}
                aria-invalid={Boolean(errors.barcode)}
                aria-describedby={describedBy(`${uid}-barcode`, "hint", errors.barcode)}
                autoComplete="off"
                maxLength={14}
                placeholder="e.g. 8901234567890"
              />
            </Field>
          </div>
        </fieldset>

        {/* Photo */}
        <fieldset>
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Label photo</legend>
          <p className="mt-1 text-sm text-ink-soft">
            Optional. The photo is resized and kept in this browser only. It is not uploaded or read by any service.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-brand-300 bg-brand-50">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="Label photo preview" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-8 w-8 text-brand-400" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-2">
              <input
                ref={fileRef}
                id={`${uid}-photo`}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => onPhoto(e.target.files?.[0])}
              />
              <div className="flex flex-wrap gap-2">
                <label htmlFor={`${uid}-photo`} className={cn(buttonClasses("outline", "sm"), "cursor-pointer has-[:focus-visible]:outline")}>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {image ? "Replace photo" : "Add a label photo"}
                </label>
                {image && (
                  <button type="button" onClick={() => setImage(null)} className={buttonClasses("ghost", "sm")}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>
              {photoBusy && <p className="text-sm text-ink-soft">Preparing photo…</p>}
              {photoError && <InlineError>{photoError}</InlineError>}
            </div>
          </div>
        </fieldset>

        {/* Serving */}
        <fieldset className="space-y-5">
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Serving size</legend>
          <div className="grid gap-5 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Field id={`${uid}-serving`} label="Serving size" optional error={errors.servingSize}>
                <div className="flex gap-2">
                  <input
                    id={`${uid}-serving`}
                    className="field tabular-nums"
                    inputMode="decimal"
                    value={v.servingSize}
                    onChange={(e) => set("servingSize", e.target.value)}
                    aria-invalid={Boolean(errors.servingSize)}
                    aria-describedby={describedBy(`${uid}-serving`, undefined, errors.servingSize)}
                    placeholder="25"
                  />
                  <label htmlFor={`${uid}-unit`} className="sr-only">
                    Unit
                  </label>
                  <select id={`${uid}-unit`} className="field w-24" value={v.unit} onChange={(e) => set("unit", e.target.value as "g" | "ml")}>
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                  </select>
                </div>
              </Field>
            </div>
            <Field id={`${uid}-servingLabel`} label="Serving described as" optional>
              <input
                id={`${uid}-servingLabel`}
                className="field"
                value={v.servingLabel}
                onChange={(e) => set("servingLabel", e.target.value)}
                maxLength={40}
                placeholder="4 biscuits"
              />
            </Field>
            <Field id={`${uid}-perpack`} label="Servings per pack" optional error={errors.servingsPerPack}>
              <input
                id={`${uid}-perpack`}
                className="field tabular-nums"
                inputMode="decimal"
                value={v.servingsPerPack}
                onChange={(e) => set("servingsPerPack", e.target.value)}
                aria-invalid={Boolean(errors.servingsPerPack)}
                aria-describedby={describedBy(`${uid}-perpack`, undefined, errors.servingsPerPack)}
                placeholder="8"
              />
            </Field>
          </div>
        </fieldset>

        {/* Nutrition */}
        <fieldset>
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Nutrition facts</legend>
          <p className="mt-1 text-sm text-ink-soft">
            Copy the values from the label. <strong>Leave a box empty if the label doesn&apos;t list it.</strong> An empty box is saved as
            &ldquo;not declared&rdquo;, never as zero. Type 0 only when the label says 0.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-[15px]">
              <thead>
                <tr className="border-b-[6px] border-brand-950 text-left text-sm text-ink-soft">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Nutrient
                  </th>
                  <th scope="col" className="w-[9.5rem] py-2 pr-2 font-medium">
                    Per serving
                  </th>
                  <th scope="col" className="w-[9.5rem] py-2 font-medium">
                    Per 100 {sizeUnit}
                  </th>
                </tr>
              </thead>
              <tbody>
                {NUTRIENTS.map((n) => (
                  <tr key={n.key} className="border-b border-line align-top">
                    <th scope="row" className="py-2.5 pr-3 text-left font-medium">
                      {n.label} <span className="text-xs font-normal text-ink-mute">({n.unit})</span>
                      <span className="block text-sm font-normal text-ink-mute">{n.labelBn}</span>
                    </th>
                    {(["perServing", "per100"] as const).map((col) => {
                      const field = `${col}.${n.key}`;
                      const id = `${uid}-${col}-${n.key}`;
                      return (
                        <td key={col} className={cn("py-2 align-top", col === "perServing" && "pr-2")}>
                          <label htmlFor={id} className="sr-only">
                            {n.label} {col === "perServing" ? "per serving" : `per 100 ${sizeUnit}`}
                          </label>
                          <input
                            id={id}
                            className="field tabular-nums"
                            inputMode="decimal"
                            value={v[col][n.key]}
                            onChange={(e) => setNutrient(col, n.key, e.target.value)}
                            aria-invalid={Boolean(errors[field])}
                            aria-describedby={errors[field] ? `${id}-error` : undefined}
                            placeholder="Not declared"
                          />
                          {errors[field] && <InlineError id={`${id}-error`}>{errors[field]}</InlineError>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </fieldset>

        {/* Ingredients */}
        <fieldset className="space-y-3">
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Ingredients</legend>
          <Field
            id={`${uid}-ingredients`}
            label="Ingredient list"
            optional
            hint="Separate with commas. Anything in brackets stays with its ingredient."
            error={errors.ingredients}
          >
            <textarea
              id={`${uid}-ingredients`}
              className="field min-h-28"
              value={v.ingredients}
              onChange={(e) => set("ingredients", e.target.value)}
              aria-invalid={Boolean(errors.ingredients)}
              aria-describedby={describedBy(`${uid}-ingredients`, "hint", errors.ingredients)}
              placeholder="Wheat flour, Sugar, Palm oil, Salt, Emulsifier (soy lecithin)"
            />
          </Field>
        </fieldset>

        {/* Allergens */}
        <fieldset>
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Allergens on the label</legend>
          <p className="mt-1 text-sm text-ink-soft">Only record allergens the label actually declares (often after &ldquo;Contains&rdquo;).</p>
          <div role="radiogroup" aria-label="Allergen statement" className="mt-3 space-y-2">
            {(
              [
                ["unknown", "I'm not sure, or the label doesn't say"],
                ["none", "The label has an allergen statement listing none"],
                ["listed", "The label declares these allergens"],
              ] as [AllergenMode, string][]
            ).map(([mode, label]) => (
              <label key={mode} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-[15px] has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
                <input
                  type="radio"
                  name={`${uid}-allergen-mode`}
                  className="h-4 w-4 accent-brand-900"
                  checked={v.allergenMode === mode}
                  onChange={() => set("allergenMode", mode)}
                />
                {label}
              </label>
            ))}
          </div>
          {v.allergenMode === "listed" && (
            <div className="mt-4">
              <div className="flex flex-wrap gap-2">
                {ALLERGEN_OPTIONS.map((a) => {
                  const on = v.allergens.includes(a.value);
                  return (
                    <label
                      key={a.value}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-brand-400",
                        on ? "border-brand-900 bg-brand-900 text-white" : "border-line bg-white text-brand-900 hover:border-brand-400",
                      )}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={on}
                        onChange={() =>
                          set("allergens", on ? v.allergens.filter((x) => x !== a.value) : [...v.allergens, a.value])
                        }
                      />
                      {a.value} <span className={cn("font-normal", on ? "text-brand-200" : "text-ink-mute")}>{a.bn}</span>
                    </label>
                  );
                })}
              </div>
              {errors.allergens && <InlineError>{errors.allergens}</InlineError>}
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">“May contain” statement</legend>
          <p className="mt-1 text-sm text-ink-soft">Tick only what the pack lists as “May contain” or similar. This is kept separate from ingredients.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ALLERGEN_OPTIONS.map((a) => (
              <label key={a.value} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
                <input
                  type="checkbox"
                  className="accent-brand-900"
                  checked={v.mayContain.includes(a.value)}
                  onChange={() =>
                    set("mayContain", v.mayContain.includes(a.value) ? v.mayContain.filter((x) => x !== a.value) : [...v.mayContain, a.value])
                  }
                />
                {a.value} <span className="font-normal text-ink-mute">{a.bn}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="label-rule-thin w-full pt-3 font-display text-2xl font-bold">Halal label · হালাল লেবেল</legend>
          <label className="block text-sm font-semibold">
            What does the packaging show?
            <select className="field mt-1" value={v.halalSeen} onChange={(e) => set("halalSeen", e.target.value as FormValues["halalSeen"])}>
              <option value="unknown">I don&apos;t know</option>
              <option value="mark-shown">I can see a halal mark on the pack</option>
              <option value="not-found">I looked and found no halal declaration</option>
            </select>
          </label>
          {v.halalSeen === "mark-shown" && (
            <div>
              <label className="block text-sm font-semibold">
                Photo of the mark (optional)
                <input
                  type="file"
                  accept="image/*"
                  className="mt-1 block w-full text-sm"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const res = await fileToCompressedDataUrl(file);
                    if (res.ok) set("halalImage", res.dataUrl);
                    else setPhotoError(res.error);
                  }}
                />
              </label>
              {photoError && <InlineError>{photoError}</InlineError>}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {v.halalImage && <img src={v.halalImage} alt="Halal mark photo preview" className="mt-2 h-28 rounded-xl border border-line" />}
            </div>
          )}
          <p className="text-sm text-ink-mute">Submissions are always shown as unverified halal information.</p>
        </fieldset>

        <div className="space-y-4 border-t-2 border-brand-950 pt-6">
          <Notice tone="warn" title="Pending verification">
            Community submissions are marked <strong>Pending verification</strong> and are not treated as verified data until someone
            checks them against the real label. In this demo, your submission is saved only in this browser.
          </Notice>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={buttonClasses("primary", "lg")}>
              <Camera className="h-5 w-5" aria-hidden="true" />
              {submitLabel}
            </button>
            {onCancel && (
              <button type="button" onClick={onCancel.run} className={buttonClasses("outline", "lg")}>
                {onCancel.label}
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Live preview */}
      <aside aria-label="Submission preview" className="lg:sticky lg:top-24">
        <div className="rounded-3xl border border-line bg-white p-4">
          <h2 className="font-display text-xl font-bold">Preview</h2>
          <p className="text-sm text-ink-soft">This is how the record will look. It updates as you type.</p>

          <div className="mt-4 overflow-hidden rounded-2xl border border-line">
            <div className="aspect-[4/3] bg-brand-50">
              <ProductArt product={preview} />
            </div>
            <div className="p-4">
              <div className="flex flex-wrap items-center gap-2">
                <VerificationBadge status="pending" />
                {v.category && (
                  <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-brand-800">
                    {v.category} · {CATEGORY_BN[v.category]}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-ink-mute">{v.brand.trim() || "Brand not entered yet"}</p>
              <p className={cn("text-lg font-semibold leading-snug", !v.name.trim() && "text-ink-mute")}>
                {v.name.trim() || "Product name not entered yet"}
              </p>
              {v.nameBn.trim() && <p className="text-sm text-ink-soft">{v.nameBn.trim()}</p>}
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-xs text-ink-mute">{f.label}</dt>
                    <dd className={cn("text-sm font-semibold", f.value === null && "font-normal italic text-ink-mute")}>
                      {f.value ?? "Not declared"}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1 text-xs text-ink-mute">{facts[0].basis}</p>
            </div>
          </div>

          <div className="mt-4">
            {hasAnyNutrition(preview) ? (
              <NutritionTable product={preview} compact />
            ) : (
              <p className="rounded-2xl border border-dashed border-line p-4 text-sm italic text-ink-mute">
                Nutrition values you enter will appear here.
              </p>
            )}
          </div>

          <p className="mt-4 flex items-start gap-2 text-sm text-ink-soft">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-ochre-600" aria-hidden="true" />
            Ingredients: {preview.ingredients.length === 0 ? "none entered" : `${preview.ingredients.length} listed`}. Allergens:{" "}
            {preview.allergens === null ? "not recorded" : preview.allergens.length === 0 ? "label lists none" : preview.allergens.join(", ")}.
          </p>
        </div>
      </aside>
    </div>
  );
}
