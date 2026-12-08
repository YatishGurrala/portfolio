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

      <div className="mt-auto space-y-3 px-1 pt-2">
        <div className={validLiveUrl ? "grid grid-cols-2 gap-2.5" : "grid grid-cols-1"}>
          {validLiveUrl ? (
            <>
              <ButtonLink
                href={validLiveUrl}
                external
                referralCampaign="product_card"
                analyticsEvent="product_outbound_click"
                analyticsProps={{ product: product.slug, placement: "card" }}
                analyticsKey={`product-card-${product.slug}`}
                className="w-full whitespace-nowrap !px-3.5 !py-2.5 text-center"
              >
                Visit Product ↗
              </ButtonLink>
              <ButtonLink
                href={`/products/${product.slug}`}
                variant="secondary"
                className="w-full whitespace-nowrap !px-3.5 !py-2.5 text-center"
              >
                Overview
              </ButtonLink>
            </>
          ) : (
            <ButtonLink
              href={`/products/${product.slug}`}
              className="w-full whitespace-nowrap !px-4 !py-2.5 text-center"
            >
              Explore Overview →
            </ButtonLink>
          )}
        </div>

        {product.caseStudySlug ? (
          <div className="border-t border-neutral-200/75 pt-3 dark:border-white/10">
            <Link
              href={`/projects/${product.caseStudySlug}`}
              className="group inline-flex w-full items-center justify-between text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
            >
              <span className="underline decoration-neutral-300 underline-offset-4 transition-colors group-hover:decoration-neutral-500 dark:decoration-neutral-700">
                Engineering case study
              </span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
        ) : null}
      </div>
    </article>
  );
}
