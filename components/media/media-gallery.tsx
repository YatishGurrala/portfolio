"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import type { ProductMediaItem } from "@/data/types";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface MediaGalleryProps {
  items: ProductMediaItem[];
  demoVideoUrl?: string;
  heading?: string;
  variant?: "default" | "editorial";
}

function getBadgeLabel(item: ProductMediaItem): string {
  const isConceptual = item.kind === "conceptual" || item.kind === "diagram";
  return isConceptual ? "Conceptual illustration" : `${item.kind} screenshot`;
}

function ExpandIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"
      />
    </svg>
  );
}

function GalleryCard({
  item,
  onExpand,
}: {
  item: ProductMediaItem;
  onExpand?: () => void;
}) {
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

        {onExpand ? (
          <button
            type="button"
            onClick={onExpand}
            aria-label={`Expand ${item.title || item.caption || getBadgeLabel(item)}`}
            style={{ touchAction: "manipulation" }}
            className="absolute right-3 bottom-3 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-neutral-900 shadow-sm backdrop-blur-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/15 dark:bg-neutral-950/85 dark:text-neutral-100 dark:hover:bg-neutral-900"
          >
            <ExpandIcon className="h-3 w-3" />
            <span>Expand</span>
          </button>
        ) : null}
      </div>

      <figcaption className="space-y-2 p-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label rounded-full border border-slate-200/80 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:text-slate-300">
            {getBadgeLabel(item)}
          </span>
        </div>
        {item.title ? (
          <p className="font-semibold text-[var(--foreground)]">{item.title}</p>
        ) : null}
        {item.caption ? <p>{item.caption}</p> : null}
      </figcaption>
    </figure>
  );
}

