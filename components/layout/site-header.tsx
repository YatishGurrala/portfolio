import Link from "next/link";

import { getContentRepository } from "@/lib/content-repository";
import { ButtonLink } from "@/components/ui/button-link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export async function SiteHeader() {
  const repository = await getContentRepository();
  const siteConfig = await repository.getSiteProfile();

  if (!siteConfig) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-[color:var(--background)]/90 backdrop-blur dark:border-white/10">
      <div className="page-shell relative flex items-center justify-between gap-4 py-4">
        <Link
          href="/"
          className="flex flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-500"
        >
          <span className="text-lg font-semibold tracking-tight">{siteConfig.shortName}</span>
          <span className="text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
            Engineer · Founder · Creator
          </span>
        </Link>

        <div className="hidden items-center gap-3 lg:flex">
          <nav aria-label="Primary">
            <ul className="flex items-center gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    className="inline-flex rounded-full px-3.5 py-2 transition-colors hover:bg-neutral-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:hover:bg-white/10"
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
          <ButtonLink href="/contact">{siteConfig.discussProjectLabel}</ButtonLink>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <MobileNav
            navigation={siteConfig.navigation}
            contactLabel={siteConfig.discussProjectLabel}
          />
        </div>
      </div>
    </header>
  );
}
