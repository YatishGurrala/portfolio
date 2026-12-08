/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { contentPillarNames } from "../data/categories";
import { resolveNewsletterConfig } from "../data/newsletter";
import { products } from "../data/products";
import type { Article } from "../data/types";
import {
  appendReferralParams,
  EventDeduplicator,
  isVercelAnalyticsEnabled,
  isVercelSpeedInsightsEnabled,
  sanitizeAnalyticsProperties,
} from "./analytics";
import {
  compareArticleDatesDesc,
  formatArticleDisplayDate,
  isFutureCalendarDate,
  normalizeCalendarDate,
  parseArticleDate,
  toIsoUtcTimestamp,
  toRfc822Date,
} from "./article-dates";
import {
  canPreviewDraftArticles,
  extractArticleToc,
  filterArticles,
  getArticleForLocalPreview,
  getAvailableArticleCategories,
  getAvailableArticleTags,
  getPublishedArticlesFromDirectory,
  isPublishedNativeArticle,
  loadAllArticlesFromDirectory,
  mergePublishedArticles,
  parseMdxArticleSource,
  resolveAdjacentNativeArticles,
  resolveArticleCanonicalUrl,
  resolveRelatedArticles,
  resolveRelatedProducts,
  validateArticleFrontmatter,
} from "./articles";
import { buildJsonFeed, buildRssXml, escapeXml } from "./feeds";
import { parseStrictFrontmatter } from "./frontmatter";

// Mock 'server-only' for Node CJS/tsx test runtime
const serverOnlyPath = require.resolve("server-only");
require.cache[serverOnlyPath] = {
  id: serverOnlyPath,
  filename: serverOnlyPath,
  loaded: true,
  exports: {},
  parent: null,
  children: [],
} as any;

function createTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

const sampleSiteContext = {
  siteUrl: "https://yatish.io",
  siteName: "Yatish",
  authorName: "Yatish Gurrala",
  description: "Personal website and writing hub of Yatish Gurrala.",
};

