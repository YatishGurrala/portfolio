"use client";

import { useMemo, useState } from "react";

import { ProductCard } from "@/components/products/product-card";
import { productCategories } from "@/data/products";
import type { Product } from "@/data/types";

interface ProductsExplorerProps {
  products: Product[];
}

export function ProductsExplorer({ products }: ProductsExplorerProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof productCategories)[number]>("All");

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") {
      return products;
    }

    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory, products]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Filter products by category">
        {productCategories.map((category) => {
          const selected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={selected}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${
                selected
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "border border-slate-200/70 bg-white/70 text-slate-700 hover:bg-neutral-100 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:bg-slate-900"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="surface p-8 text-center sm:p-10">
          <h2 className="text-xl font-semibold tracking-tight">
            No published {activeCategory.toLowerCase()} listed yet
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">
            New {activeCategory.toLowerCase()} will appear here as they are built and ready for public use.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
