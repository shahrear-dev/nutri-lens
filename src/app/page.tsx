import Link from "next/link";
import {
  ArrowRight,
  BookOpenText,
  Database,
  FlaskConical,
  GitCompareArrows,
  HeartPulse,
  Languages,
  Recycle,
  ScanLine,
  Sparkles,
  Scale,
} from "lucide-react";
import { LabelLens } from "@/components/LabelLens";
import { ProductCard } from "@/components/ProductCard";
import { DEMO_PRODUCTS } from "@/data/products";
import { buttonClasses } from "@/lib/ui";

const STEPS = [
  {
    n: 1,
    title: "Scan",
    titleBn: "স্ক্যান করুন",
    body: "Upload a photo of a label, type the barcode, or point your camera at it. Check the details before anything is saved.",
    Icon: ScanLine,
  },
  {
    n: 2,
    title: "Understand",
    titleBn: "বুঝে নিন",
    body: "See nutrition values, declared allergens and a plain Bangla explanation of ingredients you may not recognise.",
    Icon: BookOpenText,
  },
  {
    n: 3,
    title: "Compare",
    titleBn: "তুলনা করুন",
    body: "Put two products side by side, per serving or per 100 g, and see exactly where the numbers differ.",
    Icon: GitCompareArrows,
  },
];

const FEATURES = [
  {
    title: "Bangla label explanations",
    body: "Ingredients like maltodextrin or E150 explained in short, simple Bangla, with English alongside.",
    Icon: Languages,
  },
  {
    title: "Nutrition insights you can check",
    body: "Every highlight comes from a visible rule and a published reference level. No hidden scores, no verdicts.",
    Icon: Sparkles,
  },
  {
    title: "A local product database",
    body: "A growing catalogue of packaged food in Bangladesh, with the source and verification status shown on every record.",
    Icon: Database,
  },
  {
    title: "Honest comparison",
    body: "Only values both products declare are compared. Serving sizes are shown, and there is no overall winner.",
    Icon: Scale,
  },
];

