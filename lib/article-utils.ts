import { contentPillarNames } from "@/data/categories";
import type {
  Article,
  ArticleTocItem,
  DigitalProduct,
  Product,
  PublicationStatus,
} from "@/data/types";
import {
  compareArticleDatesDesc,
  getTodayUtcCalendarDate,
  isFutureCalendarDate,
  normalizeCalendarDate,
} from "@/lib/article-dates";
import { buildAbsoluteUrl, normalizeSiteUrl } from "@/lib/site-url";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

const VALID_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_STATUSES: readonly PublicationStatus[] = ["draft", "published", "archived"] as const;
const DEFAULT_AUTHOR = "Yatish Gurrala";

export interface ValidatedArticleFrontmatter {
  slug: string;
  articleType: "native" | "external";
  title: string;
  description: string;
  author: string;
  category: string;
  platform: string;
  publishedAt: string;
  updatedAt?: string;
  publicationStatus: PublicationStatus;
  coverImage: string;
  coverAlt?: string;
  externalUrl: string;
  canonicalUrl?: string;
  tags: string[];
  relatedProductSlugs: string[];
  relatedArticleSlugs: string[];
  relatedResourceSlugs: string[];
  syndicationTargets: string[];
}

function asTrimmedString(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return "";
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      continue;
    }
    const trimmed = item.trim();
    if (!trimmed) {
      continue;
    }
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Extracts level-2 and level-3 headings for the Table of Contents while ignoring
 * headings inside fenced code blocks (``` or ~~~) and deduplicating repeated IDs.
 */
export function extractArticleToc(mdxBody: string): ArticleTocItem[] {
  const lines = mdxBody.split(/\r?\n/);
  const items: ArticleTocItem[] = [];
  const counts = new Map<string, number>();
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }

    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(trimmed);
    if (!match) {
      continue;
    }

    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[`*~]/g, "")
      .replace(/(^|[\s(])_+|_+([\s).,!?:;]|$)/g, "$1$2")
      .trim();

    if (!rawText) {
      continue;
    }

    const baseId = slugifyHeading(rawText) || "section";
    const seen = counts.get(baseId) || 0;
    counts.set(baseId, seen + 1);
    const id = seen === 0 ? baseId : `${baseId}-${seen + 1}`;

    items.push({ id, text: rawText, level });
  }

  return items;
}

/**
 * Estimates reading time in minutes (~220 WPM, minimum 1 minute).
 */
export function calculateReadingTimeMinutes(mdxBody: string): number {
  const withoutFences = mdxBody.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
  const plainText = withoutFences
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ")
    .trim();

  if (!plainText) {
    return 1;
  }
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 220));
}

function validateCoverImagePath(raw: string): string {
  if (!raw) {
    return "";
  }
  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  const safeExternal = sanitizeExternalHttpsUrl(raw);
  if (safeExternal) {
    return safeExternal;
  }
  throw new Error(`Invalid coverImage "${raw}": must be a root-relative path or HTTPS URL.`);
}

