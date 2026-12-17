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

export const addresses = sqliteTable("addresses", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  label: text("label").notNull().default("Home"), // Home | Work | Other
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  line1: text("line1").notNull(),
  line2: text("line2"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** status: pending → paid → shipped → delivered (or failed / cancelled) */
export const orders = sqliteTable("orders", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  status: text("status").notNull().default("pending"),
  subtotal: integer("subtotal").notNull(), // INR, whole rupees
  shipping: integer("shipping").notNull(),
  total: integer("total").notNull(),
  razorpayOrderId: text("razorpay_order_id").unique(),
  razorpayPaymentId: text("razorpay_payment_id"),
  shipName: text("ship_name").notNull(),
  shipPhone: text("ship_phone").notNull(),
  shipLine1: text("ship_line1").notNull(),
  shipLine2: text("ship_line2"),
  shipCity: text("ship_city").notNull(),
  shipState: text("ship_state").notNull(),
  shipPincode: text("ship_pincode").notNull(),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  paidAt: integer("paid_at", { mode: "timestamp" }),
});

/** Snapshot of what was bought, so later price or name changes don't rewrite history. */
export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productSlug: text("product_slug").notNull(),
  productName: text("product_name").notNull(),
  size: text("size").notNull(),
  grind: text("grind"),
  qty: integer("qty").notNull(),
  unitPrice: integer("unit_price").notNull(),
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
