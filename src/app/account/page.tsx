import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, LayoutDashboard, MapPin, Package } from "lucide-react";
import { signOut } from "@/auth";
import { db } from "@/db";
import { addresses, users } from "@/db/schema";
import { StatusChip } from "@/components/StatusChip";
import { requireUser } from "@/lib/admin";
import { formatDate, getUserOrders } from "@/lib/order-queries";
import { orderRef } from "@/lib/pricing";
import { formatINR } from "@/lib/products";

export const metadata = { title: "My account · Aurevino" };

export default async function AccountPage() {
  const sessionUser = await requireUser("/account");

  const [user] = await db.select().from(users).where(eq(users.id, sessionUser.id));
  if (!user) redirect("/login");

  const [[addrCount], orders] = await Promise.all([
    db.select({ n: count() }).from(addresses).where(eq(addresses.userId, user.id)),
    getUserOrders(user.id, 20),
  ]);

  const method = user.passwordHash ? "Email and password" : "Google";
  const recent = orders.slice(0, 3);

  const links = [
    { href: "/orders", icon: Package, title: "My orders", sub: `${orders.length} order${orders.length === 1 ? "" : "s"}` },
    { href: "/account/addresses", icon: MapPin, title: "Saved addresses", sub: `${addrCount.n} saved` },
    ...(user.role === "admin"
      ? [{ href: "/admin", icon: LayoutDashboard, title: "Admin dashboard", sub: "Orders, stock and sales" }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 pb-8 pt-36">
      <p className="text-xs uppercase tracking-[0.25em] text-crema">My account</p>
      <h1 className="mt-3 font-display text-5xl">Hello, {user.name.split(" ")[0]}</h1>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="group flex items-center gap-4 rounded-3xl border border-cream/10 bg-roast p-5 transition-colors hover:border-caramel/50"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-caramel/15 text-crema">
              <l.icon size={20} />
            </span>
            <span className="flex-1">
              <span className="block font-medium">{l.title}</span>
              <span className="text-sm text-latte">{l.sub}</span>
            </span>
            <ChevronRight size={18} className="text-latte transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl">Recent orders</h2>
      {recent.length === 0 ? (
        <p className="mt-3 text-latte">Nothing yet. Your first order will appear here.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {recent.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-cream/10 bg-roast px-5 py-4 hover:border-caramel/50"
              >
                <span>
                  <span className="block font-medium">{orderRef(o.id)}</span>
                  <span className="text-xs text-latte">{formatDate(o.createdAt)}</span>
                </span>
                <StatusChip status={o.status} />
                <span className="tabular-nums">{formatINR(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 font-display text-2xl">Profile</h2>
      <dl className="mt-4 divide-y divide-cream/10 rounded-3xl border border-cream/10 bg-roast">
        {[
          ["Name", user.name],
          ["Email", user.email],
          ["Sign-in method", method],
          ["Member since", formatDate(user.createdAt)],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-6 py-4">
            <dt className="text-sm text-latte">{k}</dt>
            <dd className="truncate font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex gap-4">
        <Link
          href="/shop"
          className="rounded-full bg-caramel px-6 py-3 text-sm font-semibold text-espresso hover:bg-crema"
        >
          Continue shopping
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button className="rounded-full border border-cream/20 px-6 py-3 text-sm font-medium hover:border-crema hover:text-crema">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
