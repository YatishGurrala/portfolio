"use client";

import Link from "next/link";
import { ReactNode } from "react";

import { appendReferralParams, type AnalyticsEventName } from "@/lib/analytics";
import { trackAnalyticsEvent } from "@/lib/analytics-client";

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  external?: boolean;
  analyticsEvent?: AnalyticsEventName;
  analyticsProps?: Record<string, unknown>;
  analyticsKey?: string;
  referralCampaign?: string;
  className?: string;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
  analyticsEvent,
  analyticsProps,
  analyticsKey,
  referralCampaign,
  className: extraClassName = "",
}: ButtonLinkProps) {
  const isPrimary = variant === "primary";
  const className = [
    "inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500",
    extraClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const style = isPrimary
    ? {
        backgroundColor: "var(--button-primary-bg)",
        color: "var(--button-primary-fg)",
        borderColor: "var(--button-primary-border)",
      }
    : {
        backgroundColor: "var(--button-secondary-bg)",
        color: "var(--button-secondary-fg)",
        borderColor: "var(--button-secondary-border)",
      };

  const handleClick = () => {
    if (!analyticsEvent) {
      return;
    }
    trackAnalyticsEvent(analyticsEvent, analyticsProps, {
      clickKey: analyticsKey || href,
    });
  };

  if (href.trim().toLowerCase().startsWith("mailto:")) {
    return (
      <a className={className} style={style} href={href.trim()} onClick={handleClick}>
        {children}
      </a>
    );
  }

  if (external) {
    const resolvedHref = referralCampaign
      ? appendReferralParams(href, { campaign: referralCampaign }) || href
      : href;

    return (
      <a
        className={className}
        style={style}
        href={resolvedHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link className={className} style={style} href={href} onClick={handleClick}>
      {children}
    </Link>
  );
}
