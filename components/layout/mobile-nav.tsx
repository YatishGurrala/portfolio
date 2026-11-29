"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { NavigationItem } from "@/data/types";

interface MobileNavProps {
  navigation: NavigationItem[];
  contactLabel: string;
}

export function MobileNav({ navigation, contactLabel }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-primary-navigation"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/70 bg-white/70 text-sm font-semibold transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:border-white/10 dark:bg-slate-950/70 dark:hover:bg-slate-900"
      >
        <span aria-hidden="true">{open ? "✕" : "☰"}</span>
      </button>

      {open ? (
        <nav
          id="mobile-primary-navigation"
          aria-label="Mobile primary"
          className="surface absolute left-4 right-4 top-full z-50 mt-2 p-4 sm:left-6 sm:right-6"
        >
          <ul className="flex flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 transition-colors hover:bg-neutral-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:hover:bg-white/10"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-neutral-200/70 pt-3 dark:border-white/10">
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="button-primary w-full text-center"
            >
              {contactLabel}
            </Link>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
