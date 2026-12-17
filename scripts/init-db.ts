import { db } from "../src/db";
import { sql } from "drizzle-orm";

/**
 * Creates the tables with plain SQL. Use this for a hosted database when
 * `drizzle-kit push` hangs. Safe to re-run: every statement is IF NOT EXISTS.
 * Keep in sync with src/db/schema.ts.
 */
const statements = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    password_hash TEXT,
    image TEXT,
    role TEXT NOT NULL DEFAULT 'customer',
    created_at INTEGER NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email)`,
  `CREATE TABLE IF NOT EXISTS regions (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    state TEXT NOT NULL,
    altitude TEXT NOT NULL,
    blurb TEXT NOT NULL,
    color TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    slug TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    region_id TEXT NOT NULL REFERENCES regions(id),
    type TEXT NOT NULL,
    roast TEXT NOT NULL,
    notes TEXT NOT NULL,
    description TEXT NOT NULL,
    strength INTEGER NOT NULL,
    bestseller INTEGER NOT NULL DEFAULT 0,
    is_new INTEGER NOT NULL DEFAULT 0,
    base_price INTEGER NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS variants (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    product_slug TEXT NOT NULL REFERENCES products(slug) ON DELETE CASCADE,
    size TEXT NOT NULL,
    price INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS variants_product_size ON variants (product_slug, size)`,
];

async function main() {
  const target = (process.env.DATABASE_URL ?? "local file").replace(/\/\/.*@/, "//");
  console.log(`Creating tables in: ${target}`);
  for (const s of statements) await db.run(sql.raw(s));
  console.log("Tables ready.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
