import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { buildMetadata } from "@/lib/metadata";
import { getContentRepository } from "@/lib/content-repository";
import { isValidMailtoUrl, sanitizeExternalHttpsUrl } from "@/lib/url-validation";

export const metadata = buildMetadata({
  title: "Contact | Hiring, Consulting & Product Inquiries — Yatish",
  description:
    "Reach out to Yatish Gurrala regarding senior engineering roles, international contracts, technical consulting, Techbckp services, or product support.",
  path: "/contact",
});

const inquiryChannels = [
  {
    eyebrow: "Hiring & Contracts",
    title: "Engineering Roles & International Contracts",
    description:
      "Senior Mobile Engineer (Android, Kotlin, Flutter), Full-Stack Product Engineer, AI Product Engineer, or Founding Engineer opportunities.",
  },
  {
    eyebrow: "Advisory",
    title: "Technical Consulting & Architecture",
    description:
      "Focused discussions on AI/RAG architecture, MVP scoping, mobile modernization, or engineering roadmap reviews.",
  },
  {
    eyebrow: "Products & Store",
    title: "Product Support & Collaborations",
    description:
      "Questions, feedback, or partnership inquiries regarding ResumeLoopAI, CiteGPT, CalSnapAI, or upcoming developer resources.",
  },
];

const projectTypes = [
  "Hiring / Engineering role",
  "International contract",
  "AI and SaaS development",
  "Mobile app development",
  "Web application development",
  "MVP development",
  "Technical consulting",
  "Product support",
];

export default async function ContactPage() {
  const repository = await getContentRepository();
  const [contactFormConfig, socialLinks] = await Promise.all([
    repository.getContactConfig(),
    repository.getSocialLinks(),
  ]);

  if (!contactFormConfig) {
    return null;
  }

  const primaryButtonStyle = {
    backgroundColor: "var(--button-primary-bg)",
    color: "var(--button-primary-fg)",
    borderColor: "var(--button-primary-border)",
  };

  const safeFormEndpoint = sanitizeExternalHttpsUrl(contactFormConfig.formspreeEndpoint);
  const safeEmailLink = isValidMailtoUrl(contactFormConfig.emailLink)
    ? contactFormConfig.emailLink.trim()
    : undefined;
  const safeBookingLink = sanitizeExternalHttpsUrl(contactFormConfig.calendlyLink);
  const safeGoogleFormLink = sanitizeExternalHttpsUrl(contactFormConfig.googleFormLink);

  const hasForm = Boolean(safeFormEndpoint);
  const hasAlternativeLinks = Boolean(safeEmailLink || safeBookingLink || safeGoogleFormLink);
  const activeSocials = socialLinks
    .map((link) => ({ ...link, safeHref: sanitizeExternalHttpsUrl(link.href) }))
    .filter((link): link is typeof link & { safeHref: string } => Boolean(link.safeHref));

  return (
    <section className="section-space">
      <div className="page-shell space-y-10">
        <SectionHeading
          eyebrow="Contact"
          title="Start a conversation"
          description="Whether you are hiring for a senior engineering role, exploring technical consulting or Techbckp delivery, or reaching out about my software products, choose the best channel below."
        />

        <div className="grid gap-6 lg:grid-cols-3">
          {inquiryChannels.map((channel) => (
            <article key={channel.title} className="grid-card space-y-3">
              <p className="eyebrow">{channel.eyebrow}</p>
              <h2 className="text-xl font-semibold tracking-tight">{channel.title}</h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {channel.description}
              </p>
            </article>
          ))}
        </div>

        {!hasForm && !hasAlternativeLinks ? (
          <article className="surface mx-auto max-w-2xl space-y-6 p-8 text-center sm:p-12">
            <h2 className="text-2xl font-semibold tracking-tight">Direct Channels</h2>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              Connect directly via LinkedIn, GitHub, or Techbckp for hiring, consulting, contract work, or product inquiries.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {activeSocials.map((link) => (
                <ButtonLink
                  key={link.label}
                  href={link.safeHref}
                  external
                  variant={link.label === "LinkedIn" ? "primary" : "secondary"}
                  analyticsEvent="contact_click"
                  analyticsProps={{ channel: link.label.toLowerCase() }}
                  analyticsKey={`contact-channel-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </ButtonLink>
              ))}
            </div>
          </article>
        ) : (
          <div className={hasForm ? "grid gap-6 lg:grid-cols-[1.1fr_0.9fr]" : "grid gap-6"}>
            {hasForm && safeFormEndpoint ? (
              <article className="surface p-8 sm:p-10">
                <form action={safeFormEndpoint} method="POST" className="grid gap-5">
                  <input type="hidden" name="_subject" value="yatish.io inquiry" />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium">
                      <span>Name</span>
                      <input
                        className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-slate-950/70"
                        type="text"
                        name="name"
                        required
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium">
                      <span>Email</span>
                      <input
                        className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-slate-950/70"
                        type="email"
                        name="email"
                        required
                      />
                    </label>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium">
                      <span>Organization</span>
                      <input
                        className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-slate-950/70"
                        type="text"
                        name="company"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium">
                      <span>Inquiry type</span>
                      <select
                        className="w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-slate-950/70"
                        name="projectType"
                        required
                      >
                        <option value="">Select an inquiry type</option>
                        {projectTypes.map((projectType) => (
                          <option key={projectType} value={projectType}>
                            {projectType}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="space-y-2 text-sm font-medium">
                    <span>Details</span>
                    <textarea
                      className="min-h-40 w-full rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-slate-950/70"
                      name="projectDescription"
                      required
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex w-fit items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
                    style={primaryButtonStyle}
                  >
                    Send inquiry
                  </button>
                </form>
              </article>
            ) : null}

            <div className={hasForm ? "grid gap-6" : "grid gap-6 md:grid-cols-2"}>
              {hasAlternativeLinks ? (
                <article className="grid-card flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold tracking-tight">Direct contact options</h2>
                    <ul className="space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {safeEmailLink ? (
                        <li>
                          <a
                            className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                            href={safeEmailLink}
                          >
                            Email ({safeEmailLink.replace(/^mailto:/i, "")})
                          </a>
                        </li>
                      ) : null}
                      {safeBookingLink ? (
                        <li>
                          <a
                            className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                            href={safeBookingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Book a call
                          </a>
                        </li>
                      ) : null}
                      {safeGoogleFormLink ? (
                        <li>
                          <a
                            className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                            href={safeGoogleFormLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Inquiry form
                          </a>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                  {safeEmailLink ? (
                    <div>
                      <ButtonLink
                        href={safeEmailLink}
                        analyticsEvent="contact_click"
                        analyticsProps={{ channel: "email", placement: "contact_page" }}
                        analyticsKey="contact-page-email"
                      >
                        Email {safeEmailLink.replace(/^mailto:/i, "")}
                      </ButtonLink>
                    </div>
                  ) : null}
                </article>
              ) : null}
              {activeSocials.length > 0 ? (
                <article className="grid-card">
                  <h2 className="text-2xl font-semibold tracking-tight">Profiles &amp; studio</h2>
                  <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {activeSocials.map((link) => (
                      <li key={link.label}>
                        <a
                          className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                          href={link.safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                        </a>
                        {link.note ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{link.note}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </article>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
