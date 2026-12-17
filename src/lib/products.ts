export type RegionId =
  | "coorg"
  | "chikmagalur"
  | "araku"
  | "wayanad"
  | "nilgiris"
  | "northeast";

export type ProductType =
  | "Whole Beans"
  | "Ground"
  | "Filter Blend"
  | "Instant"
  | "Cold Brew";

export type SizeId = "250g" | "500g" | "1kg";

export interface Region {
  id: RegionId;
  name: string;
  state: string;
  altitude: string;
  blurb: string;
  color: string; // bag colour
}

export interface Product {
  slug: string;
  name: string;
  region: RegionId;
  type: ProductType;
  basePrice: number; // INR for 250g
  roast: "Light" | "Medium" | "Medium-Dark" | "Dark";
  notes: string[];
  description: string;
  strength: 1 | 2 | 3 | 4 | 5;
  bestseller?: boolean;
  isNew?: boolean;
  /** price (INR) and stock per pack size, read from the database */
  variants: Record<SizeId, { price: number; stock: number }>;
}

/** Product as written in the seed list, before the database adds variants. */
export type SeedProduct = Omit<Product, "variants">;

export const REGIONS: Region[] = [
  {
    id: "coorg",
    name: "Coorg",
    state: "Karnataka",
    altitude: "900 – 1,100 m",
    blurb: "Shade-grown under silver oak and pepper vines. Round, sweet, chocolatey.",
    color: "#7a3b1d",
  },
  {
    id: "chikmagalur",
    name: "Chikmagalur",
    state: "Karnataka",
    altitude: "1,000 – 1,500 m",
    blurb: "The birthplace of Indian coffee, grown on the slopes of the Baba Budan hills.",
    color: "#2f5d3a",
  },
  {
    id: "araku",
    name: "Araku Valley",
    state: "Andhra Pradesh",
    altitude: "900 – 1,200 m",
    blurb: "Tribal-grown, organic and bright. Fruity with a clean, silky finish.",
    color: "#a8432e",
  },
  {
    id: "wayanad",
    name: "Wayanad",
    state: "Kerala",
    altitude: "700 – 1,000 m",
    blurb: "India's robusta heartland. Bold, earthy and made for a strong filter kaapi.",
    color: "#3d3a63",
  },
  {
    id: "nilgiris",
    name: "Nilgiris",
    state: "Tamil Nadu",
    altitude: "1,000 – 1,800 m",
    blurb: "Misty blue mountains. Floral, delicate and gently spiced.",
    color: "#1f5a6b",
  },
  {
    id: "northeast",
    name: "North East",
    state: "Nagaland · Meghalaya",
    altitude: "800 – 1,400 m",
    blurb: "Small-lot highland coffee from emerging growers. Wild, fruity and rare.",
    color: "#8a5a14",
  },
];

export const PRODUCT_TYPES: ProductType[] = [
  "Whole Beans",
  "Ground",
  "Filter Blend",
  "Instant",
  "Cold Brew",
];

export const SIZES: { id: SizeId; label: string; multiplier: number }[] = [
  { id: "250g", label: "250 g", multiplier: 1 },
  { id: "500g", label: "500 g", multiplier: 1.9 },
  { id: "1kg", label: "1 kg", multiplier: 3.6 },
];

export const GRINDS = [
  "Whole Bean",
  "Espresso",
  "Moka Pot",
  "South Indian Filter",
  "Pour Over",
  "French Press",
] as const;

