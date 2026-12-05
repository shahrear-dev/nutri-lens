import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";

export const metadata: Metadata = {
  title: "About this demo",
  description: "What works in the Nutri-Lens prototype, what is simulated, and what a real launch would need.",
};

export default function AboutPage() {
  return <AboutView />;
}
