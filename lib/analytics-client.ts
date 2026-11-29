"use client";

import { track } from "@vercel/analytics";

import {
  type AnalyticsEventName,
  EventDeduplicator,
  isVercelAnalyticsEnabled,
  sanitizeAnalyticsProperties,
} from "@/lib/analytics";

const deduper = new EventDeduplicator(800);

/**
 * Privacy-safe, deduplicated client-side event tracker wrapping Vercel Web Analytics.
 * - No-ops silently when NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS is not "true".
 * - Strips PII and caps properties to <= 2 scalars (Vercel Pro standard limit).
 * - Deduplicates views once per session and rapid clicks within an 800ms window.
 */
export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  properties?: Record<string, unknown>,
  options: { onceKey?: string; clickKey?: string } = {}
): boolean {
  if (!isVercelAnalyticsEnabled()) {
    return false;
  }

  if (options.onceKey && !deduper.shouldEmitOnce(`${eventName}:${options.onceKey}`)) {
    return false;
  }

  if (options.clickKey && !deduper.shouldEmitClick(`${eventName}:${options.clickKey}`)) {
    return false;
  }

  const safeProps = sanitizeAnalyticsProperties(properties);

  try {
    track(eventName, safeProps);
    return true;
  } catch {
    return false;
  }
}
