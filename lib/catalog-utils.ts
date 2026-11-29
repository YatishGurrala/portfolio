import type { DigitalProduct, Product } from "@/data/types";
import { buildAbsoluteUrl } from "@/lib/site-url";
import { isValidExternalHttpsUrl, sanitizeExternalHttpsUrl } from "@/lib/url-validation";

/**
 * Format an integer minor currency amount (e.g. 4900 -> "$49" or 4950 -> "$49.50").
 * Strictly uses integer minor units to avoid floating-point representation bugs.
 */
export function formatMinorCurrency(priceMinorUnits: number, currency: string = "USD"): string {
  if (!Number.isInteger(priceMinorUnits) || priceMinorUnits < 0) {
    throw new Error(`Invalid minor currency amount: ${priceMinorUnits}. Expected a non-negative integer.`);
  }

  if (priceMinorUnits === 0) {
    return "Free";
  }

  const hasCents = priceMinorUnits % 100 !== 0;
  const majorUnits = priceMinorUnits / 100;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(majorUnits);
}

/**
 * Convert integer minor units to a canonical decimal string for Schema.org Offer.price (e.g. 4900 -> "49.00").
 */
export function minorUnitsToSchemaPrice(priceMinorUnits: number): string {
  if (!Number.isInteger(priceMinorUnits) || priceMinorUnits < 0) {
    throw new Error(`Invalid minor currency amount: ${priceMinorUnits}.`);
  }

  const whole = Math.floor(priceMinorUnits / 100);
  const cents = String(priceMinorUnits % 100).padStart(2, "0");
  return `${whole}.${cents}`;
}

/**
 * Determine whether a Product should be publicly published and indexable.
 */
export function isPublishedProduct(product: Product): boolean {
  return product.publicationStatus === "published";
}

/**
 * Determine whether a DigitalProduct is genuinely ready to be publicly listed and purchased.
 * Requires published status, integer minor currency price, non-empty details/deliverables/licensing,
 * and a valid external HTTPS checkout URL.
 */
export function isPurchasableDigitalProduct(item: DigitalProduct): boolean {
  if (item.publicationStatus !== "published") {
    return false;
  }

  if (!Number.isInteger(item.priceMinorUnits) || item.priceMinorUnits < 0) {
    return false;
  }

  if (
    !item.slug.trim() ||
    !item.title.trim() ||
    !item.tagline.trim() ||
    !item.description.trim() ||
    !item.licenseName.trim() ||
    item.deliverables.length === 0
  ) {
    return false;
  }

  return isValidExternalHttpsUrl(item.checkoutUrl);
}

/**
 * Build Schema.org SoftwareApplication JSON-LD for a published commercial product.
 * Does not invent ratings, reviews, or unverified pricing.
 */
export function buildSoftwareApplicationSchema(
  product: Product,
  siteUrl: string,
  authorName: string
) {
  const canonicalUrl = buildAbsoluteUrl(`/products/${product.slug}`, siteUrl);
  const validLiveUrl = sanitizeExternalHttpsUrl(product.liveUrl);

  const applicationCategory =
    product.category === "Mobile Apps"
      ? "MobileApplication"
      : product.category === "Developer Tools"
        ? "DeveloperApplication"
        : "WebApplication";

  const operatingSystem =
    product.category === "Mobile Apps" ? "iOS, Android" : "Web";

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    description: product.description,
    applicationCategory,
    operatingSystem,
    url: validLiveUrl || canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    image: buildAbsoluteUrl(product.thumbnail, siteUrl),
    author: {
      "@type": "Person",
      name: authorName,
      url: siteUrl,
    },
  };
}

/**
 * Build Schema.org Product + Offer JSON-LD strictly for genuinely purchasable digital products.
 * Returns null if the item lacks genuine purchase information or valid checkout URL.
 */
export function buildDigitalProductSchema(
  item: DigitalProduct,
  siteUrl: string,
  sellerName: string
) {
  if (!isPurchasableDigitalProduct(item)) {
    return null;
  }

  const canonicalUrl = buildAbsoluteUrl(`/store/${item.slug}`, siteUrl);
  const checkoutUrl = sanitizeExternalHttpsUrl(item.checkoutUrl);

  if (!checkoutUrl) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    description: item.description,
    category: item.format,
    image: buildAbsoluteUrl(item.thumbnail, siteUrl),
    url: canonicalUrl,
    brand: {
      "@type": "Brand",
      name: "Yatish",
    },
    offers: {
      "@type": "Offer",
      price: minorUnitsToSchemaPrice(item.priceMinorUnits),
      priceCurrency: item.currency,
      availability: "https://schema.org/InStock",
      url: checkoutUrl,
      seller: {
        "@type": "Person",
        name: sellerName,
        url: siteUrl,
      },
    },
  };
}
