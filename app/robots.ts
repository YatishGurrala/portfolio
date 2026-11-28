import type { MetadataRoute } from "next";
import { getContentRepository } from "@/lib/content-repository";
import { buildAbsoluteUrl, resolveSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const repository = await getContentRepository();
  const siteConfig = await repository.getSiteProfile();
  const siteUrl = siteConfig?.siteUrl || resolveSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: buildAbsoluteUrl("/sitemap.xml", siteUrl),
  };
}
