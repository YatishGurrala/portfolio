export const DEFAULT_LOCAL_SITE_URL = "http://localhost:3000";

const LOCAL_HOST_PATTERN =
  /^(localhost|127(?:\.\d{1,3}){3}|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2}|0\.0\.0\.0|\[::1\]|::1)(?::\d+)?(?:\/|$)/i;

export interface SiteUrlEnv {
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL?: string;
}

/**
 * Normalize a configured site URL (with or without protocol, with or without trailing slash)
 * into a canonical base URL without a trailing slash (e.g. "https://yatish.io" or "http://localhost:3000").
 */
export function normalizeSiteUrl(
  rawUrl?: string | null,
  fallback: string = DEFAULT_LOCAL_SITE_URL
): string {
  const trimmed = (rawUrl ?? "").trim();
  const candidate = trimmed.length > 0 ? trimmed : fallback;

  const withProtocol = /^https?:\/\//i.test(candidate)
    ? candidate
    : `${LOCAL_HOST_PATTERN.test(candidate) ? "http" : "https"}://${candidate}`;

  const parsed = new URL(withProtocol);
  const cleanPath = parsed.pathname.replace(/\/+$/, "");

  return `${parsed.origin}${cleanPath}`;
}

/**
 * Resolve the authoritative site URL from environment variables.
 * Uses direct dot notation on process.env so Next.js can inline NEXT_PUBLIC_* vars at build time.
 */
export function resolveSiteUrl(env?: SiteUrlEnv): string {
  const rawSiteUrl =
    env !== undefined
      ? (env.NEXT_PUBLIC_SITE_URL ?? "").trim()
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  const rawVercelProdUrl =
    env !== undefined
      ? (env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? "").trim()
      : (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? "").trim();

  return normalizeSiteUrl(rawSiteUrl || rawVercelProdUrl || DEFAULT_LOCAL_SITE_URL);
}

/**
 * Build an absolute canonical URL for a given path against the normalized site URL.
 */
export function buildAbsoluteUrl(path = "", baseSiteUrl?: string): string {
  const normalizedBase = normalizeSiteUrl(baseSiteUrl ?? resolveSiteUrl());
  const baseUrl = new URL(normalizedBase);
  const trimmedPath = path.trim();

  const [pathWithoutHash, hash = ""] = trimmedPath.split("#");
  const [pathnamePart, search = ""] = pathWithoutHash.split("?");

  const cleanPath = pathnamePart
    .replace(/^\/+/, "")
    .replace(/\/{2,}/g, "/")
    .replace(/\/+$/, "");

  const existingPath = baseUrl.pathname.replace(/\/+$/, "");
  const combinedPath = cleanPath ? `${existingPath}/${cleanPath}` : existingPath;

  const searchSuffix = search ? `?${search}` : "";
  const hashSuffix = hash ? `#${hash}` : "";

  if (!combinedPath) {
    return `${baseUrl.origin}${searchSuffix}${hashSuffix}`;
  }

  return `${baseUrl.origin}${combinedPath}${searchSuffix}${hashSuffix}`;
}

