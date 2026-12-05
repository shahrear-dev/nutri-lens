"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Barcode, Camera, CheckCircle2, ImagePlus, Loader2, PackageSearch, ScanLine, Search, Sparkles, Trash2 } from "lucide-react";
import { useApp } from "./AppProvider";
import { BarcodeCamera } from "./BarcodeCamera";
import { ProductForm } from "./ProductForm";
import { InlineError, Notice, PageHeader } from "./Feedback";
import { ProductArt } from "./ProductArt";
import { VerificationBadge } from "./Badges";
import { DEMO_PRODUCTS } from "@/data/products";
import { isValidGtin } from "@/lib/barcode";
import { fileToCompressedDataUrl } from "@/lib/image";
import { emptyForm, valuesFromProduct } from "@/lib/productForm";
import type { Product } from "@/lib/types";
import { buttonClasses } from "@/lib/ui";
import { cn, simpleHash, sleep } from "@/lib/utils";

type Stage = "capture" | "analysing" | "review";

const STEPS = ["Reading the photo", "Looking for the nutrition table", "Matching ingredients to the glossary"];

export function ScannerView() {
  const router = useRouter();
  const params = useSearchParams();
  const { products, findByBarcode, addSubmission, toast } = useApp();

  const [stage, setStage] = useState<Stage>("capture");
  const [stepIdx, setStepIdx] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [draft, setDraft] = useState<Product | null>(null);

  const [barcode, setBarcode] = useState(params.get("barcode") ?? "");
  const [barcodeError, setBarcodeError] = useState<string | null>(null);
  const [lookup, setLookup] = useState<{ code: string; product: Product | null } | null>(null);
  const [camera, setCamera] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setPhotoBusy(true);
    setPhotoError(null);
    const res = await fileToCompressedDataUrl(file);
    setPhotoBusy(false);
    if (res.ok) {
      setImage(res.dataUrl);
      setFileKey(`${file.name}:${file.size}`);
    } else {
      setPhotoError(res.error);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const runLookup = (raw: string) => {
    const code = raw.replace(/\s+/g, "");
    setLookup(null);
    if (!code) {
      setBarcodeError("Enter the digits printed under the barcode.");
      return;
    }
    if (!/^\d+$/.test(code)) {
      setBarcodeError("A barcode has digits only. Remove letters or symbols.");
      return;
    }
    if (![8, 12, 13, 14].includes(code.length)) {
      setBarcodeError(`That has ${code.length} digits. Barcodes have 8, 12, 13 or 14, so check for a missing digit.`);
      return;
    }
    if (!isValidGtin(code)) {
      setBarcodeError("That barcode's check digit doesn't match. Re-read the digits under the bars.");
      return;
    }
    setBarcodeError(null);
    setLookup({ code, product: findByBarcode(code) ?? null });
  };

  const runAnalysis = async () => {
    setStage("analysing");
    setStepIdx(0);
    for (let i = 0; i < STEPS.length; i++) {
      setStepIdx(i);
      await sleep(750);
    }
    // Demo only: pick one of the sample records based on the file, so the same photo gives the same result.
    // With no photo, the demo uses the first sample record so it can be tried without a label to hand.
    const pick = image ? DEMO_PRODUCTS[simpleHash(fileKey || image.slice(0, 64)) % DEMO_PRODUCTS.length] : DEMO_PRODUCTS[0];
    setDraft(pick);
    setStage("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelReview = () => {
    setStage("capture");
    setDraft(null);
  };

  const demoBarcodes = DEMO_PRODUCTS.slice(0, 3);

  if (stage === "review" && draft) {
    return (
      <div className="container-page py-8 sm:py-10">
        <PageHeader
          title="Check and confirm"
          titleBn="যাচাই করে নিশ্চিত করুন"
          description="Edit anything that doesn't match your label. Nothing is saved until you confirm."
        />
        <div className="mt-6">
          <ProductForm
            initial={{ ...emptyForm(), ...valuesFromProduct(draft) }}
            initialImage={image}
            origin="demo-scan"
            source="Simulated scan (demo mode). Fields were pre-filled from a sample record, then edited by the user."
            submitLabel="Confirm and save"
            barcodeTaken={(code) => Boolean(findByBarcode(code))}
            onSubmit={(p) => {
              addSubmission(p);
              toast("Saved to your scans as pending verification", "success");
              router.push(`/products/${p.id}`);
            }}
            onCancel={{ label: "Discard and start over", run: cancelReview }}
            intro={
              <Notice tone="demo" title="Simulated extraction. Not read from your photo.">
                Nutri-Lens has no real text recognition in this prototype. The fields below were filled in from a sample record
                (&ldquo;{draft.name}&rdquo;) so you can try the review step. Replace anything that differs from your real label.
              </Notice>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="Scan a product"
        titleBn="পণ্য স্ক্যান করুন"
        description="Add a label photo, type a barcode, or use your camera."
      />

      <Notice tone="demo" title="Demo mode" className="mt-6">
        Barcode lookup searches the sample catalogue and your own submissions. The label photo analysis is <strong>simulated</strong>:
        it does not read your photo, and returns a sample result that you can edit. Real text recognition would need an OCR service.
      </Notice>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Photo */}
        <section aria-labelledby="photo-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 id="photo-title" className="flex items-center gap-2 text-2xl font-bold">
            <ImagePlus className="h-6 w-6 text-brand-600" aria-hidden="true" />
            Label photo
          </h2>
          <p className="mt-1 text-sm text-ink-soft">Take a photo of the nutrition table and ingredients, or choose one from your device.</p>

          <input
            ref={fileRef}
            id="label-photo"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
            disabled={stage === "analysing"}
          />

          {image ? (
            <div className="mt-4">
              <div className="relative overflow-hidden rounded-2xl border border-line bg-brand-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="Preview of the label photo you selected" className="mx-auto max-h-80 w-auto object-contain" />
                {stage === "analysing" && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <div className="absolute inset-x-0 h-16 animate-scanline bg-gradient-to-b from-transparent via-lime-400/60 to-transparent [animation-iteration-count:infinite]" />
                  </div>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <label htmlFor="label-photo" className={cn(buttonClasses("outline", "sm"), "cursor-pointer", stage === "analysing" && "pointer-events-none opacity-50")}>
                  Choose a different photo
                </label>
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  disabled={stage === "analysing"}
                  className={buttonClasses("ghost", "sm")}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="label-photo"
              className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/60 px-6 py-12 text-center transition-colors hover:border-brand-500 hover:bg-brand-50 has-[:focus-visible]:outline"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-900 text-lime-300">
                <Camera className="h-7 w-7" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold">{photoBusy ? "Preparing photo…" : "Take or choose a label photo"}</span>
              <span className="text-sm text-ink-soft">JPG, PNG or WebP up to 10 MB. The photo stays on your device.</span>
            </label>
          )}
          {photoError && <InlineError>{photoError}</InlineError>}

          {stage === "analysing" ? (
            <div role="status" aria-live="polite" className="mt-5 rounded-2xl border border-brand-200 bg-brand-50 p-4">
              <p className="flex items-center gap-2 font-semibold text-brand-900">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Running demo analysis…
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {STEPS.map((s, i) => (
                  <li key={s} className={cn("flex items-center gap-2", i > stepIdx ? "text-ink-mute" : "text-brand-900")}>
                    {i < stepIdx ? (
                      <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
                    ) : i === stepIdx ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-line" aria-hidden="true" />
                    )}
                    {s}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-ink-soft">Simulated. Nothing is being read from your photo.</p>
            </div>
          ) : (
            <button type="button" onClick={runAnalysis} className={buttonClasses("primary", "lg", "mt-5 w-full")}>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              Run demo analysis
            </button>
          )}
          {!image && stage !== "analysing" && <p className="mt-2 text-center text-sm text-ink-mute">No photo to hand? The demo will use a sample label instead.</p>}
        </section>

        {/* Barcode */}
        <section aria-labelledby="barcode-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 id="barcode-title" className="flex items-center gap-2 text-2xl font-bold">
            <Barcode className="h-6 w-6 text-brand-600" aria-hidden="true" />
            Barcode
          </h2>
          <p className="mt-1 text-sm text-ink-soft">Type the digits under the bars to look the product up in the catalogue.</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLookup(barcode);
            }}
            className="mt-4"
            noValidate
          >
            <label htmlFor="barcode-input" className="mb-1.5 block text-sm font-semibold">
              Barcode number
            </label>
            <div className="flex gap-2">
              <input
                id="barcode-input"
                className="field tabular-nums"
                inputMode="numeric"
                value={barcode}
                onChange={(e) => {
                  setBarcode(e.target.value);
                  setBarcodeError(null);
                }}
                aria-invalid={Boolean(barcodeError)}
                aria-describedby={barcodeError ? "barcode-error" : "barcode-hint"}
                placeholder="e.g. 2991001001"
                autoComplete="off"
                maxLength={20}
              />
              <button type="submit" className={buttonClasses("primary", "md")}>
                <Search className="h-4 w-4" aria-hidden="true" />
                Look up
              </button>
            </div>
            {barcodeError ? (
              <InlineError id="barcode-error">{barcodeError}</InlineError>
            ) : (
              <p id="barcode-hint" className="mt-1.5 text-sm text-ink-mute">
                Try a demo barcode:{" "}
                {demoBarcodes.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 && ", "}
                    <button
                      type="button"
                      className="font-semibold tabular-nums text-brand-700 underline underline-offset-2"
                      onClick={() => {
                        setBarcode(p.barcode ?? "");
                        runLookup(p.barcode ?? "");
                      }}
                    >
                      {p.barcode}
                    </button>
                  </span>
                ))}
              </p>
            )}
          </form>

          {lookup && (
            <div className="mt-5" role="status" aria-live="polite">
              {lookup.product ? (
                <div className="flex gap-4 rounded-2xl border border-brand-300 bg-brand-50 p-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white">
                    <ProductArt product={lookup.product} />
                  </div>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-800">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Found in the catalogue
                    </p>
                    <p className="font-semibold leading-snug">{lookup.product.name}</p>
                    <p className="text-sm text-ink-soft">{lookup.product.brand}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <VerificationBadge status={lookup.product.verification} />
                      <Link href={`/products/${lookup.product.id}`} className={buttonClasses("primary", "sm")}>
                        Open analysis
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-brand-300 bg-white p-4">
                  <p className="flex items-center gap-2 font-semibold">
                    <PackageSearch className="h-5 w-5 text-brand-600" aria-hidden="true" />
                    No record for {lookup.code}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    This barcode isn&apos;t in the demo catalogue. You can add it from the label, and it will be marked pending
                    verification.
                  </p>
                  <Link href={`/submit?barcode=${lookup.code}`} className={buttonClasses("accent", "sm", "mt-3")}>
                    Add this product
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-lg font-semibold">Use your camera</h3>
            <p className="mt-0.5 text-sm text-ink-soft">Scans EAN and UPC barcodes on this device, if your browser supports it.</p>
            {camera ? (
              <div className="mt-3">
                <BarcodeCamera
                  onClose={() => setCamera(false)}
                  onDetect={(code) => {
                    setCamera(false);
                    setBarcode(code);
                    runLookup(code);
                    toast(`Barcode read: ${code}`, "info");
                  }}
                />
              </div>
            ) : (
              <button type="button" onClick={() => setCamera(true)} className={buttonClasses("outline", "md", "mt-3")}>
                <ScanLine className="h-[18px] w-[18px]" aria-hidden="true" />
                Scan barcode with camera
              </button>
            )}
          </div>
        </section>
      </div>

      <p className="mt-8 text-sm text-ink-mute">
        {products.length} products in the catalogue. Prefer to type everything yourself?{" "}
        <Link href="/submit" className="font-semibold text-brand-700 underline underline-offset-2">
          Submit a product
        </Link>
        .
      </p>
    </div>
  );
}
