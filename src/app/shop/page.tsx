import { Suspense } from "react";
import { ShopClient } from "./ShopClient";

export const metadata = { title: "Shop · Aurevino" };

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ShopClient />
    </Suspense>
  );
}
