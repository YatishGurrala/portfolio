import { EnterpriseLogosStrip } from "@/components/sections/enterprise-experience-showcase";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { education, enterpriseDomainHighlights } from "@/data/experience";
import { getContentRepository } from "@/lib/content-repository";
import { buildMetadata } from "@/lib/metadata";
import { isValidMailtoUrl } from "@/lib/url-validation";

export const metadata = buildMetadata({
  title: "About Yatish Gurrala | Engineer, Founder & Creator",
  description:
    "Learn about Yatish Gurrala — Engineer, Founder, and Creator bridging enterprise software engineering experience with independent AI SaaS, mobile apps, and digital products.",
  path: "/about",
});

const aboutPillars = [
  {
    title: "Founder journey",
    body: "Through products like ResumeLoopAI, CiteGPT, CalSnapAI, and Techbckp, I focus on building practical software that solves real business and customer problems.",
  },
  {
    title: "Product-building philosophy",
    body: "The goal is not to add more features than necessary. The goal is to create a clearer path from idea to usable product while keeping architecture and delivery decisions responsible.",
  },
  {
    title: "Corporate engineering roots",
    body: "Years of building mission-critical mobile and enterprise software across U.S. organizations shape the rigor, reliability, and architectural judgment behind every product I ship.",
  },
  {
    title: "Architecture & execution",
    body: "From system design and mobile architecture to CI/CD automation and production release, I treat engineering quality as the foundation for long-term product trust.",
  },
];

export default async function AboutPage() {
  const repository = await getContentRepository();
  const [siteConfig, skillCategories, contactConfig] = await Promise.all([
    repository.getSiteProfile(),
    repository.getSkillCategories(),
    repository.getContactConfig(),
  ]);

  if (!siteConfig) {
    return null;
  }

  const safeEmailLink = isValidMailtoUrl(contactConfig?.emailLink)
    ? contactConfig!.emailLink.trim()
    : "mailto:hello@yatish.io";

  return (
    <section className="section-space">
      <div className="page-shell space-y-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow={`About · ${siteConfig.name} · Engineer · Founder · Creator`}
            title="Engineer, founder, and creator turning ideas into production software"
            description="Applying corporate American engineering experience to build independent AI SaaS platforms, mobile apps, and practical digital products."
          />
          <div className="flex shrink-0 flex-wrap gap-3">
            <ButtonLink href="/products" variant="secondary">
              Explore Products
            </ButtonLink>
            <ButtonLink href="/contact">Get in Touch</ButtonLink>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {aboutPillars.map((pillar) => (
            <article key={pillar.title} className="grid-card">
              <h2 className="text-2xl font-semibold tracking-tight">{pillar.title}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{pillar.body}</p>
            </article>
          ))}
        </div>

        {/* Concise Professional Background & Supportive Enterprise Credibility */}
        <article id="background" className="surface scroll-mt-28 space-y-6 p-7 sm:p-9">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="eyebrow">Professional background</p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Engineering background & domain experience
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Before dedicating my focus to building independent products and consulting, I engineered production software across major U.S. enterprises.
              </p>
            </div>
            <ButtonLink href="/projects" variant="secondary">
              View Case Studies →
            </ButtonLink>
          </div>

          <EnterpriseLogosStrip />

          <ul className="flex flex-wrap gap-2.5 border-y border-neutral-200/75 py-5 dark:border-white/10">
            {enterpriseDomainHighlights.map((item) => (
              <li
                key={item.title}
                className="rounded-full border border-neutral-200/80 bg-white/80 px-3.5 py-1.5 text-sm font-medium text-neutral-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200"
              >
                {item.title}
              </li>
            ))}
          </ul>

          <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Previously supported organizations represent prior professional and client engineering engagements — not customers, sponsors, or endorsers of independent products.
          </p>
        </article>

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="surface space-y-5 p-8 sm:p-10">
            <div className="space-y-1.5">
              <p className="eyebrow">Brand identity</p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Engineer · Founder · Creator
              </h2>
            </div>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              My work brings together independent AI SaaS products, cross-platform mobile apps, developer resources, and select consulting through Techbckp.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {siteConfig.roleSummary.map((item) => (
                <span key={item} className="tag text-xs">
                  {item}
                </span>
              ))}
            </div>
          </article>

          <article id="education" className="surface scroll-mt-28 space-y-5 p-8 sm:p-10">
            <div className="space-y-1.5">
              <p className="eyebrow">Academic background</p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Education</h2>
            </div>
            <div className="space-y-4">
              {education.map((entry) => (
                <div
                  key={entry.degree}
                  className="rounded-2xl border border-neutral-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <p className="mono-label text-[10px] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                    {entry.level}
                  </p>
                  <h3 className="mt-1 text-base font-semibold leading-snug text-neutral-950 dark:text-white">
                    {entry.degree}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                    {entry.institution}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>

        <article className="surface p-8 sm:p-10">
          <h2 className="text-3xl font-semibold tracking-tight">Technologies</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {skillCategories.map((category) => (
              <div key={category.title} className="grid-card">
                <h3 className="text-xl font-semibold tracking-tight">{category.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {category.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>

        <article className="surface flex flex-col gap-5 px-7 py-9 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="eyebrow">Work together</p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Interested in product builds, AI tooling, or technical advising?
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-neutral-600 dark:text-neutral-300">
              Reach out via{" "}
              <a
                href={safeEmailLink}
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 dark:text-white"
              >
                {safeEmailLink.replace(/^mailto:/i, "")}
              </a>{" "}
              or explore my independent products and writing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/contact">Contact Me</ButtonLink>
            <ButtonLink href="/products" variant="secondary">
              Explore Products
            </ButtonLink>
          </div>
        </article>
      </div>
    </section>
  );
}
