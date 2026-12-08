import Link from "next/link";

import {
  ProductBrandBanner,
  supportsMinimalBrandBanner,
} from "@/components/media/product-brand-banner";
import { ProductVisual } from "@/components/media/product-visual";
import { ButtonLink } from "@/components/ui/button-link";
import type { Product } from "@/data/types";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const validLiveUrl = sanitizeExternalHttpsUrl(product.liveUrl);
  const isLive = product.status === "live" && Boolean(validLiveUrl);

  return (
    <article className="grid-card flex h-full flex-col gap-5 !p-4 sm:!p-5">
      <Link
        href={`/products/${product.slug}`}
        className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-500"
      >
        {supportsMinimalBrandBanner(product.slug) ? (
          <ProductBrandBanner product={product} priority={priority} />
        ) : (
          <ProductVisual
            title={product.name}
            subtitle={product.tagline}
            categoryLabel={product.category}
            statusLabel={product.statusLabel}
            media={product.media}
            priority={priority}
          />
        )}
      </Link>

      <div className="space-y-3 px-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="mono-label uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
            {product.category}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${
              isLive
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                : "border-neutral-200/80 text-neutral-600 dark:border-white/10 dark:text-neutral-300"
            }`}
          >
            {isLive ? (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            ) : null}
            {product.statusLabel}
          </span>
        </div>

        <div>
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            <Link
              href={`/products/${product.slug}`}
              className="hover:underline decoration-neutral-400 underline-offset-4"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {product.tagline}
          </p>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2.5 px-1 pt-1">
        {validLiveUrl ? (
          <ButtonLink
            href={validLiveUrl}
            external
            referralCampaign="product_card"
            analyticsEvent="product_outbound_click"
            analyticsProps={{ product: product.slug, placement: "card" }}
            analyticsKey={`product-card-${product.slug}`}
          >
            Visit Product ↗
          </ButtonLink>
        ) : (
          <ButtonLink href={`/products/${product.slug}`}>Explore Overview</ButtonLink>
        )}
        {validLiveUrl ? (
          <ButtonLink href={`/products/${product.slug}`} variant="secondary">
            Overview
          </ButtonLink>
        ) : null}
        {product.caseStudySlug ? (
          <Link
            href={`/projects/${product.caseStudySlug}`}
            className="ml-auto text-xs font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:decoration-neutral-700 dark:hover:text-white"
          >
            Case study →
          </Link>
        ) : null}
      </div>
    </article>
  );
}
