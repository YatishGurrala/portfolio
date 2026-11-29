"use client";

import { useEffect, useRef } from "react";

import type { ArticleTocItem } from "@/data/types";

interface ArticleTocProps {
  items: ArticleTocItem[];
}

/**
 * Accessible Table of Contents using native CSS `scroll-target-group: auto`
 * with `:is(:target-current, .target-current)`, synchronized `aria-current`,
 * and an IntersectionObserver fallback for browsers without scroll-target-group.
 */
export function ArticleToc({ items }: ArticleTocProps) {
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || items.length === 0) {
      return;
    }

    const links = Array.from(navEl.querySelectorAll<HTMLAnchorElement>("a[href^='#']"));
    if (links.length === 0) {
      return;
    }

    const supportsNative =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("scroll-target-group: auto");

    if (supportsNative) {
      const syncAriaCurrent = () => {
        const currentLink = navEl.querySelector<HTMLAnchorElement>("a:target-current");
        for (const link of links) {
          link.setAttribute("aria-current", link === currentLink ? "true" : "false");
        }
      };

      syncAriaCurrent();
      document.addEventListener("scrollend", syncAriaCurrent);
      return () => {
        document.removeEventListener("scrollend", syncAriaCurrent);
      };
    }

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (headings.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute("id");
            for (const link of links) {
              const isActive = link.getAttribute("href") === `#${activeId}`;
              link.classList.toggle("target-current", isActive);
              link.setAttribute("aria-current", isActive ? "true" : "false");
            }
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    for (const heading of headings) {
      observer.observe(heading);
    }

    return () => {
      observer.disconnect();
    };
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-28 space-y-3 rounded-2xl border border-neutral-200/80 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-white/[0.03]">
        <p className="eyebrow">On this page</p>
        <nav
          ref={navRef}
          aria-label="Table of contents"
          className="article-toc-nav flex flex-col gap-1.5 text-sm"
        >
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`article-toc-link block py-1 text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white ${
                item.level === 3 ? "pl-5 text-xs" : "pl-3"
              }`}
            >
              {item.text}
            </a>
          ))}
        </nav>
      </div>
    </aside>
  );
}
