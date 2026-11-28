import type { MetadataRoute } from "next";

import { getContentRepository } from "@/lib/content-repository";
import { buildAbsoluteUrl, resolveSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repository = await getContentRepository();
  const [siteProfile, projects] = await Promise.all([
    repository.getSiteProfile(),
    repository.getPublishedProjects(),
  ]);
  const siteUrl = siteProfile?.siteUrl || resolveSiteUrl();
  const staticRoutes = ["/", "/projects", "/services", "/about", "/articles", "/contact"];

  return [
    ...staticRoutes.map((route) => ({
      url: buildAbsoluteUrl(route, siteUrl),
      lastModified: new Date(),
    })),
    ...projects.map((project) => ({
      url: buildAbsoluteUrl(project.caseStudyUrl, siteUrl),
      lastModified: new Date(),
    })),
  ];
}
