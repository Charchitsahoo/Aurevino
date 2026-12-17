import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(), // always stored lower-case
  /** null for accounts created through Google sign-in */
  passwordHash: text("password_hash"),
  image: text("image"),
  role: text("role").notNull().default("customer"), // "customer" | "admin"
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const regions = sqliteTable("regions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  state: text("state").notNull(),
  altitude: text("altitude").notNull(),
  blurb: text("blurb").notNull(),
  color: text("color").notNull(),
});

export const products = sqliteTable("products", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  regionId: text("region_id")
    .notNull()
    .references(() => regions.id),
  type: text("type").notNull(),
  roast: text("roast").notNull(),
  notes: text("notes", { mode: "json" }).$type<string[]>().notNull(),
  description: text("description").notNull(),
  strength: integer("strength").notNull(),
  bestseller: integer("bestseller", { mode: "boolean" }).notNull().default(false),
  isNew: integer("is_new", { mode: "boolean" }).notNull().default(false),
  basePrice: integer("base_price").notNull(), // INR, 250g price
  sortOrder: integer("sort_order").notNull().default(0),
});

/** One row per product + pack size, holding its own price and stock. */
export const variants = sqliteTable(
  "variants",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productSlug: text("product_slug")
      .notNull()
      .references(() => products.slug, { onDelete: "cascade" }),
    size: text("size").notNull(), // "250g" | "500g" | "1kg"
    price: integer("price").notNull(), // INR, whole rupees
    stock: integer("stock").notNull().default(0),
  },
  (t) => [uniqueIndex("variants_product_size").on(t.productSlug, t.size)],
);
