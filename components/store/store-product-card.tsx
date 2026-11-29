import Link from "next/link";

import { DigitalCover } from "@/components/store/digital-cover";
import { ButtonLink } from "@/components/ui/button-link";
import type { DigitalProduct } from "@/data/types";
import { formatMinorCurrency, isPurchasableDigitalProduct } from "@/lib/catalog-utils";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface StoreProductCardProps {
  item: DigitalProduct;
}

export function StoreProductCard({ item }: StoreProductCardProps) {
  const purchasable = isPurchasableDigitalProduct(item);
  const safeCheckoutUrl = purchasable ? sanitizeExternalHttpsUrl(item.checkoutUrl) : undefined;
  const formattedPrice = formatMinorCurrency(item.priceMinorUnits, item.currency);

  return (
    <article className="grid-card flex h-full flex-col gap-5 !p-4 sm:!p-5">
      <Link
        href={`/store/${item.slug}`}
        className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-500"
      >
        <DigitalCover
          title={item.title}
          format={item.format}
          subtitle={item.tagline}
          priceLabel={formattedPrice}
          thumbnailSrc={item.thumbnail}
        />
      </Link>

      <div className="space-y-2.5 px-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="mono-label uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
            {item.format}
          </span>
          <span className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
            {formattedPrice}
          </span>
        </div>

        <div>
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            <Link
              href={`/store/${item.slug}`}
              className="hover:underline decoration-neutral-400 underline-offset-4"
            >
              {item.title}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {item.tagline}
          </p>
        </div>

        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {item.deliverables.length} included deliverables · {item.licenseName}
        </p>
      </div>

      <div className="mt-auto flex flex-wrap gap-2.5 px-1 pt-1">
        <ButtonLink href={`/store/${item.slug}`}>View Details</ButtonLink>
        {safeCheckoutUrl ? (
          <ButtonLink href={safeCheckoutUrl} external variant="secondary">
            Purchase ↗
          </ButtonLink>
        ) : null}
      </div>
    </article>
  );
}
