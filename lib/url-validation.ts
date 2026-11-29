/**
 * Validate that an external URL uses HTTPS and parses cleanly.
 * Rejects javascript:, data:, http:, relative strings, and malformed URLs.
 */
export function isValidExternalHttpsUrl(rawUrl?: string | null): boolean {
  if (!rawUrl) {
    return false;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

/**
 * Return a trimmed, validated external HTTPS URL or undefined if invalid/empty.
 */
export function sanitizeExternalHttpsUrl(rawUrl?: string | null): string | undefined {
  if (!isValidExternalHttpsUrl(rawUrl)) {
    return undefined;
  }

  return new URL(rawUrl!.trim()).toString();
}

/**
 * Validate a mailto: link (e.g. mailto:hello@yatish.io) cleanly.
 */
export function isValidMailtoUrl(rawUrl?: string | null): boolean {
  if (!rawUrl) {
    return false;
  }

  const trimmed = rawUrl.trim();
  if (!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}
