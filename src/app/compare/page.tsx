import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareView } from "@/components/CompareView";

export const metadata: Metadata = {
  title: "Compare products",
  description: "Compare two products side by side using only the values both of them declare.",
};

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="h-64 animate-pulse rounded-3xl bg-white" /></div>}>
      <CompareView />
    </Suspense>
  );
}
