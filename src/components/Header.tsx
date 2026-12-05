"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Compass,
  GitCompareArrows,
  Home,
  Info,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ScanLine,
  BookOpenText,
  ShoppingBasket,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { useApp } from "./AppProvider";
import { buttonClasses } from "@/lib/ui";
import { cn } from "@/lib/utils";

const PRIMARY = [
  { href: "/explore", label: "Explore", Icon: Compass },
  { href: "/scan", label: "Scan", Icon: ScanLine },
  { href: "/compare", label: "Compare", Icon: GitCompareArrows },
  { href: "/saved", label: "Saved", Icon: Bookmark },
  { href: "/submit", label: "Contribute", Icon: PlusCircle },
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
];

const MORE = [
  { href: "/", label: "Home", Icon: Home },
  ...PRIMARY,
  { href: "/basket", label: "Basket", Icon: ShoppingBasket },
  { href: "/ingredients", label: "Ingredient decoder", Icon: BookOpenText },
  { href: "/preferences", label: "My focus and allergies", Icon: SlidersHorizontal },
  { href: "/about", label: "About this demo", Icon: Info },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const { saved, basket } = useApp();
  const basketCount = basket.items.length;
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Close the drawer on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape closes, scroll is locked, focus moves in and returns.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const btn = menuBtnRef.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[80] rounded-full bg-brand-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {PRIMARY.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors",
                    active ? "bg-brand-100 text-brand-900" : "text-ink-soft hover:bg-brand-50 hover:text-brand-900",
                  )}
                >
                  {label}
                  {href === "/saved" && saved.length > 0 && (
                    <span className="ml-1.5 rounded-full bg-brand-900 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      {saved.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/basket"
              aria-label={`Shopping basket, ${basketCount} entries`}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand-900"
            >
              <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
              {basketCount > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-brand-900 px-1.5 text-[11px] font-bold text-white">{basketCount}</span>
              )}
            </Link>
            <Link href="/scan" className={buttonClasses("accent", "sm", "hidden sm:inline-flex")}>
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              Scan a Product
            </Link>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand-900 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-brand-950/50"
          />
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="absolute right-0 top-0 flex h-full w-[min(88vw,22rem)] animate-pop flex-col bg-paper p-5"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-6 flex-1 space-y-1 overflow-y-auto">
              {MORE.map(({ href, label, Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-[16px] font-medium",
                      active ? "bg-brand-900 text-white" : "text-brand-900 hover:bg-brand-100",
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {label}
                    {href === "/saved" && saved.length > 0 && (
                      <span className="ml-auto rounded-full bg-lime-400 px-2 py-0.5 text-xs font-bold text-brand-950">
                        {saved.length}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <Link href="/scan" className={buttonClasses("accent", "lg", "mt-4 w-full")}>
              <ScanLine className="h-5 w-5" aria-hidden="true" />
              Scan a Product
            </Link>
          </div>
        </div>
      )}

      <MobileTabBar pathname={pathname} savedCount={saved.length} onMore={() => setOpen(true)} />
    </>
  );
}

function MobileTabBar({ pathname, savedCount, onMore }: { pathname: string; savedCount: number; onMore: () => void }) {
  const tab = (href: string, label: string, Icon: typeof Home, badge?: number) => {
    const active = isActive(pathname, href);
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold",
          active ? "text-brand-900" : "text-ink-mute",
        )}
      >
        <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-brand-100")}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {label}
        {badge ? (
          <span className="absolute right-[22%] top-1 rounded-full bg-brand-900 px-1.5 text-[10px] font-bold text-white">
            {badge}
          </span>
        ) : null}
      </Link>
    );
  };
  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-end px-2">
        {tab("/", "Home", Home)}
        {tab("/explore", "Explore", Compass)}
        <Link
          href="/scan"
          aria-label="Scan a product"
          className="-mt-5 flex flex-1 flex-col items-center gap-0.5 pb-2 text-[11px] font-semibold text-brand-900"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-lime-400 text-brand-950 shadow-md shadow-brand-950/15">
            <ScanLine className="h-6 w-6" aria-hidden="true" />
          </span>
          Scan
        </Link>
        {tab("/saved", "Saved", Bookmark, savedCount)}
        <button
          type="button"
          onClick={onMore}
          className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-ink-mute"
        >
          <span className="grid h-7 w-12 place-items-center rounded-full">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </span>
          More
        </button>
      </div>
    </nav>
  );
}
