"use client";

import Image from "next/image";
import { useState } from "react";

import type { DigitalProductFormat } from "@/data/types";

interface DigitalCoverProps {
  title: string;
  format: DigitalProductFormat;
  subtitle?: string;
  priceLabel?: string;
  thumbnailSrc?: string;
  aspectClass?: string;
}

const FORMAT_ACCENTS: Record<
  DigitalProductFormat,
  { from: string; to: string; code: string }
> = {
  "Code Template": { from: "#10b981", to: "#0ea5e9", code: "TMPL" },
  "SaaS Boilerplate": { from: "#6366f1", to: "#0ea5e9", code: "SAAS" },
  "Android Starter Kit": { from: "#22c55e", to: "#14b8a6", code: "KTLN" },
  "Flutter Starter Kit": { from: "#38bdf8", to: "#6366f1", code: "FLTR" },
  "Developer Resource": { from: "#f59e0b", to: "#ef4444", code: "RSRC" },
  "Book & Guide": { from: "#d97706", to: "#78716c", code: "BOOK" },
  Course: { from: "#ec4899", to: "#8b5cf6", code: "CRSE" },
  Bundle: { from: "#14b8a6", to: "#f59e0b", code: "BNDL" },
};

export function DigitalCover({
  title,
  format,
  subtitle,
  priceLabel,
  thumbnailSrc,
  aspectClass = "aspect-[16/10]",
}: DigitalCoverProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const style = FORMAT_ACCENTS[format];
  const hasRealImage = Boolean(
    thumbnailSrc &&
      !thumbnailSrc.endsWith("/og/default.svg") &&
      !imageFailed
  );

  if (hasRealImage && thumbnailSrc) {
    return (
      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#f4f3ef] dark:border-white/10 dark:bg-[#141413]`}
      >
        <Image
          src={thumbnailSrc}
          alt={`${title} digital product cover`}
          fill
          loading="lazy"
          sizes="(min-width: 1280px) 420px, (min-width: 768px) 50vw, 100vw"
          onError={() => setImageFailed(true)}
          className="object-cover object-center"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative ${aspectClass} flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#f4f3ef] p-5 sm:p-6 dark:border-white/10 dark:bg-[#141413]`}
      style={{
        backgroundImage: `radial-gradient(circle at 85% 16%, ${style.from}26 0%, transparent 50%), radial-gradient(circle at 12% 88%, ${style.to}1f 0%, transparent 48%)`,
      }}
      role="img"
      aria-label={`${title} — ${format} cover`}
    >
      {/* Left spine motif for books/courses or subtle grid for code templates */}
      {format === "Book & Guide" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-4 top-0 w-px bg-neutral-900/12 dark:bg-white/12"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18] dark:opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="mono-label rounded-lg border border-neutral-900/10 bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-neutral-800 dark:border-white/15 dark:bg-neutral-900/90 dark:text-neutral-200">
          {style.code} · {format}
        </span>
        {priceLabel ? (
          <span className="mono-label text-xs font-semibold text-neutral-900 dark:text-white">
            {priceLabel}
          </span>
        ) : null}
      </div>

      <div className="relative z-10 mt-auto space-y-1.5 pt-6">
        <p className="text-xl font-semibold tracking-tight text-neutral-950 sm:text-2xl dark:text-white">
          {title}
        </p>
        {subtitle ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
