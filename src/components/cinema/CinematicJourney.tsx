"use client";

import { useCatalog } from "@/components/CatalogProvider";
import { getRegion, type Product } from "@/lib/products";
import { CinemaDefs } from "./Defs";
import { ShopJourney } from "./world/ShopJourney";
import { Opening } from "./scenes/Opening";
import { Origin } from "./scenes/Origin";
import { Regions } from "./scenes/Regions";
import { Roastery } from "./scenes/Roastery";
import { Brew } from "./scenes/Brew";
import { Collection } from "./scenes/Collection";
import { Story } from "./scenes/Story";
import { Finale } from "./scenes/Finale";

const FEATURED = ["coorg-estate-arabica", "araku-single-origin", "coorg-filter-kaapi", "chikmagalur-peaberry"];

/**
 * "A Journey Through Indian Coffee".
 * Large screens that allow motion get the cinematic walk through one coffee shop
 * (ShopJourney). Phones and reduced-motion visitors get the same story as a calm,
 * normally scrolling page made of the scene sections below.
 */
export function CinematicJourney() {
  const { get, products } = useCatalog();
  const hero = get("coorg-estate-arabica") ?? products[0] ?? null;
  const picks = FEATURED.map(get).filter((p): p is Product => !!p);
  const washColor = hero ? getRegion(hero.region).color : "#7a3b1d";

  return (
    <>
      <CinemaDefs />
      <ShopJourney hero={hero} picks={picks} />
      <div className="cine:hidden">
        <Opening hero={hero} />
        <Origin washColor={washColor} />
        <Regions />
        <Roastery />
        <Brew />
        <Collection picks={picks} />
        <Story />
        <Finale />
      </div>
    </>
  );
}
