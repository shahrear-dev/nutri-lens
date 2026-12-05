import type { Metadata } from "next";
import { IngredientsView } from "@/components/IngredientsView";

export const metadata: Metadata = { title: "Ingredient decoder", description: "Ingredient names and additive numbers explained in Bangla and English." };

export default function IngredientsPage() {
  return <IngredientsView />;
}
