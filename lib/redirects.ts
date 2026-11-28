import type { Redirect } from "next/dist/lib/load-custom-routes";

import { normalizeSiteUrl, resolveSiteUrl, type SiteUrlEnv } from "./site-url";

/**
 * Exact verified legacy production hostnames eligible for code-level permanent redirects
 * ONLY if native Vercel domain redirects are unavailable or insufficient.
 *
 * Explicitly excluded:
 * - Branch aliases (e.g. yatish-portfolio-git-main-ygs-projects-1f5dda0c.vercel.app)
 * - Team-scoped aliases until verified (e.g. yatish-portfolio-ygs-projects-1f5dda0c.vercel.app)
 * - Unique preview deployment URLs (yatish-portfolio-<hash>-ygs-projects-1f5dda0c.vercel.app)
 * - localhost / loopback hosts
 */
export const VERIFIED_LEGACY_PRODUCTION_HOSTS = [
  "yatishg.vercel.app",
  "yatish-portfolio-seven.vercel.app",
] as const;

const LOCAL_HOSTNAME_PATTERN = /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1\]|::1)$/i;

export interface LegacyRedirectOptions {
  enabled?: boolean;
  canonicalSiteUrl?: string;
  legacyHosts?: readonly string[];
}

/**
 * Build Next.js host-matched permanent redirects from verified legacy production hostnames
 * to the canonical production site URL.
 *
 * Safety guarantees:
 * - Disabled by default unless explicitly enabled (prevents premature redirect activation
 *   before the custom domain is operational).
 * - Never activates for localhost or non-HTTPS targets.
 * - Never creates a redirect loop (skips any legacy host matching the canonical host).
 * - Matches exact hostnames only (never redirects preview deployments or branch aliases).
 * - Preserves pathname (`/:path*`) and query parameters automatically in Next.js.
 */
export function buildLegacyHostRedirects(options: LegacyRedirectOptions = {}): Redirect[] {
  const enabled =
    options.enabled ?? process.env.ENABLE_LEGACY_HOST_REDIRECTS === "true";

  if (!enabled) {
    return [];
  }

  const canonicalUrl = normalizeSiteUrl(
    options.canonicalSiteUrl ?? resolveSiteUrl()
  );
  const parsedCanonical = new URL(canonicalUrl);

  // Never redirect toward localhost or insecure origins
  if (
    parsedCanonical.protocol !== "https:" ||
    LOCAL_HOSTNAME_PATTERN.test(parsedCanonical.hostname)
  ) {
    return [];
  }

  const canonicalHost = parsedCanonical.host.toLowerCase();
  const hosts = options.legacyHosts ?? VERIFIED_LEGACY_PRODUCTION_HOSTS;

  const rules: Redirect[] = [];

  for (const rawHost of hosts) {
    const host = rawHost.trim().toLowerCase();
    if (!host || host === canonicalHost || LOCAL_HOSTNAME_PATTERN.test(host)) {
      continue;
    }

    rules.push({
      source: "/:path*",
      has: [
        {
          type: "host",
          value: host,
        },
      ],
      destination: `${parsedCanonical.origin}/:path*`,
      permanent: true,
    });
  }

  return rules;
}

export function getConfiguredLegacyRedirects(
  env?: SiteUrlEnv & { ENABLE_LEGACY_HOST_REDIRECTS?: string }
): Redirect[] {
  const enabled =
    env !== undefined
      ? env.ENABLE_LEGACY_HOST_REDIRECTS === "true"
      : process.env.ENABLE_LEGACY_HOST_REDIRECTS === "true";

  return buildLegacyHostRedirects({
    enabled,
    canonicalSiteUrl: resolveSiteUrl(env),
  });
}
