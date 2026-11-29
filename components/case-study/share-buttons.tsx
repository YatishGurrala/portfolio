"use client";

import { useState } from "react";

import { trackAnalyticsEvent } from "@/lib/analytics-client";

interface ShareButtonsProps {
  title: string;
  url: string;
  contentSlug?: string;
}

export function ShareButtons({ title, url, contentSlug }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const canonicalUrl = url.trim();
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedTitle = encodeURIComponent(title);
  const secondaryStyle = {
    backgroundColor: "var(--button-secondary-bg)",
    color: "var(--button-secondary-fg)",
    borderColor: "var(--button-secondary-border)",
  };

  const trackShare = (channel: "linkedin" | "x" | "copy_link") => {
    trackAnalyticsEvent(
      "case_study_share",
      {
        channel,
        ...(contentSlug ? { slug: contentSlug } : {}),
      },
      { clickKey: `share-${channel}-${contentSlug || canonicalUrl}` }
    );
  };

  const copyLink = async () => {
    if (!canonicalUrl) {
      return;
    }

    await navigator.clipboard.writeText(canonicalUrl);
    trackShare("copy_link");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        className="inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:brightness-95 dark:hover:brightness-110"
        style={secondaryStyle}
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackShare("linkedin")}
      >
        Share on LinkedIn
      </a>
      <a
        className="inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:brightness-95 dark:hover:brightness-110"
        style={secondaryStyle}
        href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackShare("x")}
      >
        Share on X
      </a>
      <button
        type="button"
        className="inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:brightness-95 dark:hover:brightness-110"
        style={secondaryStyle}
        onClick={copyLink}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
