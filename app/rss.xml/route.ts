import { getContentRepository } from "@/lib/content-repository";
import { buildRssXml } from "@/lib/feeds";
import { normalizeSiteUrl, resolveSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export async function GET() {
  const repository = await getContentRepository();
  const [siteProfile, articles] = await Promise.all([
    repository.getSiteProfile(),
    repository.getPublishedArticles(),
  ]);

  const xml = buildRssXml(articles, {
    siteUrl: normalizeSiteUrl(siteProfile?.siteUrl || resolveSiteUrl()),
    siteName: siteProfile?.siteName || "Yatish",
    authorName: siteProfile?.name || "Yatish Gurrala",
    description:
      siteProfile?.description ||
      "Essays and practical notes on software engineering, AI, product building, entrepreneurship, career growth, and human behavior.",
  });

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
