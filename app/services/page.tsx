import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { buildMetadata } from "@/lib/metadata";
import { getContentRepository } from "@/lib/content-repository";
import { isValidMailtoUrl, sanitizeExternalHttpsUrl } from "@/lib/url-validation";

export const metadata = buildMetadata({
  title: "Services | Technical Consulting, Contracts & Techbckp — Yatish",
  description:
    "Personal technical consulting, senior mobile and full-stack engineering contracts, and Techbckp product development services.",
  path: "/services",
});

const sections = [
  {
    title: "AI and SaaS Development",
    description:
      "AI integrations, RAG applications, SaaS dashboards, subscription systems, API integrations, AI chatbots, and internal AI tools.",
    slugs: ["ai-saas-development"],
  },
  {
    title: "Mobile App Development",
    description:
      "Native Android development, Kotlin, Jetpack Compose, app improvements, API integration, Firebase, payments, and release support.",
    slugs: ["mobile-app-development"],
  },
  {
    title: "Web Development",
    description:
      "SaaS applications, business websites, admin dashboards, landing pages, e-commerce, performance improvements, and responsive frontend work.",
    slugs: ["web-application-development", "website-ecommerce-development"],
  },
  {
    title: "MVP and Product Development",
    description:
      "Idea validation, requirements planning, product roadmaps, prototype development, MVP delivery, launch preparation, and improvement guidance.",
    slugs: [
      "mvp-development",
      "product-engineering",
      "application-modernization",
      "technical-consulting",
    ],
  },
];

export default async function ServicesPage() {
  const repository = await getContentRepository();
  const [services, socialLinks, contactConfig] = await Promise.all([
    repository.getPublishedServices(),
    repository.getSocialLinks(),
    repository.getContactConfig(),
  ]);

  const coreServices = services.filter((service) => service.category === "Core");
  const techbckpUrl = sanitizeExternalHttpsUrl(
    socialLinks.find((item) => item.label === "Techbckp")?.href
  );
  const safeEmailLink = isValidMailtoUrl(contactConfig?.emailLink)
    ? contactConfig!.emailLink.trim()
    : undefined;

  return (
    <section className="section-space">
      <div className="page-shell space-y-12">
        <SectionHeading
          eyebrow="Services"
          title="Consulting, contract engineering, and product development"
          description="Three clear ways to work together — direct personal consulting, hands-on senior engineering contracts, or dedicated product development services through Techbckp."
        />

        {/* Clear 3-track distinction */}
        <div className="grid gap-6 lg:grid-cols-3">
          <article className="grid-card flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="eyebrow">Direct Advisory</p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Personal Technical Consulting
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Architecture reviews, AI/RAG feasibility analysis, mobile modernization strategy, and pragmatic delivery roadmaps for founders and engineering leaders.
              </p>
            </div>
            <div>
              <ButtonLink
                href="/contact"
                variant="secondary"
                analyticsEvent="consulting_inquiry"
                analyticsProps={{ track: "personal_consulting" }}
                analyticsKey="services-personal-consulting"
              >
                Request Consulting
              </ButtonLink>
            </div>
          </article>

          <article className="grid-card flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="eyebrow">Hands-On Roles</p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Engineering &amp; International Contracts
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Senior Mobile Engineer (Android, Kotlin, Flutter) and Full-Stack Product Engineer (Next.js, TypeScript, PostgreSQL) support for remote teams and international contracts.
              </p>
            </div>
            <div>
              <ButtonLink
                href="/contact"
                variant="secondary"
                analyticsEvent="consulting_inquiry"
                analyticsProps={{ track: "engineering_contract" }}
                analyticsKey="services-engineering-contract"
              >
                Discuss a Role or Contract
              </ButtonLink>
            </div>
          </article>

          <article className="grid-card flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="eyebrow">Separate Business Brand</p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Techbckp Product Studio
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                End-to-end MVP builds, business websites, and product development services operated under the separate Techbckp agency brand.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {techbckpUrl ? (
                <ButtonLink
                  href={techbckpUrl}
                  external
                  referralCampaign="services_techbckp"
                  analyticsEvent="consulting_inquiry"
                  analyticsProps={{ track: "techbckp_outbound" }}
                  analyticsKey="services-techbckp"
                >
                  Visit Techbckp
                </ButtonLink>
              ) : null}
              <ButtonLink
                href="/contact"
                variant="secondary"
                analyticsEvent="consulting_inquiry"
                analyticsProps={{ track: "techbckp_inquiry" }}
                analyticsKey="services-techbckp-contact"
              >
                Inquire
              </ButtonLink>
            </div>
          </article>
        </div>

        <div className="grid gap-6">
          {sections.map((section) => (
            <article key={section.title} className="surface p-8 sm:p-10">
              <h2 className="text-3xl font-semibold tracking-tight">{section.title}</h2>
              <p className="mt-3 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300">
                {section.description}
              </p>
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {coreServices
                  .filter((service) => section.slugs.includes(service.slug))
                  .map((service) => (
                    <div key={service.slug} className="grid-card">
                      <h3 className="text-xl font-semibold tracking-tight">{service.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {service.summary}
                      </p>
                      <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">
                        {service.businessOutcome}
                      </p>
                      <ul className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
                        {service.deliverables.map((deliverable) => (
                          <li
                            key={deliverable}
                            className="rounded-full border border-slate-200/70 px-3 py-2 dark:border-white/10"
                          >
                            {deliverable}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            </article>
          ))}
        </div>

        <article className="surface flex flex-col gap-5 px-6 py-8 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="eyebrow">Scope &amp; Availability</p>
            <h2 className="text-3xl font-semibold tracking-tight">
              Engagements are scoped directly around your product goals.
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              Share your timeline, technical context, and goals to align on the right collaboration format.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink
              href="/contact"
              analyticsEvent="consulting_inquiry"
              analyticsProps={{ track: "services_footer" }}
              analyticsKey="services-footer-cta"
            >
              Start a Conversation
            </ButtonLink>
            {safeEmailLink ? (
              <ButtonLink
                href={safeEmailLink}
                variant="secondary"
                analyticsEvent="contact_click"
                analyticsProps={{ channel: "email", placement: "services_page" }}
                analyticsKey="services-email-cta"
              >
                {safeEmailLink.replace(/^mailto:/i, "")}
              </ButtonLink>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
}
