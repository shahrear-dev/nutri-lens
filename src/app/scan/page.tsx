import type { Metadata } from "next";
import { Suspense } from "react";
import { ScannerView } from "@/components/ScannerView";

export const metadata: Metadata = {
  title: "Scan a product",
  description: "Upload a label photo, enter a barcode or use your camera. The photo analysis is a simulated demo.",
};

export default function ScanPage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="h-64 animate-pulse rounded-3xl bg-white" /></div>}>
      <ScannerView />
    </Suspense>
  );
}
