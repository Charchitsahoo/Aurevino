import type { Metadata } from "next";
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
  title: "Aurevino · Single-origin coffee from India's hills",
  description:
    "Coorg, Chikmagalur, Araku, Wayanad, Nilgiris and the North East. Fresh-roasted regional Indian coffee, delivered across India.",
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
        <SessionProvider session={session}>
          <CatalogProvider products={catalog}>
            <SmoothScroll />
            <Navbar />
            <CartDrawer />
            <main>{children}</main>
            <Footer />
          </CatalogProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
