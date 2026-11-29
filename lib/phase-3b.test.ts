/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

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
  normalizeCalendarDate,
  parseArticleDate,
  toIsoUtcTimestamp,
  toRfc822Date,
} from "./article-dates";
import {
  extractArticleToc,
  filterArticles,
  getAvailableArticleCategories,
  getAvailableArticleTags,
  getPublishedArticlesFromDirectory,
  isPublishedNativeArticle,
  loadAllArticlesFromDirectory,
  mergePublishedArticles,
  parseMdxArticleSource,
  resolveAdjacentNativeArticles,
  resolveArticleCanonicalUrl,
  resolveRelatedProducts,
  validateArticleFrontmatter,
} from "./articles";
import { buildJsonFeed, buildRssXml, escapeXml } from "./feeds";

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
        publishedAt: "2026-12-01",
        updatedAt: "2026-12-03",
        publicationStatus: "published",
        tags: ["Product Building", "SaaS"],
        relatedProductSlugs: ["citegpt"],
      },
      "fallback-slug"
    );

    assert.equal(valid.slug, "shipping-calm-software");
    assert.equal(valid.author, "Yatish Gurrala");
    assert.equal(valid.publishedAt, "2026-12-01");
    assert.equal(valid.updatedAt, "2026-12-03");
    assert.equal(valid.articleType, "native");

    // Missing title throws
    assert.throws(() =>
      validateArticleFrontmatter(
        {
          description: "Desc",
          category: "Product Building",
          publishedAt: "2026-12-01",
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
          publishedAt: "2026-12-01",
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
          publishedAt: "2026-12-01",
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
          publishedAt: "2026-12-01",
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
        `---\ntitle: "Empty"\ndescription: "Desc"\ncategory: "Product Building"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ntags: ["AI"]\n---\n\n   \n`,
        "empty.mdx"
      )
    );
  });

  await suite.test("2. Duplicate slug detection fails loudly across files and merged sources", () => {
    const dir = createTempDir("yatish-dup-slug-");
    try {
      const mdx = `---\ntitle: "First"\nslug: "shared-slug"\ndescription: "Desc"\ncategory: "Product Building"\npublishedAt: "2026-12-01"\npublicationStatus: "draft"\ntags: ["AI"]\n---\n\nBody text.\n`;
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

  await suite.test("3. Draft and archived articles are excluded from public routes, feeds, and repository", async () => {
    const dir = createTempDir("yatish-drafts-");
    try {
      fs.writeFileSync(
        path.join(dir, "draft-one.mdx"),
        `---\ntitle: "Secret Draft"\ndescription: "Not approved"\ncategory: "Product Building"\npublishedAt: "2026-12-02"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\n## Draft Heading\n\nWork in progress.\n`,
        "utf-8"
      );
      fs.writeFileSync(
        path.join(dir, "archived-one.mdx"),
        `---\ntitle: "Old Archived"\ndescription: "Archived"\ncategory: "Product Building"\npublishedAt: "2026-11-01"\npublicationStatus: "archived"\ntags: ["Old"]\n---\n\nArchived text.\n`,
        "utf-8"
      );
      fs.writeFileSync(
        path.join(dir, "live-one.mdx"),
        `---\ntitle: "Approved Live Essay"\ndescription: "Public essay"\ncategory: "Life, Mind & Human Behavior"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ntags: ["Systems", "Discipline"]\n---\n\n## First Section\n\nReal approved content with enough words to compute reading time.\n`,
        "utf-8"
      );

      const all = loadAllArticlesFromDirectory(dir);
      assert.equal(all.length, 3);

      const published = getPublishedArticlesFromDirectory(dir);
      assert.deepEqual(
        published.map((a) => a.slug),
        ["live-one"]
      );

      // Verify repository content/articles currently exposes zero unapproved published articles
      const staticAdapter = require("./adapters/static");
      const repoPublished = await staticAdapter.getPublishedArticles();
      assert.equal(repoPublished.length, 0);
      assert.equal(await staticAdapter.getArticleBySlug("ai-makes-building-easier"), null);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  await suite.test("4. Calendar publication date handling avoids timezone drift and rejects invalid dates", () => {
    assert.deepEqual(parseArticleDate("2026-11-29"), { year: 2026, month: 11, day: 29 });
    assert.equal(normalizeCalendarDate("2026-11-29"), "2026-11-29");
    assert.equal(parseArticleDate("2026-02-30"), null);
    assert.equal(parseArticleDate("not-a-date"), null);

    assert.equal(formatArticleDisplayDate("2026-11-29", "long"), "November 29, 2026");
    assert.equal(formatArticleDisplayDate("2026-11-29", "short"), "Nov 29, 2026");
    assert.equal(toIsoUtcTimestamp("2026-11-29"), "2026-11-29T00:00:00.000Z");
    assert.equal(toRfc822Date("2026-11-29"), "Sun, 29 Nov 2026 00:00:00 GMT");
    assert.ok(compareArticleDatesDesc("2026-12-05", "2026-11-29") < 0);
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
        `---\ntitle: "AI Systems"\ndescription: "Eng"\ncategory: "Software Engineering & AI"\npublishedAt: "2026-12-03"\npublicationStatus: "published"\ntags: ["AI", "Architecture"]\n---\n\n## Intro\n\nText.\n`,
        "ai-systems.mdx"
      ),
      parseMdxArticleSource(
        `---\ntitle: "Habit Loops"\ndescription: "Mind"\ncategory: "Life, Mind & Human Behavior"\npublishedAt: "2026-12-02"\npublicationStatus: "published"\ntags: ["Discipline", "Systems"]\n---\n\n## Habits\n\nText.\n`,
        "habit-loops.mdx"
      ),
      parseMdxArticleSource(
        `---\ntitle: "Book Notes"\ndescription: "Custom"\ncategory: "Reading & Synthesis"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ntags: ["Books", "Systems"]\n---\n\n## Notes\n\nText.\n`,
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
      `---\ntitle: "Native"\ndescription: "Desc"\ncategory: "Product Building"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ntags: ["AI"]\n---\n\nBody.\n`,
      "native-essay.mdx"
    );
    assert.equal(
      resolveArticleCanonicalUrl(nativeArticle, "https://yatish.io/"),
      "https://yatish.io/articles/native-essay"
    );

    const syndicatedWithOverride = parseMdxArticleSource(
      `---\ntitle: "Guest Post"\ndescription: "Desc"\ncategory: "Entrepreneurship & Growth"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ncanonicalUrl: "https://partner.example.com/guest-post"\ntags: ["Growth"]\n---\n\nBody.\n`,
      "guest-post.mdx"
    );
    assert.equal(
      resolveArticleCanonicalUrl(syndicatedWithOverride, "https://yatish.io"),
      "https://partner.example.com/guest-post"
    );

    const externalArticle = parseMdxArticleSource(
      `---\ntitle: "LinkedIn Post"\ndescription: "Desc"\narticleType: "external"\nplatform: "LinkedIn"\nexternalUrl: "https://www.linkedin.com/pulse/example-post"\ncategory: "Career & Professional Growth"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ntags: ["Career"]\n---\n`,
      "linkedin-post.mdx"
    );
    assert.equal(
      resolveArticleCanonicalUrl(externalArticle, "https://yatish.io"),
      "https://www.linkedin.com/pulse/example-post"
    );
    assert.equal(isPublishedNativeArticle(externalArticle), false);
  });

  await suite.test("7. RSS 2.0 XML escapes entities, uses absolute URLs, and excludes drafts", () => {
    const published = parseMdxArticleSource(
      `---\ntitle: "AI & Systems <2026>"\ndescription: "Notes on 'clarity' & \\"focus\\"."\ncategory: "Software Engineering & AI"\npublishedAt: "2026-12-01"\npublicationStatus: "published"\ntags: ["AI & ML", "Systems"]\n---\n\nBody text.\n`,
      "ai-and-systems.mdx"
    );
    const draft = parseMdxArticleSource(
      `---\ntitle: "Unpublished Secret"\ndescription: "Should never appear"\ncategory: "Product Building"\npublishedAt: "2026-12-02"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\nHidden.\n`,
      "unpublished-secret.mdx"
    );

    assert.equal(escapeXml(`A & <B> "C" 'D'`), "A &amp; &lt;B&gt; &quot;C&quot; &apos;D&apos;");

    const xml = buildRssXml([published, draft], sampleSiteContext);
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(xml.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
    assert.ok(xml.includes('href="https://yatish.io/rss.xml"'));
    assert.ok(xml.includes("<title>AI &amp; Systems &lt;2026&gt;</title>"));
    assert.ok(xml.includes("<guid isPermaLink=\"true\">https://yatish.io/articles/ai-and-systems</guid>"));
    assert.ok(xml.includes("<pubDate>Tue, 01 Dec 2026 00:00:00 GMT</pubDate>"));
    assert.ok(!xml.includes("Unpublished Secret"), "Draft must never appear in RSS XML");
  });

  await suite.test("8. JSON Feed 1.1 includes stable IDs, content hash, related products, and excludes drafts", () => {
    const published = parseMdxArticleSource(
      `---\ntitle: "Grounded RAG in Production"\ndescription: "How CiteGPT keeps answers factual."\ncategory: "Software Engineering & AI"\npublishedAt: "2026-12-01"\nupdatedAt: "2026-12-04"\npublicationStatus: "published"\ntags: ["RAG", "PostgreSQL"]\nrelatedProductSlugs: ["citegpt", "nonexistent-product"]\nsyndicationTargets: ["LinkedIn", "X", "Substack"]\n---\n\n## Architecture\n\nDetails.\n`,
      "grounded-rag.mdx"
    );
    const draft = parseMdxArticleSource(
      `---\ntitle: "Hidden Draft"\ndescription: "Draft"\ncategory: "Product Building"\npublishedAt: "2026-12-05"\npublicationStatus: "draft"\ntags: ["Draft"]\n---\n\nHidden.\n`,
      "hidden-draft.mdx"
    );

    const feed = buildJsonFeed([published, draft], sampleSiteContext, products);
    assert.equal(feed.version, "https://jsonfeed.org/version/1.1");
    assert.equal(feed.home_page_url, "https://yatish.io");
    assert.equal(feed.feed_url, "https://yatish.io/feed.json");
    assert.equal(feed.items.length, 1);

    const item = feed.items[0];
    assert.equal(item.id, "https://yatish.io/articles/grounded-rag");
    assert.equal(item.url, "https://yatish.io/articles/grounded-rag");
    assert.equal(item.date_published, "2026-12-01T00:00:00.000Z");
    assert.equal(item.date_modified, "2026-12-04T00:00:00.000Z");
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

    assert.equal(urls.length, 17);
    assert.ok(!urls.some((u: string) => u.includes("ai-makes-building-easier")));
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
    // Opt-in gating defaults to off
    assert.equal(isVercelAnalyticsEnabled({}), false);
    assert.equal(isVercelSpeedInsightsEnabled({}), false);
    assert.equal(isVercelAnalyticsEnabled({ NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS: "true" }), true);
    assert.equal(
      isVercelSpeedInsightsEnabled({ NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS: "true" }),
      true
    );

    // PII stripping + 2-property cap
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

    // Deduplication
    const deduper = new EventDeduplicator(800);
    assert.equal(deduper.shouldEmitOnce("article_view:test"), true);
    assert.equal(deduper.shouldEmitOnce("article_view:test"), false);
    assert.equal(deduper.shouldEmitClick("click:citegpt", 1000), true);
    assert.equal(deduper.shouldEmitClick("click:citegpt", 1400), false);
    assert.equal(deduper.shouldEmitClick("click:citegpt", 1900), true);

    // Referral attribution preserves existing UTMs, query params, and #fragment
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
    assert.ok(rssBody.includes("<rss version=\"2.0\""));
    assert.ok(!rssBody.includes("ai-makes-building-easier"));

    const jsonGet = require("../app/feed.json/route").GET;
    const jsonRes: Response = await jsonGet();
    assert.equal(jsonRes.status, 200);
    assert.match(jsonRes.headers.get("content-type") || "", /application\/feed\+json/i);
    const jsonBody = await jsonRes.json();
    assert.equal(jsonBody.version, "https://jsonfeed.org/version/1.1");
    assert.deepEqual(jsonBody.items, []);
  });
});
