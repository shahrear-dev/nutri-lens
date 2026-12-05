import type { Metadata } from "next";
import { SavedView } from "@/components/SavedView";

export const metadata: Metadata = {
  title: "Saved products",
  description: "Products you saved in Nutri-Lens. Saved in this browser only.",
};

export default function SavedPage() {
  return <SavedView />;
}