test("Phase 3B — Content, Audience Growth & Distribution Regression Suite", async (suite) => {
  await suite.test("1. Frontmatter validation enforces required fields, safe URLs, and valid status", () => {
    const valid = validateArticleFrontmatter(
      {
        title: "Shipping Calm Software",
        slug: "shipping-calm-software",
        description: "Practical notes on building durable products.",
        category: "Product Building",
        publishedAt: "2026-11-20",
        updatedAt: "2026-11-25",
        publicationStatus: "published",
        tags: ["Product Building", "SaaS"],
        relatedProductSlugs: ["citegpt"],
      },
      "fallback-slug"
    );

    assert.equal(valid.slug, "shipping-calm-software");
    assert.equal(valid.author, "Yatish Gurrala");
    assert.equal(valid.publishedAt, "2026-11-20");
    assert.equal(valid.updatedAt, "2026-11-25");
    assert.equal(valid.articleType, "native");

    // Missing title throws
    assert.throws(() =>
      validateArticleFrontmatter(
        {
          description: "Desc",
          category: "Product Building",
          publishedAt: "2026-11-20",
          publicationStatus: "draft",
        },
        "bad-slug"
      )
    );

    // Invalid slug throws
    assert.throws(() =>
      validateArticleFrontmatter(
        {
          title: "Test",
          slug: "Not Valid Slug!",
          description: "Desc",
          category: "Product Building",
          publishedAt: "2026-11-20",
          publicationStatus: "draft",
        },
        "fallback"
      )
    );

    // Invalid status throws
    assert.throws(() =>
      validateArticleFrontmatter(
        {
          title: "Test",
          description: "Desc",
          category: "Product Building",
          publishedAt: "2026-11-20",
          publicationStatus: "scheduled",
        },
        "test-slug"
      )
    );

    // Unsafe externalUrl throws
    assert.throws(() =>
      validateArticleFrontmatter(
        {
          title: "Test",
          description: "Desc",
          category: "Product Building",
          publishedAt: "2026-11-20",
          publicationStatus: "published",
          articleType: "external",
          externalUrl: "javascript:alert(1)",
          tags: ["AI"],
        },
        "test-slug"
      )
    );

    // Published native article with empty body throws
    assert.throws(() =>
      parseMdxArticleSource(
        `---\ntitle: "Empty"\ndescription: "Desc"\ncategory: "Product Building"\npublishedAt: "2026-11-20"\npublicationStatus: "published"\ntags: ["AI"]\n---\n\n   \n`,
        "empty.mdx"
      )
    );
  });

  await suite.test("2. Duplicate slug detection fails loudly across files and merged sources", () => {
    const dir = createTempDir("yatish-dup-slug-");
    try {
      const mdx = `---\ntitle: "First"\nslug: "shared-slug"\ndescription: "Desc"\ncategory: "Product Building"\npublishedAt: "2026-11-20"\npublicationStatus: "draft"\ntags: ["AI"]\n---\n\nBody text.\n`;
      fs.writeFileSync(path.join(dir, "a.mdx"), mdx, "utf-8");
      fs.writeFileSync(path.join(dir, "b.mdx"), mdx, "utf-8");

      assert.throws(() => loadAllArticlesFromDirectory(dir), /Duplicate article slug/i);

      const publishedOne = parseMdxArticleSource(
        mdx.replace('publicationStatus: "draft"', 'publicationStatus: "published"'),
        "a.mdx"
      );
      assert.throws(
        () => mergePublishedArticles([publishedOne], [publishedOne]),
        /Duplicate published article slug/i
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  await suite.test("3. Draft, archived, and future-scheduled articles are excluded from public routes, feeds, and repository", async () => {
    const dir = createTempDir("yatish-drafts-");
    try {
      fs.writeFileSync(
        path.join(dir, "draft-one.mdx"),
        `---\ntitle: "Secret Draft"\ndescription: "Not approved"\ncategory: "Product Building"\npublishedAt: "2026-11-20"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\n## Draft Heading\n\nWork in progress.\n`,
        "utf-8"
      );
      fs.writeFileSync(
        path.join(dir, "archived-one.mdx"),
        `---\ntitle: "Old Archived"\ndescription: "Archived"\ncategory: "Product Building"\npublishedAt: "2026-10-01"\npublicationStatus: "archived"\ntags: ["Old"]\n---\n\nArchived text.\n`,
        "utf-8"
      );
      fs.writeFileSync(
        path.join(dir, "scheduled-future.mdx"),
        `---\ntitle: "Future Scheduled"\ndescription: "Should stay hidden until release date"\ncategory: "Product Building"\npublishedAt: "2099-01-15"\npublicationStatus: "published"\ntags: ["Future"]\n---\n\n## Upcoming\n\nNot yet live.\n`,
        "utf-8"
      );
      fs.writeFileSync(
        path.join(dir, "live-one.mdx"),
        `---\ntitle: "Approved Live Essay"\ndescription: "Public essay"\ncategory: "Life, Mind & Human Behavior"\npublishedAt: "2026-11-25"\npublicationStatus: "published"\ntags: ["Systems", "Discipline"]\n---\n\n## First Section\n\nReal approved content with enough words to compute reading time.\n`,
        "utf-8"
      );

      const all = loadAllArticlesFromDirectory(dir);
      assert.equal(all.length, 4);

      const published = getPublishedArticlesFromDirectory(dir, "2026-11-29");
      assert.deepEqual(
        published.map((a) => a.slug),
        ["live-one"]
      );

      // Verify repository content/articles exposes only published articles (11) and zero drafts
      const staticAdapter = require("./adapters/static");
      const repoPublished = await staticAdapter.getPublishedArticles();
      assert.equal(repoPublished.length, 11);
      assert.ok(repoPublished.every((a: Article) => a.publicationStatus === "published"));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  await suite.test("4. Calendar publication date handling avoids timezone drift, detects future dates, and rejects invalid dates", () => {
    assert.deepEqual(parseArticleDate("2026-11-29"), { year: 2026, month: 11, day: 29 });
    assert.equal(normalizeCalendarDate("2026-11-29"), "2026-11-29");
    assert.equal(parseArticleDate("2026-02-30"), null);
    assert.equal(parseArticleDate("not-a-date"), null);

    assert.equal(isFutureCalendarDate("2026-12-01", "2026-11-29"), true);
    assert.equal(isFutureCalendarDate("2026-11-29", "2026-11-29"), false);
    assert.equal(isFutureCalendarDate("2026-11-28", "2026-11-29"), false);

    assert.equal(formatArticleDisplayDate("2026-11-29", "long"), "November 29, 2026");
    assert.equal(formatArticleDisplayDate("2026-11-29", "short"), "Nov 29, 2026");
    assert.equal(toIsoUtcTimestamp("2026-11-29"), "2026-11-29T00:00:00.000Z");
    assert.equal(toRfc822Date("2026-11-29"), "Sun, 29 Nov 2026 00:00:00 GMT");
    assert.ok(compareArticleDatesDesc("2026-11-29", "2026-11-20") < 0);
  });

  await suite.test("5. Category and tag filtering supports all 5 pillars plus extensible categories", () => {
    assert.deepEqual(contentPillarNames, [
      "Software Engineering & AI",
      "Product Building",
      "Entrepreneurship & Growth",
      "Career & Professional Growth",
      "Life, Mind & Human Behavior",
    ]);

    const fixture: Article[] = [
      parseMdxArticleSource(
        `---\ntitle: "AI Systems"\ndescription: "Eng"\ncategory: "Software Engineering & AI"\npublishedAt: "2026-11-28"\npublicationStatus: "published"\ntags: ["AI", "Architecture"]\n---\n\n## Intro\n\nText.\n`,
        "ai-systems.mdx"
      ),
      parseMdxArticleSource(
        `---\ntitle: "Habit Loops"\ndescription: "Mind"\ncategory: "Life, Mind & Human Behavior"\npublishedAt: "2026-11-24"\npublicationStatus: "published"\ntags: ["Discipline", "Systems"]\n---\n\n## Habits\n\nText.\n`,
        "habit-loops.mdx"
      ),
      parseMdxArticleSource(
        `---\ntitle: "Book Notes"\ndescription: "Custom"\ncategory: "Reading & Synthesis"\npublishedAt: "2026-11-20"\npublicationStatus: "published"\ntags: ["Books", "Systems"]\n---\n\n## Notes\n\nText.\n`,
        "book-notes.mdx"
      ),
    ];

    const categories = getAvailableArticleCategories(fixture);
    assert.ok(categories.includes("All"));
    assert.ok(categories.includes("Life, Mind & Human Behavior"));
    assert.ok(categories.includes("Reading & Synthesis"), "Custom categories must be extensible");

    const tags = getAvailableArticleTags(fixture);
    assert.equal(tags[0], "Systems");

    assert.deepEqual(
      filterArticles(fixture, { category: "Life, Mind & Human Behavior" }).map((a) => a.slug),
      ["habit-loops"]
    );
    assert.deepEqual(
      filterArticles(fixture, { tag: "systems" }).map((a) => a.slug),
      ["habit-loops", "book-notes"]
    );
    assert.deepEqual(
      filterArticles(fixture, { category: "Reading & Synthesis", tag: "Books" }).map((a) => a.slug),
      ["book-notes"]
    );

    const adjacent = resolveAdjacentNativeArticles("habit-loops", fixture);
    assert.equal(adjacent.next?.slug, "ai-systems");
    assert.equal(adjacent.previous?.slug, "book-notes");
  });

  await suite.test("6. Canonical URL behavior preserves yatish.io ownership and handles overrides & external links", () => {
    const nativeArticle = parseMdxArticleSource(
      `---\ntitle: "Native"\ndescription: "Desc"\ncategory: "Product Building"\npublishedAt: "2026-11-20"\npublicationStatus: "published"\ntags: ["AI"]\n---\n\nBody.\n`,
      "native-essay.mdx"
    );
    assert.equal(
      resolveArticleCanonicalUrl(nativeArticle, "https://yatish.io/"),
      "https://yatish.io/articles/native-essay"
    );

    const syndicatedWithOverride = parseMdxArticleSource(
      `---\ntitle: "Guest Post"\ndescription: "Desc"\ncategory: "Entrepreneurship & Growth"\npublishedAt: "2026-11-20"\npublicationStatus: "published"\ncanonicalUrl: "https://partner.example.com/guest-post"\ntags: ["Growth"]\n---\n\nBody.\n`,
      "guest-post.mdx"
    );
    assert.equal(
      resolveArticleCanonicalUrl(syndicatedWithOverride, "https://yatish.io"),
      "https://partner.example.com/guest-post"
    );

    const externalArticle = parseMdxArticleSource(
      `---\ntitle: "LinkedIn Post"\ndescription: "Desc"\narticleType: "external"\nplatform: "LinkedIn"\nexternalUrl: "https://www.linkedin.com/pulse/example-post"\ncategory: "Career & Professional Growth"\npublishedAt: "2026-11-20"\npublicationStatus: "published"\ntags: ["Career"]\n---\n`,
      "linkedin-post.mdx"
    );
    assert.equal(
      resolveArticleCanonicalUrl(externalArticle, "https://yatish.io"),
      "https://www.linkedin.com/pulse/example-post"
    );
    assert.equal(isPublishedNativeArticle(externalArticle), false);
  });

  await suite.test("7. RSS 2.0 XML escapes entities, uses absolute URLs, and excludes drafts & future posts", () => {
    const published = parseMdxArticleSource(
      `---\ntitle: "AI & Systems <2026>"\ndescription: "Notes on 'clarity' & \\"focus\\"."\ncategory: "Software Engineering & AI"\npublishedAt: "2026-11-20"\npublicationStatus: "published"\ntags: ["AI & ML", "Systems"]\n---\n\nBody text.\n`,
      "ai-and-systems.mdx"
    );
    const draft = parseMdxArticleSource(
      `---\ntitle: "Unpublished Secret"\ndescription: "Should never appear"\ncategory: "Product Building"\npublishedAt: "2026-11-20"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\nHidden.\n`,
      "unpublished-secret.mdx"
    );
    const futureScheduled = parseMdxArticleSource(
      `---\ntitle: "Future Release"\ndescription: "Not live yet"\ncategory: "Product Building"\npublishedAt: "2099-05-01"\npublicationStatus: "published"\ntags: ["Future"]\n---\n\nHidden.\n`,
      "future-release.mdx"
    );

    assert.equal(escapeXml(`A & <B> "C" 'D'`), "A &amp; &lt;B&gt; &quot;C&quot; &apos;D&apos;");

    const xml = buildRssXml([published, draft, futureScheduled], sampleSiteContext);
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(xml.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
    assert.ok(xml.includes('href="https://yatish.io/rss.xml"'));
    assert.ok(xml.includes("<title>AI &amp; Systems &lt;2026&gt;</title>"));
    assert.ok(xml.includes('<guid isPermaLink="true">https://yatish.io/articles/ai-and-systems</guid>'));
    assert.ok(xml.includes("<pubDate>Fri, 20 Nov 2026 00:00:00 GMT</pubDate>"));
    assert.ok(!xml.includes("Unpublished Secret"), "Draft must never appear in RSS XML");
    assert.ok(!xml.includes("Future Release"), "Future-scheduled article must never appear in RSS XML");
  });

  await suite.test("8. JSON Feed 1.1 includes stable IDs, content hash, related products, and excludes drafts & future posts", () => {
    const published = parseMdxArticleSource(
      `---\ntitle: "Grounded RAG in Production"\ndescription: "How CiteGPT keeps answers factual."\ncategory: "Software Engineering & AI"\npublishedAt: "2026-11-20"\nupdatedAt: "2026-11-25"\npublicationStatus: "published"\ntags: ["RAG", "PostgreSQL"]\nrelatedProductSlugs: ["citegpt", "nonexistent-product"]\nsyndicationTargets: ["LinkedIn", "X", "Substack"]\n---\n\n## Architecture\n\nDetails.\n`,
      "grounded-rag.mdx"
    );
    const draft = parseMdxArticleSource(
      `---\ntitle: "Hidden Draft"\ndescription: "Draft"\ncategory: "Product Building"\npublishedAt: "2026-11-20"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\nHidden.\n`,
      "hidden-draft.mdx"
    );
    const futureScheduled = parseMdxArticleSource(
      `---\ntitle: "Future Scheduled Post"\ndescription: "Future"\ncategory: "Product Building"\npublishedAt: "2099-05-01"\npublicationStatus: "published"\ntags: ["Future"]\n---\n\nFuture.\n`,
      "future-scheduled.mdx"
    );

    const feed = buildJsonFeed([published, draft, futureScheduled], sampleSiteContext, products);
    assert.equal(feed.version, "https://jsonfeed.org/version/1.1");
    assert.equal(feed.home_page_url, "https://yatish.io");
    assert.equal(feed.feed_url, "https://yatish.io/feed.json");
    assert.equal(feed.items.length, 1);

    const item = feed.items[0];
    assert.equal(item.id, "https://yatish.io/articles/grounded-rag");
    assert.equal(item.url, "https://yatish.io/articles/grounded-rag");
    assert.equal(item.date_published, "2026-11-20T00:00:00.000Z");
    assert.equal(item.date_modified, "2026-11-25T00:00:00.000Z");
    assert.equal(item._yatish.slug, "grounded-rag");
    assert.equal(item._yatish.category, "Software Engineering & AI");
    assert.equal(item._yatish.content_hash.length, 16);
    assert.deepEqual(item._yatish.syndication_targets, ["LinkedIn", "X", "Substack"]);

    // Related products resolve valid products and ignore invalid slugs
    assert.equal(item._yatish.related_products.length, 1);
    assert.equal(item._yatish.related_products[0].slug, "citegpt");
    assert.equal(item._yatish.related_products[0].url, "https://yatish.io/products/citegpt");
    assert.equal(item._yatish.related_products[0].live_url, "https://citegpt.xyz");

    const resolvedDirect = resolveRelatedProducts(published, products);
    assert.deepEqual(
      resolvedDirect.map((p) => p.slug),
      ["citegpt"]
    );
  });

  await suite.test("9. TOC extractor ignores headings inside fenced code blocks and deduplicates IDs", () => {
    const mdx = [
      "## Overview",
      "Intro paragraph.",
      "```markdown",
      "## Not A Heading Inside Code",
      "```",
      "### Details",
      "## Overview",
    ].join("\n");

    const toc = extractArticleToc(mdx);
    assert.deepEqual(toc, [
      { id: "overview", text: "Overview", level: 2 },
      { id: "details", text: "Details", level: 3 },
      { id: "overview-2", text: "Overview", level: 2 },
    ]);
  });

  await suite.test("10. Sitemap excludes drafts and external-only articles while preserving baseline routes", async () => {
    const sitemap = require("../app/sitemap").default;
    const entries = await sitemap();
    const urls = entries.map((e: { url: string }) => e.url);

    assert.equal(urls.length, 28);
    assert.ok(urls.some((u: string) => u.endsWith("/articles/ai-makes-building-easier")));
    assert.ok(urls.some((u: string) => u.endsWith("/articles/saas-metrics-before-trying-to-scale")));
    assert.ok(!urls.some((u: string) => u.includes("/articles/preview")));
    assert.ok(!urls.some((u: string) => u.endsWith("/store")));
  });

  await suite.test("11. Missing or invalid newsletter config disables section cleanly without inventing a URL", () => {
    const emptyConfig = resolveNewsletterConfig({});
    assert.equal(emptyConfig.enabled, false);
    assert.equal(emptyConfig.publicationUrl, undefined);

    const invalidConfig = resolveNewsletterConfig({
      NEXT_PUBLIC_NEWSLETTER_URL: "http://insecure.substack.com",
    });
    assert.equal(invalidConfig.enabled, false);
    assert.equal(invalidConfig.publicationUrl, undefined);

    const xssConfig = resolveNewsletterConfig({
      NEXT_PUBLIC_NEWSLETTER_URL: "javascript:alert(1)",
    });
    assert.equal(xssConfig.enabled, false);

    const validSubstack = resolveNewsletterConfig({
      NEXT_PUBLIC_NEWSLETTER_PROVIDER: "substack",
      NEXT_PUBLIC_NEWSLETTER_URL: "https://yatish.substack.com",
      NEXT_PUBLIC_NEWSLETTER_NAME: "Yatish Notes",
    });
    assert.equal(validSubstack.enabled, true);
    assert.equal(validSubstack.provider, "substack");
    assert.equal(validSubstack.publicationUrl, "https://yatish.substack.com/");
    assert.equal(validSubstack.ctaLabel, "Subscribe on Substack");

    const validKit = resolveNewsletterConfig({
      NEXT_PUBLIC_NEWSLETTER_PROVIDER: "kit",
      NEXT_PUBLIC_NEWSLETTER_URL: "https://yatish.kit.com/subscribe",
    });
    assert.equal(validKit.enabled, true);
    assert.equal(validKit.provider, "kit");
  });

  await suite.test("12. Analytics sanitization strips PII, enforces Pro 2-property limit, deduplicates, and preserves UTMs/fragments", () => {
    assert.equal(isVercelAnalyticsEnabled({}), false);
    assert.equal(isVercelSpeedInsightsEnabled({}), false);
    assert.equal(isVercelAnalyticsEnabled({ NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS: "true" }), true);
    assert.equal(
      isVercelSpeedInsightsEnabled({ NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS: "true" }),
      true
    );

    const safe = sanitizeAnalyticsProperties({
      email: "user@example.com",
      name: "Jane Doe",
      note: "reach me at test@example.com",
      product: "citegpt",
      placement: "card",
      extraThirdProp: "should-be-dropped",
    });
    assert.deepEqual(safe, {
      product: "citegpt",
      placement: "card",
    });

    const deduper = new EventDeduplicator(800);
    assert.equal(deduper.shouldEmitOnce("article_view:test"), true);
    assert.equal(deduper.shouldEmitOnce("article_view:test"), false);
    assert.equal(deduper.shouldEmitClick("click:citegpt", 1000), true);
    assert.equal(deduper.shouldEmitClick("click:citegpt", 1400), false);
    assert.equal(deduper.shouldEmitClick("click:citegpt", 1900), true);

    assert.equal(
      appendReferralParams("https://citegpt.xyz/pricing?plan=pro#faq", {
        campaign: "product_card",
      }),
      "https://citegpt.xyz/pricing?plan=pro&utm_source=yatish.io&utm_medium=referral&utm_campaign=product_card#faq"
    );
    assert.equal(
      appendReferralParams(
        "https://citegpt.xyz/?utm_source=existing&utm_medium=partner&ref=1#hero",
        { campaign: "product_card" }
      ),
      "https://citegpt.xyz/?utm_source=existing&utm_medium=partner&ref=1&utm_campaign=product_card#hero"
    );
    assert.equal(appendReferralParams("javascript:alert(1)"), undefined);
  });

  await suite.test("13. Existing routes and feed route handlers return valid responses in static mode", async () => {
    const rssGet = require("../app/rss.xml/route").GET;
    const rssRes: Response = await rssGet();
    assert.equal(rssRes.status, 200);
    assert.match(rssRes.headers.get("content-type") || "", /application\/rss\+xml/i);
    const rssBody = await rssRes.text();
    assert.ok(rssBody.includes('<rss version="2.0"'));
    assert.ok(rssBody.includes("ai-makes-building-easier"));
    assert.ok(rssBody.includes("saas-metrics-before-trying-to-scale"));

    const jsonGet = require("../app/feed.json/route").GET;
    const jsonRes: Response = await jsonGet();
    assert.equal(jsonRes.status, 200);
    assert.match(jsonRes.headers.get("content-type") || "", /application\/feed\+json/i);
    const jsonBody = await jsonRes.json();
    assert.equal(jsonBody.version, "https://jsonfeed.org/version/1.1");
    assert.equal(jsonBody.items.length, 11);
  });

  await suite.test("14. Local draft preview gate stays strictly closed in production and opens only under dev:drafts", () => {
    assert.equal(canPreviewDraftArticles({ NODE_ENV: "production", ENABLE_LOCAL_DRAFT_PREVIEW: "true" }), false);
    assert.equal(
      canPreviewDraftArticles({
        NODE_ENV: "development",
        VERCEL_ENV: "production",
        ENABLE_LOCAL_DRAFT_PREVIEW: "true",
      }),
      false
    );
    assert.equal(canPreviewDraftArticles({ NODE_ENV: "development" }), false);
    assert.equal(
      canPreviewDraftArticles({ NODE_ENV: "development", ENABLE_LOCAL_DRAFT_PREVIEW: "true" }),
      true
    );

    // Isolated draft fixture must never resolve in production env, and opens only in dev:drafts
    const draftDir = createTempDir("yatish-preview-gate-");
    try {
      fs.writeFileSync(
        path.join(draftDir, "preview-draft-fixture.mdx"),
        `---\ntitle: "Preview Draft"\ndescription: "Local only"\ncategory: "Product Building"\npublishedAt: "2026-11-29"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\n## Draft Body\n\nPreview content.\n`,
        "utf-8"
      );

      assert.equal(
        getArticleForLocalPreview("preview-draft-fixture", draftDir, {
          NODE_ENV: "production",
          ENABLE_LOCAL_DRAFT_PREVIEW: "true",
        }),
        null
      );

      const previewDraft = getArticleForLocalPreview("preview-draft-fixture", draftDir, {
        NODE_ENV: "development",
        ENABLE_LOCAL_DRAFT_PREVIEW: "true",
      });
      assert.ok(previewDraft);
      assert.equal(previewDraft.publicationStatus, "draft");
      assert.equal(previewDraft.slug, "preview-draft-fixture");
    } finally {
      fs.rmSync(draftDir, { recursive: true, force: true });
    }
  });

  await suite.test("15. Strict frontmatter parser handles escaping, dates, CRLF, and rejects malformed/dangerous YAML", () => {
    // Rejects dangerous YAML tags
    assert.throws(
      () =>
        parseStrictFrontmatter(
          `---\ntitle: !!js/function "function(){ return 1; }"\n---\nBody`
        ),
      /Unsupported YAML tag/i
    );
    assert.throws(
      () => parseStrictFrontmatter(`---\nitems: !!omap []\n---\nBody`),
      /Unsupported YAML tag/i
    );

    // Rejects malformed syntax, orphan list items, and unterminated array strings
    assert.throws(
      () => parseStrictFrontmatter(`---\n  - orphan-item\n---\nBody`),
      /Unexpected list item/i
    );
    assert.throws(
      () => parseStrictFrontmatter(`---\nnot a valid line\n---\nBody`),
      /Invalid frontmatter syntax/i
    );
    assert.throws(
      () => parseStrictFrontmatter(`---\ntags: ["unterminated]\n---\nBody`),
      /Unterminated string/i
    );

    // Handles BOM, CRLF, escaped quotes, colons, URLs with fragments, single quotes, empty arrays, and unquoted dates
    const complex = [
      "\uFEFF---",
      'title: "Hello: \\"Quoted\\" & #NotAComment" # trailing comment',
      "subtitle: 'It''s a single-quoted value'",
      "publishedAt: 2026-11-29",
      'canonicalUrl: "https://yatish.io/articles/test#section-1"',
      "relatedResourceSlugs: []",
      "tags:",
      '  - "Product Building"',
      "  - AI & ML",
      "---",
      "",
      "Body content here.",
    ].join("\r\n");

    const parsed = parseStrictFrontmatter(complex);
    assert.equal(parsed.data.title, 'Hello: "Quoted" & #NotAComment');
    assert.equal(parsed.data.subtitle, "It's a single-quoted value");
    assert.equal(parsed.data.publishedAt, "2026-11-29");
    assert.equal(parsed.data.canonicalUrl, "https://yatish.io/articles/test#section-1");
    assert.deepEqual(parsed.data.relatedResourceSlugs, []);
    assert.deepEqual(parsed.data.tags, ["Product Building", "AI & ML"]);
    assert.equal(parsed.content.trim(), "Body content here.");
  });

  await suite.test("16. Full published article lifecycle renders MDX, Shiki code blocks, TOC anchors, GFM tables, images, and related links using isolated fixtures", async () => {
    const fixtureMdx = [
      "---",
      'title: "Systems Over Motivation in Product Engineering"',
      'slug: "systems-over-motivation-fixture"',
      'description: "Isolated fixture validating full MDX rendering, code highlighting, TOC anchors, tables, images, and related links."',
      'category: "Life, Mind & Human Behavior"',
      'publishedAt: "2026-11-20"',
      'updatedAt: "2026-11-24"',
      'publicationStatus: "published"',
      'coverImage: "/images/projects/citegpt/showcase-trusted-answers.webp"',
      'coverAlt: "CiteGPT interface preview"',
      "tags:",
      '  - "Systems"',
      '  - "Product Building"',
      "relatedProductSlugs:",
      '  - "resumeloop-ai"',
      '  - "citegpt"',
      "syndicationTargets:",
      '  - "LinkedIn"',
      '  - "X"',
      '  - "Substack"',
      "---",
      "",
      "## Why Systems Beat Bursts",
      "",
      "Consistent shipping compounds faster than occasional bursts of intensity.",
      "",
      "> Discipline is choosing structure before energy fades.",
      "",
      "### Sample TypeScript Guard",
      "",
      "```ts",
      "export function shouldPublish(status: string, isFuture: boolean): boolean {",
      '  return status === "published" && !isFuture;',
      "}",
      "```",
      "",
      "| Pillar | Goal |",
      "| --- | --- |",
      "| Product Building | Validate before scaling |",
      "| Systems | Ship every week |",
      "",
      "![CiteGPT live assistant](/images/projects/citegpt/showcase-trusted-answers.webp)",
    ].join("\n");

    const article = parseMdxArticleSource(fixtureMdx, "systems-over-motivation-fixture.mdx");
    assert.equal(isPublishedNativeArticle(article, "2026-11-29"), true);
    assert.deepEqual(article.toc, [
      { id: "why-systems-beat-bursts", text: "Why Systems Beat Bursts", level: 2 },
      { id: "sample-typescript-guard", text: "Sample TypeScript Guard", level: 3 },
    ]);

    const { renderTrustedMdx } = await import("./mdx");
    const renderedElement = await renderTrustedMdx(article.mdxBody!);
    const html = renderToStaticMarkup(renderedElement as any);

    // Headings have matching TOC ids and tabindex="-1" for accessible anchor focus
    assert.ok(html.includes('id="why-systems-beat-bursts"'));
    assert.ok(html.includes('id="sample-typescript-guard"'));
    assert.ok(html.includes('tabindex="-1"'));
    // Shiki build-time dual-theme syntax highlighting tokens rendered
    assert.ok(html.includes('data-language="ts"'));
    assert.ok(html.includes("--shiki-light"));
    assert.ok(html.includes("--shiki-dark"));
    // GFM table, blockquote, and lazy-loaded image rendered
    assert.ok(html.includes("<table"));
    assert.ok(html.includes("<blockquote"));
    assert.ok(html.includes('src="/images/projects/citegpt/showcase-trusted-answers.webp"'));
    assert.ok(html.includes('loading="lazy"'));

    // Related products & articles resolution
    const relatedProducts = resolveRelatedProducts(article, products);
    assert.deepEqual(
      relatedProducts.map((p) => p.slug),
      ["resumeloop-ai", "citegpt"]
    );

    const secondArticle = parseMdxArticleSource(
      `---\ntitle: "Second Related"\ndescription: "Related"\ncategory: "Product Building"\npublishedAt: "2026-11-18"\npublicationStatus: "published"\ntags: ["Systems"]\n---\n\n## Intro\n\nBody.\n`,
      "second-related.mdx"
    );
    const relatedArticles = resolveRelatedArticles(article, [article, secondArticle]);
    assert.deepEqual(
      relatedArticles.map((a) => a.slug),
      ["second-related"]
    );

    // Feeds include the published fixture cleanly with content_hash & related_products
    const rss = buildRssXml([article], sampleSiteContext);
    assert.ok(rss.includes("https://yatish.io/articles/systems-over-motivation-fixture"));

    const jsonFeed = buildJsonFeed([article], sampleSiteContext, products);
    assert.equal(jsonFeed.items.length, 1);
    assert.equal(jsonFeed.items[0].id, "https://yatish.io/articles/systems-over-motivation-fixture");
    assert.equal(jsonFeed.items[0]._yatish.related_products.length, 2);
  });

  await suite.test("17. Telemetry flag helpers handle enabled, whitespace-padded, disabled, missing, and malformed values and keep direct process.env inlining", () => {
    const analyticsCases: { value: string | undefined; expected: boolean }[] = [
      { value: "true", expected: true },
      { value: "  true \n", expected: true },
      { value: "false", expected: false },
      { value: undefined, expected: false },
      { value: "", expected: false },
      { value: "   ", expected: false },
      { value: "TRUE", expected: false },
      { value: '"true"', expected: false },
      { value: "1", expected: false },
      { value: "yes", expected: false },
      { value: "trueish", expected: false },
    ];

    assert.equal(isVercelAnalyticsEnabled({}), false);
    assert.equal(isVercelSpeedInsightsEnabled({}), false);

    for (const { value, expected } of analyticsCases) {
      assert.equal(
        isVercelAnalyticsEnabled({ NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS: value }),
        expected,
        `Unexpected Web Analytics flag result for ${String(value)}`
      );
      assert.equal(
        isVercelSpeedInsightsEnabled({ NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS: value }),
        expected,
        `Unexpected Speed Insights flag result for ${String(value)}`
      );
    }

    // Regression guard: ensure lib/analytics.ts uses direct dot notation on process.env
    // rather than defaulting `env = process.env`, which breaks Next.js client bundle inlining.
    const analyticsSource = fs.readFileSync(path.resolve("./lib/analytics.ts"), "utf-8");
    assert.match(analyticsSource, /process\.env\.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS\b/);
    assert.match(analyticsSource, /process\.env\.NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS\b/);
    assert.doesNotMatch(analyticsSource, /=\s*process\.env/);
  });

  await suite.test("18. trackAnalyticsEvent respects flag state, deduplicates page-view and click events, and strips PII", () => {
    const { trackAnalyticsEvent } = require("./analytics-client");
    const originalWindow = (globalThis as any).window;
    const originalFlag = process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS;
    const capturedCalls: unknown[][] = [];

    try {
      (globalThis as any).window = {
        vam: "production",
        va: (...args: unknown[]) => capturedCalls.push(args),
      };

      // 1. Disabled by default (missing / false / malformed)
      delete process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS;
      assert.equal(
        trackAnalyticsEvent("article_view", { slug: "test-disabled" }, { onceKey: "disabled-case" }),
        false
      );
      process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS = "false";
      assert.equal(
        trackAnalyticsEvent("product_outbound_click", { product: "citegpt" }, { clickKey: "disabled-click" }),
        false
      );
      process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS = '"true"';
      assert.equal(
        trackAnalyticsEvent("store_item_view", { slug: "kit" }, { onceKey: "malformed-case" }),
        false
      );
      assert.equal(capturedCalls.length, 0);

      // 2. Enabled ("true" and whitespace-padded " true ")
      process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS = " true ";
      assert.equal(
        trackAnalyticsEvent(
          "article_view",
          {
            slug: "systems-article",
            category: "Product Building",
            email: "secret@example.com",
            extra: "dropped-over-pro-limit",
          },
          { onceKey: "view-1" }
        ),
        true
      );
      // Duplicate page view with same onceKey is blocked
      assert.equal(
        trackAnalyticsEvent(
          "article_view",
          { slug: "systems-article", category: "Product Building" },
          { onceKey: "view-1" }
        ),
        false
      );

      // Custom outbound click event fires and deduplicates rapid repeat clicks
      assert.equal(
        trackAnalyticsEvent(
          "product_outbound_click",
          { product: "citegpt", placement: "card", name: "User" },
          { clickKey: "click-citegpt-1" }
        ),
        true
      );
      assert.equal(
        trackAnalyticsEvent(
          "product_outbound_click",
          { product: "citegpt", placement: "card" },
          { clickKey: "click-citegpt-1" }
        ),
        false
      );

      assert.equal(capturedCalls.length, 2);
      assert.deepEqual(capturedCalls[0], [
        "event",
        {
          name: "article_view",
          data: { slug: "systems-article", category: "Product Building" },
          options: undefined,
        },
      ]);
      assert.deepEqual(capturedCalls[1], [
        "event",
        {
          name: "product_outbound_click",
          data: { product: "citegpt", placement: "card" },
          options: undefined,
        },
      ]);
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as any).window;
      } else {
        (globalThis as any).window = originalWindow;
      }
      if (originalFlag === undefined) {
        delete process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS;
      } else {
        process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS = originalFlag;
      }
    }
  });
});
