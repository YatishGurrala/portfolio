import type { MetadataRoute } from "next";

import { getContentRepository } from "@/lib/content-repository";
import { buildAbsoluteUrl, resolveSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repository = await getContentRepository();
  const [siteProfile, projects, products, storeItems] = await Promise.all([
    repository.getSiteProfile(),
    repository.getPublishedProjects(),
    repository.getPublishedProducts(),
    repository.getPublishedStoreItems(),
  ]);
  const siteUrl = siteProfile?.siteUrl || resolveSiteUrl();

  // Include all preserved primary routes plus /products; include /store only when genuinely purchasable items exist,
  // excluding drafts, unpublished items, empty placeholder detail pages, and transactional routes.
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
  ];
}
