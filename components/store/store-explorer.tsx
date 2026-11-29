"use client";

import { useMemo, useState } from "react";

import { DigitalCover } from "@/components/store/digital-cover";
import { StoreProductCard } from "@/components/store/store-product-card";
import { ButtonLink } from "@/components/ui/button-link";
import type { DigitalProduct, DigitalProductFormat } from "@/data/types";

interface StoreExplorerProps {
  items: DigitalProduct[];
}

const PLANNED_CATEGORIES: {
  format: DigitalProductFormat;
  title: string;
  subtitle: string;
}[] = [
  {
    format: "SaaS Boilerplate",
    title: "Production SaaS Foundations",
    subtitle: "Reusable Next.js, TypeScript, and PostgreSQL starter templates.",
  },
  {
    format: "Flutter Starter Kit",
    title: "Mobile App Starter Kits",
    subtitle: "Clean Architecture starter foundations for Android & Flutter apps.",
  },
  {
    format: "Book & Guide",
    title: "Engineering Guides & Books",
    subtitle: "Practical write-ups distilled from shipping real mobile & AI software.",
  },
];

export function StoreExplorer({ items }: StoreExplorerProps) {
  const availableFormats = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.format)));
    return ["All", ...unique] as readonly ("All" | DigitalProductFormat)[];
  }, [items]);

  const [activeFormat, setActiveFormat] = useState<"All" | DigitalProductFormat>("All");

  const filteredItems = useMemo(() => {
    if (activeFormat === "All") {
      return items;
    }

    return items.filter((item) => item.format === activeFormat);
  }, [activeFormat, items]);

  if (items.length === 0) {
    return (
      <div className="space-y-10">
        <div className="surface mx-auto max-w-2xl space-y-5 p-8 text-center sm:p-12">
          <p className="eyebrow">Coming to the store</p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            No digital products listed for purchase yet
          </h2>
          <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
            I&apos;m preparing practical code templates, starter kits, technical guides, and courses extracted from my real products. Listings will go live here only once each asset and checkout flow is fully verified.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <ButtonLink href="/products">Explore Software Products</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Inquire About Custom Work
            </ButtonLink>
          </div>
        </div>

        <div className="space-y-4">
          <p className="eyebrow">Planned formats</p>
          <div className="grid gap-6 md:grid-cols-3">
            {PLANNED_CATEGORIES.map((category) => (
              <div key={category.format} className="opacity-90">
                <DigitalCover
                  title={category.title}
                  format={category.format}
                  subtitle={category.subtitle}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {availableFormats.length > 2 ? (
        <div
          className="flex flex-wrap gap-3"
          role="group"
          aria-label="Filter digital products by format"
        >
          {availableFormats.map((format) => {
            const selected = activeFormat === format;
            return (
              <button
                key={format}
                type="button"
                onClick={() => setActiveFormat(format)}
                aria-pressed={selected}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${
                  selected
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "border border-slate-200/70 bg-white/70 text-slate-700 hover:bg-neutral-100 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-900"
                }`}
              >
                {format}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => (
          <StoreProductCard key={item.slug} item={item} />
        ))}
      </div>
    </div>
  );
}
