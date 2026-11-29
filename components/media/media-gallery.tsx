"use client";

import Image from "next/image";
import { useState } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import type { ProductMediaItem } from "@/data/types";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface MediaGalleryProps {
  items: ProductMediaItem[];
  demoVideoUrl?: string;
  heading?: string;
}

function GalleryCard({ item }: { item: ProductMediaItem }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  const isConceptual = item.kind === "conceptual" || item.kind === "diagram";
  const isMobile = item.kind === "mobile";

  return (
    <figure className="grid-card flex flex-col overflow-hidden !p-0">
      <div
        className={`relative w-full overflow-hidden border-b border-neutral-200/70 bg-[#f3f2ee] dark:border-white/10 dark:bg-[#141413] ${
          isMobile ? "flex items-center justify-center py-6" : "aspect-[16/10]"
        }`}
      >
        {isMobile ? (
          <div className="relative aspect-[9/19] w-48 overflow-hidden rounded-[1.5rem] border-4 border-neutral-900 bg-neutral-950 shadow-xl dark:border-neutral-700">
            <Image
              src={item.src}
              alt={item.alt}
              fill
              loading="lazy"
              sizes="220px"
              onError={() => setFailed(true)}
              className={`object-cover object-top ${item.darkSrc ? "dark:hidden" : ""}`}
            />
            {item.darkSrc ? (
              <Image
                src={item.darkSrc}
                alt={item.alt}
                fill
                loading="lazy"
                sizes="220px"
                className="hidden object-cover object-top dark:block"
              />
            ) : null}
          </div>
        ) : (
          <>
            <Image
              src={item.src}
              alt={item.alt}
              fill
              loading="lazy"
              sizes="(min-width: 1024px) 520px, 100vw"
              onError={() => setFailed(true)}
              className={`object-cover ${isConceptual ? "object-center" : "object-top"} ${item.darkSrc ? "dark:hidden" : ""}`}
            />
            {item.darkSrc ? (
              <Image
                src={item.darkSrc}
                alt={item.alt}
                fill
                loading="lazy"
                sizes="(min-width: 1024px) 520px, 100vw"
                className={`hidden object-cover ${isConceptual ? "object-center" : "object-top"} dark:block`}
              />
            ) : null}
          </>
        )}
      </div>

      <figcaption className="space-y-2 p-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label rounded-full border border-slate-200/80 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:text-slate-300">
            {isConceptual ? "Conceptual illustration" : `${item.kind} screenshot`}
          </span>
        </div>
        {item.caption ? <p>{item.caption}</p> : null}
      </figcaption>
    </figure>
  );
}

export function MediaGallery({
  items,
  demoVideoUrl,
  heading = "Visuals & gallery",
}: MediaGalleryProps) {
  const safeVideoUrl = sanitizeExternalHttpsUrl(demoVideoUrl);

  if (items.length === 0 && !safeVideoUrl) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
        {safeVideoUrl ? (
          <ButtonLink href={safeVideoUrl} external variant="secondary">
            Watch Product Demo
          </ButtonLink>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div
          className={`grid gap-6 ${
            items.length === 1 ? "lg:grid-cols-1 max-w-4xl" : "lg:grid-cols-2"
          }`}
        >
          {items.map((item) => (
            <GalleryCard key={item.id} item={item} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
