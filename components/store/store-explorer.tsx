"use client";

import { useMemo, useState } from "react";

import { StoreProductCard } from "@/components/store/store-product-card";
import { ButtonLink } from "@/components/ui/button-link";
import type { DigitalProduct, DigitalProductFormat } from "@/data/types";

interface StoreExplorerProps {
  items: DigitalProduct[];
}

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
      <div className="surface mx-auto max-w-2xl space-y-5 p-8 text-center sm:p-12">
        <p className="eyebrow">Storefront</p>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Digital products are in preparation
        </h2>
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
          Code templates, SaaS boilerplates, Android and Flutter starter kits, technical guides, and developer resources will be published here once they are ready for purchase.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <ButtonLink href="/products">Explore Software Products</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Inquire About Custom Work
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {availableFormats.length > 2 ? (
        <div className="flex flex-wrap gap-3" role="group" aria-label="Filter digital products by format">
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
