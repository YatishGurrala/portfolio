import crypto from "node:crypto";

import type { Article, Product } from "@/data/types";
import { toIsoUtcTimestamp, toRfc822Date } from "@/lib/article-dates";
import {
  isPublishedArticle,
  resolveArticleCanonicalUrl,
  resolveRelatedProducts,
} from "@/lib/articles";
import { buildAbsoluteUrl, normalizeSiteUrl } from "@/lib/site-url";

export interface FeedSiteContext {
  siteUrl: string;
  siteName: string;
  authorName: string;
  description: string;
}

export interface JsonFeedItem {
  id: string;
  url: string;
  external_url?: string;
  title: string;
  summary: string;
  content_text: string;
  image?: string;
  date_published: string;
  date_modified?: string;
  authors: { name: string; url: string }[];
  tags: string[];
  _yatish: {
    slug: string;
    category: string;
    article_type: "native" | "external";
    canonical_url: string;
    reading_time_minutes?: number;
    content_hash: string;
    related_products: {
      slug: string;
      name: string;
      url: string;
      live_url?: string;
    }[];
    syndication_targets: string[];
  };
}

export interface JsonFeedDocument {
  version: "https://jsonfeed.org/version/1.1";
  title: string;
  home_page_url: string;
  feed_url: string;
  description: string;
  language: "en";
  authors: { name: string; url: string }[];
  items: JsonFeedItem[];
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function computeContentHash(article: Article): string {
  const hashInput = JSON.stringify({
    slug: article.slug,
    title: article.title,
    description: article.description,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt || "",
    category: article.category,
    tags: article.tags,
    body: article.mdxBody || article.externalUrl || "",
  });
  return crypto.createHash("sha256").update(hashInput).digest("hex").slice(0, 16);
}

/**
 * Generates a standards-compliant RSS 2.0 XML document containing published articles only.
 */
export function buildRssXml(
  articles: readonly Article[],
  site: FeedSiteContext
): string {
  const siteUrl = normalizeSiteUrl(site.siteUrl);
  const feedUrl = buildAbsoluteUrl("/rss.xml", siteUrl);
  const published = articles.filter((article) => isPublishedArticle(article));
  const lastBuildDate =
    published.length > 0
      ? toRfc822Date(published[0].updatedAt || published[0].publishedAt)
      : toRfc822Date(new Date().toISOString());

  const itemsXml = published
    .map((article) => {
      const canonical = resolveArticleCanonicalUrl(article, siteUrl);
      const itemLink =
        article.articleType === "native"
          ? buildAbsoluteUrl(`/articles/${article.slug}`, siteUrl)
          : canonical;
      const categories = Array.from(new Set([article.category, ...article.tags]))
        .map((cat) => `      <category>${escapeXml(cat)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${escapeXml(itemLink)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(canonical)}</guid>`,
        `      <pubDate>${escapeXml(toRfc822Date(article.publishedAt))}</pubDate>`,
        `      <description>${escapeXml(article.description)}</description>`,
        categories,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(site.siteName)}</title>`,
    `    <link>${escapeXml(siteUrl)}</link>`,
    `    <description>${escapeXml(site.description)}</description>`,
    "    <language>en-us</language>",
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}

/**
 * Generates a standards-compliant JSON Feed 1.1 document with published articles only
 * and a documented `_yatish` extension for downstream distribution & Marketing Agent ingestion.
 */
export function buildJsonFeed(
  articles: readonly Article[],
  site: FeedSiteContext,
  publishedProducts: readonly Product[] = []
): JsonFeedDocument {
  const siteUrl = normalizeSiteUrl(site.siteUrl);
  const feedUrl = buildAbsoluteUrl("/feed.json", siteUrl);
  const published = articles.filter((article) => isPublishedArticle(article));

  return {
    version: "https://jsonfeed.org/version/1.1",
    title: site.siteName,
    home_page_url: siteUrl,
    feed_url: feedUrl,
    description: site.description,
    language: "en",
    authors: [{ name: site.authorName, url: siteUrl }],
    items: published.map((article) => {
      const canonical = resolveArticleCanonicalUrl(article, siteUrl);
      const itemUrl =
        article.articleType === "native"
          ? buildAbsoluteUrl(`/articles/${article.slug}`, siteUrl)
          : canonical;
      const imageUrl = article.coverImage
        ? buildAbsoluteUrl(article.coverImage, siteUrl)
        : article.articleType === "native"
          ? buildAbsoluteUrl(`/articles/${article.slug}/opengraph-image`, siteUrl)
          : undefined;

      const relatedProducts = resolveRelatedProducts(article, publishedProducts).map(
        (product) => ({
          slug: product.slug,
          name: product.name,
          url: buildAbsoluteUrl(`/products/${product.slug}`, siteUrl),
          ...(product.liveUrl ? { live_url: product.liveUrl } : {}),
        })
      );

      const item: JsonFeedItem = {
        id: canonical,
        url: itemUrl,
        ...(article.articleType === "external" && article.externalUrl
          ? { external_url: article.externalUrl }
          : {}),
        title: article.title,
        summary: article.description,
        content_text: article.description,
        ...(imageUrl ? { image: imageUrl } : {}),
        date_published: toIsoUtcTimestamp(article.publishedAt),
        ...(article.updatedAt ? { date_modified: toIsoUtcTimestamp(article.updatedAt) } : {}),
        authors: [{ name: article.author || site.authorName, url: siteUrl }],
        tags: Array.from(new Set([article.category, ...article.tags])),
        _yatish: {
          slug: article.slug,
          category: article.category,
          article_type: article.articleType,
          canonical_url: canonical,
          ...(article.readingTimeMinutes
            ? { reading_time_minutes: article.readingTimeMinutes }
            : {}),
          content_hash: computeContentHash(article),
          related_products: relatedProducts,
          syndication_targets: article.syndicationTargets || [],
        },
      };

      return item;
    }),
  };
}
