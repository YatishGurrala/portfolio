import { getContentRepository } from "@/lib/content-repository";
import { buildJsonFeed } from "@/lib/feeds";
import { normalizeSiteUrl, resolveSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export async function GET() {
  const repository = await getContentRepository();
  const [siteProfile, articles, products] = await Promise.all([
    repository.getSiteProfile(),
    repository.getPublishedArticles(),
    repository.getPublishedProducts(),
  ]);

  const feed = buildJsonFeed(
    articles,
    {
      siteUrl: normalizeSiteUrl(siteProfile?.siteUrl || resolveSiteUrl()),
      siteName: siteProfile?.siteName || "Yatish",
      authorName: siteProfile?.name || "Yatish Gurrala",
      description:
        siteProfile?.description ||
        "Essays and practical notes on software engineering, AI, product building, entrepreneurship, career growth, and human behavior.",
    },
    products
  );

  return new Response(JSON.stringify(feed, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
