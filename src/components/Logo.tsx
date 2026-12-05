import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0B3326" />
      <circle cx="19" cy="19" r="9.5" fill="none" stroke="#F7F9F4" strokeWidth="2.6" />
      <path d="M26.2 26.2 32 32" stroke="#F7F9F4" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M13.8 22.2c0-5 3.6-8.1 9-8.4-.2 5.2-3.2 8.6-9 8.4Z" fill="#C5E94F" />
      <path d="M13.6 23.2c2-2.6 4.2-4.4 7-5.8" stroke="#0B3326" strokeWidth="1.3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 rounded-lg", className)} aria-label="Nutri-Lens home">
      <LogoMark />
      <span className={cn("font-display text-[21px] font-bold tracking-tight", light ? "text-white" : "text-brand-950")}>
        Nutri-Lens
      </span>
    </Link>
  );
}
