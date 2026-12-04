/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  buildAbsoluteUrl,
  DEFAULT_LOCAL_SITE_URL,
  normalizeSiteUrl,
  resolveSiteUrl,
} from "./site-url";
import { serializeJsonLd } from "./json-ld";
import {
  buildLegacyHostRedirects,
  getConfiguredLegacyRedirects,
  VERIFIED_LEGACY_PRODUCTION_HOSTS,
} from "./redirects";
import { buildMetadata } from "./metadata";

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

async function withEnv(
  overrides: Record<string, string | undefined>,
  fn: () => void | Promise<void>
) {
  const original = { ...process.env };
  try {
    for (const [key, value] of Object.entries(overrides)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    return await fn();
  } finally {
    for (const key of Object.keys(process.env)) {
      if (!(key in original)) {
        delete process.env[key];
      }
    }
    for (const [key, value] of Object.entries(original)) {
      process.env[key] = value;
    }
  }
}

test("Domain Migration & SEO Hardening Regression Suite", async (suite) => {
  await suite.test("1. Site URL normalization handles protocols, trailing slashes, and whitespace", () => {
    assert.equal(normalizeSiteUrl("https://yatish.io/"), "https://yatish.io");
    assert.equal(normalizeSiteUrl("  https://yatish.io///  "), "https://yatish.io");
    assert.equal(normalizeSiteUrl("yatish.io"), "https://yatish.io");
    assert.equal(normalizeSiteUrl("yatish.io/"), "https://yatish.io");
    assert.equal(normalizeSiteUrl("HTTPS://YATISH.IO/"), "https://yatish.io");
    assert.equal(normalizeSiteUrl("https://yatish.io/subpath/"), "https://yatish.io/subpath");
    assert.equal(normalizeSiteUrl(""), DEFAULT_LOCAL_SITE_URL);
    assert.equal(normalizeSiteUrl(undefined), DEFAULT_LOCAL_SITE_URL);
  });

  await suite.test("2. Production domain configuration resolves NEXT_PUBLIC_SITE_URL and Vercel fallback", () => {
    assert.equal(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://yatish.io",
        NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: "yatishg.vercel.app",
      }),
      "https://yatish.io"
    );

    assert.equal(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "yatish.io/",
      }),
      "https://yatish.io"
    );

    assert.equal(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "",
        NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: "yatish.io",
      }),
      "https://yatish.io"
    );
  });

  await suite.test("3. Localhost configuration preserves http scheme and port", () => {
    assert.equal(resolveSiteUrl({}), "http://localhost:3000");
    assert.equal(normalizeSiteUrl("localhost:3000"), "http://localhost:3000");
    assert.equal(normalizeSiteUrl("http://localhost:3000/"), "http://localhost:3000");
    assert.equal(normalizeSiteUrl("127.0.0.1:3000/"), "http://127.0.0.1:3000");
    assert.equal(
      buildAbsoluteUrl("/projects/citegpt", "localhost:3000"),
      "http://localhost:3000/projects/citegpt"
    );
  });

  await suite.test("4. buildAbsoluteUrl produces normalized canonical paths", () => {
    assert.equal(buildAbsoluteUrl("/", "https://yatish.io"), "https://yatish.io");
    assert.equal(buildAbsoluteUrl("", "https://yatish.io/"), "https://yatish.io");
    assert.equal(buildAbsoluteUrl("/projects", "https://yatish.io"), "https://yatish.io/projects");
    assert.equal(buildAbsoluteUrl("/projects/citegpt/", "https://yatish.io/"), "https://yatish.io/projects/citegpt");
    assert.equal(buildAbsoluteUrl("//sitemap.xml", "yatish.io"), "https://yatish.io/sitemap.xml");
    assert.equal(buildAbsoluteUrl("/projects/citegpt?ref=share", "https://yatish.io"), "https://yatish.io/projects/citegpt?ref=share");
  });

  await suite.test("5. Static and database adapters share normalized site URL resolution", async () => {
    await withEnv(
      {
        PORTFOLIO_CONTENT_SOURCE: "static",
        NEXT_PUBLIC_SITE_URL: undefined,
        NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: "yatish.io",
      },
      async () => {
        const staticAdapter = require("./adapters/static");
        const staticProfile = await staticAdapter.getSiteProfile();
        assert.equal(staticProfile.siteUrl, "https://yatish.io");
      }
    );

    // Verify db adapter uses centralized resolveSiteUrl() without mutating or hitting production Neon
    const dbAdapterSource = fs.readFileSync(path.resolve("./lib/adapters/db.ts"), "utf-8");
    assert.match(dbAdapterSource, /import\s+\{\s*resolveSiteUrl\s*\}\s+from\s+["']\.\.\/site-url["']/);
    assert.match(dbAdapterSource, /siteUrl:\s*resolveSiteUrl\(\)/);
    assert.doesNotMatch(
      dbAdapterSource,
      /process\.env\.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL/
    );
  });

  await suite.test("6. Canonical metadata, Open Graph, and Twitter metadata align with siteProfile", () => {
    const meta = buildMetadata(
      {
        title: "CiteGPT | Case study",
        description: "Case study description",
        path: "/projects/citegpt",
        image: "/images/projects/citegpt/cover.svg",
      },
      {
        siteUrl: "yatish.io/",
        siteName: "Yatish Gurrala Portfolio",
      }
    );

    assert.equal(meta.metadataBase?.toString(), "https://yatish.io/");
    assert.equal(meta.alternates?.canonical, "https://yatish.io/projects/citegpt");
    assert.equal(meta.openGraph?.url, "https://yatish.io/projects/citegpt");
    assert.equal(meta.openGraph?.siteName, "Yatish Gurrala Portfolio");

    const ogImages = Array.isArray(meta.openGraph?.images)
      ? meta.openGraph.images
      : meta.openGraph?.images
        ? [meta.openGraph.images]
        : [];
    assert.equal((ogImages[0] as { url: string }).url, "https://yatish.io/images/projects/citegpt/cover.svg");

    const twitterImages = Array.isArray(meta.twitter?.images)
      ? meta.twitter.images
      : meta.twitter?.images
        ? [meta.twitter.images]
        : [];
    assert.equal(twitterImages[0], "https://yatish.io/images/projects/citegpt/cover.svg");
  });

  await suite.test("7. JSON-LD serialization safely escapes script-breaking characters", () => {
    const payload = {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: "Test </script><script>alert(1)</script> & More",
      url: "https://yatish.io/projects/citegpt",
    };

    const serialized = serializeJsonLd(payload);
    assert.ok(!serialized.includes("</script>"));
    assert.ok(!serialized.includes("<"));
    assert.ok(!serialized.includes(">"));
    assert.ok(!serialized.includes("&"));
    assert.deepEqual(JSON.parse(serialized), payload);
  });

  await suite.test("8. Sitemap preserves all 13 baseline URLs and includes published products under https://yatish.io", async () => {
    await withEnv(
      {
        PORTFOLIO_CONTENT_SOURCE: "static",
        NEXT_PUBLIC_SITE_URL: "https://yatish.io",
        NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: "yatishg.vercel.app",
      },
      async () => {
        const sitemap = require("../app/sitemap").default;
        const entries = await sitemap();
        const urls = entries.map((e: { url: string }) => e.url);

        assert.equal(urls.length, 28);
        assert.ok(urls.includes("https://yatish.io"));
        assert.ok(urls.includes("https://yatish.io/products"));
        assert.ok(urls.includes("https://yatish.io/products/citegpt"));
        assert.ok(urls.includes("https://yatish.io/projects"));
        assert.ok(urls.includes("https://yatish.io/services"));
        assert.ok(urls.includes("https://yatish.io/about"));
        assert.ok(urls.includes("https://yatish.io/articles"));
        assert.ok(urls.includes("https://yatish.io/articles/ai-makes-building-easier"));
        assert.ok(urls.includes("https://yatish.io/articles/saas-metrics-before-trying-to-scale"));
        assert.ok(urls.includes("https://yatish.io/contact"));
        assert.ok(urls.includes("https://yatish.io/projects/citegpt"));
        assert.ok(urls.includes("https://yatish.io/projects/resumeloop-ai"));
        assert.ok(urls.every((u: string) => u.startsWith("https://yatish.io")));
        assert.ok(urls.every((u: string) => !u.includes("vercel.app") && !u.includes("localhost")));
      }
    );
  });

  await suite.test("9. Robots.txt references https://yatish.io/sitemap.xml", async () => {
    await withEnv(
      {
        PORTFOLIO_CONTENT_SOURCE: "static",
        NEXT_PUBLIC_SITE_URL: "https://yatish.io/",
      },
      async () => {
        const robots = require("../app/robots").default;
        const config = await robots();
        assert.deepEqual(config.rules, { userAgent: "*", allow: "/" });
        assert.equal(config.sitemap, "https://yatish.io/sitemap.xml");
      }
    );
  });

  await suite.test("10. ShareButtons uses canonical prop without window.location render dependency", () => {
    const shareButtonsSource = fs.readFileSync(
      path.resolve("./components/case-study/share-buttons.tsx"),
      "utf-8"
    );
    assert.ok(!shareButtonsSource.includes("window.location"));
    assert.match(shareButtonsSource, /url:\s*string/);
  });

  await suite.test("11. Legacy hostname redirects are disabled by default and never activate prematurely", () => {
    assert.deepEqual(
      getConfiguredLegacyRedirects({
        NEXT_PUBLIC_SITE_URL: "https://yatish.io",
      }),
      []
    );

    assert.deepEqual(
      buildLegacyHostRedirects({
        enabled: true,
        canonicalSiteUrl: "http://localhost:3000",
      }),
      []
    );
  });

  await suite.test("12. Legacy hostname redirects match exact verified hosts, preserve paths, and prevent loops", () => {
    const rules = getConfiguredLegacyRedirects({
      NEXT_PUBLIC_SITE_URL: "https://yatish.io",
      ENABLE_LEGACY_HOST_REDIRECTS: "true",
    });

    assert.equal(rules.length, VERIFIED_LEGACY_PRODUCTION_HOSTS.length);

    for (const host of VERIFIED_LEGACY_PRODUCTION_HOSTS) {
      const rule = rules.find(
        (r) => r.has?.some((cond) => cond.type === "host" && cond.value === host)
      );
      assert.ok(rule, `Expected redirect rule for ${host}`);
      assert.equal(rule.source, "/:path*");
      assert.equal(rule.destination, "https://yatish.io/:path*");
      assert.equal(rule.permanent, true);
    }

    // Loop prevention: if canonical site URL is still yatishg.vercel.app, it must NOT redirect to itself
    const loopProtectedRules = buildLegacyHostRedirects({
      enabled: true,
      canonicalSiteUrl: "https://yatishg.vercel.app",
    });
    assert.ok(
      !loopProtectedRules.some((r) =>
        r.has?.some((cond) => cond.type === "host" && cond.value === "yatishg.vercel.app")
      ),
      "Canonical host must never redirect to itself"
    );
  });

  await suite.test("13. Preview deployments, branch aliases, and localhost are excluded from redirects", () => {
    const rules = getConfiguredLegacyRedirects({
      NEXT_PUBLIC_SITE_URL: "https://yatish.io",
      ENABLE_LEGACY_HOST_REDIRECTS: "true",
    });

    const redirectedHosts = rules.flatMap(
      (r) => r.has?.filter((c) => c.type === "host").map((c) => c.value) ?? []
    );

    const excludedHosts = [
      "localhost",
      "localhost:3000",
      "yatish.io",
      "yatish-portfolio-o5emyo0e0-ygs-projects-1f5dda0c.vercel.app",
      "yatish-portfolio-git-main-ygs-projects-1f5dda0c.vercel.app",
      "yatish-portfolio-ygs-projects-1f5dda0c.vercel.app",
      "*.vercel.app",
    ];

    for (const host of excludedHosts) {
      assert.ok(
        !redirectedHosts.includes(host),
        `Host "${host}" must not be matched by legacy production redirects`
      );
    }
  });
});

