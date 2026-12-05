import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitView } from "@/components/SubmitView";

export const metadata: Metadata = {
  title: "Submit a product",
  description: "Add a packaged food product to Nutri-Lens. Community submissions are pending verification.",
};

export default function SubmitPage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="h-64 animate-pulse rounded-3xl bg-white" /></div>}>
      <SubmitView />
    </Suspense>
  );
}
