# Google Search Console Verification Guide (`yatish.io`)

Domain-level verification via Hostinger DNS TXT record is recommended because it covers the entire `yatish.io` domain without adding extra HTML tags and requires zero code changes.

## 1. Domain Verification via Hostinger DNS TXT (Recommended)

1. Open [Google Search Console](https://search.google.com/search-console) and click **Add property**.
2. Choose **Domain** (not URL prefix) and enter:
   ```text
   yatish.io
   ```
3. Google will display a verification TXT value looking like:
   ```text
   google-site-verification=<unique-token>
   ```
4. Sign in to **Hostinger** → **Domains** → `yatish.io` → **DNS / Nameservers**.
5. Add a **TXT** record (do **not** modify existing `A` or `CNAME` records):
   - **Type:** `TXT`
   - **Name / Host:** `@`
   - **TXT Value:** `google-site-verification=<unique-token>`
   - **TTL:** `300` (or default)
6. Wait 5–15 minutes for DNS propagation, then click **Verify** in Google Search Console.

## 2. Optional Fallback: HTML Meta Tag Verification

If you ever prefer URL-prefix verification instead of DNS TXT, set the following environment variable in Vercel (Production) without editing code:

```bash
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token-only>
```

`app/layout.tsx` automatically emits `<meta name="google-site-verification" content="..." />` when this variable is present.

## 3. Submitting the Sitemap

Once ownership is verified:

1. Open **Sitemaps** in Google Search Console.
2. Submit:
   ```text
   https://yatish.io/sitemap.xml
   ```
3. Confirm `https://yatish.io/robots.txt` is reachable and references `https://yatish.io/sitemap.xml`.

> **Note on indexing:** Submitting a sitemap helps Google discover canonical URLs on `yatish.io`, including newly published native articles, but **sitemap submission does not guarantee immediate or complete indexing**. Indexing depends on Google's crawl schedule, content originality, and quality signals.
