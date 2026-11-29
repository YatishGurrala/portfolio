import Image from "next/image";
import Link from "next/link";

import { ProductCard } from "@/components/products/product-card";
import { ProjectCard } from "@/components/projects/project-card";
import { StoreProductCard } from "@/components/store/store-product-card";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContentRepository } from "@/lib/content-repository";
import { serializeJsonLd } from "@/lib/json-ld";
import { buildAbsoluteUrl, normalizeSiteUrl } from "@/lib/site-url";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

export default async function HomePage() {
  const repository = await getContentRepository();
  const [
    siteConfig,
    socialLinks,
    skillCategories,
    featuredProducts,
    featuredStoreItems,
    publishedProjects,
    experiences,
    articles,
  ] = await Promise.all([
    repository.getSiteProfile(),
    repository.getSocialLinks(),
    repository.getSkillCategories(),
    repository.getFeaturedProducts(),
    repository.getFeaturedStoreItems(),
    repository.getPublishedProjects(),
    repository.getPublishedExperiences(),
    repository.getPublishedArticles(),
  ]);

  if (!siteConfig) {
    return null;
  }

  const siteUrl = normalizeSiteUrl(siteConfig.siteUrl);
  const validSocialLinks = socialLinks
    .map((item) => ({ ...item, safeHref: sanitizeExternalHttpsUrl(item.href) }))
    .filter((item): item is typeof item & { safeHref: string } => Boolean(item.safeHref));
  const techbckpUrl = validSocialLinks.find((item) => item.label === "Techbckp")?.safeHref;

  // Surface a concise mix of engineering case studies (highlighting confidential enterprise + flagship architecture)
  const highlightedCaseStudies = publishedProjects
    .filter((project) =>
      ["citegpt", "resumeloop-ai", "retail-pickup-application"].includes(project.slug)
    )
    .slice(0, 3);

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    jobTitle: siteConfig.title,
    url: siteUrl,
    image: buildAbsoluteUrl("/images/profile/yatish-gurrala.png", siteUrl),
    sameAs: validSocialLinks.map((item) => item.safeHref),
    knowsAbout: skillCategories.flatMap((category) => category.items),
  };

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.shortName,
    url: siteUrl,
    description: siteConfig.description,
    author: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteUrl,
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Techbckp",
    description:
      "Product studio and software development agency for AI, mobile, web, and MVP delivery.",
    url: techbckpUrl,
    founder: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(webSiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
      />

      {/* 1. Personal Introduction & Positioning */}
      <section className="section-space">
        <div className="page-shell">
          <div className="surface grid gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="space-y-8">
              <div className="space-y-5">
                <p className="eyebrow">Engineer · Founder · Creator</p>
                <h1 className="max-w-4xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                  I build software, products and digital businesses.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                  I&apos;m {siteConfig.name} — a Senior Mobile &amp; Full-Stack Product Engineer and independent founder building AI SaaS products, mobile applications, technical case studies, and practical developer resources.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/products">Explore Products</ButtonLink>
                <ButtonLink href="/projects" variant="secondary">
                  View Engineering Projects
                </ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                  Work With Me
                </ButtonLink>
              </div>
              <ul className="flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-300">
                {siteConfig.heroIndicators.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-slate-200/70 px-4 py-2 dark:border-white/10"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-5">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-sm dark:border-white/10 dark:bg-slate-900/40 sm:max-w-md lg:max-w-none">
                <Image
                  src="/images/profile/yatish-gurrala.png"
                  alt="Yatish Gurrala — Engineer, Founder, and Creator"
                  fill
                  priority
                  sizes="(min-width: 1024px) 420px, (min-width: 640px) 450px, 90vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {siteConfig.roleSummary.map((item) => (
                  <div key={item} className="grid-card p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                      Focus
                    </p>
                    <p className="mt-1.5 text-sm font-semibold tracking-tight sm:text-base">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Software Products */}
      {featuredProducts.length > 0 ? (
        <section id="products" className="section-space pt-0">
          <div className="page-shell space-y-10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading
                eyebrow="Software products"
                title="Independent products and applications"
                description="Commercial software built across AI SaaS and mobile — each paired with transparent product positioning and technical architecture write-ups."
              />
              <ButtonLink href="/products" variant="secondary">
                All Products
              </ButtonLink>
            </div>
            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 3. Featured Digital Products (Rendered ONLY when genuinely purchasable items exist) */}
      {featuredStoreItems.length > 0 ? (
        <section id="store" className="section-space pt-0">
          <div className="page-shell space-y-10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading
                eyebrow="Digital store"
                title="Templates, starter kits, and developer resources"
                description="Practical code assets, boilerplates, and guides built from real production engineering work."
              />
              <ButtonLink href="/store" variant="secondary">
                Browse Store
              </ButtonLink>
            </div>
            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {featuredStoreItems.map((item) => (
                <StoreProductCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Professional Experience & Engineering Case Studies */}
      <section id="engineering" className="section-space pt-0">
        <div className="page-shell space-y-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Engineering track record"
              title="Enterprise experience and technical case studies"
              description="Hands-on mobile and full-stack delivery spanning high-volume retail, banking, proctoring migrations, and AI product architecture."
            />
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/projects" variant="secondary">
                All Case Studies
              </ButtonLink>
              <ButtonLink href="/about" variant="secondary">
                Experience Timeline
              </ButtonLink>
            </div>
          </div>

          <div className="surface p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Verified engineering history
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {experiences.map((exp) => (
                <div
                  key={`${exp.organization}-${exp.startDate}`}
                  className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10"
                >
                  <p className="text-base font-semibold tracking-tight">{exp.organization}</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{exp.role}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {exp.startDate} — {exp.current ? "Present" : exp.endDate || ""}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {highlightedCaseStudies.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Latest Articles (Rendered ONLY when published articles exist) */}
      {articles.length > 0 ? (
        <section id="articles" className="section-space pt-0">
          <div className="page-shell space-y-10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading
                eyebrow="Writing"
                title="Articles and technical notes"
                description="Writing on mobile engineering, AI product architecture, and building independent software."
              />
              <ButtonLink href="/articles" variant="secondary">
                All Articles
              </ButtonLink>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <article key={article.title} className="grid-card flex h-full flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="tag">{article.platform}</span>
                    <span>{article.publishedAt}</span>
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight">{article.title}</h3>
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {article.description}
                  </p>
                  <div className="mt-auto pt-2">
                    <Link
                      href={article.externalUrl || "/articles"}
                      className="text-sm font-semibold underline decoration-neutral-300 underline-offset-4 dark:decoration-neutral-600"
                    >
                      Read article →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. Consulting & Techbckp Services */}
      <section className="section-space pt-0">
        <div className="page-shell grid gap-6 lg:grid-cols-3">
          <article className="grid-card flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="eyebrow">Personal Consulting</p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Technical Advisory &amp; Architecture
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Direct engineering guidance on AI/RAG workflows, mobile modernization, product scoping, and architecture decisions.
              </p>
            </div>
            <div>
              <ButtonLink href="/services" variant="secondary">
                Explore Consulting
              </ButtonLink>
            </div>
          </article>

          <article className="grid-card flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="eyebrow">Engineering Roles</p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Senior &amp; Contract Engineering
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Available for Senior Mobile (Android/Kotlin/Flutter), Full-Stack Product Engineer, and international contract engagements.
              </p>
            </div>
            <div>
              <ButtonLink href="/about" variant="secondary">
                Review Experience
              </ButtonLink>
            </div>
          </article>

          <article className="grid-card flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="eyebrow">Product Studio</p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Techbckp Development Services
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Need end-to-end delivery for an MVP, web application, or business website? Explore dedicated studio services through Techbckp.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <ButtonLink href="/services" variant="secondary">
                Service Scope
              </ButtonLink>
              {techbckpUrl ? (
                <ButtonLink href={techbckpUrl} external variant="secondary">
                  Visit Techbckp
                </ButtonLink>
              ) : null}
            </div>
          </article>
        </div>
      </section>

      {/* 7. Contact & Social Links */}
      <section className="section-space pt-0">
        <div className="page-shell">
          <div className="surface flex flex-col gap-6 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-4">
              <p className="eyebrow">Connect</p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Hiring, building a product, or exploring a collaboration?
              </h2>
              <p className="max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
                Reach out for senior engineering roles, international contracts, technical consulting, or questions about my products.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/contact">Get in Touch</ButtonLink>
              {validSocialLinks.map((link) => (
                <ButtonLink key={link.label} href={link.safeHref} external variant="secondary">
                  {link.label}
                </ButtonLink>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
