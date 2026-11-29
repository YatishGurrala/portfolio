import type { NewsletterConfig, NewsletterProvider } from "@/data/types";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

const VALID_PROVIDERS: readonly NewsletterProvider[] = [
  "substack",
  "brevo",
  "kit",
  "buttondown",
  "beehiiv",
] as const;

function parseProvider(raw: string | undefined): NewsletterProvider {
  const normalized = (raw || "substack").trim().toLowerCase();
  if ((VALID_PROVIDERS as readonly string[]).includes(normalized)) {
    return normalized as NewsletterProvider;
  }
  return "substack";
}

/**
 * Resolves the verified newsletter configuration from environment variables.
 * Never fabricates a Substack URL: if NEXT_PUBLIC_NEWSLETTER_URL is missing or
 * invalid, returns `enabled: false` so UI components omit the newsletter block
 * rather than showing a broken or fake subscription form.
 */
export function resolveNewsletterConfig(
  env: Record<string, string | undefined> = process.env
): NewsletterConfig {
  const provider = parseProvider(env.NEXT_PUBLIC_NEWSLETTER_PROVIDER);
  const publicationUrl = sanitizeExternalHttpsUrl(env.NEXT_PUBLIC_NEWSLETTER_URL);
  const publicationName = (env.NEXT_PUBLIC_NEWSLETTER_NAME || "Yatish's Newsletter").trim();

  const providerLabel =
    provider === "substack"
      ? "Substack"
      : provider === "brevo"
        ? "Brevo"
        : provider === "kit"
          ? "Kit"
          : provider === "buttondown"
            ? "Buttondown"
            : "Beehiiv";

  return {
    enabled: Boolean(publicationUrl),
    provider,
    providerLabel,
    publicationName,
    publicationUrl,
    eyebrow: "Newsletter",
    heading: "Notes on building software, products, and a thoughtful life.",
    description:
      "Occasional essays and practical lessons on engineering, AI products, indie growth, career decisions, and personal systems — sent via " +
      providerLabel +
      ".",
    ctaLabel: `Subscribe on ${providerLabel}`,
  };
}
