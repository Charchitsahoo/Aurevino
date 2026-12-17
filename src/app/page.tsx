"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, Leaf, MapPin, Truck } from "lucide-react";
import { useRef } from "react";
import { CoffeeBag } from "@/components/CoffeeBag";
import { Cup } from "@/components/Cup";
import { MagneticButton } from "@/components/MagneticButton";
import { ProductCard } from "@/components/ProductCard";
import { Reveal, SplitWords } from "@/components/Reveal";
import { useCatalog } from "@/components/CatalogProvider";
import { REGIONS } from "@/lib/products";

const BEANS = [
  { x: "8%", y: "18%", s: 34, r: "20deg", d: "6s" },
  { x: "88%", y: "12%", s: 26, r: "-30deg", d: "8s" },
  { x: "78%", y: "72%", s: 40, r: "50deg", d: "7s" },
  { x: "4%", y: "70%", s: 30, r: "-10deg", d: "9s" },
  { x: "48%", y: "6%", s: 22, r: "70deg", d: "5.5s" },
];

function Bean({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 30 42" aria-hidden>
      <ellipse cx="15" cy="21" rx="13" ry="19" fill="#4a2e1b" />
      <ellipse cx="11" cy="14" rx="4" ry="8" fill="#6b4328" opacity="0.6" />
      <path d="M12 3 Q20 21 12 39" stroke="#1d1712" strokeWidth="2.6" fill="none" />
    </svg>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bagY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 120, damping: 18 });
  const rotX = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 120, damping: 18 });

  const { products } = useCatalog();
  const hero = products[0] ?? null;

  return (
    <section
      ref={ref}
      onMouseMove={(e) => {
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
      className="relative flex min-h-screen items-center overflow-hidden pt-24"
    >
      {/* glow */}
      <div className="pointer-events-none absolute -right-40 top-1/4 h-[640px] w-[640px] rounded-full bg-caramel/20 blur-[140px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-[#7a3b1d]/30 blur-[130px]" />

      {BEANS.map((b, i) => (
        <div
          key={i}
          className="float pointer-events-none absolute hidden md:block"
          style={{ left: b.x, top: b.y, ["--r" as string]: b.r, ["--d" as string]: b.d }}
        >
          <Bean size={b.s} />
        </div>
      ))}

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-6 md:grid-cols-2">
        <motion.div style={{ y: textY, opacity: fade }}>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-cream/15 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-latte"
          >
            <MapPin size={13} className="text-crema" /> Six regions · One country
          </motion.p>
          <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            <SplitWords text="Coffee, straight" delay={0.3} />
            <br />
            <SplitWords text="from India's hills." className="text-gradient" delay={0.6} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-7 max-w-md text-lg leading-relaxed text-latte"
          >
            Single-origin beans from Coorg to Nagaland. Roasted in small batches
            and shipped fresh to your door.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <MagneticButton href="/shop">
              Shop coffee <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </MagneticButton>
            <MagneticButton href="/#regions" variant="ghost">
              Explore regions
            </MagneticButton>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: bagY, perspective: 1000 }}
          initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-sm"
        >
          <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}>
            <div className="float" style={{ ["--d" as string]: "6s" }}>
              {hero && (
                <CoffeeBag product={hero} className="drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)]" />
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = [...REGIONS, ...REGIONS];
  return (
    <div className="marquee overflow-hidden border-y border-cream/10 bg-roast py-5">
      <div className="marquee-track flex w-max gap-12">
        {items.map((r, i) => (
          <span
            key={i}
            className="flex items-center gap-12 font-display text-3xl text-cream/70"
          >
            {r.name}
            <span className="text-caramel">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Regions() {
  return (
    <section id="regions" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-crema">Shop by origin</p>
        <h2 className="mt-3 max-w-xl font-display text-4xl leading-tight sm:text-5xl">
          Six regions. Six very different cups.
        </h2>
      </Reveal>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {REGIONS.map((r, i) => (
          <Reveal key={r.id} delay={(i % 3) * 0.08}>
            <Link
              href={`/shop?region=${r.id}`}
              className="group relative block h-full overflow-hidden rounded-3xl border border-cream/10 bg-roast p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-caramel/50"
            >
              <div
                className="absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-40 blur-3xl transition-all duration-700 group-hover:scale-150 group-hover:opacity-70"
                style={{ background: r.color }}
              />
              <p className="relative text-xs uppercase tracking-[0.2em] text-latte">
                {r.state}
              </p>
              <h3 className="relative mt-3 font-display text-3xl">{r.name}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-latte">{r.blurb}</p>
              <div className="relative mt-6 flex items-center justify-between text-sm">
                <span className="text-latte">{r.altitude}</span>
                <span className="flex items-center gap-1 text-crema transition-all group-hover:gap-2.5">
                  Shop <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Featured() {
  const { get } = useCatalog();
  const picks = ["coorg-estate-arabica", "araku-single-origin", "coorg-filter-kaapi", "chikmagalur-peaberry"]
    .map(get)
    .filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <section className="mx-auto max-w-7xl px-6 pb-28">
      <Reveal className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-crema">Customer favourites</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Start here</h2>
        </div>
        <Link href="/shop" className="hidden items-center gap-1.5 text-sm text-crema hover:gap-3 sm:flex transition-all">
          See all <ArrowRight size={15} />
        </Link>
      </Reveal>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {picks.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="story" className="relative scroll-mt-24 overflow-hidden bg-roast py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 md:grid-cols-2">
        <Reveal>
          <Cup className="mx-auto w-full max-w-sm" />
        </Reveal>
        <div>
          <Reveal>
            <p className="text-xs uppercase tracking-[0.25em] text-crema">Our story</p>
            <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
              Indian coffee deserves better than a footnote.
            </h2>
            <p className="mt-6 leading-relaxed text-latte">
              India grows some of the world's only shade-grown, rain-fed coffee,
              under canopies of pepper, cardamom and silver oak. We buy directly
              from estates and co-operatives, roast in small batches, and ship
              within 48 hours so every bag arrives at its peak.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {[
              { i: Leaf, t: "Shade-grown", d: "Biodiversity-friendly farms" },
              { i: MapPin, t: "Traceable", d: "Estate and altitude on every bag" },
              { i: Truck, t: "Pan-India", d: "Free shipping above ₹999" },
            ].map((f, i) => (
              <Reveal key={f.t} delay={0.1 + i * 0.1}>
                <f.i className="text-crema" size={22} />
                <p className="mt-3 font-medium">{f.t}</p>
                <p className="mt-1 text-sm text-latte">{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Regions />
      <Featured />
      <Story />
    </>
  );
}
