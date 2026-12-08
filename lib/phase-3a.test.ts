/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  products,
  filterPublishedProducts,
  findPublishedProductBySlug,
} from "../data/products";
import { projects } from "../data/projects";
import {
  digitalProducts,
  filterPurchasableDigitalProducts,
  findPurchasableDigitalProductBySlug,
} from "../data/store";
import type { DigitalProduct, Product } from "../data/types";
import {
  buildDigitalProductSchema,
  buildSoftwareApplicationSchema,
  formatMinorCurrency,
  isPurchasableDigitalProduct,
  minorUnitsToSchemaPrice,
} from "./catalog-utils";
import { serializeJsonLd } from "./json-ld";
import { buildMetadata } from "./metadata";
import {
  isValidExternalHttpsUrl,
  isValidMailtoUrl,
  sanitizeExternalHttpsUrl,
} from "./url-validation";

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

const samplePurchasableItem: DigitalProduct = {
  slug: "nextjs-saas-starter",
  title: "Next.js SaaS Starter",
  tagline: "Production starter kit for Next.js App Router SaaS apps.",
  description: "Full-stack starter template with Drizzle and Tailwind.",
  format: "SaaS Boilerplate",
  publicationStatus: "published",
  featured: true,
  priceMinorUnits: 4900,
  currency: "USD",
  thumbnail: "/og/default.svg",
  checkoutProvider: "polar",
  checkoutUrl: "https://polar.sh/yatish/products/nextjs-saas-starter",
  deliverables: ["Repository access", "Setup guide"],
  compatibility: ["Next.js 16", "Node.js 20+"],
  licenseName: "Single Developer License",
  licenseSummary: "Use in unlimited personal and commercial projects for one developer.",
  targetAudience: ["Indie hackers", "Full-stack engineers"],
  tags: ["Next.js", "TypeScript"],
  displayOrder: 0,
};