export function validateArticleFrontmatter(
  data: Record<string, unknown>,
  fallbackSlug: string,
  sourceLabel = fallbackSlug
): ValidatedArticleFrontmatter {
  const slug = asTrimmedString(data.slug) || fallbackSlug.trim();
  if (!slug || !VALID_SLUG_PATTERN.test(slug)) {
    throw new Error(
      `Invalid article slug "${slug}" in ${sourceLabel}: expected lowercase kebab-case.`
    );
  }

  const title = asTrimmedString(data.title);
  if (!title) {
    throw new Error(`Missing required "title" in article ${sourceLabel}.`);
  }

  const description = asTrimmedString(data.description);
  if (!description) {
    throw new Error(`Missing required "description" in article ${sourceLabel}.`);
  }

  const rawStatus = asTrimmedString(data.publicationStatus || data.status || "draft").toLowerCase();
  if (!(VALID_STATUSES as readonly string[]).includes(rawStatus)) {
    throw new Error(
      `Invalid publicationStatus "${rawStatus}" in ${sourceLabel}: expected draft, published, or archived.`
    );
  }
  const publicationStatus = rawStatus as PublicationStatus;

  const rawPublishedAt = asTrimmedString(data.publishedAt);
  const publishedAt = normalizeCalendarDate(rawPublishedAt);
  if (!publishedAt) {
    throw new Error(
      `Invalid or missing publishedAt "${rawPublishedAt}" in ${sourceLabel}: expected YYYY-MM-DD.`
    );
  }

  const rawUpdatedAt = asTrimmedString(data.updatedAt);
  let updatedAt: string | undefined;
  if (rawUpdatedAt) {
    const normalizedUpdated = normalizeCalendarDate(rawUpdatedAt);
    if (!normalizedUpdated) {
      throw new Error(
        `Invalid updatedAt "${rawUpdatedAt}" in ${sourceLabel}: expected YYYY-MM-DD.`
      );
    }
    updatedAt = normalizedUpdated;
  }

  const category = asTrimmedString(data.category);
  if (!category) {
    throw new Error(`Missing required "category" in article ${sourceLabel}.`);
  }

  const rawArticleType = asTrimmedString(data.articleType || "native").toLowerCase();
  if (rawArticleType !== "native" && rawArticleType !== "external") {
    throw new Error(
      `Invalid articleType "${rawArticleType}" in ${sourceLabel}: expected "native" or "external".`
    );
  }
  const articleType = rawArticleType as "native" | "external";

  const rawExternalUrl = asTrimmedString(data.externalUrl);
  const externalUrl = rawExternalUrl ? sanitizeExternalHttpsUrl(rawExternalUrl) : undefined;
  if (rawExternalUrl && !externalUrl) {
    throw new Error(
      `Invalid externalUrl "${rawExternalUrl}" in ${sourceLabel}: must be a valid https:// URL.`
    );
  }
  if (articleType === "external" && publicationStatus === "published" && !externalUrl) {
    throw new Error(
      `Published external article ${sourceLabel} requires a valid https:// externalUrl.`
    );
  }

  const rawCanonicalUrl = asTrimmedString(data.canonicalUrl);
  const canonicalUrl = rawCanonicalUrl ? sanitizeExternalHttpsUrl(rawCanonicalUrl) : undefined;
  if (rawCanonicalUrl && !canonicalUrl) {
    throw new Error(
      `Invalid canonicalUrl "${rawCanonicalUrl}" in ${sourceLabel}: must be a valid https:// URL.`
    );
  }

  const coverImage = validateCoverImagePath(asTrimmedString(data.coverImage));
  const coverAlt = asTrimmedString(data.coverAlt) || undefined;
  const author = asTrimmedString(data.author) || DEFAULT_AUTHOR;
  const platform =
    asTrimmedString(data.platform) || (articleType === "native" ? "yatish.io" : "External");

  const tags = asStringList(data.tags);
  if (publicationStatus === "published" && tags.length === 0) {
    throw new Error(`Published article ${sourceLabel} must declare at least one tag.`);
  }

  return {
    slug,
    articleType,
    title,
    description,
    author,
    category,
    platform,
    publishedAt,
    updatedAt,
    publicationStatus,
    coverImage,
    coverAlt,
    externalUrl: externalUrl || "",
    canonicalUrl,
    tags,
    relatedProductSlugs: asStringList(data.relatedProductSlugs || data.relatedProducts),
    relatedArticleSlugs: asStringList(data.relatedArticleSlugs || data.relatedArticles),
    relatedResourceSlugs: asStringList(data.relatedResourceSlugs || data.relatedResources),
    syndicationTargets: asStringList(data.syndicationTargets),
  };
}

export function isPublishedArticle(
  article: Article,
  referenceDate: string = getTodayUtcCalendarDate()
): boolean {
  if (article.publicationStatus !== "published") {
    return false;
  }
  return !isFutureCalendarDate(article.publishedAt, referenceDate);
}

export function isPublishedNativeArticle(
  article: Article,
  referenceDate: string = getTodayUtcCalendarDate()
): boolean {
  return isPublishedArticle(article, referenceDate) && article.articleType === "native";
}

export function mergePublishedArticles(
  mdxArticles: readonly Article[],
  staticArticles: readonly Article[]
): Article[] {
  const seen = new Set<string>();
  const combined: Article[] = [];

  for (const article of [...mdxArticles, ...staticArticles]) {
    if (!isPublishedArticle(article)) {
      continue;
    }
    if (seen.has(article.slug)) {
      throw new Error(`Duplicate published article slug "${article.slug}" across content sources.`);
    }
    seen.add(article.slug);
    combined.push(article);
  }

  return combined.sort((a, b) => compareArticleDatesDesc(a.publishedAt, b.publishedAt));
}

