import { cn } from "./utils";

type Variant = "primary" | "accent" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 select-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-brand-900 text-white hover:bg-brand-700",
  accent: "bg-lime-400 text-brand-950 hover:bg-lime-300",
  outline: "border border-brand-900/25 bg-white text-brand-900 hover:border-brand-900 hover:bg-brand-50",
  ghost: "text-brand-800 hover:bg-brand-100",
  danger: "border border-ochre-600/40 bg-white text-ochre-700 hover:bg-ochre-50",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base min-h-[3.25rem]",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra?: string): string {
  return cn(base, variants[variant], sizes[size], extra);
}
