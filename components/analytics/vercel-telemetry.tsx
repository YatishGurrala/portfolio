"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import {
  isVercelAnalyticsEnabled,
  isVercelSpeedInsightsEnabled,
} from "@/lib/analytics";

/**
 * Conditionally mounts Vercel Web Analytics and Speed Insights only when
 * explicitly opted in via NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS /
 * NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS, preventing unapproved metered usage.
 */
export function VercelTelemetry() {
  const analyticsEnabled = isVercelAnalyticsEnabled();
  const speedInsightsEnabled = isVercelSpeedInsightsEnabled();

  if (!analyticsEnabled && !speedInsightsEnabled) {
    return null;
  }

  return (
    <>
      {analyticsEnabled ? <Analytics /> : null}
      {speedInsightsEnabled ? <SpeedInsights /> : null}
    </>
  );
}
