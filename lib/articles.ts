import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import type { Article } from "@/data/types";
import { compareArticleDatesDesc } from "@/lib/article-dates";
import {
  calculateReadingTimeMinutes,
  extractArticleToc,
  isPublishedArticle,
  validateArticleFrontmatter,
} from "@/lib/article-utils";

export * from "@/lib/article-utils";

const DEFAULT_ARTICLES_DIR = path.resolve(process.cwd(), "content", "articles");

export function parseMdxArticleSource(rawContent: string, filename: string): Article {
  const fallbackSlug = filename.replace(/\.mdx?$/i, "");
  const parsed = matter(rawContent);
  const frontmatter = validateArticleFrontmatter(
    parsed.data as Record<string, unknown>,
    fallbackSlug,
    filename
  );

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
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const entries = fs
    .readdirSync(dirPath)
    .filter((entry) => /\.mdx?$/i.test(entry) && !entry.startsWith("_"))
    .sort();

  const seenSlugs = new Set<string>();
  const loaded: Article[] = [];

  for (const filename of entries) {
    const fullPath = path.join(dirPath, filename);
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) {
      continue;
    }

    const raw = fs.readFileSync(fullPath, "utf-8");
    const article = parseMdxArticleSource(raw, filename);

    if (seenSlugs.has(article.slug)) {
      throw new Error(`Duplicate article slug "${article.slug}" detected in ${filename}.`);
    }
    seenSlugs.add(article.slug);
    loaded.push(article);
  }

  return loaded.sort((a, b) => compareArticleDatesDesc(a.publishedAt, b.publishedAt));
}

export function getPublishedArticlesFromDirectory(dirPath = DEFAULT_ARTICLES_DIR): Article[] {
  return loadAllArticlesFromDirectory(dirPath).filter(isPublishedArticle);
}
