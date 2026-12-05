import Link from "next/link";
import { CheckCircle2, FlaskConical, Server, Globe2, HeartPulse } from "lucide-react";
import { Disclaimer, PageHeader } from "./Feedback";
import { buttonClasses } from "@/lib/ui";

const WORKS = [
  "Search, category filters and sorting across the demo catalogue",
  "Sugar shown in approximate teaspoons, and whole-package totals when the servings per package are recorded",
  "Searchable ingredient dictionary in Bangla and English",
  "Similar-product table sortable by sugar, sodium, saturated fat and, where price data exists, price",
  "Shopping basket with lists and declared-value totals, stored in this browser",
  "PDF comparison report generated on your device",
  "Allergen avoid list matched against ingredients and “May contain” statements with fixed word lists",
  "Halal label information shown as recorded, without certifying any product",
  "Product analysis with rule-based insights, ingredient explanations in Bangla, and missing-versus-zero handling",
  "Side-by-side comparison using only values both products report",
  "Save and remove products, recently viewed, and dietary focus areas, stored in this browser",
  "Label image upload with live preview and manual barcode lookup",
  "Camera barcode scanning on browsers that support the BarcodeDetector API",
  "Community product submission with validation, preview and a pending-verification status",
];

const SIMULATED = [
  {
    title: "Label reading (OCR)",
    body: "The demo analysis waits a moment and returns a sample result. No text is actually read from your image. You can edit every field before saving.",
  },
  {
    title: "Ingredient explanations",
    body: "A small hand-written glossary covers common ingredients. Anything outside it is shown as unexplained rather than guessed.",
  },
  {
    title: "Product records",
    body: "Every catalogue entry is invented demo data with plausible values. None of it comes from a real label, and none is verified.",
  },
  {
    title: "Verification",
    body: "Community submissions are marked Pending verification. There is no reviewer workflow behind that status yet.",
  },
];

const BACKEND = [
  { title: "Real OCR", body: "A server or on-device model that reads Bangla and English label text, then maps it to structured fields." },
  { title: "Product database", body: "A hosted database with barcode lookup, edit history, and a source for every value." },
  { title: "Verification workflow", body: "Reviewers or manufacturers confirming submissions against photos of the physical label." },
  { title: "Accounts and sync", body: "Sign-in so saved products and focus areas follow a person across devices." },
  { title: "Image storage", body: "Uploaded label photos stored securely instead of only in the current browser session." },
];

export function AboutView() {
  return (
    <div className="container-page py-8 sm:py-10">
      <PageHeader
        title="About this demo"
        titleBn="এই ডেমো সম্পর্কে"
        description="Nutri-Lens is a hackathon prototype. This page is the plain account of what works, what is simulated, and what a real launch would need."
      />

      <section className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr]" aria-labelledby="works">
        <div>
          <h2 id="works" className="flex items-center gap-2 text-2xl font-bold">
            <CheckCircle2 className="h-6 w-6 text-brand-500" aria-hidden="true" />
            What works today
          </h2>
          <ul className="mt-4 space-y-3">
            {WORKS.map((w) => (
              <li key={w} className="flex gap-3 text-[15px] text-ink-soft">
                <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-brand-500" aria-hidden="true" />
                {w}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <FlaskConical className="h-6 w-6 text-ochre-600" aria-hidden="true" />
            What is simulated
          </h2>
          <dl className="mt-4 space-y-4">
            {SIMULATED.map((s) => (
              <div key={s.title} className="rounded-2xl border border-ochre-100 bg-ochre-50 p-4">
                <dt className="font-display font-semibold text-ochre-700">{s.title}</dt>
                <dd className="mt-1 text-[15px] text-ink-soft">{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="backend">
        <h2 id="backend" className="flex items-center gap-2 text-2xl font-bold">
          <Server className="h-6 w-6 text-brand-700" aria-hidden="true" />
          What a real launch needs
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BACKEND.map((b) => (
            <li key={b.title} className="rounded-2xl border border-line bg-white p-5">
              <h3 className="font-display text-lg font-semibold">{b.title}</h3>
              <p className="mt-1 text-[15px] text-ink-soft">{b.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 grid gap-5 md:grid-cols-2" aria-labelledby="sdg">
        <h2 id="sdg" className="sr-only">
          Sustainable Development Goals
        </h2>
        <div className="rounded-3xl bg-brand-900 p-6 text-brand-100">
          <Globe2 className="h-7 w-7 text-lime-400" aria-hidden="true" />
          <h3 className="mt-3 font-display text-xl font-semibold text-white">SDG 12: Responsible Consumption and Production</h3>
          <p className="mt-2 text-[15px]">
            Clear, honest label information helps people choose packaged food with more awareness, and gives producers a reason to label well.
          </p>
        </div>
        <div className="rounded-3xl bg-brand-100 p-6 text-ink-soft">
          <HeartPulse className="h-7 w-7 text-brand-600" aria-hidden="true" />
          <h3 className="mt-3 font-display text-xl font-semibold text-brand-950">SDG 3: Good Health and Well-being</h3>
          <p className="mt-2 text-[15px]">
            Understanding nutrition facts supports everyday health awareness. Nutri-Lens informs and does not diagnose.
          </p>
        </div>
      </section>

      <div className="mt-10">
        <p className="mb-3 text-[15px] text-ink-soft">
          Halal certification checking is not connected to any certification body. Demo halal entries and prices are invented.
        </p>
        <Disclaimer />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/scan" className={buttonClasses("primary", "lg")}>
          Scan a Product
        </Link>
        <Link href="/explore" className={buttonClasses("outline", "lg")}>
          Explore Products
        </Link>
      </div>
    </div>
  );
}
