import Link from "next/link";

import { ArticlesExplorer } from "@/components/articles/articles-explorer";
import { NewsletterSection } from "@/components/newsletter/newsletter-section";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContentRepository } from "@/lib/content-repository";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  const repository = await getContentRepository();
  const siteProfile = await repository.getSiteProfile();

  return buildMetadata(
    {
      title: "Articles | Essays on Engineering, Products, Growth & Life — Yatish",
      description:
        "Original essays and builder notes by Yatish Gurrala across software engineering & AI, product building, entrepreneurship & growth, career growth, and life & human behavior.",
      path: "/articles",
      includeFeedLinks: true,
    },
    siteProfile || undefined
  );
}

export default async function ArticlesPage() {
  const repository = await getContentRepository();
  const articles = await repository.getPublishedArticles();

  return (
    <section className="section-space">
      <div className="page-shell space-y-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Articles"
            title="Writing on software, products, growth, and life"
            description="Long-form essays, engineering notes, and founder lessons published canonically on yatish.io across technology, business, career, and human behavior."
          />

          {articles.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/rss.xml"
                className="mono-label rounded-full border border-neutral-200/80 px-3.5 py-2 text-xs text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-white/15 dark:text-neutral-300 dark:hover:text-white"
              >
                RSS 2.0
              </Link>
              <Link
                href="/feed.json"
                className="mono-label rounded-full border border-neutral-200/80 px-3.5 py-2 text-xs text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-white/15 dark:text-neutral-300 dark:hover:text-white"
              >
                JSON Feed
              </Link>
            </div>
          ) : null}
        </div>

        <ArticlesExplorer articles={articles} />

        <NewsletterSection placement="articles_directory" />
      </div>
    </section>
  );
}
