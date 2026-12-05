import type { Metadata } from "next";
import { BasketView } from "@/components/BasketView";

export const metadata: Metadata = { title: "Shopping basket", description: "Organise products into shopping lists and total their declared label values." };

export default function BasketPage() {
  return <BasketView />;
}
