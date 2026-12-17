import type { Metadata, Viewport } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getCatalog } from "@/lib/catalog";
import { auth } from "@/auth";
import { SessionProvider } from "next-auth/react";

// Stock changes as orders come in, so render on every request.
export const dynamic = "force-dynamic";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Aurevino · Single-origin coffee from India's hills",
  description:
    "Coorg, Chikmagalur, Araku, Wayanad, Nilgiris and the North East. Fresh-roasted regional Indian coffee, delivered across India.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    title: "Aurevino · Single-origin coffee from India's hills",
    description: "Fresh-roasted regional Indian coffee, delivered across India.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#14100d",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [catalog, session] = await Promise.all([getCatalog(), auth()]);
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SessionProvider session={session}>
          <CatalogProvider products={catalog}>
            <SmoothScroll />
            <Navbar />
            <CartDrawer />
            <main id="main" tabIndex={-1} className="outline-none">{children}</main>
            <Footer />
          </CatalogProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
