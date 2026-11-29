import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import type { Article, DigitalProduct, Product } from "@/data/types";
import { formatArticleDisplayDate } from "@/lib/article-dates";
import { getArticleHref } from "@/lib/article-utils";
import { formatMinorCurrency } from "@/lib/catalog-utils";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface RelatedContentProps {
  sourceSlug: string;
  relatedProducts: Product[];
  relatedResources: DigitalProduct[];
  relatedArticles: Article[];
  previousArticle: Article | null;
  nextArticle: Article | null;
}

export function RelatedContent({
  sourceSlug,
  relatedProducts,
  relatedResources,
  relatedArticles,
  previousArticle,
  nextArticle,
}: RelatedContentProps) {
  const hasAnything =
    relatedProducts.length > 0 ||
    relatedResources.length > 0 ||
    relatedArticles.length > 0 ||
    Boolean(previousArticle || nextArticle);

  if (!hasAnything) {
    return null;
  }

  return (
    <div className="space-y-10">
      {relatedProducts.length > 0 ? (
        <section className="space-y-4">
          <p className="eyebrow">Built by Yatish</p>
          <div className="grid gap-5 md:grid-cols-2">
            {relatedProducts.map((product) => {
              const liveUrl = sanitizeExternalHttpsUrl(product.liveUrl);
              return (
                <article key={product.slug} className="grid-card flex flex-col gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="mono-label uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                        {product.category}
                      </span>
                      <span className="tag">{product.statusLabel}</span>
                    </div>
                    <h3 className="text-xl font-semibold tracking-tight">{product.name}</h3>
                    <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                      {product.tagline}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2.5 pt-1">
                    {liveUrl ? (
                      <ButtonLink
                        href={liveUrl}
                        external
                        referralCampaign={`article_${sourceSlug}`}
                        analyticsEvent="product_outbound_click"
                        analyticsProps={{ product: product.slug, placement: "article" }}
                        analyticsKey={`article-product-${product.slug}`}
                      >
                        Visit {product.name} ↗
                      </ButtonLink>
                    ) : null}
                    <ButtonLink href={`/products/${product.slug}`} variant="secondary">
                      Product Overview
                    </ButtonLink>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {relatedResources.length > 0 ? (
        <section className="space-y-4">
          <p className="eyebrow">Related resources</p>
          <div className="grid gap-5 md:grid-cols-2">
            {relatedResources.map((item) => {
              const priceLabel = formatMinorCurrency(item.priceMinorUnits, item.currency);
              return (
                <article key={item.slug} className="grid-card flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="tag">{item.format}</span>
                    <span className="font-semibold">{priceLabel}</span>
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                    {item.tagline}
                  </p>
                  <div className="mt-auto pt-2">
                    <ButtonLink href={`/store/${item.slug}`} variant="secondary">
                      View Resource →
                    </ButtonLink>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {relatedArticles.length > 0 ? (
        <section className="space-y-4">
          <p className="eyebrow">Related reading</p>
          <div className="grid gap-5 md:grid-cols-3">
            {relatedArticles.map((item) => {
              const href = getArticleHref(item);
              const isExternal = item.articleType === "external";
              return (
                <article key={item.slug} className="grid-card flex flex-col gap-3">
                  <span className="mono-label text-[11px] text-neutral-500 dark:text-neutral-400">
                    {item.category} · {formatArticleDisplayDate(item.publishedAt, "short")}
                  </span>
                  <h3 className="article-heading-balance text-lg font-semibold tracking-tight">
                    {isExternal ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline decoration-neutral-400 underline-offset-4"
                      >
                        {item.title} ↗
                      </a>
                    ) : (
                      <Link
                        href={href}
                        className="hover:underline decoration-neutral-400 underline-offset-4"
                      >
                        {item.title}
                      </Link>
                    )}
                  </h3>
                  <p className="line-clamp-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {previousArticle || nextArticle ? (
        <nav
          aria-label="Adjacent articles"
          className="grid gap-4 border-t border-neutral-200/80 pt-8 sm:grid-cols-2 dark:border-white/10"
        >
          <div>
            {previousArticle ? (
              <Link
                href={`/articles/${previousArticle.slug}`}
                className="grid-card block space-y-1.5"
              >
                <span className="mono-label text-[11px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                  ← Previous article
                </span>
                <p className="font-semibold tracking-tight">{previousArticle.title}</p>
              </Link>
            ) : null}
          </div>
          <div>
            {nextArticle ? (
              <Link
                href={`/articles/${nextArticle.slug}`}
                className="grid-card block space-y-1.5 text-left sm:text-right"
              >
                <span className="mono-label text-[11px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                  Next article →
                </span>
                <p className="font-semibold tracking-tight">{nextArticle.title}</p>
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
