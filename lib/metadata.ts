import type { Metadata } from "next";

import { siteConfig } from "@/data/site";
import { buildAbsoluteUrl, normalizeSiteUrl, resolveSiteUrl } from "@/lib/site-url";

interface MetadataOptions {
  title: string;
  description: string;
  path?: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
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
    image = "/opengraph-image",
    imageWidth = 1200,
    imageHeight = 630,
  }: MetadataOptions,
  siteProfile?: SiteProfile
): Metadata {
  const siteUrl = normalizeSiteUrl(siteProfile?.siteUrl || resolveSiteUrl());
  const siteName = siteProfile?.siteName || siteConfig.siteName;
  const canonical = buildAbsoluteUrl(path, siteUrl);
  const imageUrl = buildAbsoluteUrl(image, siteUrl);

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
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
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
