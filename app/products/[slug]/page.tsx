import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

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
      image: product.thumbnail,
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
        <div className="page-shell space-y-10">
          <Link
            href="/products"
            className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
          >
            ← Back to products
          </Link>

          <div className="surface grid gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="tag">{product.category}</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
                    isLive
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                      : "border-slate-200/80 text-slate-600 dark:border-white/10 dark:text-slate-300"
                  }`}
                >
                  {isLive ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  ) : null}
                  {product.statusLabel}
                </span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{product.name}</h1>
              <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">
                {product.description}
              </p>

              <div className="flex flex-wrap gap-3">
                {validLiveUrl ? (
                  <ButtonLink href={validLiveUrl} external>
                    Visit {product.name}
                  </ButtonLink>
                ) : null}
                {validAppStoreUrl ? (
                  <ButtonLink href={validAppStoreUrl} external variant="secondary">
                    App Store
                  </ButtonLink>
                ) : null}
                {validPlayStoreUrl ? (
                  <ButtonLink href={validPlayStoreUrl} external variant="secondary">
                    Google Play
                  </ButtonLink>
                ) : null}
                {validRepoUrl ? (
                  <ButtonLink href={validRepoUrl} external variant="secondary">
                    Source Repository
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

            <div className="overflow-hidden rounded-3xl border border-neutral-200/70 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900">
              <Image
                src={product.thumbnail}
                alt={`${product.name} preview`}
                width={1400}
                height={900}
                className="h-auto w-full"
                priority
              />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <article className="grid-card space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight">What it focuses on</h2>
              <ul className="space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {product.highlights.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-neutral-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <div className="grid gap-6">
              <article className="grid-card space-y-3">
                <h2 className="text-xl font-semibold tracking-tight">Built for</h2>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {product.audience}
                </p>
              </article>

              <article className="grid-card space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">Core stack</h2>
                <ul className="flex flex-wrap gap-2">
                  {product.techStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-slate-200/70 px-3 py-1.5 text-xs dark:border-white/10"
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
                <p className="eyebrow">Deep technical dive</p>
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Want the engineering architecture and implementation details?
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  The full system architecture, engineering trade-offs, and development breakdown for {product.name} live in the engineering case study.
                </p>
              </div>
              <ButtonLink href={`/projects/${product.caseStudySlug}`}>
                Open Case Study
              </ButtonLink>
            </article>
          ) : null}
        </div>
      </section>
    </>
  );
}
