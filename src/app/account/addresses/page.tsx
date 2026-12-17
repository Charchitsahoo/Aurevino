import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { requireUser } from "@/lib/admin";
import { AddressManager } from "./AddressManager";

export const metadata = { title: "Saved addresses · Aurevino" };

export default async function AddressesPage() {
  const user = await requireUser("/account/addresses");
  const rows = await db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, user.id))
    .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));

  return (
    <div className="mx-auto max-w-3xl px-6 pb-8 pt-36">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-latte hover:text-crema">
        <ChevronLeft size={16} /> My account
      </Link>
      <h1 className="mt-4 font-display text-5xl">Saved addresses</h1>
      <p className="mt-3 text-latte">Choose one at checkout and skip typing it again.</p>
      <AddressManager
        addresses={rows.map((a) => ({
          id: a.id,
          label: a.label,
          name: a.name,
          phone: a.phone,
          line1: a.line1,
          line2: a.line2 ?? "",
          city: a.city,
          state: a.state,
          pincode: a.pincode,
          isDefault: a.isDefault,
        }))}
      />
    </div>
  );
}
