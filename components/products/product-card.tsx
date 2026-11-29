import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import type { Product } from "@/data/types";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const validLiveUrl = sanitizeExternalHttpsUrl(product.liveUrl);
  const isLive = product.status === "live" && Boolean(validLiveUrl);

  return (
    <article className="grid-card flex h-full flex-col gap-4 !p-5">
      <div className="relative aspect-[16/9.5] w-full overflow-hidden rounded-xl border border-neutral-200/70 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900">
        <Image
          src={product.thumbnail}
          alt={`${product.name} product preview`}
          fill
          sizes="(min-width: 1280px) 380px, (min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center"
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="tag !px-2.5 !py-0.5">{product.category}</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${
              isLive
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                : "border-slate-200/80 text-slate-600 dark:border-white/10 dark:text-slate-300"
            }`}
          >
            {isLive ? (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            ) : null}
            {product.statusLabel}
          </span>
        </div>

        <div>
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            <Link
              href={`/products/${product.slug}`}
              className="hover:underline decoration-neutral-400 underline-offset-4"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {product.tagline}
          </p>
        </div>

        <ul className="flex flex-wrap gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          {product.techStack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-slate-200/70 px-2.5 py-0.5 dark:border-white/10"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
        {validLiveUrl ? (
          <ButtonLink href={validLiveUrl} external>
            Visit Product
          </ButtonLink>
        ) : (
          <ButtonLink href={`/products/${product.slug}`}>Product Overview</ButtonLink>
        )}
        {validLiveUrl ? (
          <ButtonLink href={`/products/${product.slug}`} variant="secondary">
            Overview
          </ButtonLink>
        ) : null}
        {product.caseStudySlug ? (
          <ButtonLink href={`/projects/${product.caseStudySlug}`} variant="secondary">
            Case Study
          </ButtonLink>
        ) : null}
      </div>
    </article>
  );
}
