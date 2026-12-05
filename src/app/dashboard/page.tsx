import type { Metadata } from "next";
import { DashboardView } from "@/components/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your recently viewed and saved products, and a quick overview of what you have discovered.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
