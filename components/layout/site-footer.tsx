import Link from "next/link";

import { getContentRepository } from "@/lib/content-repository";
import { isValidMailtoUrl, sanitizeExternalHttpsUrl } from "@/lib/url-validation";

const ecosystemLinks = [
  { label: "Products", href: "/products" },
  { label: "Store", href: "/store" },
  { label: "Articles", href: "/articles" },
  { label: "RSS Feed", href: "/rss.xml" },
  { label: "JSON Feed", href: "/feed.json" },
];

const professionalLinks = [
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export async function SiteFooter() {
  const repository = await getContentRepository();
  const [siteConfig, socialLinks, contactConfig] = await Promise.all([
    repository.getSiteProfile(),
    repository.getSocialLinks(),
    repository.getContactConfig(),
  ]);

  if (!siteConfig) {
    return null;
  }

  const safeEmailLink = isValidMailtoUrl(contactConfig?.emailLink)
    ? contactConfig!.emailLink.trim()
    : undefined;

  const validSocialLinks = socialLinks
    .map((item) => ({
      ...item,
      safeHref: sanitizeExternalHttpsUrl(item.href),
    }))
    .filter((item): item is typeof item & { safeHref: string } => Boolean(item.safeHref));

  return (
    <footer className="border-t border-neutral-200/70 py-12 dark:border-white/10">
      <div className="page-shell grid gap-10 lg:grid-cols-[1.1fr_1.2fr]">
        <div className="space-y-3">
          <Link href="/" className="inline-block text-xl font-semibold tracking-tight">
            {siteConfig.shortName}
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Engineer · Founder · Creator
          </p>
          <p className="max-w-md text-sm leading-7 text-slate-600 dark:text-slate-300">
            {siteConfig.name} — building software products, mobile and full-stack systems, engineering case studies, and digital resources alongside Techbckp product development services.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Ecosystem
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {ecosystemLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-slate-950 dark:hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Professional
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {professionalLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-slate-950 dark:hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Connect
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {safeEmailLink ? (
                <li>
                  <a
                    href={safeEmailLink}
                    className="hover:text-slate-950 dark:hover:text-white"
                  >
                    {safeEmailLink.replace(/^mailto:/i, "")}
                  </a>
                </li>
              ) : null}
              {validSocialLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-950 dark:hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
