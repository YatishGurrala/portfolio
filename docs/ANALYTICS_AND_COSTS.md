# Vercel Web Analytics & Speed Insights — Pricing, Limits & Controls (`yatish.io`)

Both **Vercel Web Analytics** and **Vercel Speed Insights** are installed in the codebase and **disabled by default** until explicitly authorized via environment variables and enabled in the Vercel Dashboard.

---

## 1. Verified Official Pricing (Vercel Pro Plan)

### Vercel Web Analytics (Pro Plan)
- **Monthly plan base:** Pro costs **\$20/month per seat** and includes a **\$20/month flexible usage credit** shared across metered team resources.
- **Included static event allowance on Pro:** **None** (unlike Hobby's 50,000 free events/month). All Web Analytics events on Pro are metered against your \$20/month usage credit first.
- **Usage / overage rate:** **\$0.03 per 1,000 events** (\$3.00 per 100,000 events).
  - Example: 10,000 events/month = **\$0.30/month** (covered within the \$20 monthly credit).
- **Custom events on Pro:** Included. Standard Pro supports up to **2 scalar properties per custom event** (automatically enforced by `sanitizeAnalyticsProperties()` in `lib/analytics.ts`). Every custom event counts as 1 analytics event.
- **Optional Web Analytics Plus add-on:** **\$10/month per team** (unlocks up to 8 custom event properties, UTM dashboard breakdowns, and 24-month retention). **Not required** for Phase 3B.

### Vercel Speed Insights (Pro Plan)
- **Standard tier (Free):** Included at **\$0** on Pro with **10,000 data points per 30 days** (shared across the team) showing the Real Experience Score (RES). When the 10,000-event cap is reached, collection **automatically pauses** until the cycle resets — **no automatic overage charges**.
- **Optional Speed Insights Plus add-on:** **\$10/month per project + \$0.65 per 10,000 events** (no free allowance). **Keep disabled** unless detailed element-level RUM diagnostics are explicitly needed.

---

## 2. Spending Controls (Vercel Spend Management)

Vercel Pro includes **Advanced Spend Management** at no extra cost:
1. Open **Vercel Dashboard → Team Settings → Billing → Spend Management**.
2. Set a monthly hard spending cap (e.g., **\$25** or **\$30** above your base seat) with email/webhook alerts at 50%, 75%, and 100%.
3. Configure threshold notifications before enabling Web Analytics in production.

---

## 3. Privacy, Deduplication & Opt-In Controls

- **Privacy:** Vercel Web Analytics is cookie-free and does not track users across sites. Additionally, `lib/analytics.ts` strips all PII-like keys (`email`, `name`, `phone`, `message`, `address`, `token`, `ip`, etc.) and email-shaped string values, and limits every custom event to at most **2 flat scalar properties**.
- **Duplicate prevention:** `EventDeduplicator` ensures page-view events (`article_view`, `store_item_view`) emit at most once per session and click events debounce rapid double-clicks (800ms window).
- **Referral attribution:** `appendReferralParams()` adds `utm_source=yatish.io` and `utm_medium=referral` (plus optional `utm_campaign`) to outbound product/newsletter links while strictly preserving existing `utm_*` query parameters and URL `#fragments`.

### How to Enable Later (When Authorized)
1. Enable **Web Analytics** and/or **Speed Insights** (Standard free tier) inside Vercel Project Settings for `yatish-portfolio`.
2. Add the desired opt-in environment variable(s) in Vercel **Production** Environment Variables and redeploy:

```bash
NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS=true
NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS=true
```
