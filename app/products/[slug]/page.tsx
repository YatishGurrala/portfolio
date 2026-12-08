import Link from "next/link";
import { notFound } from "next/navigation";

import { MediaGallery } from "@/components/media/media-gallery";
import { ProductOrbitGallery } from "@/components/media/product-orbit-gallery";
import { ProductVisual } from "@/components/media/product-visual";
import { ButtonLink } from "@/components/ui/button-link";
import { buildSoftwareApplicationSchema } from "@/lib/catalog-utils";
import { getContentRepository } from "@/lib/content-repository";
import { serializeJsonLd } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/metadata";
import { normalizeSiteUrl } from "@/lib/site-url";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const products = await repository.getPublishedProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const [product, siteProfile] = await Promise.all([
    repository.getProductBySlug(slug),
    repository.getSiteProfile(),
  ]);

  if (!product) {
    return buildMetadata(
      {
        title: "Product not found | Yatish",
        description: "The requested product page could not be found.",
        path: `/products/${slug}`,
      },
      siteProfile || undefined
    );
  }

  return buildMetadata(
    {
      title: `${product.name} | Product by Yatish`,
      description: product.description,
      path: `/products/${product.slug}`,
      image: `/products/${product.slug}/opengraph-image`,
    },
    siteProfile || undefined
  );
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const [product, siteProfile] = await Promise.all([
    repository.getProductBySlug(slug),
    repository.getSiteProfile(),
  ]);

  if (!product) {
    notFound();
  }

  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl);
  const softwareSchema = buildSoftwareApplicationSchema(
    product,
    siteUrl,
    siteProfile?.name || "Yatish Gurrala"
  );

  const validLiveUrl = sanitizeExternalHttpsUrl(product.liveUrl);
  const validAppStoreUrl = sanitizeExternalHttpsUrl(product.appStoreUrl);
  const validPlayStoreUrl = sanitizeExternalHttpsUrl(product.playStoreUrl);
  const validRepoUrl = sanitizeExternalHttpsUrl(product.repositoryUrl);
  const isLive = product.status === "live" && Boolean(validLiveUrl);

  return (
    <>
      <script
        id={`${product.slug}-software-schema`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareSchema) }}
      />

      <section className="section-space">
        <div className="page-shell space-y-12">
          <Link
            href="/products"
            className="text-sm font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:decoration-neutral-700 dark:hover:text-white"
          >
            ← Back to products
          </Link>

          {/* Editorial Product Header + Large Visual Hero */}
          <div className="space-y-8">
            <div className="max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
                <span className="tag">{product.category}</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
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

              <h1 className="display-heading">{product.name}</h1>
              <p className="text-lg leading-8 text-neutral-600 dark:text-neutral-300">
                {product.description}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                {validLiveUrl ? (
                  <ButtonLink
                    href={validLiveUrl}
                    external
                    referralCampaign="product_detail"
                    analyticsEvent="product_outbound_click"
                    analyticsProps={{ product: product.slug, placement: "detail" }}
                    analyticsKey={`product-detail-${product.slug}`}
                  >
                    Visit {product.name} ↗
                  </ButtonLink>
                ) : null}
                {validAppStoreUrl ? (
                  <ButtonLink href={validAppStoreUrl} external variant="secondary">
                    App Store ↗
                  </ButtonLink>
                ) : null}
                {validPlayStoreUrl ? (
                  <ButtonLink href={validPlayStoreUrl} external variant="secondary">
                    Google Play ↗
                  </ButtonLink>
                ) : null}
                {validRepoUrl ? (
                  <ButtonLink href={validRepoUrl} external variant="secondary">
                    Repository ↗
                  </ButtonLink>
                ) : null}
                {product.caseStudySlug ? (
                  <ButtonLink
                    href={`/projects/${product.caseStudySlug}`}
                    variant={validLiveUrl ? "secondary" : "primary"}
                  >
                    Read Engineering Case Study
                  </ButtonLink>
                ) : null}
              </div>
            </div>

            {product.media?.showcase && product.media.showcase.length > 0 ? (
              <ProductOrbitGallery
                productName={product.name}
                items={product.media.showcase}
                theme={product.media.showcaseTheme}
              />
            ) : (
              <div className="surface p-3 sm:p-4">
                <ProductVisual
                  title={product.name}
                  subtitle={product.tagline}
                  categoryLabel={product.category}
                  statusLabel={product.statusLabel}
                  media={product.media}
                  aspectClass="aspect-[16/9]"
                  priority
                  sizes="(min-width: 1280px) 1100px, 100vw"
                />
              </div>
            )}
          </div>

          <MediaGallery
            items={product.media?.gallery || []}
            demoVideoUrl={product.media?.demoVideoUrl}
            heading="Authentic product screenshots"
            variant={product.slug === "resumeloop-ai" ? "editorial" : "default"}
          />

          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <article className="grid-card space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight">Key capabilities</h2>
              <ul className="space-y-3 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                {product.highlights.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <div className="grid gap-6">
              <article className="grid-card space-y-3">
                <h2 className="text-xl font-semibold tracking-tight">Who it&apos;s for</h2>
                <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                  {product.audience}
                </p>
              </article>

              <article className="grid-card space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">Built with</h2>
                <ul className="flex flex-wrap gap-2">
                  {product.techStack.map((tech) => (
                    <li
                      key={tech}
                      className="mono-label rounded-full border border-neutral-200/80 px-3 py-1.5 text-xs dark:border-white/10"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>

          {product.caseStudySlug ? (
            <article className="surface flex flex-col gap-5 px-6 py-8 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <p className="eyebrow">Under the hood</p>
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Explore the engineering architecture behind {product.name}
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                  Read the full technical case study covering architecture decisions, engineering challenges, and lessons learned.
                </p>
              </div>
              <ButtonLink href={`/projects/${product.caseStudySlug}`}>
                Open Case Study →
              </ButtonLink>
            </article>
          ) : null}
        </div>
      </section>
    </>
  );
}
