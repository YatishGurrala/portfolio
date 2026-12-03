# Content Migration Tracking (`yatish.io`)

This document tracks the migration of previously published Substack, LinkedIn, and X articles into `content/articles/*.mdx` on `yatish.io`.

## 1. Canonical Ownership & SEO Strategy

`yatish.io` is the primary content hub and organic search destination.

| Content Source | Canonical Strategy | Original Source Link | Duplicate Handling |
| :--- | :--- | :--- | :--- |
| **Existing Substack essay** | `yatish.io` self-canonical (`canonicalUrl` omitted in MDX) | Preserved in `externalUrl` frontmatter + article footer attribution | Full essay imported first as `draft`; see Substack verification below |
| **Existing LinkedIn articles** | Definitive `yatish.io` edition with self-referencing canonical (where appropriate) | Preserved separately via `externalUrl` + in-article attribution | Compare full body text before merging/deduplicating; expand thin duplicates where needed |
| **Existing X articles** | Definitive `yatish.io` edition with self-referencing canonical (where appropriate) | Preserved separately via `externalUrl` + in-article attribution | Compare full body text against LinkedIn & starter draft before deduplicating |
| **Future articles** | Publish first on `yatish.io` (self-canonical) | — | Repurpose & link back from Substack, LinkedIn, and X |

### Editorial Policy

- **Existing long-form articles:** Migrate with minimal editing to preserve author voice and original writing.
- **Existing short posts:** Expand into meaningful long-form articles before publishing on `yatish.io`.
- **Duplicate articles:** Consolidate cross-posted pieces into one definitive website edition (verified by comparing full bodies).
- **Outdated articles:** Update only where necessary.
- **Future articles:** Publish on `yatish.io` first.

### Substack Canonical Capability Verification (2026-12-03)

- **Verified live page:** Fetching `https://yatishg.substack.com/p/why-im-writing-about-software-business` returned:
  `<link rel="canonical" href="https://yatishg.substack.com/p/why-im-writing-about-software-business" />`
- **Verified Substack platform limitation:** Substack post settings allow editing the post slug (**SEO Options → Post URL**) or mapping a custom Substack domain, **not** setting an external `rel="canonical"` URL pointing to `yatish.io`.
- **Practical impact:**
  - `why-im-writing-about-software-business.mdx` currently uses Option B (omits `canonicalUrl`, so `yatish.io` emits a self-referencing canonical `https://yatish.io/articles/why-im-writing-about-software-business` while preserving `externalUrl` + an attribution link to Substack).
  - Do **not** modify the existing Substack post automatically. If you want stronger disambiguation before publishing on `yatish.io`, you can optionally expand the `yatish.io` edition slightly or update the Substack post with a manual link back to `yatish.io` later; otherwise both pages remain live and search engines evaluate canonical signals automatically.

---

## 2. Migration Progress & Batch Plan

**Current Progress:** **4 of 12** (`33%` imported as `draft`: `1/1` Substack, `3/3` LinkedIn, `0/8` X; remaining counts are provisional pending full-body duplicate verification against X articles)

| Batch | Focus | Objective |
| :--- | :--- | :--- |
| **Batch 1** | Substack introductory essay | Introduce personal brand & 5 content pillars |
| **Batch 2** | AI engineering & Git-native workflows | Establish technical credibility |
| **Batch 3** | MVP validation & launch articles | Attract founders and builders |
| **Batch 4** | AI marketing & product judgment | Connect with business owners |
| **Batch 5** | New career, fitness & human behavior articles | Expand audience across remaining pillars |

---

## 3. Master Article Inventory (12 Confirmed Listings)

> [!IMPORTANT]
> - Publication dates below for LinkedIn and X are **intentionally marked `TBD`** until confirmed from live platform pages — filesystem image timestamps are never treated as publish dates.
> - Potential duplicates are flagged as **hypotheses only** pending full article body comparison.

### Batch 1 — Substack (1 Article)

| # | Platform | Title | Published Date | Primary Pillar | Target Slug / File | Matched Cover Asset | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Substack | Why I’m Writing About Software, Business, Careers, and How People Think | `2026-10-01` | Entrepreneurship & Growth | `why-im-writing-about-software-business` ([MDX](file:///Users/yatishgurrala/Desktop/PersonalDocs/Side%20hustle/portfolio/content/articles/why-im-writing-about-software-business.mdx)) | `/images/articles/why-im-writing-about-software-business.png` (from `Sunrise Workspace and Ideas Arc.png`) | **Imported as `draft`** (pending review before publish) |

---

### Batch 2 — AI Engineering & Git-Native Workflows (3 Confirmed Listings)

