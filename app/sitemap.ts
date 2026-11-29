import type { MetadataRoute } from "next";

import { isPublishedNativeArticle, resolveArticleCanonicalUrl } from "@/lib/articles";
import { getContentRepository } from "@/lib/content-repository";
import { buildAbsoluteUrl, normalizeSiteUrl, resolveSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repository = await getContentRepository();
  const [siteProfile, projects, products, storeItems, articles] = await Promise.all([
    repository.getSiteProfile(),
    repository.getPublishedProjects(),
    repository.getPublishedProducts(),
    repository.getPublishedStoreItems(),
    repository.getPublishedArticles(),
  ]);
  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl || resolveSiteUrl());

  // Preserve all baseline routes plus /products; include /store only when genuinely purchasable
  // items exist, and include only indexable published native articles whose canonical belongs to yatish.io.
  const staticRoutes = [
    "/",
    "/products",
    ...(storeItems.length > 0 ? ["/store"] : []),
    "/projects",
    "/services",
    "/about",
    "/articles",
    "/contact",
  ];

  const indexableNativeArticles = articles.filter((article) => {
    if (!isPublishedNativeArticle(article)) {
      return false;
    }
    const ownUrl = buildAbsoluteUrl(`/articles/${article.slug}`, siteUrl);
    return resolveArticleCanonicalUrl(article, siteUrl) === ownUrl;
  });

  return [
    ...staticRoutes.map((route) => ({
      url: buildAbsoluteUrl(route, siteUrl),
      lastModified: new Date(),
    })),
    ...products.map((product) => ({
      url: buildAbsoluteUrl(`/products/${product.slug}`, siteUrl),
      lastModified: new Date(),
    })),
    ...storeItems.map((item) => ({
      url: buildAbsoluteUrl(`/store/${item.slug}`, siteUrl),
      lastModified: new Date(),
    })),
    ...projects.map((project) => ({
      url: buildAbsoluteUrl(project.caseStudyUrl, siteUrl),
      lastModified: new Date(),
    })),
    ...indexableNativeArticles.map((article) => ({
      url: buildAbsoluteUrl(`/articles/${article.slug}`, siteUrl),
      lastModified: new Date(article.updatedAt || article.publishedAt),
    })),
  ];
}
