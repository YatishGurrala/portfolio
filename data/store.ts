import type { DigitalProduct, DigitalProductFormat } from "@/data/types";
import { isPurchasableDigitalProduct } from "@/lib/catalog-utils";

export const digitalProductFormats: readonly ("All" | DigitalProductFormat)[] = [
  "All",
  "Code Template",
  "SaaS Boilerplate",
  "Android Starter Kit",
  "Flutter Starter Kit",
  "Developer Resource",
  "Book & Guide",
  "Course",
  "Bundle",
] as const;

/**
 * Provider-agnostic digital product catalog for https://yatish.io/store.
 *
 * Listing requirements:
 * - Only genuinely available products with verified deliverables, licensing, integer minor
 *   currency pricing (`priceMinorUnits`, e.g. 4900 for $49.00 USD), and a validated external
 *   HTTPS `checkoutUrl` will be published or surfaced as purchasable.
 * - Polar is the primary candidate for code templates/boilerplates, with Lemon Squeezy and
 *   Gumroad as alternatives pending seller eligibility, payout, and fee verification.
 * - Kept intentionally empty until verified digital assets and checkout links are ready.
 */
export const digitalProducts: DigitalProduct[] = [];

export function filterPurchasableDigitalProducts(
  list: readonly DigitalProduct[]
): DigitalProduct[] {
  return list
    .filter(isPurchasableDigitalProduct)
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function findPurchasableDigitalProductBySlug(
  list: readonly DigitalProduct[],
  slug: string
): DigitalProduct | null {
  return list.find((item) => item.slug === slug && isPurchasableDigitalProduct(item)) ?? null;
}
