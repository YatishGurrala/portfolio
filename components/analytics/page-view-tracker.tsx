"use client";

import { useEffect } from "react";

import type { AnalyticsEventName } from "@/lib/analytics";
import { trackAnalyticsEvent } from "@/lib/analytics-client";

interface PageViewTrackerProps {
  event: Extract<AnalyticsEventName, "article_view" | "store_item_view">;
  slug: string;
  category?: string;
}

export function PageViewTracker({ event, slug, category }: PageViewTrackerProps) {
  useEffect(() => {
    trackAnalyticsEvent(
      event,
      {
        slug,
        ...(category ? { category } : {}),
      },
      { onceKey: slug }
    );
  }, [event, slug, category]);

  return null;
}
