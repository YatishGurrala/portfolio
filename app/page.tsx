import Image from "next/image";
import Link from "next/link";

import { NewsletterSection } from "@/components/newsletter/newsletter-section";
import { ProductCard } from "@/components/products/product-card";
import { ProjectCard } from "@/components/projects/project-card";
import { StoreProductCard } from "@/components/store/store-product-card";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatArticleDisplayDate } from "@/lib/article-dates";
import { getArticleHref } from "@/lib/articles";
import { getContentRepository } from "@/lib/content-repository";
import { serializeJsonLd } from "@/lib/json-ld";
import { buildAbsoluteUrl, normalizeSiteUrl } from "@/lib/site-url";
import { isValidMailtoUrl, sanitizeExternalHttpsUrl } from "@/lib/url-validation";

export default async function HomePage() {
  const repository = await getContentRepository();
  const [
    siteConfig,
    socialLinks,
    contactConfig,
    skillCategories,
    featuredProducts,
    featuredStoreItems,
    publishedProjects,
    experiences,
    articles,
  ] = await Promise.all([
    repository.getSiteProfile(),
    repository.getSocialLinks(),
    repository.getContactConfig(),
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
  const safeEmailLink = isValidMailtoUrl(contactConfig?.emailLink)
    ? contactConfig!.emailLink.trim()
    : undefined;

  const highlightedCaseStudies = publishedProjects
    .filter((project) =>
      [
        "retail-pickup-application",
        "seller-management-application",
        "proctoring-application-migration",
      ].includes(project.slug)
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

      {/* 1. Personal Introduction */}
      <section className="section-space pb-12 sm:pb-16">
        <div className="page-shell">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-14">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-neutral-200/80 bg-white/80 px-4 py-1.5 text-xs font-medium text-neutral-700 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-neutral-200">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span className="mono-label uppercase tracking-[0.16em]">
                  Engineer · Founder · Creator
                </span>
              </div>

              <div className="space-y-5">
                <h1 className="display-heading text-neutral-950 dark:text-white">
                  Hey, I&apos;m Yatish. I build{" "}
                  <span className="editorial-accent font-normal">software, products</span> and
                  digital businesses.
                </h1>
                <p className="max-w-xl text-lg leading-8 text-neutral-600 dark:text-neutral-300">
                  I&apos;m a software engineer and independent founder turning ideas into useful AI tools, mobile apps, and developer products — while sharing what I learn along the way.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <ButtonLink href="/products">Explore What I Build</ButtonLink>
                <ButtonLink href="/about" variant="secondary">
                  More About Me
                </ButtonLink>
                <Link
                  href="/contact"
                  className="px-2 py-2 text-sm font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:decoration-neutral-700 dark:hover:text-white"
                >
                  Work together →
                </Link>
              </div>
            </div>

            <div className="mx-auto w-full max-w-sm lg:ml-auto lg:mr-0">
              <div className="surface overflow-hidden p-2.5">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.35rem] bg-neutral-200/70 dark:bg-neutral-900">
                  <Image
                    src="/images/profile/yatish-gurrala.png"
                    alt="Yatish Gurrala — Engineer, Founder, and Creator"
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 400px, 90vw"
                    className="object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between px-3 pb-1.5 pt-3 text-xs text-neutral-600 dark:text-neutral-300">
                  <span className="font-medium text-neutral-900 dark:text-white">
                    {siteConfig.name}
                  </span>
                  <span className="mono-label text-[11px] text-neutral-500 dark:text-neutral-400">
                    yatish.io
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Products I Have Built */}
      {featuredProducts.length > 0 ? (
        <section id="products" className="section-space pt-6">
          <div className="page-shell space-y-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="What I build"
                title="Software products & independent apps"
                description="Products I design, build, and ship — from AI SaaS tools to cross-platform mobile apps."
              />
              <ButtonLink href="/products" variant="secondary">
                All Products →
              </ButtonLink>
            </div>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 3. What I Am Currently Building ("Now") */}
      <section className="section-space pt-0">
        <div className="page-shell">
          <div className="surface grid gap-8 p-7 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="space-y-3">
              <p className="eyebrow">Now</p>
              <h2 className="section-title">What I&apos;m focused on right now</h2>
              <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                A quick snapshot of where my time and curiosity are going this season.
              </p>
            </div>
            <ul className="divide-y divide-neutral-200/70 dark:divide-white/10">
              <li className="flex flex-col gap-1 pb-5 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="font-semibold text-neutral-950 dark:text-white">
                  Growing ResumeLoopAI &amp; CiteGPT
                </span>
                <span className="text-sm text-neutral-600 dark:text-neutral-300">
                  Iterating on real user workflows, citations, and product polish.
                </span>
              </li>
              <li className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="font-semibold text-neutral-950 dark:text-white">
                  Preparing CalSnapAI for release
                </span>
                <span className="text-sm text-neutral-600 dark:text-neutral-300">
                  Refining photo-first macro review and offline Flutter flows.
                </span>
              </li>
              <li className="flex flex-col gap-1 pt-5 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="font-semibold text-neutral-950 dark:text-white">
                  Building Yatish.io as a creator home
                </span>
                <span className="text-sm text-neutral-600 dark:text-neutral-300">
                  Turning lessons from shipping software into future templates and writing.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Digital Resources & Templates (Rendered ONLY when purchasable items exist) */}
      {featuredStoreItems.length > 0 ? (
        <section id="store" className="section-space pt-0">
          <div className="page-shell space-y-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="What I sell"
                title="Templates, starter kits & guides"
                description="Reusable code foundations and practical guides extracted from real shipped products."
              />
              <ButtonLink href="/store" variant="secondary">
                Visit Store →
              </ButtonLink>
            </div>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredStoreItems.map((item) => (
                <StoreProductCard key={item.slug} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. Articles & Ideas (Rendered ONLY when published articles exist) */}
      {articles.length > 0 ? (
        <section id="articles" className="section-space pt-0">
          <div className="page-shell space-y-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="What I share"
                title="Articles & builder notes"
                description="Honest notes on product engineering, mobile architecture, and indie software."
              />
              <ButtonLink href="/articles" variant="secondary">
                All Writing →
              </ButtonLink>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {articles.slice(0, 3).map((article) => {
                const href = getArticleHref(article);
                const isExternal = article.articleType === "external";
                return (
                  <article key={article.slug} className="grid-card flex h-full flex-col gap-4">
                    <div className="mono-label flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                      <span>{article.category}</span>
                      <span>·</span>
                      <time dateTime={article.publishedAt}>
                        {formatArticleDisplayDate(article.publishedAt, "short")}
                      </time>
                      {article.readingTimeMinutes ? (
                        <>
                          <span>·</span>
                          <span>{article.readingTimeMinutes} min read</span>
                        </>
                      ) : null}
                    </div>
                    <h3 className="article-heading-balance text-xl font-semibold tracking-tight">
                      {article.title}
                    </h3>
                    <p className="article-body-pretty text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                      {article.description}
                    </p>
                    <div className="mt-auto pt-2">
                      {isExternal ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium underline decoration-neutral-300 underline-offset-4 dark:decoration-neutral-700"
                        >
                          Read on {article.platform} ↗
                        </a>
                      ) : (
                        <Link
                          href={href}
                          className="text-sm font-medium underline decoration-neutral-300 underline-offset-4 dark:decoration-neutral-700"
                        >
                          Read article →
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Newsletter Section (Rendered ONLY when a verified newsletter URL is configured) */}
      <div className="page-shell pb-16 sm:pb-24 empty:hidden">
        <NewsletterSection placement="homepage" />
      </div>

      {/* 6. Selected Engineering Experience */}
      <section id="engineering" className="section-space pt-0">
        <div className="page-shell space-y-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Engineering background"
              title="Enterprise mobile & product engineering"
              description="Before and alongside building my own products, I've shipped production Android and full-stack systems for large teams."
            />
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/projects" variant="secondary">
                All Case Studies
              </ButtonLink>
              <ButtonLink href="/about" variant="secondary">
                Full Timeline
              </ButtonLink>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-neutral-200/80 py-5 text-sm dark:border-white/10">
            <span className="mono-label text-xs uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
              Experience
            </span>
            {experiences.map((exp) => (
              <span
                key={`${exp.organization}-${exp.startDate}`}
                className="font-medium text-neutral-800 dark:text-neutral-200"
              >
                {exp.organization}
                <span className="ml-1.5 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                  ({exp.role})
                </span>
              </span>
            ))}
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {highlightedCaseStudies.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Opportunities to Work Together */}
      <section className="section-space pt-0">
        <div className="page-shell">
          <div className="surface grid gap-8 px-7 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-4">
              <p className="eyebrow">Work together</p>
              <h2 className="section-title">
                Building something interesting, hiring a senior engineer, or want technical advice?
              </h2>
              <p className="max-w-2xl text-base leading-8 text-neutral-600 dark:text-neutral-300">
                I take on select consulting, international engineering contracts, and full product builds through{" "}
                {techbckpUrl ? (
                  <a
                    href={techbckpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 dark:text-white"
                  >
                    Techbckp
                  </a>
                ) : (
                  "Techbckp"
                )}
                . Say hello and tell me what you&apos;re working on.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <ButtonLink
                href="/contact"
                analyticsEvent="contact_click"
                analyticsProps={{ placement: "homepage_cta" }}
                analyticsKey="home-contact-cta"
              >
                Get in Touch
              </ButtonLink>
              <ButtonLink
                href="/services"
                variant="secondary"
                analyticsEvent="consulting_inquiry"
                analyticsProps={{ track: "homepage_services" }}
                analyticsKey="home-services-cta"
              >
                How I Can Help
              </ButtonLink>
              {safeEmailLink ? (
                <ButtonLink
                  href={safeEmailLink}
                  variant="secondary"
                  analyticsEvent="contact_click"
                  analyticsProps={{ channel: "email", placement: "homepage" }}
                  analyticsKey="home-email-cta"
                >
                  {safeEmailLink.replace(/^mailto:/i, "")}
                </ButtonLink>
              ) : null}
              {validSocialLinks
                .filter((link) => link.label !== "Techbckp")
                .map((link) => (
                  <ButtonLink key={link.label} href={link.safeHref} external variant="secondary">
                    {link.label} ↗
                  </ButtonLink>
                ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
