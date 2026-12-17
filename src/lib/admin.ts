import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";

/**
 * The signed-in user, read from the database. A login token alone isn't enough:
 * if the account was deleted (or the role changed) the token is still valid for
 * days, so every check goes back to the database. Returns null if signed out or
 * if the account no longer exists.
 */
export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [row] = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role })
    .from(users)
    .where(eq(users.id, session.user.id));
  return row ?? null;
}

/** Signed-in user, or redirect to login. */
export async function requireUser(callbackUrl = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

/**
 * Admin only. The role comes from the database on every call, so revoking an
 * admin takes effect immediately. Non-admins get a 404 so the admin area doesn't
 * advertise itself. Call this at the top of every admin page AND every admin
 * server action.
 */
export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "admin") notFound();
  return user;
}

/** Order status flow an admin may follow. Paid orders can't be cancelled here: they need a refund. */
export const NEXT_STATUS: Record<string, { to: string; label: string }[]> = {
  pending: [{ to: "cancelled", label: "Cancel" }],
  paid: [{ to: "shipped", label: "Mark shipped" }],
  shipped: [{ to: "delivered", label: "Mark delivered" }],
};
