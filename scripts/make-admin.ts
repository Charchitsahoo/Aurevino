import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { users } from "../src/db/schema";

/**
 * Usage: npm run make-admin -- you@example.com        (grant admin)
 *        npm run make-admin -- you@example.com revoke (back to customer)
 * The person must have signed up first. Works against whichever DATABASE_URL is set.
 */
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const revoke = process.argv[3] === "revoke";
  if (!email) {
    console.error("Usage: npm run make-admin -- email@example.com [revoke]");
    process.exit(1);
  }
  const updated = await db
    .update(users)
    .set({ role: revoke ? "customer" : "admin" })
    .where(eq(users.email, email))
    .returning({ email: users.email, role: users.role });

  if (updated.length === 0) {
    console.error(`No user with email ${email}. Sign up on the site first.`);
    process.exit(1);
  }
  console.log(`${updated[0].email} is now: ${updated[0].role}`);
  console.log("They must sign out and sign in again to see the Admin link in the menu.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
