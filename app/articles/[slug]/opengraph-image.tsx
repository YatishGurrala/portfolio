import { notFound } from "next/navigation";

import { getCategoryAccent } from "@/data/categories";
import { isPublishedNativeArticle } from "@/lib/articles";
import { getContentRepository } from "@/lib/content-repository";
import { OG_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const articles = await repository.getPublishedArticles();
  return articles
    .filter((article) => isPublishedNativeArticle(article))
    .map((article) => ({ slug: article.slug }));
}

export default async function ArticleOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const article = await repository.getArticleBySlug(slug);

  // Never expose draft, archived, or non-native articles via OG image routes
  if (!article || !isPublishedNativeArticle(article)) {
    notFound();
  }

  return renderOgImage({
    eyebrow: article.category,
    title: article.title,
    subtitle: article.description,
    badge: article.readingTimeMinutes ? `${article.readingTimeMinutes} min read` : "Article",
    accent: getCategoryAccent(article.category),
    footerLabel: `yatish.io/articles/${article.slug}`,
  });
}
