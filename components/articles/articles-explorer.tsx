"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import { contentPillars, getCategoryAccent } from "@/data/categories";
import type { Article } from "@/data/types";
import { formatArticleDisplayDate } from "@/lib/article-dates";
import {
  filterArticles,
  getArticleHref,
  getAvailableArticleCategories,
  getAvailableArticleTags,
} from "@/lib/article-utils";

interface ArticlesExplorerProps {
  articles: Article[];
}

export function ArticlesExplorer({ articles }: ArticlesExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const categories = useMemo(() => getAvailableArticleCategories(articles), [articles]);
  const tags = useMemo(() => getAvailableArticleTags(articles), [articles]);
  const filtered = useMemo(
    () =>
      filterArticles(articles, {
        category: selectedCategory,
        tag: selectedTag,
      }),
    [articles, selectedCategory, selectedTag]
  );

  if (articles.length === 0) {
    return (
      <div className="space-y-10">
        <div className="surface p-8 sm:p-10">
          <div className="max-w-2xl space-y-4">
            <p className="eyebrow">Publishing hub</p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Long-form writing across five core themes
            </h2>
            <p className="text-sm leading-7 text-neutral-600 sm:text-base dark:text-neutral-300">
              New essays and builder notes are being prepared and reviewed before publication.
              Every published piece will live canonically on yatish.io and syndicate to RSS,
              JSON Feed, LinkedIn, X, and Substack.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ButtonLink href="https://www.linkedin.com/in/yatish-g/" external variant="secondary">
                Follow on LinkedIn ↗
              </ButtonLink>
              <Link
                href="/rss.xml"
                className="mono-label rounded-full border border-neutral-200/80 px-4 py-2.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-white/15 dark:text-neutral-300 dark:hover:text-white"
              >
                RSS Feed
              </Link>
              <Link
                href="/feed.json"
                className="mono-label rounded-full border border-neutral-200/80 px-4 py-2.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-white/15 dark:text-neutral-300 dark:hover:text-white"
              >
                JSON Feed
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <p className="eyebrow">Content pillars</p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {contentPillars.map((pillar) => (
              <article key={pillar.slug} className="grid-card space-y-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: pillar.accent }}
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-semibold tracking-tight">{pillar.name}</h3>
                </div>
                <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Category & Tag Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setSelectedTag("All");
                }}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200/80 bg-white/80 text-neutral-700 hover:border-neutral-400 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-white/25"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by tag">
            <span className="mono-label mr-1 text-[11px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
              Tags
            </span>
            <button
              type="button"
              onClick={() => setSelectedTag("All")}
              aria-pressed={selectedTag === "All"}
              className={`mono-label rounded-full border px-3 py-1 text-[11px] transition-colors ${
                selectedTag === "All"
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                  : "border-neutral-200/80 text-neutral-600 hover:border-neutral-400 dark:border-white/10 dark:text-neutral-300"
              }`}
            >
              All
            </button>
            {tags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  aria-pressed={active}
                  className={`mono-label rounded-full border px-3 py-1 text-[11px] transition-colors ${
                    active
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-200/80 text-neutral-600 hover:border-neutral-400 dark:border-white/10 dark:text-neutral-300"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="surface p-10 text-center space-y-3">
          <p className="text-base font-medium text-neutral-900 dark:text-white">
            No articles match this filter yet.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedTag("All");
            }}
            className="text-sm font-medium underline decoration-neutral-400 underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => {
            const href = getArticleHref(article);
            const isExternal = article.articleType === "external";
            const accent = getCategoryAccent(article.category);

            return (
              <article key={article.slug} className="grid-card flex h-full flex-col gap-5">
                {article.coverImage ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900">
                    <Image
                      src={article.coverImage}
                      alt={article.coverAlt || `${article.title} cover image`}
                      fill
                      sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 px-2.5 py-0.5 font-medium text-neutral-700 dark:border-white/10 dark:text-neutral-200">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: accent }}
                        aria-hidden="true"
                      />
                      {article.category}
                    </span>
                    {isExternal ? (
                      <span className="mono-label text-[11px]">{article.platform} ↗</span>
                    ) : null}
                  </div>

                  <h2 className="article-heading-balance text-xl font-semibold tracking-tight sm:text-2xl">
                    {isExternal ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline decoration-neutral-400 underline-offset-4"
                      >
                        {article.title}
                      </a>
                    ) : (
                      <Link
                        href={href}
                        className="hover:underline decoration-neutral-400 underline-offset-4"
                      >
                        {article.title}
                      </Link>
                    )}
                  </h2>

                  <p className="article-body-pretty text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                    {article.description}
                  </p>

                  <div className="mono-label flex flex-wrap items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <time dateTime={article.publishedAt}>
                      {formatArticleDisplayDate(article.publishedAt, "short")}
                    </time>
                    {article.readingTimeMinutes ? (
                      <>
                        <span>·</span>
                        <span>{article.readingTimeMinutes} min read</span>
                      </>
                    ) : null}
                  </div>

                  {article.tags.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5 pt-1 text-xs text-neutral-600 dark:text-neutral-300">
                      {article.tags.slice(0, 4).map((tag) => (
                        <li
                          key={tag}
                          className="mono-label rounded-full border border-neutral-200/80 px-2.5 py-0.5 text-[11px] dark:border-white/10"
                        >
                          #{tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="mt-auto pt-2">
                  <ButtonLink href={href} external={isExternal} variant="secondary">
                    {isExternal ? `Read on ${article.platform} ↗` : "Read Article →"}
                  </ButtonLink>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
