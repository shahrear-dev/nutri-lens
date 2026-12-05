import { BadgeCheck, Clock3, FlaskConical } from "lucide-react";
import type { Verification } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<Verification, { label: string; className: string; Icon: typeof BadgeCheck; hint: string }> = {
  demo: {
    label: "Demo data",
    className: "border-dashed border-brand-900/35 bg-white text-brand-800",
    Icon: FlaskConical,
    hint: "Invented sample record. Not from a real label.",
  },
  pending: {
    label: "Pending verification",
    className: "border-ochre-600/30 bg-ochre-50 text-ochre-700",
    Icon: Clock3,
    hint: "Community submission waiting for review.",
  },
  verified: {
    label: "Verified",
    className: "border-brand-500/40 bg-brand-100 text-brand-800",
    Icon: BadgeCheck,
    hint: "Checked against the label by a reviewer.",
  },
};

export function VerificationBadge({ status, className }: { status: Verification; className?: string }) {
  const { label, className: tone, Icon, hint } = CONFIG[status];
  return (
    <span
      title={hint}
      className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", tone, className)}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

export function verificationHint(status: Verification): string {
  return CONFIG[status].hint;
}
