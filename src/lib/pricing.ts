import { FREE_SHIPPING_ABOVE, SHIPPING_FLAT } from "./products";

/** One place for the shipping rule, used by the cart UI and the server. */
export function shippingFor(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FLAT;
}

export function totalsFor(subtotal: number) {
  const shipping = shippingFor(subtotal);
  return { subtotal, shipping, total: subtotal + shipping };
}

/** Public order reference shown to customers, e.g. AV-3F9A12BC */
export const orderRef = (id: string) => `AV-${id.slice(0, 8).toUpperCase()}`;
