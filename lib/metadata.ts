import type { Metadata } from "next";

import { siteConfig } from "@/data/site";
import { buildAbsoluteUrl, normalizeSiteUrl, resolveSiteUrl } from "@/lib/site-url";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

export interface MetadataOptions {
  title: string;
  description: string;
  path?: string;
  canonicalOverride?: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  openGraphType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  robots?: Metadata["robots"];
  includeFeedLinks?: boolean;
}

interface SiteProfile {
  siteUrl: string;
  siteName: string;
}

export function buildMetadata(
  {
    title,
    description,
    path = "/",
    canonicalOverride,
    image = "/opengraph-image",
    imageWidth = 1200,
    imageHeight = 630,
    openGraphType = "website",
    publishedTime,
    modifiedTime,
    authors,
    tags,
    robots,
    includeFeedLinks = false,
  }: MetadataOptions,
  siteProfile?: SiteProfile
): Metadata {
  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl || resolveSiteUrl());
  const siteName = siteProfile?.siteName || siteConfig.siteName;
  const defaultCanonical = buildAbsoluteUrl(path, siteUrl);
  const safeOverride = canonicalOverride ? sanitizeExternalHttpsUrl(canonicalOverride) : undefined;
  const canonical = safeOverride || defaultCanonical;
  const imageUrl = buildAbsoluteUrl(image, siteUrl);

  const openGraphBase = {
    title,
    description,
    url: canonical,
    siteName,
    images: [
      {
        url: imageUrl,
        width: imageWidth,
        height: imageHeight,
        type: "image/png",
        alt: title,
      },
    ],
  };

  const openGraph: Metadata["openGraph"] =
    openGraphType === "article"
      ? {
          ...openGraphBase,
          type: "article",
          ...(publishedTime ? { publishedTime } : {}),
          ...(modifiedTime ? { modifiedTime } : {}),
          ...(authors && authors.length > 0 ? { authors } : {}),
          ...(tags && tags.length > 0 ? { tags } : {}),
        }
      : {
          ...openGraphBase,
          type: "website",
        };

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    ...(robots ? { robots } : {}),
    alternates: {
      canonical,
      ...(includeFeedLinks
        ? {
            types: {
              "application/rss+xml": [
                {
                  url: buildAbsoluteUrl("/rss.xml", siteUrl),
                  title: `${siteName} RSS Feed`,
                },
              ],
              "application/feed+json": [
                {
                  url: buildAbsoluteUrl("/feed.json", siteUrl),
                  title: `${siteName} JSON Feed`,
                },
              ],
            },
          }
        : {}),
    },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