test("Phase 3A — Personal Brand, Products & Storefront Regression Suite", async (suite) => {
  await suite.test("1. Product inventory contains verified products with accurate statuses", () => {
    const published = filterPublishedProducts(products);
    const slugs = published.map((p) => p.slug);

    assert.deepEqual(slugs, ["resumeloop-ai", "citegpt", "calsnap-ai"]);

    const calSnap = published.find((p) => p.slug === "calsnap-ai");
    assert.ok(calSnap);
    assert.notEqual(calSnap.status, "live", "CalSnapAI must not be labeled live while in launch preparation");
    assert.equal(calSnap.liveUrl, undefined);

    const citeGpt = published.find((p) => p.slug === "citegpt");
    assert.equal(citeGpt?.status, "live");
    assert.equal(citeGpt?.liveUrl, "https://citegpt.xyz");
  });

  await suite.test("2. Publication status filtering excludes draft and archived products", () => {
    const fixture: Product[] = [
      ...products,
      {
        ...products[0],
        slug: "draft-marketing-agent",
        name: "Marketing Agent",
        publicationStatus: "draft",
      },
      {
        ...products[0],
        slug: "archived-tool",
        name: "Archived Tool",
        publicationStatus: "archived",
      },
    ];

    const published = filterPublishedProducts(fixture);
    assert.equal(published.length, 3);
    assert.equal(findPublishedProductBySlug(fixture, "draft-marketing-agent"), null);
    assert.equal(findPublishedProductBySlug(fixture, "archived-tool"), null);
  });

  await suite.test("3. Every product caseStudySlug resolves to an existing published project", () => {
    const projectSlugs = new Set(projects.map((p) => p.slug));
    for (const product of products) {
      if (product.caseStudySlug) {
        assert.ok(
          projectSlugs.has(product.caseStudySlug),
          `Product "${product.slug}" references missing caseStudySlug "${product.caseStudySlug}"`
        );
      }
    }
  });

  await suite.test("4. Store catalog uses integer minor currency units and rejects invalid/missing checkout URLs", () => {
    assert.equal(formatMinorCurrency(0, "USD"), "Free");
    assert.equal(formatMinorCurrency(4900, "USD"), "$49");
    assert.equal(formatMinorCurrency(4950, "USD"), "$49.50");
    assert.equal(minorUnitsToSchemaPrice(4900), "49.00");
    assert.throws(() => formatMinorCurrency(49.99, "USD"));
    assert.throws(() => formatMinorCurrency(-100, "USD"));

    // Current store catalog intentionally has no fake listings
    assert.equal(digitalProducts.length, 0);
    assert.equal(filterPurchasableDigitalProducts(digitalProducts).length, 0);

    const fixtures: DigitalProduct[] = [
      samplePurchasableItem,
      { ...samplePurchasableItem, slug: "missing-checkout", checkoutUrl: undefined },
      { ...samplePurchasableItem, slug: "empty-checkout", checkoutUrl: "   " },
      { ...samplePurchasableItem, slug: "insecure-http-checkout", checkoutUrl: "http://example.com/buy" },
      { ...samplePurchasableItem, slug: "xss-checkout", checkoutUrl: "javascript:alert(1)" },
      { ...samplePurchasableItem, slug: "draft-item", publicationStatus: "draft" },
      { ...samplePurchasableItem, slug: "archived-item", publicationStatus: "archived" },
      { ...samplePurchasableItem, slug: "float-price-item", priceMinorUnits: 49.5 },
    ];

    const purchasable = filterPurchasableDigitalProducts(fixtures);
    assert.deepEqual(
      purchasable.map((item) => item.slug),
      ["nextjs-saas-starter"]
    );
    assert.equal(findPurchasableDigitalProductBySlug(fixtures, "missing-checkout"), null);
    assert.equal(findPurchasableDigitalProductBySlug(fixtures, "xss-checkout"), null);
    assert.equal(findPurchasableDigitalProductBySlug(fixtures, "draft-item"), null);
  });

  await suite.test("5. External URL and mailto validation rejects unsafe schemes", () => {
    assert.equal(isValidExternalHttpsUrl("https://yatish.io"), true);
    assert.equal(isValidExternalHttpsUrl("http://yatish.io"), false);
    assert.equal(isValidExternalHttpsUrl("javascript:alert(1)"), false);
    assert.equal(isValidExternalHttpsUrl("data:text/html,<script>"), false);
    assert.equal(sanitizeExternalHttpsUrl("  https://resumeloopai.com "), "https://resumeloopai.com/");
    assert.equal(sanitizeExternalHttpsUrl("javascript:void(0)"), undefined);

    assert.equal(isValidMailtoUrl("mailto:hello@yatish.io"), true);
    assert.equal(isValidMailtoUrl("mailto:not-an-email"), false);
    assert.equal(isValidMailtoUrl("https://yatish.io"), false);

    const { contactFormConfig } = require("../data/socialLinks");
    assert.equal(contactFormConfig.emailLink, "mailto:hello@yatish.io");
    assert.equal(isValidMailtoUrl(contactFormConfig.emailLink), true);
  });

  await suite.test("6. Existing 7 engineering project routes are preserved untouched", () => {
    const expectedSlugs = [
      "citegpt",
      "resumeloop-ai",
      "calsnap-ai",
      "techbckp",
      "retail-pickup-application",
      "seller-management-application",
      "proctoring-application-migration",
    ];

    assert.deepEqual(
      projects.map((p) => p.slug),
      expectedSlugs
    );
    for (const slug of expectedSlugs) {
      const proj = projects.find((p) => p.slug === slug);
      assert.equal(proj?.caseStudyUrl, `/projects/${slug}`);
    }
  });

  await suite.test("7. Canonical metadata resolves cleanly for products and store pages", () => {
    const productMeta = buildMetadata(
      {
        title: "CiteGPT | Product by Yatish",
        description: "B2B AI chatbot",
        path: "/products/citegpt",
        image: "/images/projects/citegpt/cover.svg",
      },
      { siteUrl: "https://yatish.io", siteName: "Yatish" }
    );
    assert.equal(productMeta.alternates?.canonical, "https://yatish.io/products/citegpt");
    assert.equal(productMeta.openGraph?.url, "https://yatish.io/products/citegpt");

    const storeMeta = buildMetadata(
      {
        title: "Next.js SaaS Starter | Yatish Store",
        description: "Starter kit",
        path: "/store/nextjs-saas-starter",
      },
      { siteUrl: "https://yatish.io", siteName: "Yatish" }
    );
    assert.equal(storeMeta.alternates?.canonical, "https://yatish.io/store/nextjs-saas-starter");
  });

  await suite.test("8. Structured data schemas are accurate, safe, and never invent unverified offers", () => {
    const calSnap = products.find((p) => p.slug === "calsnap-ai")!;
    const swSchema = buildSoftwareApplicationSchema(calSnap, "https://yatish.io", "Yatish Gurrala");
    assert.equal(swSchema["@type"], "SoftwareApplication");
    assert.equal(swSchema.applicationCategory, "MobileApplication");
    assert.equal(swSchema.url, "https://yatish.io/products/calsnap-ai");
    assert.equal("offers" in swSchema, false, "Must not invent unverified pricing offers");
    assert.equal("aggregateRating" in swSchema, false, "Must not invent ratings");

    const validOfferSchema = buildDigitalProductSchema(
      samplePurchasableItem,
      "https://yatish.io",
      "Yatish Gurrala"
    );
    assert.ok(validOfferSchema);
    assert.equal(validOfferSchema["@type"], "Product");
    assert.equal(validOfferSchema.offers["@type"], "Offer");
    assert.equal(validOfferSchema.offers.price, "49.00");
    assert.equal(validOfferSchema.offers.priceCurrency, "USD");
    assert.equal(validOfferSchema.offers.url, "https://polar.sh/yatish/products/nextjs-saas-starter");

    const serialized = serializeJsonLd(validOfferSchema);
    assert.ok(!serialized.includes("<"));
    assert.deepEqual(JSON.parse(serialized), validOfferSchema);

    // Missing checkout URL must produce null schema (no fake Offer)
    const missingCheckoutSchema = buildDigitalProductSchema(
      { ...samplePurchasableItem, checkoutUrl: undefined },
      "https://yatish.io",
      "Yatish Gurrala"
    );
    assert.equal(missingCheckoutSchema, null);
    assert.equal(isPurchasableDigitalProduct({ ...samplePurchasableItem, checkoutUrl: "" }), false);
  });

  await suite.test("9. Static and database adapters satisfy the full repository contract without touching Neon", async () => {
    const staticAdapter = require("./adapters/static");
    const dbAdapter = require("./adapters/db");

    const requiredMethods = [
      "getPublishedProjects",
      "getFeaturedProjects",
      "getProjectBySlug",
      "getPublishedProducts",
      "getFeaturedProducts",
      "getProductBySlug",
      "getPublishedStoreItems",
      "getFeaturedStoreItems",
      "getStoreItemBySlug",
      "getPublishedExperiences",
      "getPublishedServices",
      "getPublishedArticles",
      "getArticleBySlug",
      "getSiteProfile",
      "getSocialLinks",
      "getContactConfig",
      "getSkillCategories",
    ];

    for (const method of requiredMethods) {
      assert.equal(typeof staticAdapter[method], "function", `staticAdapter missing ${method}`);
      assert.equal(typeof dbAdapter[method], "function", `dbAdapter missing ${method}`);
      assert.equal(typeof dbAdapter.dbRepository[method], "function", `dbRepository missing ${method}`);
    }

    // Verify db adapter products & store methods delegate identically to static catalog without DB connection
    const [staticProducts, dbProducts, staticStore, dbStore] = await Promise.all([
      staticAdapter.getPublishedProducts(),
      dbAdapter.getPublishedProducts(),
      staticAdapter.getPublishedStoreItems(),
      dbAdapter.getPublishedStoreItems(),
    ]);
    assert.deepEqual(dbProducts, staticProducts);
    assert.deepEqual(dbStore, staticStore);

    // Verify db adapter explicitly documents static catalog delegation
    const dbSource = fs.readFileSync(path.resolve("./lib/adapters/db.ts"), "utf-8");
    assert.match(dbSource, /delegate to the static catalog/i);
  });

  await suite.test("10. Default OG metadata uses 1200x630 PNG route rather than SVG placeholder", () => {
    const defaultMeta = buildMetadata(
      {
        title: "Yatish | Engineer, Founder & Creator",
        description: "Personal website of Yatish Gurrala",
        path: "/",
      },
      { siteUrl: "https://yatish.io", siteName: "Yatish" }
    );
    const ogImages = Array.isArray(defaultMeta.openGraph?.images)
      ? defaultMeta.openGraph.images
      : [];
    const first = ogImages[0] as { url: string; width: number; height: number; type: string };
    assert.equal(first.url, "https://yatish.io/opengraph-image");
    assert.equal(first.width, 1200);
    assert.equal(first.height, 630);
    assert.equal(first.type, "image/png");
    assert.ok(!first.url.endsWith(".svg"));
  });

  await suite.test("11. Confidential enterprise visuals, promotional showcases, and screenshot removal policy hold on disk", () => {
    const enterpriseSlugs = [
      "retail-pickup-application",
      "seller-management-application",
      "proctoring-application-migration",
    ];
    for (const slug of enterpriseSlugs) {
      const proj = projects.find((p) => p.slug === slug);
      assert.ok(proj, `Missing enterprise project ${slug}`);
      assert.ok(
        proj.thumbnail.endsWith("/architecture-concept.png"),
        `Expected conceptual PNG for ${slug}`
      );
      const diskPath = path.resolve("./public", proj.thumbnail.replace(/^\/+/, ""));
      assert.ok(fs.existsSync(diskPath), `Missing conceptual PNG on disk: ${diskPath}`);
    }

    const restrictedInternalAssets = [
      "images/projects/resumeloop-ai/cover.webp",
      "images/projects/resumeloop-ai/tracker.webp",
      "images/projects/citegpt/cover.webp",
      "images/projects/citegpt/dashboard.webp",
      "images/projects/calsnap-ai/cover.webp",
      "images/projects/calsnap-ai/welcome.webp",
      "images/projects/calsnap-ai/progress.webp",
    ];
    for (const relPath of restrictedInternalAssets) {
      assert.equal(
        fs.existsSync(path.resolve("./public", relPath)),
        false,
        `Restricted internal screenshot must not remain publicly accessible in public/${relPath}`
      );
    }

    for (const product of products) {
      assert.ok(product.media, `Product ${product.slug} should define media metadata`);
      assert.equal(
        product.media.hasRealCover,
        true,
        `Product ${product.slug} should have a verified promotional cover`
      );
      assert.ok(product.media.coverSrc, `Product ${product.slug} missing coverSrc`);
      assert.match(
        product.media.coverSrc,
        /\.(png|jpe?g|webp|avif)$/i,
        `Product ${product.slug} coverSrc must be a raster image`
      );
      const coverPath = path.resolve("./public", product.media.coverSrc.replace(/^\/+/, ""));
      assert.ok(fs.existsSync(coverPath), `Missing product cover on disk: ${coverPath}`);

      if (product.media.logoSrc) {
        const logoPath = path.resolve("./public", product.media.logoSrc.replace(/^\/+/, ""));
        assert.ok(fs.existsSync(logoPath), `Missing product logo on disk: ${logoPath}`);
      }

      assert.equal(
        product.media.gallery.length,
        0,
        `Product ${product.slug} must not expose internal screenshot gallery items`
      );

      const caseStudyProject = projects.find((p) => p.slug === product.caseStudySlug);
      if (caseStudyProject) {
        assert.equal(
          caseStudyProject.screenshots.length,
          0,
          `Project case study ${caseStudyProject.slug} must not expose internal screenshots`
        );
      }

      const expectedShowcaseLeadSrc: Record<string, string> = {
        "resumeloop-ai": "/images/projects/resumeloop-ai/showcase-job-search-companion.webp",
        citegpt: "/images/projects/citegpt/showcase-ai-website-assistant.webp",
        "calsnap-ai": "/images/projects/calsnap-ai/showcase-calorie-tracking.webp",
      };
      const expectedShowcaseCounts: Record<string, number> = {
        "resumeloop-ai": 5,
        citegpt: 4,
        "calsnap-ai": 4,
      };
      const showcase = product.media.showcase;
      assert.ok(showcase, `Product ${product.slug} should define 3D showcase promotional visuals`);
      assert.equal(
        showcase.length,
        expectedShowcaseCounts[product.slug],
        `Unexpected showcase count for ${product.slug}`
      );
      assert.equal(
        showcase[0]?.src,
        expectedShowcaseLeadSrc[product.slug],
        `Unexpected initial featured showcase image for ${product.slug}`
      );
      for (const slide of showcase) {
        const slidePath = path.resolve("./public", slide.src.replace(/^\/+/, ""));
        assert.ok(fs.existsSync(slidePath), `Missing showcase asset on disk: ${slidePath}`);
        assert.equal(slide.kind, "promotional");
        assert.ok(slide.width > 0 && slide.height > 0);
      }
    }

    // Techbckp retains honest branded fallback until a real site screenshot is supplied
    const techbckp = projects.find((p) => p.slug === "techbckp");
    assert.ok(techbckp);
    assert.ok(techbckp.thumbnail.endsWith(".svg"));
  });

  await suite.test("12. Project visual framing distinguishes promotional product visuals from confidential conceptual art", () => {
    const { buildProjectCardMedia } = require("../components/projects/project-card");

    const citeGptMedia = buildProjectCardMedia(projects.find((p) => p.slug === "citegpt")!);
    assert.equal(citeGptMedia.hasRealCover, true);
    assert.equal(citeGptMedia.coverKind, "showcase");

    const resumeLoopMedia = buildProjectCardMedia(projects.find((p) => p.slug === "resumeloop-ai")!);
    assert.equal(resumeLoopMedia.hasRealCover, true);
    assert.equal(resumeLoopMedia.coverKind, "showcase");

    const calSnapMedia = buildProjectCardMedia(projects.find((p) => p.slug === "calsnap-ai")!);
    assert.equal(calSnapMedia.hasRealCover, true);
    assert.equal(calSnapMedia.coverKind, "showcase");

    const techbckpMedia = buildProjectCardMedia(projects.find((p) => p.slug === "techbckp")!);
    assert.equal(techbckpMedia.hasRealCover, false);
    assert.equal(techbckpMedia.coverKind, undefined);

    for (const slug of [
      "retail-pickup-application",
      "seller-management-application",
      "proctoring-application-migration",
    ]) {
      const media = buildProjectCardMedia(projects.find((p) => p.slug === slug)!);
      assert.equal(media.hasRealCover, true);
      assert.equal(media.coverKind, "conceptual");
    }
  });
});