export default function HomePage() {
  const samples = [
    DEMO_PRODUCTS.find((p) => p.id === "shorishar-masala-noodles"),
    DEMO_PRODUCTS.find((p) => p.id === "kashful-glucose-biscuit"),
    DEMO_PRODUCTS.find((p) => p.id === "mohua-mango-drink"),
    DEMO_PRODUCTS.find((p) => p.id === "nodi-plain-yoghurt"),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_85%_-10%,#E1F0E6,transparent),radial-gradient(40rem_24rem_at_-10%_110%,#EEF7C9,transparent)]"
        />
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-dashed border-brand-900/40 bg-white px-3.5 py-1.5 text-sm font-medium text-brand-800">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              Prototype with demo data and simulated analysis
            </p>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] sm:text-6xl">
              Scan before you eat.
              <br />
              Understand before you buy.
            </h1>
            <p className="mt-3 text-xl font-semibold text-brand-600 sm:text-2xl">খাওয়ার আগে স্ক্যান করুন, কেনার আগে বুঝে নিন।</p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Nutri-Lens turns packaged-food labels into plain Bangla and English: nutrition numbers, unfamiliar ingredients,
              declared allergens and side-by-side comparisons, so you can decide with the facts in front of you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/scan" className={buttonClasses("primary", "lg")}>
                <ScanLine className="h-5 w-5" aria-hidden="true" />
                Scan a Product
              </Link>
              <Link href="/explore" className={buttonClasses("outline", "lg")}>
                Explore Products
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-5 max-w-lg text-sm text-ink-mute">
              Nutri-Lens explains what a label says. It does not give medical advice or say a food is safe or unsafe.
            </p>
          </div>
          <LabelLens />
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container-page scroll-mt-20 pt-20">
        <div className="label-rule pt-6">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <p className="mt-2 max-w-xl text-ink-soft">Three steps from a shelf in the shop to a decision you understand.</p>
        </div>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
          {STEPS.map((s, i) => (
            <li key={s.n} className="relative md:px-8 md:first:pl-0 md:last:pr-0">
              {i > 0 && <span aria-hidden="true" className="absolute left-0 top-2 hidden h-[calc(100%-0.5rem)] w-px bg-line md:block" />}
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-900 font-display text-2xl font-bold text-lime-300">
                  {s.n}
                </span>
                <s.Icon className="h-7 w-7 text-brand-600" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl font-bold">
                {s.title} <span className="text-lg font-semibold text-brand-600">{s.titleBn}</span>
              </h3>
              <p className="mt-2 max-w-sm leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="container-page pt-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-3xl font-bold sm:text-4xl">Made for Bangladeshi shelves, in Bangla first</h2>
            <p className="mt-3 text-ink-soft">
              Most label information is in small print and technical English. Nutri-Lens puts it in language people actually use.
            </p>
            <Link href="/explore" className={buttonClasses("outline", "md", "mt-6")}>
              Browse the catalogue
            </Link>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-5 py-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                  <f.Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{f.title}</h3>
                  <p className="mt-1 leading-relaxed text-ink-soft">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Samples */}
      <section className="container-page pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Try it on sample products</h2>
            <p className="mt-2 max-w-xl text-ink-soft">
              These are invented demo records with fictional brands, so you can explore every screen without a real label.
            </p>
          </div>
          <Link href="/explore" className={buttonClasses("ghost", "md")}>
            See all {DEMO_PRODUCTS.length} sample products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {samples.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Mission */}
      <section id="mission" className="mt-24 scroll-mt-20 bg-brand-950 text-brand-100">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Packaged-food information should be easy to read</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-brand-200">
              Our mission is to make packaged-food information transparent, understandable and accessible to people in Bangladesh,
              so buying and eating choices start from clear facts.
            </p>
            <p className="mt-4 max-w-lg leading-relaxed text-brand-300">
              This prototype shows the experience we are building towards. It does not report real-world impact numbers yet.
            </p>
          </div>
          <div className="space-y-5">
            <div className="flex gap-5 rounded-3xl border border-brand-700 bg-brand-900 p-6">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#BF8B2E] font-display text-2xl font-extrabold text-white">
                12
              </span>
              <div>
                <h3 className="text-xl font-semibold text-white">SDG 12: Responsible Consumption and Production</h3>
                <p className="mt-1 text-brand-200">
                  Clear, honest labelling helps people choose with full information and encourages transparency from producers.
                </p>
              </div>
            </div>
            <div className="flex gap-5 rounded-3xl border border-brand-700 bg-brand-900 p-6">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#4C9F38] font-display text-2xl font-extrabold text-white">
                3
              </span>
              <div>
                <h3 className="text-xl font-semibold text-white">SDG 3: Good Health and Well-being</h3>
                <p className="mt-1 text-brand-200">
                  Understanding nutrition information supports everyday awareness. Nutri-Lens informs, and never diagnoses.
                </p>
              </div>
            </div>
            <ul className="grid gap-3 pt-2 sm:grid-cols-2">
              <li className="flex items-start gap-3 text-brand-200">
                <Recycle className="mt-0.5 h-5 w-5 shrink-0 text-lime-300" aria-hidden="true" />
                Source and verification shown on every record
              </li>
              <li className="flex items-start gap-3 text-brand-200">
                <HeartPulse className="mt-0.5 h-5 w-5 shrink-0 text-lime-300" aria-hidden="true" />
                Facts and reference levels, never medical claims
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border-2 border-brand-950 bg-lime-300 p-8 shadow-[8px_8px_0_0_#0B3326] sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-3xl font-bold">Ready to read a label?</h2>
            <p className="mt-1 max-w-md text-brand-900">Start with a sample product, or add your own and see how it looks.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/scan" className={buttonClasses("primary", "lg")}>
              Scan a Product
            </Link>
            <Link href="/submit" className={buttonClasses("outline", "lg")}>
              Submit a product
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
