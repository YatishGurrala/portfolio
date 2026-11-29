import Link from "next/link";
import { notFound } from "next/navigation";

import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { DigitalCover } from "@/components/store/digital-cover";
import { ButtonLink } from "@/components/ui/button-link";
import {
  buildDigitalProductSchema,
  formatMinorCurrency,
  isPurchasableDigitalProduct,
} from "@/lib/catalog-utils";
import { getContentRepository } from "@/lib/content-repository";
import { serializeJsonLd } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/metadata";
import { normalizeSiteUrl } from "@/lib/site-url";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface StoreItemPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const items = await repository.getPublishedStoreItems();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: StoreItemPageProps) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const [item, siteProfile] = await Promise.all([
    repository.getStoreItemBySlug(slug),
    repository.getSiteProfile(),
  ]);

  if (!item || !isPurchasableDigitalProduct(item)) {
    return buildMetadata(
      {
        title: "Product not found | Yatish Store",
        description: "The requested digital product is not available.",
        path: `/store/${slug}`,
      },
      siteProfile || undefined
    );
  }

  return buildMetadata(
    {
      title: `${item.title} | Yatish Store`,
      description: item.description,
      path: `/store/${item.slug}`,
      image: `/store/${item.slug}/opengraph-image`,
    },
    siteProfile || undefined
  );
}

export default async function StoreItemPage({ params }: StoreItemPageProps) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const [item, siteProfile] = await Promise.all([
    repository.getStoreItemBySlug(slug),
    repository.getSiteProfile(),
  ]);

  if (!item || !isPurchasableDigitalProduct(item)) {
    notFound();
  }

  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl);
  const productSchema = buildDigitalProductSchema(
    item,
    siteUrl,
    siteProfile?.name || "Yatish Gurrala"
  );
  const safeCheckoutUrl = sanitizeExternalHttpsUrl(item.checkoutUrl);
  const safePreviewUrl = sanitizeExternalHttpsUrl(item.previewUrl);
  const formattedPrice = formatMinorCurrency(item.priceMinorUnits, item.currency);

  return (
    <>
      {productSchema ? (
        <script
          id={`${item.slug}-product-schema`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(productSchema) }}
        />
      ) : null}
      <PageViewTracker event="store_item_view" slug={item.slug} category={item.format} />

      <section className="section-space">
        <div className="page-shell space-y-10">
          <Link
            href="/store"
            className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
          >
            ← Back to store
          </Link>

          <div className="surface grid gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="tag">{item.format}</span>
                <span className="text-2xl font-semibold tracking-tight">{formattedPrice}</span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{item.title}</h1>
              <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">
                {item.description}
              </p>

              <div className="flex flex-wrap gap-3">
                {safeCheckoutUrl ? (
                  <ButtonLink
                    href={safeCheckoutUrl}
                    external
                    referralCampaign="store_checkout"
                    analyticsEvent="checkout_click"
                    analyticsProps={{
                      slug: item.slug,
                      provider: item.checkoutProvider || "external",
                    }}
                    analyticsKey={`checkout-${item.slug}`}
                  >
                    Purchase ({formattedPrice})
                  </ButtonLink>
                ) : null}
                {safePreviewUrl ? (
                  <ButtonLink href={safePreviewUrl} external variant="secondary">
                    Live Preview
                  </ButtonLink>
                ) : null}
              </div>
            </div>

            <div>
              <DigitalCover
                title={item.title}
                format={item.format}
                subtitle={item.tagline}
                priceLabel={formattedPrice}
                thumbnailSrc={item.thumbnail}
              />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <article className="grid-card space-y-4">
              <h2 className="text-xl font-semibold tracking-tight">What&apos;s included</h2>
              <ul className="space-y-2.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {item.deliverables.map((deliverable) => (
                  <li key={deliverable}>• {deliverable}</li>
                ))}
              </ul>
            </article>

            <article className="grid-card space-y-4">
              <h2 className="text-xl font-semibold tracking-tight">Compatibility</h2>
              <ul className="space-y-2.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {item.compatibility.map((compat) => (
                  <li key={compat}>• {compat}</li>
                ))}
              </ul>
            </article>

            <article className="grid-card space-y-4">
              <h2 className="text-xl font-semibold tracking-tight">Licensing</h2>
              <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                {item.licenseName}
              </p>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {item.licenseSummary}
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
