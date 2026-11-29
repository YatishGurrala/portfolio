import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleToc } from "@/components/articles/article-toc";
import { RelatedContent } from "@/components/articles/related-content";
import { ShareButtons } from "@/components/case-study/share-buttons";
import { NewsletterSection } from "@/components/newsletter/newsletter-section";
import { getCategoryAccent } from "@/data/categories";
import { formatArticleDisplayDate, isFutureCalendarDate } from "@/lib/article-dates";
import {
  canPreviewDraftArticles,
  getArticleForLocalPreview,
  resolveArticleCanonicalUrl,
  resolveRelatedArticles,
  resolveRelatedProducts,
  resolveRelatedStoreResources,
} from "@/lib/articles";
import { getContentRepository } from "@/lib/content-repository";
import { renderTrustedMdx } from "@/lib/mdx";
import { buildMetadata } from "@/lib/metadata";
import { normalizeSiteUrl } from "@/lib/site-url";

/**
 * Strictly dynamic & local-only draft preview route.
 * Never prerendered at build time, never in sitemap/feeds/OG, and returns 404
 * unless `NODE_ENV=development` and `ENABLE_LOCAL_DRAFT_PREVIEW=true`.
 */
export const dynamic = "force-dynamic";

interface DraftPreviewPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: DraftPreviewPageProps) {
  const { slug } = await params;
  if (!canPreviewDraftArticles()) {
    return buildMetadata({
      title: "Not found | Yatish",
      description: "The requested page is not available.",
      path: `/articles/preview/${slug}`,
      robots: { index: false, follow: false },
    });
  }

  const article = getArticleForLocalPreview(slug);
  if (!article) {
    return buildMetadata({
      title: "Draft not found | Yatish",
      description: "The requested draft article could not be found.",
      path: `/articles/preview/${slug}`,
      robots: { index: false, follow: false },
    });
  }

  return buildMetadata({
    title: `[DRAFT PREVIEW] ${article.title} | Yatish`,
    description: article.description,
    path: `/articles/preview/${article.slug}`,
    robots: { index: false, follow: false },
  });
}

export default async function DraftArticlePreviewPage({ params }: DraftPreviewPageProps) {
  if (!canPreviewDraftArticles()) {
    notFound();
  }

  const { slug } = await params;
  const article = getArticleForLocalPreview(slug);
  if (!article || article.articleType !== "native" || !article.mdxBody) {
    notFound();
  }

  const repository = await getContentRepository();
  const [allPublishedArticles, products, storeItems, siteProfile] = await Promise.all([
    repository.getPublishedArticles(),
    repository.getPublishedProducts(),
    repository.getPublishedStoreItems(),
    repository.getSiteProfile(),
  ]);

  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl);
  const canonicalUrl = resolveArticleCanonicalUrl(article, siteUrl);
  const accent = getCategoryAccent(article.category);
  const isScheduled =
    article.publicationStatus === "published" && isFutureCalendarDate(article.publishedAt);
  const statusBadge = isScheduled
    ? `Scheduled for ${formatArticleDisplayDate(article.publishedAt, "short")}`
    : `Status: ${article.publicationStatus}`;

  const mdxContent = await renderTrustedMdx(article.mdxBody);
  const relatedProducts = resolveRelatedProducts(article, products);
  const relatedResources = resolveRelatedStoreResources(article, storeItems);
  const relatedArticles = resolveRelatedArticles(article, allPublishedArticles);

  return (
    <article className="section-space">
      <div className="page-shell space-y-12">
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-sm text-amber-950 dark:text-amber-200"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mono-label rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]">
              Local Preview Only
            </span>
            <span>
              This preview is disabled in production builds ({statusBadge}). Not indexed or included
              in RSS, JSON Feed, or sitemap.
            </span>
          </div>
          <Link
            href="/articles"
            className="text-xs font-semibold underline decoration-amber-700/50 underline-offset-4"
          >
            Back to /articles
          </Link>
        </div>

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
            <span className="font-medium text-neutral-900 dark:text-white">{article.author}</span>
            <span>·</span>
            <time dateTime={article.publishedAt}>
              Target date {formatArticleDisplayDate(article.publishedAt, "long")}
            </time>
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
                sizes="(min-width: 1280px) 1100px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start">
          <div className="article-prose min-w-0 text-base">{mdxContent}</div>
          <ArticleToc items={article.toc || []} />
        </div>

        <div className="space-y-3 border-t border-neutral-200/80 pt-8 dark:border-white/10">
          <p className="eyebrow">Share preview (canonical target)</p>
          <ShareButtons title={article.title} url={canonicalUrl} contentSlug={article.slug} />
        </div>

        <NewsletterSection placement="draft_preview" compact />

        <RelatedContent
          sourceSlug={article.slug}
          relatedProducts={relatedProducts}
          relatedResources={relatedResources}
          relatedArticles={relatedArticles}
          previousArticle={null}
          nextArticle={null}
        />
      </div>
    </article>
  );
}
