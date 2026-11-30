import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

export type AnalyticsEventName =
  | "product_outbound_click"
  | "article_view"
  | "store_item_view"
  | "checkout_click"
  | "newsletter_outbound_click"
  | "contact_click"
  | "consulting_inquiry"
  | "case_study_share";

export type AnalyticsScalar = string | number | boolean;
export type AnalyticsProperties = Record<string, AnalyticsScalar>;

const FORBIDDEN_KEY_PATTERN =
  /(email|mail|phone|tel|name|first|last|address|message|body|password|secret|token|cookie|auth|ip|user_?id|ssn)/i;
const EMAIL_VALUE_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const MAX_PRO_CUSTOM_PROPERTIES = 2;
const MAX_VALUE_LENGTH = 100;

/**
 * Sanitizes custom analytics properties to enforce:
 * 1. Zero PII (blocks email/name/phone/message/token keys and email-like values).
 * 2. Flat scalar values only (<= 100 chars).
 * 3. Vercel Pro standard custom-event limit (at most 2 properties per event).
 */
export function sanitizeAnalyticsProperties(
  raw?: Record<string, unknown>
): AnalyticsProperties {
  if (!raw) {
    return {};
  }

  const sanitized: AnalyticsProperties = {};
  let count = 0;

  for (const [key, value] of Object.entries(raw)) {
    if (count >= MAX_PRO_CUSTOM_PROPERTIES) {
      break;
    }
    const cleanKey = key.trim();
    if (!cleanKey || FORBIDDEN_KEY_PATTERN.test(cleanKey)) {
      continue;
    }
    if (value === null || value === undefined) {
      continue;
    }
    if (typeof value === "boolean" || typeof value === "number") {
      if (typeof value === "number" && !Number.isFinite(value)) {
        continue;
      }
      sanitized[cleanKey] = value;
      count += 1;
    } else if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed || EMAIL_VALUE_PATTERN.test(trimmed)) {
        continue;
      }
      sanitized[cleanKey] = trimmed.slice(0, MAX_VALUE_LENGTH);
      count += 1;
    }
  }

  return sanitized;
}

/**
 * Appends referral attribution query parameters (`utm_source`, `utm_medium`,
 * optional `utm_campaign`) to an external HTTPS URL while strictly preserving:
 * - any existing `utm_*` or non-UTM query parameters
 * - any existing URL `#fragment`
 */
export function appendReferralParams(
  rawUrl: string | undefined,
  options: {
    source?: string;
    medium?: string;
    campaign?: string;
  } = {}
): string | undefined {
  const safe = sanitizeExternalHttpsUrl(rawUrl);
  if (!safe) {
    return undefined;
  }

  try {
    const parsed = new URL(safe);
    const source = options.source || "yatish.io";
    const medium = options.medium || "referral";

    if (!parsed.searchParams.has("utm_source")) {
      parsed.searchParams.set("utm_source", source);
    }
    if (!parsed.searchParams.has("utm_medium")) {
      parsed.searchParams.set("utm_medium", medium);
    }
    if (options.campaign && !parsed.searchParams.has("utm_campaign")) {
      parsed.searchParams.set("utm_campaign", options.campaign);
    }

    return parsed.toString();
  } catch {
    return safe;
  }
}

/**
 * Reads Vercel Web Analytics opt-in state.
 * Uses direct `process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS` dot notation when
 * no override object is passed so Next.js / Turbopack inlines the flag into client bundles.
 */
export function isVercelAnalyticsEnabled(
  env?: Record<string, string | undefined>
): boolean {
  const raw = env
    ? env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS
    : process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS;
  return (raw ?? "").trim() === "true";
}

/**
 * Reads Vercel Speed Insights opt-in state.
 * Uses direct `process.env.NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS` dot notation when
 * no override object is passed so Next.js / Turbopack inlines the flag into client bundles.
 */
export function isVercelSpeedInsightsEnabled(
  env?: Record<string, string | undefined>
): boolean {
  const raw = env
    ? env.NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS
    : process.env.NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS;
  return (raw ?? "").trim() === "true";
}

/**
 * Stateful deduplicator preventing double-counted views (e.g. React Strict Mode)
 * and accidental rapid double-clicks.
 */
export class EventDeduplicator {
  private readonly seenOnce = new Set<string>();
  private readonly recentClicks = new Map<string, number>();

  constructor(private readonly clickCooldownMs = 800) {}

  shouldEmitOnce(key: string): boolean {
    if (this.seenOnce.has(key)) {
      return false;
    }
    this.seenOnce.add(key);
    return true;
  }

  shouldEmitClick(key: string, nowMs = Date.now()): boolean {
    const last = this.recentClicks.get(key);
    if (last !== undefined && nowMs - last < this.clickCooldownMs) {
      return false;
    }
    this.recentClicks.set(key, nowMs);
    return true;
  }
}
