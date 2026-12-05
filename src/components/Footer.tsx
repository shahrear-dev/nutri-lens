import Link from "next/link";
import { Logo } from "./Logo";

const COLS = [
  {
    title: "Product",
    links: [
      { href: "/scan", label: "Scan a Product" },
      { href: "/explore", label: "Explore Products" },
      { href: "/compare", label: "Compare" },
      { href: "/saved", label: "Saved products" },
      { href: "/basket", label: "Shopping basket" },
      { href: "/ingredients", label: "Ingredient decoder" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/submit", label: "Submit a product" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/preferences", label: "My focus and allergies" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "About this demo" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#mission", label: "Mission and impact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-brand-950 pb-28 text-brand-100 lg:pb-0">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-brand-200">
            Scan before you eat. Understand before you buy.
          </p>
          <p className="mt-1 max-w-xs text-[15px] text-brand-300">প্যাকেটের লেবেল, সহজ বাংলায়।</p>
          <p className="mt-5 text-sm text-brand-300">
            Supports SDG 12 (Responsible Consumption and Production) and SDG 3 (Good Health and Well-being).
          </p>
        </div>
        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-base font-semibold text-white">{col.title}</h2>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[15px] text-brand-200 transition-colors hover:text-lime-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-brand-800">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-brand-300 md:flex-row md:items-center md:justify-between">
          <p>Prototype built for the Aethermind 2026 hackathon. All product records are demo data.</p>
          <p>Information only, not medical advice. Always read the physical label.</p>
        </div>
      </div>
    </footer>
  );
}
