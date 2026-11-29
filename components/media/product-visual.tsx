"use client";

import Image from "next/image";
import { useState } from "react";

import type { ProductMedia } from "@/data/types";

interface ProductVisualProps {
  title: string;
  subtitle?: string;
  categoryLabel: string;
  statusLabel?: string;
  media?: ProductMedia;
  aspectClass?: string;
  priority?: boolean;
  sizes?: string;
}

export function ProductVisual({
  title,
  subtitle,
  categoryLabel,
  statusLabel,
  media,
  aspectClass = "aspect-[16/10]",
  priority = false,
  sizes = "(min-width: 1280px) 540px, (min-width: 768px) 50vw, 100vw",
}: ProductVisualProps) {
  const [lightError, setLightError] = useState(false);
  const [darkError, setDarkError] = useState(false);

  const hasValidCover = Boolean(media?.hasRealCover && media.coverSrc && !lightError);
  const hasDarkVariant = Boolean(hasValidCover && media?.coverDarkSrc && !darkError);
  const accentFrom = media?.accentFrom || "#10b981";
  const accentTo = media?.accentTo || "#0ea5e9";
  const logoMark =
    media?.logoMark ||
    title
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  if (hasValidCover && media?.coverSrc) {
    const isConceptual = media.coverKind === "conceptual";
    const isDesktop = media.coverKind === "desktop";
    const isMobile = media.coverKind === "mobile";

    return (
      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#f3f2ee] dark:border-white/10 dark:bg-[#141413]`}
      >
        {isDesktop ? (
          <div className="flex h-full w-full flex-col p-3 pb-0 sm:p-4 sm:pb-0">
            <div className="flex items-center gap-1.5 rounded-t-xl border border-b-0 border-neutral-200/90 bg-white/90 px-3 py-2 dark:border-white/10 dark:bg-neutral-900/90">
              <span className="h-2 w-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
              <span className="h-2 w-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
              <span className="h-2 w-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
              <span className="mono-label ml-2 truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                {title}
              </span>
            </div>
            <div className="relative flex-1 overflow-hidden border-x border-neutral-200/90 bg-white dark:border-white/10 dark:bg-neutral-950">
              <Image
                src={media.coverSrc}
                alt={media.coverAlt || `${title} interface screenshot`}
                fill
                priority={priority}
                fetchPriority={priority ? "high" : undefined}
                loading={priority ? undefined : "lazy"}
                sizes={sizes}
                onError={() => setLightError(true)}
                className={`object-cover object-top ${hasDarkVariant ? "dark:hidden" : ""}`}
              />
              {hasDarkVariant && media.coverDarkSrc ? (
                <Image
                  src={media.coverDarkSrc}
                  alt={media.coverAlt || `${title} dark mode interface screenshot`}
                  fill
                  priority={priority}
                  fetchPriority={priority ? "high" : undefined}
                  loading={priority ? undefined : "lazy"}
                  sizes={sizes}
                  onError={() => setDarkError(true)}
                  className="hidden object-cover object-top dark:block"
                />
              ) : null}
            </div>
          </div>
        ) : isMobile ? (
          <div
            className="relative flex h-full w-full items-center justify-center p-4 sm:p-6"
            style={{
              background: `radial-gradient(circle at 20% 20%, ${accentFrom}22, transparent 58%), radial-gradient(circle at 85% 80%, ${accentTo}1f, transparent 55%)`,
            }}
          >
            <div className="relative aspect-[9/19] h-full max-h-[92%] overflow-hidden rounded-[1.6rem] border-[5px] border-neutral-900 bg-neutral-950 shadow-2xl dark:border-neutral-700">
              <Image
                src={media.coverSrc}
                alt={media.coverAlt || `${title} mobile application screen`}
                fill
                priority={priority}
                fetchPriority={priority ? "high" : undefined}
                loading={priority ? undefined : "lazy"}
                sizes="(min-width: 1024px) 240px, 50vw"
                onError={() => setLightError(true)}
                className={`object-cover object-top ${hasDarkVariant ? "dark:hidden" : ""}`}
              />
              {hasDarkVariant && media.coverDarkSrc ? (
                <Image
                  src={media.coverDarkSrc}
                  alt={media.coverAlt || `${title} dark mobile application screen`}
                  fill
                  priority={priority}
                  fetchPriority={priority ? "high" : undefined}
                  loading={priority ? undefined : "lazy"}
                  sizes="(min-width: 1024px) 240px, 50vw"
                  onError={() => setDarkError(true)}
                  className="hidden object-cover object-top dark:block"
                />
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <Image
              src={media.coverSrc}
              alt={
                media.coverAlt ||
                (isConceptual ? `${title} conceptual visual` : `${title} product showcase`)
              }
              fill
              priority={priority}
              fetchPriority={priority ? "high" : undefined}
              loading={priority ? undefined : "lazy"}
              sizes={sizes}
              onError={() => setLightError(true)}
              className="object-cover object-center"
            />
            {isConceptual ? (
              <span className="mono-label absolute bottom-3 left-3 rounded-full border border-neutral-900/10 bg-white/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-700 backdrop-blur-sm dark:border-white/15 dark:bg-neutral-950/85 dark:text-neutral-200">
                Conceptual architecture illustration
              </span>
            ) : null}
          </>
        )}
      </div>
    );
  }

  // Honest, elegant branded fallback (zero fabricated UI screens or metrics)
  return (
    <div
      className={`relative ${aspectClass} flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#f4f3ef] p-5 sm:p-6 dark:border-white/10 dark:bg-[#141413]`}
      style={{
        backgroundImage: `radial-gradient(circle at 86% 18%, ${accentFrom}24 0%, transparent 48%), radial-gradient(circle at 14% 92%, ${accentTo}1c 0%, transparent 46%)`,
      }}
      role="img"
      aria-label={`${title} branded cover`}
    >
      {/* Subtle architectural dot matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.22] dark:opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(currentColor 0.85px, transparent 0.85px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Abstract geometric depth ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-neutral-900/10 dark:border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-full border border-neutral-900/10 dark:border-white/10"
      />

      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {media?.logoSrc ? (
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-neutral-200/80 bg-white dark:border-white/15 dark:bg-neutral-900">
              <Image
                src={media.logoSrc}
                alt={`${title} logo`}
                fill
                sizes="40px"
                className="object-contain p-1.5"
              />
            </div>
          ) : (
            <div
              className="mono-label flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-900/10 bg-white/90 text-xs font-semibold tracking-wider text-neutral-900 shadow-xs dark:border-white/15 dark:bg-neutral-900/90 dark:text-white"
            >
              {logoMark}
            </div>
          )}
          <span className="mono-label text-[11px] uppercase tracking-[0.16em] text-neutral-600 dark:text-neutral-300">
            {categoryLabel}
          </span>
        </div>

        {statusLabel ? (
          <span className="mono-label rounded-full border border-neutral-900/10 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-neutral-700 dark:border-white/15 dark:bg-neutral-900/80 dark:text-neutral-200">
            {statusLabel}
          </span>
        ) : null}
      </div>

      <div className="relative z-10 mt-auto space-y-1.5 pt-6">
        <p className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
          {title}
        </p>
        {subtitle ? (
          <p className="line-clamp-2 max-w-md text-xs leading-relaxed text-neutral-600 sm:text-sm dark:text-neutral-300">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
