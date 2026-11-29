# Article Authoring & Publishing Guide (`yatish.io`)

`yatish.io` is the canonical publishing hub for long-form writing across technology, product building, entrepreneurship, career growth, and human behavior.

## 1. Where Articles Live

Place every native Markdown/MDX article in:

```text
content/articles/<slug>.mdx
```

- Filenames starting with `_` are ignored.
- Every file is validated at build time for required frontmatter, valid dates, safe URLs, and duplicate slugs.
- Only files with `publicationStatus: "published"` appear on `/articles`, `/articles/[slug]`, `/articles/[slug]/opengraph-image`, `/rss.xml`, `/feed.json`, and `/sitemap.xml`.
- Files with `publicationStatus: "draft"` or `"archived"` are strictly excluded from all public routes, feeds, social images, and sitemaps.

## 2. Content Pillars (Extensible)

Default configured pillars in `data/categories.ts`:

- `Software Engineering & AI`
- `Product Building`
- `Entrepreneurship & Growth`
- `Career & Professional Growth`
- `Life, Mind & Human Behavior`

To add a new pillar with a dedicated accent color and description, add an entry to `contentPillars` in `data/categories.ts`. Any custom `category` string in frontmatter also appears automatically in `/articles` filtering without architectural changes.

## 3. Frontmatter Schema

```yaml
---
title: "Your Article Title"
slug: "your-article-slug" # lowercase kebab-case, must be unique
description: "1-2 sentence summary used for cards, meta description, OG image, and feeds."
author: "Yatish Gurrala" # optional, defaults to Yatish Gurrala
category: "Product Building"
publishedAt: "2026-12-01" # required YYYY-MM-DD (location-agnostic calendar date)
updatedAt: "2026-12-05" # optional YYYY-MM-DD
publicationStatus: "draft" # "draft" | "published" | "archived"
tags:
  - "Product Building"
  - "AI"
coverImage: "/images/articles/your-cover.webp" # optional root-relative path or https:// URL
coverAlt: "Descriptive alt text for the cover image" # recommended when coverImage is set
relatedProductSlugs:
  - "resumeloop-ai"
  - "citegpt"
relatedArticleSlugs:
  - "another-published-slug"
relatedResourceSlugs: [] # optional slugs of published purchasable /store items
syndicationTargets:
  - "LinkedIn"
  - "X"
  - "Substack"
# Optional for external-only articles or republished essays:
# articleType: "native" # "native" (default) | "external"
# platform: "yatish.io" # defaults to "yatish.io" for native articles
# externalUrl: "https://..." # required if articleType is "external"
# canonicalUrl: "https://..." # optional override ONLY if originally published elsewhere
---
```

### Frontmatter Parser Limitations & Scheduled-Publish Behavior

- **Strict frontmatter parser (`lib/frontmatter.ts`):** Uses a zero-dependency parser designed specifically for trusted repository frontmatter. It supports flat scalar strings (double-quoted, single-quoted, or bare), booleans, inline string arrays (`["a", "b"]`, `[]`), and single-level block string lists (`  - "item"`). It intentionally does **not** support multiline YAML block scalars (`|` / `>`), nested YAML objects/maps, YAML anchors/aliases (`&` / `*`), or arbitrary YAML tags (`!!...`, rejected for security). Keep all metadata values single-line scalars or flat string arrays.
- **Static rebuild requirement for future-scheduled articles:** Because `/articles`, `/articles/[slug]`, `/rss.xml`, `/feed.json`, and `/sitemap.xml` are statically generated (`force-static` / SSG), setting `publicationStatus: "published"` with a future `publishedAt` calendar date hides the article at build time, and it will remain hidden until a **redeployment / static rebuild runs on or after that UTC calendar date** (via a new commit, a manual Vercel Redeploy, or a future scheduled Vercel Deploy Hook).

## 4. Writing & Formatting Features

- **Headings & Table of Contents:** Use `##` and `###` headings. They automatically populate the sticky scrollspy Table of Contents with matching anchor IDs and keyboard focus targets (`tabIndex={-1}`).
- **Syntax-highlighted code blocks:** Standard fenced blocks (e.g. ```` ```ts ````) are highlighted at build time with Shiki (light + dark themes).
- **GitHub Flavored Markdown:** Tables, task lists, strikethrough, and blockquotes work out of the box.
- **Responsive images:** Standard Markdown images `![Caption text](/images/...)` render with lazy loading and captions.

## 5. Local Draft & Scheduled Article Preview

You can visually review any draft (`publicationStatus: "draft"`) or future-scheduled article (`publishedAt` set to a future `YYYY-MM-DD` date) locally without publishing it:

```bash
npm run dev:drafts
```

Then open:

```text
http://localhost:3000/articles/preview/<slug>
```

For example: `http://localhost:3000/articles/preview/ai-makes-building-easier`

Safety guarantees:
- `/articles/preview/[slug]` is strictly gated to `NODE_ENV=development` + `ENABLE_LOCAL_DRAFT_PREVIEW=true` (and always disabled when `VERCEL_ENV=production`).
- Production and Vercel Preview builds always return `404` for `/articles/preview/[slug]`.
- Drafts and future-scheduled articles never appear in `/articles`, `/articles/[slug]`, `/articles/[slug]/opengraph-image`, `/rss.xml`, `/feed.json`, `/sitemap.xml`, static HTML, or client JavaScript bundles.

## 6. Canonical Ownership & Syndication Policy

1. Publish new essays natively on `yatish.io/articles/<slug>` first (`articleType: "native"`, leave `canonicalUrl` unset so it defaults to `https://yatish.io/articles/<slug>`).
2. Republish or adapt excerpts on LinkedIn, X, and Substack linking back to the canonical `yatish.io` URL (or setting canonical URL in Substack/Medium where supported).
3. For external-only posts (e.g., an existing LinkedIn essay you do not want to duplicate), set `articleType: "external"`, `platform: "LinkedIn"`, and `externalUrl: "https://..."` — it appears in `/articles` and feeds without creating a thin duplicate route on `yatish.io`.

## 6. Newsletter Configuration

Set these environment variables in `.env.local` (for local preview) and Vercel Project Settings (once ready):

```bash
NEXT_PUBLIC_NEWSLETTER_PROVIDER=substack
NEXT_PUBLIC_NEWSLETTER_URL=https://your-verified-publication.substack.com
NEXT_PUBLIC_NEWSLETTER_NAME="Yatish's Newsletter"
```

Supported providers: `substack`, `brevo`, `kit`, `buttondown`, `beehiiv`.
If `NEXT_PUBLIC_NEWSLETTER_URL` is unset or invalid, `NewsletterSection` renders nothing so no fake or broken form is ever shown.
