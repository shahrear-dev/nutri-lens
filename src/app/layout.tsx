import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/Feedback";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nutri-Lens | Scan before you eat. Understand before you buy.",
    template: "%s | Nutri-Lens",
  },
  description:
    "Nutri-Lens is a Bangla-first food label explainer for packaged food in Bangladesh. Understand nutrition facts and ingredients, and compare products. Prototype with demo data.",
  applicationName: "Nutri-Lens",
  keywords: ["Nutri-Lens", "food label", "nutrition", "Bangladesh", "Bangla", "packaged food", "SDG 12", "SDG 3"],
  openGraph: {
    title: "Nutri-Lens",
    description: "Scan before you eat. Understand before you buy.",
    type: "website",
    locale: "en_BD",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B3326",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <AppProvider>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
