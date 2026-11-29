import { ButtonLink } from "@/components/ui/button-link";
import { resolveNewsletterConfig } from "@/data/newsletter";
import type { NewsletterConfig } from "@/data/types";

interface NewsletterSectionProps {
  config?: NewsletterConfig;
  placement?: string;
  compact?: boolean;
}

/**
 * Reusable provider-agnostic newsletter CTA card.
 * Renders nothing when no verified external publication URL is configured,
 * ensuring yatish.io never displays a fake or broken subscription form.
 */
export function NewsletterSection({
  config = resolveNewsletterConfig(),
  placement = "general",
  compact = false,
}: NewsletterSectionProps) {
  if (!config.enabled || !config.publicationUrl) {
    return null;
  }

  return (
    <aside
      aria-label="Newsletter subscription"
      className={`surface flex flex-col gap-6 ${
        compact ? "p-6 sm:p-8" : "px-7 py-9 sm:px-10 sm:py-11"
      } lg:flex-row lg:items-center lg:justify-between`}
    >
      <div className="max-w-2xl space-y-2.5">
        <p className="eyebrow">
          {config.eyebrow} · {config.providerLabel}
        </p>
        <h2 className={compact ? "text-xl font-semibold tracking-tight sm:text-2xl" : "section-title"}>
          {config.heading}
        </h2>
        <p className="text-sm leading-7 text-neutral-600 sm:text-base dark:text-neutral-300">
          {config.description}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <ButtonLink
          href={config.publicationUrl}
          external
          referralCampaign={`newsletter_${placement}`}
          analyticsEvent="newsletter_outbound_click"
          analyticsProps={{
            provider: config.provider,
            placement,
          }}
          analyticsKey={`newsletter-${placement}`}
        >
          {config.ctaLabel} ↗
        </ButtonLink>
      </div>
    </aside>
  );
}