/** Seed data only. The app reads products from the database, not from here. */
export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: "coorg-estate-arabica",
    name: "Coorg Estate Arabica",
    region: "coorg",
    type: "Whole Beans",
    basePrice: 450,
    roast: "Medium",
    notes: ["Dark chocolate", "Toasted almond", "Brown sugar"],
    description:
      "Single-estate arabica grown in the shade of pepper vines. A balanced, sweet cup that works for pour-over, moka pot and espresso.",
    strength: 3,
    bestseller: true,
  },
  {
    slug: "coorg-filter-kaapi",
    name: "Coorg Filter Kaapi Blend",
    region: "coorg",
    type: "Filter Blend",
    basePrice: 310,
    roast: "Medium-Dark",
    notes: ["Caramel", "Roasted nuts", "Chicory warmth"],
    description:
      "An 80:20 coffee and chicory blend, ground for the South Indian filter. Thick, frothy and made for hot milk.",
    strength: 4,
    bestseller: true,
  },
  {
    slug: "chikmagalur-peaberry",
    name: "Chikmagalur Peaberry",
    region: "chikmagalur",
    type: "Whole Beans",
    basePrice: 520,
    roast: "Medium",
    notes: ["Red apple", "Cocoa", "Honey"],
    description:
      "Rare peaberry beans, one round bean per cherry. They roast evenly and give a lively, sweet cup.",
    strength: 3,
    isNew: true,
  },
  {
    slug: "chikmagalur-mulayanagiri-ground",
    name: "Mulayanagiri Ground",
    region: "chikmagalur",
    type: "Ground",
    basePrice: 390,
    roast: "Medium-Dark",
    notes: ["Dark cocoa", "Spice", "Smooth body"],
    description:
      "Grown on the highest peak in Karnataka and ground fresh for your brewer. Rich and everyday-friendly.",
    strength: 4,
  },
  {
    slug: "araku-single-origin",
    name: "Araku Single Origin",
    region: "araku",
    type: "Whole Beans",
    basePrice: 540,
    roast: "Light",
    notes: ["Orange peel", "Jasmine", "Berry"],
    description:
      "Organic, tribal-grown arabica from the Eastern Ghats. Bright and juicy. Best brewed as pour-over.",
    strength: 2,
    bestseller: true,
  },
  {
    slug: "araku-cold-brew",
    name: "Araku Cold Brew Packs",
    region: "araku",
    type: "Cold Brew",
    basePrice: 480,
    roast: "Medium",
    notes: ["Stone fruit", "Cola", "Smooth"],
    description:
      "Coarse-ground steeping packs. Drop one in water, rest it overnight, and pour over ice.",
    strength: 3,
    isNew: true,
  },
  {
    slug: "wayanad-robusta",
    name: "Wayanad Robusta",
    region: "wayanad",
    type: "Whole Beans",
    basePrice: 360,
    roast: "Dark",
    notes: ["Dark roast", "Earthy", "Thick crema"],
    description:
      "Bold, high-caffeine robusta with a heavy body and a thick crema. Ideal for espresso and strong milk coffee.",
    strength: 5,
  },
  {
    slug: "wayanad-instant",
    name: "Wayanad Instant Robusta",
    region: "wayanad",
    type: "Instant",
    basePrice: 280,
    roast: "Dark",
    notes: ["Malty", "Roasted", "Bold"],
    description:
      "Freeze-dried instant made from Wayanad robusta. Strong and quick, with no bitter aftertaste.",
    strength: 4,
  },
  {
    slug: "nilgiri-mist-ground",
    name: "Nilgiri Mist Ground",
    region: "nilgiris",
    type: "Ground",
    basePrice: 410,
    roast: "Medium",
    notes: ["Floral", "Cardamom", "Soft citrus"],
    description:
      "Delicate coffee from the blue mountains. Light-bodied and gently spiced, it suits drip and pour-over.",
    strength: 2,
  },
  {
    slug: "nilgiri-filter-kaapi",
    name: "Nilgiri Filter Kaapi",
    region: "nilgiris",
    type: "Filter Blend",
    basePrice: 300,
    roast: "Medium-Dark",
    notes: ["Toffee", "Malt", "Comforting"],
    description:
      "A smooth 90:10 coffee and chicory blend for a softer, everyday filter coffee.",
    strength: 3,
  },
  {
    slug: "nagaland-highland-arabica",
    name: "Nagaland Highland Arabica",
    region: "northeast",
    type: "Whole Beans",
    basePrice: 590,
    roast: "Light",
    notes: ["Wild berry", "Tea-like", "Floral"],
    description:
      "A small-lot coffee from the Naga hills, fruity and complex. Limited harvests, so it sells out quickly.",
    strength: 2,
    isNew: true,
  },
  {
    slug: "meghalaya-cold-brew",
    name: "Meghalaya Cold Brew Concentrate",
    region: "northeast",
    type: "Cold Brew",
    basePrice: 500,
    roast: "Medium",
    notes: ["Plum", "Cocoa nib", "Silky"],
    description:
      "Ready-to-dilute cold brew concentrate. Mix 1:3 with water or milk and serve over ice.",
    strength: 3,
  },
];

export const getRegion = (id: RegionId) =>
  REGIONS.find((r) => r.id === id)!;

export const hasGrind = (type: ProductType) =>
  type === "Whole Beans" || type === "Ground";

/** Used by the seed script to derive each size's starting price. */
export function seedPrice(basePrice: number, size: SizeId): number {
  const m = SIZES.find((s) => s.id === size)!.multiplier;
  return Math.round((basePrice * m) / 10) * 10;
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_FLAT = 69;