| # | Platform | Title | Published Date | Suggested Primary Pillar | Local Artwork Match (Visual Check) | Duplicate Check Status | Migration Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | LinkedIn | Instead of Updating Notion Manually, I’m Letting AI Keep My Product Features in Sync With the Codebase (`git-native-ai-product-workflow`) | `2026-09-01` | Software Engineering & AI | `/images/articles/git-native-ai-product-workflow.png` (from `Ai git workflow.png`) | Compare full body against **#4 (X)** once supplied before consolidating | **Imported as `draft`** ([MDX](file:///Users/yatishgurrala/Desktop/PersonalDocs/Side%20hustle/portfolio/content/articles/git-native-ai-product-workflow.mdx)) — **original LinkedIn article URL still required before publishing** |
| 3 | LinkedIn | Agentic AI Has Changed Software Development. But It Also Created a New Problem. (`agentic-ai-over-engineering-loop`) | `2026-07-07` | Software Engineering & AI | `/images/articles/agentic-ai-over-engineering-loop.png` (from `Over Engineering loop.png`) | None expected | **Imported as `draft`** ([MDX](file:///Users/yatishgurrala/Desktop/PersonalDocs/Side%20hustle/portfolio/content/articles/agentic-ai-over-engineering-loop.mdx)) — **original LinkedIn article URL still required before publishing** |
| 4 | X | A Git-Native AI Workflow for Keeping Product Features in Sync | `TBD` | Software Engineering & AI | `X Articles/Git native workflow.png` (+ `Git native workflow x .png`) | Compare full body against **#2 (LinkedIn)** before deciding whether to merge into one definitive guide | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |

---

### Batch 3 — MVP Validation & Launch Systems (5 Confirmed X Listings)

| # | Platform | Title | Published Date | Suggested Primary Pillar | Local Artwork Match (Visual Check) | Duplicate Check Status | Migration Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 5 | X | Don't Build Faster. Learn Faster: Why Most MVPs Fail Before They Are Built | `TBD` | Product Building | `Content Marketing/MVP article.png` | Compare full body against **#9 (`Why Most MVPs Fail Before They Launch`)** | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |
| 6 | X | Most Founders Don't Need More Features. They Need More Proof. | `TBD` | Product Building | `Content Marketing/Idea Validation.png` | Check overlap with #5 / #9 once bodies are available | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |
| 7 | X | Your MVP Needs a Public Home Before It Needs More Features | `TBD` | Product Building | `Content Marketing/MVP public home.png` | None confirmed | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |
| 8 | X | Most Founders Don't Need More Motivation. They Need an MVP Launch System. | `TBD` | Product Building | `Content Marketing/launch w:o building blindly.png` and/or `Content Marketing/MVP tcbkp post 1.png` (confirm which cover matches) | None confirmed | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |
| 9 | X | Why Most MVPs Fail Before They Launch | `TBD` | Product Building | `Content Marketing/why mvps fail.png` | Compare full body against **#5** | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |

---

### Batch 4 — AI Marketing & Product Judgment (3 Confirmed Listings + Existing Starter Draft)

| # | Platform | Title | Published Date | Suggested Primary Pillar | Local Artwork Match (Visual Check) | Duplicate Check Status | Migration Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | LinkedIn | AI Didn’t Replace Developers. It Made Product Judgment More Important. (`ai-didnt-replace-developers-product-judgment`) | `2026-07-09` | Product Building | `/images/articles/ai-didnt-replace-developers-product-judgment.png` (from `Ai dev workspace.png`) | Compare full body against **#12 (X)** & starter draft `ai-makes-building-easier.mdx` before publishing | **Imported as `draft`** ([MDX](file:///Users/yatishgurrala/Desktop/PersonalDocs/Side%20hustle/portfolio/content/articles/ai-didnt-replace-developers-product-judgment.mdx)) — **original LinkedIn article URL still required before publishing** |
| 11 | X | The Future of AI Marketing Isn't Better Content. It's Better Context. | `TBD` | Entrepreneurship & Growth | `TBD` (not confirmed in local PNG folders; check `Content Marketing/Ai tcbkp post 2.png`) | None confirmed | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |
| 12 | X | AI Is Making Software Easier to Build. That Makes Choosing What to Build More Important. | `TBD` | Product Building | `LinkedIn/LinkedIn Articles/AI is making software development faster.png` *(confirm whether shared across LinkedIn/X)* | Compare full body against **#10 (LinkedIn)** & starter draft `ai-makes-building-easier.mdx` | Blocked (`HTTP 307` login redirect) — needs manual text, URL & date |

---

### Existing Repository Starter Draft (Not One of the 12 External Listings)

- [`content/articles/ai-makes-building-easier.mdx`](file:///Users/yatishgurrala/Desktop/PersonalDocs/Side%20hustle/portfolio/content/articles/ai-makes-building-easier.mdx) — *AI Makes Building Easier. Choosing What to Build Is Getting Harder.* (`publicationStatus: "draft"`, `publishedAt: "2026-11-29"`). Compare against **#10** and **#12** before publishing so no overlapping article ships twice.

---

## 4. Manual Export Checklist (For Remaining Batches 2–4)

For each LinkedIn or X article you are ready to migrate next, paste:
1. **Original URL** (`https://www.linkedin.com/pulse/...` or `https://x.com/yatishgurrala/...`)
2. **Exact publication date** (`YYYY-MM-DD`)
3. **Full copied article text / Markdown** (plus confirm which cover image goes with it if multiple look similar)
