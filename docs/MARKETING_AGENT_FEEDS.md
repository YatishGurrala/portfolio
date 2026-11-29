# Marketing Agent Feed Integration Guide

`yatish.io` exposes two static, standards-compliant syndication feeds containing **published articles only** (drafts and archived articles are never included):

- **JSON Feed 1.1 (recommended for Marketing Agent):** `https://yatish.io/feed.json` (`Content-Type: application/feed+json; charset=utf-8`)
- **RSS 2.0 (for standard readers & syndication tools):** `https://yatish.io/rss.xml` (`Content-Type: application/rss+xml; charset=utf-8`)

Both feeds are also declared via `<link rel="alternate">` autodiscovery tags in `<head>`.

---

## 1. JSON Feed 1.1 Payload Structure

```json
{
  "version": "https://jsonfeed.org/version/1.1",
  "title": "Yatish",
  "home_page_url": "https://yatish.io",
  "feed_url": "https://yatish.io/feed.json",
  "language": "en",
  "items": [
    {
      "id": "https://yatish.io/articles/example-slug",
      "url": "https://yatish.io/articles/example-slug",
      "title": "Example Title",
      "summary": "Concise description",
      "content_text": "Concise description",
      "image": "https://yatish.io/articles/example-slug/opengraph-image",
      "date_published": "2026-12-01T00:00:00.000Z",
      "date_modified": "2026-12-05T00:00:00.000Z",
      "authors": [{ "name": "Yatish Gurrala", "url": "https://yatish.io" }],
      "tags": ["Product Building", "AI"],
      "_yatish": {
        "slug": "example-slug",
        "category": "Product Building",
        "article_type": "native",
        "canonical_url": "https://yatish.io/articles/example-slug",
        "reading_time_minutes": 5,
        "content_hash": "a1b2c3d4e5f60718",
        "related_products": [
          {
            "slug": "citegpt",
            "name": "CiteGPT",
            "url": "https://yatish.io/products/citegpt",
            "live_url": "https://citegpt.xyz"
          }
        ],
        "syndication_targets": ["LinkedIn", "X", "Substack"]
      }
    }
  ]
}
```

## 2. Polling, Change Detection & Deduplication Strategy

When the in-house Marketing Agent integrates with `yatish.io` in a future phase:

1. **Poll `https://yatish.io/feed.json`** on a scheduled cadence (e.g., hourly or daily) with HTTP caching (`If-None-Match` / `ETag` or simple conditional GET).
2. **Primary deduplication key:** Use `item.id` (the stable canonical URL, e.g. `https://yatish.io/articles/<slug>`).
3. **Update detection:** Store `(item.id, item._yatish.content_hash, item.date_modified)` in the Marketing Agent's state store:
   - If `item.id` has never been seen → queue initial repurposing drafts for targets in `item._yatish.syndication_targets` (LinkedIn, X, Substack).
   - If `item.id` was already seen and `content_hash` is unchanged → skip (strict deduplication, never re-draft or double-post).
   - If `item.id` was already seen and `content_hash` changed → optionally mark as "updated source" for manual review rather than auto-reposting.
4. **Product CTA grounding:** Use `item._yatish.related_products` to attach verified `yatish.io/products/<slug>` or `live_url` references in repurposed posts without hallucinating product URLs.
5. **Attribution:** When linking back to `yatish.io`, append platform UTM parameters (e.g., `?utm_source=linkedin&utm_medium=social&utm_campaign=<slug>`); `yatish.io` preserves incoming UTM parameters cleanly.
6. **Zero repo coupling:** No webhooks, API keys, or changes to the Marketing Agent repository are required on `yatish.io`.
