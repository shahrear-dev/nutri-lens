import type { Metadata } from "next";
import { PreferencesView } from "@/components/PreferencesView";

export const metadata: Metadata = {
  title: "My focus areas",
  description: "Choose what Nutri-Lens highlights for you. Preferences only highlight information and never give advice.",
};

export default function PreferencesPage() {
  return <PreferencesView />;
}
