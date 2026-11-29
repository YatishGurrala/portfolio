import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { ArticleToc } from "@/components/articles/article-toc";
import { RelatedContent } from "@/components/articles/related-content";
import { ShareButtons } from "@/components/case-study/share-buttons";
import { NewsletterSection } from "@/components/newsletter/newsletter-section";
import { getCategoryAccent } from "@/data/categories";
import { formatArticleDisplayDate, toIsoUtcTimestamp } from "@/lib/article-dates";
import {
  isPublishedNativeArticle,
  resolveAdjacentNativeArticles,
  resolveArticleCanonicalUrl,
  resolveRelatedArticles,
  resolveRelatedProducts,
  resolveRelatedStoreResources,
} from "@/lib/articles";
import { getContentRepository } from "@/lib/content-repository";
import { serializeJsonLd } from "@/lib/json-ld";
import { renderTrustedMdx } from "@/lib/mdx";
import { buildMetadata } from "@/lib/metadata";
import { buildAbsoluteUrl, normalizeSiteUrl } from "@/lib/site-url";

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const articles = await repository.getPublishedArticles();
  return articles
    .filter((article) => isPublishedNativeArticle(article))
    .map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const [article, siteProfile] = await Promise.all([
    repository.getArticleBySlug(slug),
    repository.getSiteProfile(),
  ]);

  if (!article || !isPublishedNativeArticle(article)) {
    return buildMetadata(
      {
        title: "Article not found | Yatish",
        description: "The requested article is not available.",
        path: `/articles/${slug}`,
        robots: { index: false, follow: false },
      },
      siteProfile || undefined
    );
  }

  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl);
  const canonicalUrl = resolveArticleCanonicalUrl(article, siteUrl);

  return buildMetadata(
    {
      title: `${article.title} | Yatish`,
      description: article.description,
      path: `/articles/${article.slug}`,
      canonicalOverride: canonicalUrl,
      image: `/articles/${article.slug}/opengraph-image`,
      openGraphType: "article",
      publishedTime: toIsoUtcTimestamp(article.publishedAt),
      modifiedTime: article.updatedAt ? toIsoUtcTimestamp(article.updatedAt) : undefined,
      authors: [article.author],
      tags: [article.category, ...article.tags],
    },
    siteProfile || undefined
  );
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const [article, allArticles, products, storeItems, siteProfile] = await Promise.all([
    repository.getArticleBySlug(slug),
    repository.getPublishedArticles(),
    repository.getPublishedProducts(),
    repository.getPublishedStoreItems(),
    repository.getSiteProfile(),
  ]);

  if (!article || !isPublishedNativeArticle(article) || !article.mdxBody) {
    notFound();
  }

  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl);
  const canonicalUrl = resolveArticleCanonicalUrl(article, siteUrl);
  const ogImageUrl = buildAbsoluteUrl(`/articles/${article.slug}/opengraph-image`, siteUrl);
  const accent = getCategoryAccent(article.category);

  const mdxContent = await renderTrustedMdx(article.mdxBody);
  const relatedProducts = resolveRelatedProducts(article, products);
  const relatedResources = resolveRelatedStoreResources(article, storeItems);
  const relatedArticles = resolveRelatedArticles(article, allArticles);
  const { previous, next } = resolveAdjacentNativeArticles(article.slug, allArticles);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    url: canonicalUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    image: article.coverImage
      ? [buildAbsoluteUrl(article.coverImage, siteUrl), ogImageUrl]
      : [ogImageUrl],
    datePublished: toIsoUtcTimestamp(article.publishedAt),
    dateModified: toIsoUtcTimestamp(article.updatedAt || article.publishedAt),
    author: {
      "@type": "Person",
      name: article.author || siteProfile?.name || "Yatish Gurrala",
      url: siteUrl,
    },
    publisher: {
      "@type": "Person",
      name: siteProfile?.name || "Yatish Gurrala",
      url: siteUrl,
    },
    articleSection: article.category,
    keywords: article.tags.join(", "),
  };

  return (
    <>
      <script
        id={`${article.slug}-article-schema`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogPostingSchema) }}
      />
      <PageViewTracker event="article_view" slug={article.slug} category={article.category} />

      <article className="section-space">
        <div className="page-shell space-y-12">
          <Link
            href="/articles"
            className="text-sm font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:decoration-neutral-700 dark:hover:text-white"
          >
            ← Back to articles
          </Link>

          {/* Editorial Header */}
          <header className="max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 px-3 py-1 font-medium text-neutral-800 dark:border-white/15 dark:text-neutral-200">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                {article.category}
              </span>
              {article.readingTimeMinutes ? (
                <span className="mono-label text-neutral-500 dark:text-neutral-400">
                  {article.readingTimeMinutes} min read
                </span>
              ) : null}
            </div>

            <h1 className="display-heading article-heading-balance text-neutral-950 dark:text-white">
              {article.title}
            </h1>

            <p className="article-body-pretty text-lg leading-8 text-neutral-600 dark:text-neutral-300">
              {article.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-neutral-200/80 py-4 text-xs text-neutral-600 dark:border-white/10 dark:text-neutral-400">
              <span className="font-medium text-neutral-900 dark:text-white">
                {article.author}
              </span>
              <span>·</span>
              <time dateTime={article.publishedAt}>
                Published {formatArticleDisplayDate(article.publishedAt, "long")}
              </time>
              {article.updatedAt && article.updatedAt !== article.publishedAt ? (
                <>
                  <span>·</span>
                  <time dateTime={article.updatedAt}>
                    Updated {formatArticleDisplayDate(article.updatedAt, "long")}
                  </time>
                </>
              ) : null}
            </div>

            {article.tags.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <li
                    key={tag}
                    className="mono-label rounded-full border border-neutral-200/80 px-3 py-1 text-xs text-neutral-600 dark:border-white/10 dark:text-neutral-300"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          {article.coverImage ? (
            <div className="surface overflow-hidden p-2.5 sm:p-3">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900">
                <Image
                  src={article.coverImage}
                  alt={article.coverAlt || `${article.title} cover image`}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 1280px) 1100px, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}

          {/* Main Reading Grid + Sticky Scrollspy TOC */}
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start">
            <div className="article-prose min-w-0 text-base">{mdxContent}</div>
            <ArticleToc items={article.toc || []} />
          </div>

          {/* Share Bar */}
          <div className="space-y-3 border-t border-neutral-200/80 pt-8 dark:border-white/10">
            <p className="eyebrow">Share this article</p>
            <ShareButtons
              title={article.title}
              url={canonicalUrl}
              contentSlug={article.slug}
            />
          </div>

          {/* Newsletter CTA (rendered only when verified publication URL is configured) */}
          <NewsletterSection placement={`article_${article.slug}`} compact />

          {/* Related Products, Resources, Articles & Prev/Next */}
          <RelatedContent
            sourceSlug={article.slug}
            relatedProducts={relatedProducts}
            relatedResources={relatedResources}
            relatedArticles={relatedArticles}
            previousArticle={previous}
            nextArticle={next}
          />
        </div>
      </article>
    </>
  );
}