function EditorialFeatureScreenshot({
  item,
  onExpand,
}: {
  item: ProductMediaItem;
  onExpand: () => void;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  const width = item.width || 1600;
  const height = item.height || 960;

  return (
    <figure className="space-y-4 sm:space-y-5">
      <button
        type="button"
        onClick={onExpand}
        aria-label={`Open full-size preview of ${item.title || item.alt}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-black/[0.08] bg-white text-left shadow-[0_24px_70px_-34px_rgba(15,23,42,0.28)] transition duration-300 hover:border-black/15 hover:shadow-[0_28px_80px_-30px_rgba(15,23,42,0.36)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-700 dark:border-white/[0.12] dark:bg-neutral-950 dark:shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] dark:hover:border-white/25 dark:focus-visible:outline-neutral-300 sm:rounded-3xl"
      >
        <Image
          src={item.src}
          alt={item.alt}
          width={width}
          height={height}
          loading="lazy"
          sizes="(min-width: 1280px) 1088px, (min-width: 640px) 92vw, 100vw"
          onError={() => setFailed(true)}
          className={`h-auto w-full object-contain ${item.darkSrc ? "dark:hidden" : ""}`}
        />
        {item.darkSrc ? (
          <Image
            src={item.darkSrc}
            alt={item.alt}
            width={width}
            height={height}
            loading="lazy"
            sizes="(min-width: 1280px) 1088px, (min-width: 640px) 92vw, 100vw"
            className="hidden h-auto w-full object-contain dark:block"
          />
        ) : null}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/92 px-3 py-1.5 text-xs font-medium text-neutral-900 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-white/20 dark:bg-neutral-950/88 dark:text-neutral-100"
        >
          <ExpandIcon className="h-3.5 w-3.5" />
          Click to expand
        </span>
      </button>

      <figcaption className="flex flex-col gap-3 px-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="max-w-3xl space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mono-label rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[var(--muted)] dark:border-white/14 dark:bg-white/[0.04]">
              {getBadgeLabel(item)}
            </span>
          </div>
          {item.title ? (
            <h3 className="text-lg font-semibold tracking-tight text-[var(--foreground)] sm:text-xl">
              {item.title}
            </h3>
          ) : null}
          {item.caption ? (
            <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {item.caption}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onExpand}
          aria-label={`Expand ${item.title || "screenshot"} in full-size viewer`}
          style={{ touchAction: "manipulation" }}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/16 dark:hover:brightness-110"
        >
          <ExpandIcon />
          <span>Expand</span>
        </button>
      </figcaption>
    </figure>
  );
}

export function MediaGallery({
  items,
  demoVideoUrl,
  heading = "Visuals & gallery",
  variant = "default",
}: MediaGalleryProps) {
  const safeVideoUrl = sanitizeExternalHttpsUrl(demoVideoUrl);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedBackdropOutsideRef = useRef(false);
  const lightboxHeadingId = useId();

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
    setLightboxIndex(null);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lightboxIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [lightboxIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.setAttribute("closedby", "any");

    const handleClose = () => {
      setLightboxIndex(null);
    };

    const hasNativeClosedBy = "closedBy" in HTMLDialogElement.prototype;
    const isOutsideDialog = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (hasNativeClosedBy) return;
      pressedBackdropOutsideRef.current = isOutsideDialog(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (hasNativeClosedBy) return;
      if (pressedBackdropOutsideRef.current && isOutsideDialog(e)) {
        dialog.close();
      }
      pressedBackdropOutsideRef.current = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  if (items.length === 0 && !safeVideoUrl) {
    return null;
  }

  const total = items.length;
  const activeLightboxItem =
    lightboxIndex !== null ? items[lightboxIndex] ?? items[0] : null;
  const isEditorial = variant === "editorial";
  const heroItems = isEditorial ? items.slice(0, 2) : [];
  const gridItems = isEditorial ? items.slice(2) : items;

  return (
    <section className={isEditorial ? "space-y-8 sm:space-y-10" : "space-y-6"}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{heading}</h2>
        {safeVideoUrl ? (
          <ButtonLink href={safeVideoUrl} external variant="secondary">
            Watch Product Demo
          </ButtonLink>
        ) : null}
      </div>

      {isEditorial && heroItems.length > 0 ? (
        <div className="space-y-12 sm:space-y-16">
          {heroItems.map((item, idx) => (
            <EditorialFeatureScreenshot
              key={item.id}
              item={item}
              onExpand={() => setLightboxIndex(idx)}
            />
          ))}
        </div>
      ) : null}

      {gridItems.length > 0 ? (
        <div
          className={`grid gap-6 ${
            gridItems.length === 1 && !isEditorial ? "lg:grid-cols-1 max-w-4xl" : "lg:grid-cols-2"
          }`}
        >
          {gridItems.map((item, idx) => (
            <GalleryCard
              key={item.id}
              item={item}
              onExpand={
                isEditorial
                  ? () => setLightboxIndex(heroItems.length + idx)
                  : undefined
              }
            />
          ))}
        </div>
      ) : null}

      {isEditorial ? (
        <dialog
          ref={dialogRef}
          aria-labelledby={lightboxHeadingId}
          onKeyDown={(e) => {
            if (lightboxIndex === null || total <= 1) return;
            if (e.key === "ArrowRight") {
              e.preventDefault();
              setLightboxIndex((lightboxIndex + 1) % total);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              setLightboxIndex((lightboxIndex - 1 + total) % total);
            }
          }}
          className="showcase-lightbox rounded-[1.5rem] border border-white/15 bg-[var(--surface-elevated)] p-0 text-[var(--foreground)] shadow-2xl"
        >
          {activeLightboxItem ? (
            <div className="flex max-h-[90dvh] flex-col">
              <div className="flex items-center justify-between gap-4 border-b border-black/10 px-4 py-3.5 dark:border-white/10 sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                      {(lightboxIndex ?? 0) + 1} / {total}
                    </span>
                    <span className="mono-label rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[var(--muted)] dark:border-white/15 dark:bg-white/[0.06]">
                      {getBadgeLabel(activeLightboxItem)}
                    </span>
                  </div>
                  <h1
                    id={lightboxHeadingId}
                    className="mt-0.5 truncate text-base font-semibold sm:text-lg"
                  >
                    {activeLightboxItem.title || activeLightboxItem.alt}
                  </h1>
                </div>

                <button
                  type="button"
                  autoFocus
                  onClick={closeLightbox}
                  aria-label="Close screenshot viewer"
                  style={{ touchAction: "manipulation" }}
                  className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/18"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-auto bg-neutral-100/80 p-3 dark:bg-neutral-950/60 sm:p-6">
                <Image
                  src={activeLightboxItem.src}
                  alt={activeLightboxItem.alt}
                  width={activeLightboxItem.width || 1600}
                  height={activeLightboxItem.height || 960}
                  sizes="92vw"
                  className={`max-h-[68dvh] w-auto max-w-full rounded-xl bg-white object-contain shadow-lg ${
                    activeLightboxItem.darkSrc ? "dark:hidden" : ""
                  }`}
                />
                {activeLightboxItem.darkSrc ? (
                  <Image
                    src={activeLightboxItem.darkSrc}
                    alt={activeLightboxItem.alt}
                    width={activeLightboxItem.width || 1600}
                    height={activeLightboxItem.height || 960}
                    sizes="92vw"
                    className="hidden max-h-[68dvh] w-auto max-w-full rounded-xl bg-white object-contain shadow-lg dark:block"
                  />
                ) : null}
              </div>

              <div className="flex flex-col gap-3 border-t border-black/10 px-4 py-3.5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                  {activeLightboxItem.caption || activeLightboxItem.alt}
                </p>

                {total > 1 ? (
                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(((lightboxIndex ?? 0) - 1 + total) % total)
                      }
                      aria-label="Previous screenshot"
                      style={{ touchAction: "manipulation" }}
                      className="inline-flex h-9 items-center gap-1 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/16"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(((lightboxIndex ?? 0) + 1) % total)}
                      aria-label="Next screenshot"
                      style={{ touchAction: "manipulation" }}
                      className="inline-flex h-9 items-center gap-1 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/16"
                    >
                      Next
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </dialog>
      ) : null}
    </section>
  );
}
