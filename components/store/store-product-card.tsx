import Image from "next/image";
import Link from "next/link";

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
    <article className="grid-card flex h-full flex-col gap-4 !p-5">
      <div className="relative aspect-[16/9.5] w-full overflow-hidden rounded-xl border border-neutral-200/70 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900">
        <Image
          src={item.thumbnail}
          alt={`${item.title} preview`}
          fill
          sizes="(min-width: 1280px) 380px, (min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center"
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <span className="tag !px-2.5 !py-0.5">{item.format}</span>
          <span className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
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
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {item.tagline}
          </p>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {item.deliverables.length} included deliverables · {item.licenseName}
        </p>
      </div>

      <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
        <ButtonLink href={`/store/${item.slug}`}>View Details</ButtonLink>
        {safeCheckoutUrl ? (
          <ButtonLink href={safeCheckoutUrl} external variant="secondary">
            Purchase
          </ButtonLink>
        ) : null}
      </div>
    </article>
  );
}
