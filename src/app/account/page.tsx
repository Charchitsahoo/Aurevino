import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const metadata = { title: "My account · Aurevino" };

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/account");

  const [user] = await db.select().from(users).where(eq(users.id, session.user.id));
  if (!user) redirect("/login");

  const method = user.passwordHash ? "Email and password" : "Google";
  const joined = user.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-3xl px-6 pb-8 pt-36">
      <p className="text-xs uppercase tracking-[0.25em] text-crema">My account</p>
      <h1 className="mt-3 font-display text-5xl">Hello, {user.name.split(" ")[0]}</h1>

      <dl className="mt-10 divide-y divide-cream/10 rounded-3xl border border-cream/10 bg-roast">
        {[
          ["Name", user.name],
          ["Email", user.email],
          ["Sign-in method", method],
          ["Member since", joined],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-6 py-4">
            <dt className="text-sm text-latte">{k}</dt>
            <dd className="truncate font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-3xl border border-dashed border-cream/15 p-8 text-center text-latte">
        <p className="font-display text-xl text-cream">Order history</p>
        <p className="mt-1 text-sm">Your orders and saved addresses will appear here soon.</p>
      </div>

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