export function resolveArticleCanonicalUrl(article: Article, siteUrl: string): string {
  const normalizedSite = normalizeSiteUrl(siteUrl);
  if (article.canonicalUrl) {
    const safeCanonical = sanitizeExternalHttpsUrl(article.canonicalUrl);
    if (safeCanonical) {
      return safeCanonical;
    }
  }
  if (article.articleType === "external" && article.externalUrl) {
    const safeExternal = sanitizeExternalHttpsUrl(article.externalUrl);
    if (safeExternal) {
      return safeExternal;
    }
  }
  return buildAbsoluteUrl(`/articles/${article.slug}`, normalizedSite);
}

export function getArticleHref(article: Article): string {
  if (article.articleType === "external" && article.externalUrl) {
    return sanitizeExternalHttpsUrl(article.externalUrl) || "/articles";
  }
  return `/articles/${article.slug}`;
}

export function filterArticles(
  list: readonly Article[],
  options: { category?: string; tag?: string }
): Article[] {
  const cat = (options.category || "All").trim().toLowerCase();
  const tag = (options.tag || "All").trim().toLowerCase();

  return list.filter((article) => {
    const matchesCategory = cat === "all" || article.category.toLowerCase() === cat;
    const matchesTag =
      tag === "all" || article.tags.some((entry) => entry.toLowerCase() === tag);
    return matchesCategory && matchesTag;
  });
}

export function getAvailableArticleCategories(list: readonly Article[]): string[] {
  const result = ["All", ...contentPillarNames];
  const seen = new Set(result.map((c) => c.toLowerCase()));

  for (const article of list) {
    const key = article.category.trim().toLowerCase();
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(article.category.trim());
    }
  }

  return result;
}

export function getAvailableArticleTags(list: readonly Article[]): string[] {
  const counts = new Map<string, { label: string; count: number }>();

  for (const article of list) {
    for (const tag of article.tags) {
      const key = tag.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label: tag, count: 1 });
      }
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => entry.label);
}

export function resolveRelatedProducts(
  article: Article,
  publishedProducts: readonly Product[]
): Product[] {
  const slugs = article.relatedProductSlugs || [];
  if (slugs.length === 0) {
    return [];
  }
  const bySlug = new Map(publishedProducts.map((p) => [p.slug, p]));
  return slugs.map((slug) => bySlug.get(slug)).filter((p): p is Product => Boolean(p));
}

export function resolveRelatedStoreResources(
  article: Article,
  purchasableItems: readonly DigitalProduct[]
): DigitalProduct[] {
  const slugs = article.relatedResourceSlugs || [];
  if (slugs.length === 0) {
    return [];
  }
  const bySlug = new Map(purchasableItems.map((item) => [item.slug, item]));
  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((item): item is DigitalProduct => Boolean(item));
}

export function resolveRelatedArticles(
  article: Article,
  allPublished: readonly Article[],
  limit = 3
): Article[] {
  const others = allPublished.filter((candidate) => candidate.slug !== article.slug);
  const bySlug = new Map(others.map((item) => [item.slug, item]));
  const picked: Article[] = [];
  const pickedSlugs = new Set<string>();

  for (const slug of article.relatedArticleSlugs || []) {
    const found = bySlug.get(slug);
    if (found && !pickedSlugs.has(found.slug)) {
      picked.push(found);
      pickedSlugs.add(found.slug);
    }
  }

  if (picked.length < limit) {
    const tagSet = new Set(article.tags.map((t) => t.toLowerCase()));
    const scored = others
      .filter((candidate) => !pickedSlugs.has(candidate.slug))
      .map((candidate) => {
        const sharedTags = candidate.tags.filter((t) => tagSet.has(t.toLowerCase())).length;
        const sameCategory =
          candidate.category.toLowerCase() === article.category.toLowerCase() ? 1 : 0;
        return { candidate, score: sharedTags * 2 + sameCategory };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of scored) {
      if (picked.length >= limit) {
        break;
      }
      picked.push(entry.candidate);
      pickedSlugs.add(entry.candidate.slug);
    }
  }

  return picked.slice(0, limit);
}

export function resolveAdjacentNativeArticles(
  slug: string,
  allPublished: readonly Article[]
): { previous: Article | null; next: Article | null } {
  const nativeList = allPublished.filter((article) => isPublishedNativeArticle(article));
  const index = nativeList.findIndex((article) => article.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    next: index > 0 ? nativeList[index - 1] : null,
    previous: index < nativeList.length - 1 ? nativeList[index + 1] : null,
  };
}
