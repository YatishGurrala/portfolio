import fs from "node:fs";
import path from "node:path";

import type { Article } from "@/data/types";
import { compareArticleDatesDesc, getTodayUtcCalendarDate } from "@/lib/article-dates";
import {
  calculateReadingTimeMinutes,
  extractArticleToc,
  isPublishedArticle,
  validateArticleFrontmatter,
} from "@/lib/article-utils";
import { parseStrictFrontmatter } from "@/lib/frontmatter";

export * from "@/lib/article-utils";

const DEFAULT_ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

function readDirectoryMdxFiles(dirPath: string): { filename: string; raw: string }[] {
  const safeDir = dirPath;
  if (!fs.existsSync(/* turbopackIgnore: true */ safeDir)) {
    return [];
  }

  const entries = fs
    .readdirSync(/* turbopackIgnore: true */ safeDir)
    .filter((entry) => /\.mdx?$/i.test(entry) && !entry.startsWith("_"))
    .sort();

  const files: { filename: string; raw: string }[] = [];
  for (const filename of entries) {
    const fullPath = path.join(/* turbopackIgnore: true */ safeDir, filename);
    const stat = fs.statSync(/* turbopackIgnore: true */ fullPath);
    if (!stat.isFile()) {
      continue;
    }
    files.push({
      filename,
      raw: fs.readFileSync(/* turbopackIgnore: true */ fullPath, "utf-8"),
    });
  }
  return files;
}

/**
 * Local-only draft/scheduled preview gate.
 * Strictly disabled in production builds, Vercel production, and default dev runs
 * unless explicitly opted in via `ENABLE_LOCAL_DRAFT_PREVIEW=true` in `NODE_ENV=development`.
 */
export function canPreviewDraftArticles(
  env: Record<string, string | undefined> = process.env
): boolean {
  if (env.VERCEL_ENV === "production") {
    return false;
  }
  return env.NODE_ENV === "development" && env.ENABLE_LOCAL_DRAFT_PREVIEW === "true";
}

export function parseMdxArticleSource(rawContent: string, filename: string): Article {
  const fallbackSlug = filename.replace(/\.mdx?$/i, "");
  const parsed = parseStrictFrontmatter(rawContent);
  const frontmatter = validateArticleFrontmatter(parsed.data, fallbackSlug, filename);

  const mdxBody = parsed.content.trim();
  if (
    frontmatter.articleType === "native" &&
    frontmatter.publicationStatus === "published" &&
    mdxBody.length === 0
  ) {
    throw new Error(`Published native article "${frontmatter.slug}" has an empty MDX body.`);
  }

  return {
    ...frontmatter,
    readingTimeMinutes:
      frontmatter.articleType === "native" ? calculateReadingTimeMinutes(mdxBody) : undefined,
    mdxBody: frontmatter.articleType === "native" ? mdxBody : undefined,
    toc: frontmatter.articleType === "native" ? extractArticleToc(mdxBody) : [],
  };
}

/**
 * Loads all MDX articles from a trusted repository directory, enforcing frontmatter
 * validation and duplicate-slug detection across ALL files (including drafts).
 */
export function loadAllArticlesFromDirectory(dirPath = DEFAULT_ARTICLES_DIR): Article[] {
  const files = readDirectoryMdxFiles(dirPath);
  const seenSlugs = new Set<string>();
  const loaded: Article[] = [];

  for (const { filename, raw } of files) {
    const article = parseMdxArticleSource(raw, filename);

    if (seenSlugs.has(article.slug)) {
      throw new Error(`Duplicate article slug "${article.slug}" detected in ${filename}.`);
    }
    seenSlugs.add(article.slug);
    loaded.push(article);
  }

  return loaded.sort((a, b) => compareArticleDatesDesc(a.publishedAt, b.publishedAt));
}

export function getPublishedArticlesFromDirectory(
  dirPath = DEFAULT_ARTICLES_DIR,
  referenceDate: string = getTodayUtcCalendarDate()
): Article[] {
  return loadAllArticlesFromDirectory(dirPath).filter((article) =>
    isPublishedArticle(article, referenceDate)
  );
}

/**
 * Resolves any article (draft, future-scheduled, archived, or published) ONLY when
 * local draft preview mode is explicitly enabled. Always returns null in production.
 */
export function getArticleForLocalPreview(
  slug: string,
  dirPath = DEFAULT_ARTICLES_DIR,
  env: Record<string, string | undefined> = process.env
): Article | null {
  if (!canPreviewDraftArticles(env)) {
    return null;
  }
  const all = loadAllArticlesFromDirectory(dirPath);
  return all.find((article) => article.slug === slug) || null;
}
