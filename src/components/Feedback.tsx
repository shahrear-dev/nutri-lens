"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, FlaskConical, Info, Loader2, X } from "lucide-react";
import { useApp } from "./AppProvider";
import { cn } from "@/lib/utils";
import { buttonClasses } from "@/lib/ui";

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: { href?: string; label: string; onClick?: () => void };
}) {
  return (
    <div className="rounded-3xl border border-dashed border-brand-300 bg-white px-6 py-12 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">{icon}</div>
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-[15px] text-ink-soft">{body}</p>
      {action &&
        (action.href ? (
          <Link href={action.href} className={buttonClasses("primary", "md", "mt-5")}>
            {action.label}
          </Link>
        ) : (
          <button type="button" onClick={action.onClick} className={buttonClasses("primary", "md", "mt-5")}>
            {action.label}
          </button>
        ))}
    </div>
  );
}

export function InlineError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-ochre-700">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "demo" | "warn";
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const styles = {
    info: "border-brand-200 bg-brand-50 text-brand-900",
    demo: "border-dashed border-brand-900/40 bg-white text-brand-900",
    warn: "border-ochre-600/30 bg-ochre-50 text-ochre-700",
  }[tone];
  const Icon = tone === "demo" ? FlaskConical : tone === "warn" ? AlertTriangle : Info;
  return (
    <div role="note" className={cn("flex gap-3 rounded-2xl border p-4 text-sm leading-relaxed", styles, className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div className={cn(title && "mt-0.5", "text-[14px]")}>{children}</div>
      </div>
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-ink-soft">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      {label}
    </span>
  );
}

export function SkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-3xl border border-line bg-white" />
      ))}
    </div>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "pointer-events-auto flex max-w-md animate-pop items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg shadow-brand-950/10",
            t.tone === "error"
              ? "border-ochre-600/40 bg-ochre-50 text-ochre-700"
              : "border-brand-900 bg-brand-900 text-white",
          )}
        >
          {t.tone === "error" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" aria-hidden="true" />
          )}
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss message"
            className="-mr-1 ml-1 rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function PageHeader({
  title,
  titleBn,
  description,
  actions,
}: {
  title: string;
  titleBn?: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="label-rule pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold sm:text-4xl">
            {title}
            {titleBn && <span className="ml-3 text-2xl font-semibold text-brand-600 sm:text-3xl">{titleBn}</span>}
          </h1>
          {description && <p className="mt-2 text-base text-ink-soft">{description}</p>}
        </div>
        {actions}
      </div>
    </header>
  );
}

export const GLOBAL_DISCLAIMER =
  "Nutri-Lens provides informational summaries based on available food packaging and product label data. It does not provide medical advice, diagnose health conditions, certify product safety, or replace checking the original product packaging. Product information may be incomplete, outdated, or inaccurate.";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <Notice className={className} title="Information only, not medical advice">
      {GLOBAL_DISCLAIMER}
      <span className="mt-1 block text-ink-soft">
        Nutri-Lens প্যাকেট ও লেবেলের তথ্যের ভিত্তিতে শুধু ধারণা দেয়। এটি চিকিৎসা পরামর্শ বা রোগ নির্ণয় নয় এবং পণ্যের নিরাপত্তার সনদ দেয় না। তথ্য
        অসম্পূর্ণ, পুরোনো বা ভুল হতে পারে, তাই আসল প্যাকেট দেখে নিন।
      </span>
    </Notice>
  );
}
