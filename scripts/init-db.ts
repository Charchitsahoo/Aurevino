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
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'pending',
    subtotal INTEGER NOT NULL,
    shipping INTEGER NOT NULL,
    total INTEGER NOT NULL,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    ship_name TEXT NOT NULL,
    ship_phone TEXT NOT NULL,
    ship_line1 TEXT NOT NULL,
    ship_line2 TEXT,
    ship_city TEXT NOT NULL,
    ship_state TEXT NOT NULL,
    ship_pincode TEXT NOT NULL,
    notes TEXT,
    created_at INTEGER NOT NULL,
    paid_at INTEGER
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS orders_razorpay_order_id_unique ON orders (razorpay_order_id)`,
  `CREATE TABLE IF NOT EXISTS addresses (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label TEXT NOT NULL DEFAULT 'Home',
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    line1 TEXT NOT NULL,
    line2 TEXT,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_slug TEXT NOT NULL,
    product_name TEXT NOT NULL,
    size TEXT NOT NULL,
    grind TEXT,
    qty INTEGER NOT NULL,
    unit_price INTEGER NOT NULL
  )`,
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
