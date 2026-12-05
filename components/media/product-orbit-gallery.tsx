"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { ProductShowcaseItem, ProductShowcaseTheme } from "@/data/types";

interface ProductOrbitGalleryProps {
  productName: string;
  items: ProductShowcaseItem[];
  theme?: ProductShowcaseTheme;
}

const READABLE_DWELL_MS = 4500;
const AUTO_ORBIT_STEP_MS = 1350;
const DRAG_THRESHOLD_PX = 8;

function normalizeSignedAngle(angleDeg: number): number {
  const mod = ((angleDeg + 180) % 360 + 360) % 360 - 180;
  return mod === -180 ? 180 : mod;
}

function getSlideOrbitMetrics(index: number, total: number, rotationDeg: number) {
  const step = 360 / total;
  const relDeg = normalizeSignedAngle(index * step + rotationDeg);
  const rad = (relDeg * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const closeness = (cos + 1) / 2;
  const scale = 0.6 + 0.4 * closeness;
  const opacity = 0.34 + 0.66 * Math.pow(closeness, 0.85);
  const zIndex = Math.round(closeness * 100);

  return {
    relDeg,
    sin,
    cos,
    closeness,
    scale,
    opacity,
    zIndex,
  };
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function ProductOrbitGallery({
  productName,
  items,
  theme,
}: ProductOrbitGalleryProps) {
  const total = items.length;
  const stepDeg = total > 0 ? 360 / total : 360;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedBackdropOutsideRef = useRef(false);

  const rotationDegRef = useRef(0);
  const activeIndexRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const dwellElapsedMsRef = useRef(0);

  // Pause flags evaluated cleanly inside rAF without stale closures
  const isUserPausedRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isFocusInsideRef = useRef(false);
  const isInViewportRef = useRef(true);
  const isDocumentHiddenRef = useRef(false);
  const isLightboxOpenRef = useRef(false);
  const prefersReducedMotionRef = useRef(false);

  // Tween state (dot click, prev/next, drag snap, or calm 4.5s orbital step)
  const tweenRef = useRef<{
    startDeg: number;
    targetDeg: number;
    startTime: number;
    durationMs: number;
    easing: "sine" | "out";
  } | null>(null);

  // Pointer drag state
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startRotDeg: number;
    moved: boolean;
    lastX: number;
    lastTime: number;
    velocityDegPerMs: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startRotDeg: 0,
    moved: false,
    lastX: 0,
    lastTime: 0,
    velocityDegPerMs: 0,
  });

  const lightboxHeadingId = useId();

  const initialSlideStyles = useMemo<CSSProperties[]>(() => {
    return items.map((_, index) => {
      const m = getSlideOrbitMetrics(index, Math.max(1, total), 0);
      return {
        "--sin": m.sin.toFixed(5),
        "--cos": m.cos.toFixed(5),
        "--orbit-scale": m.scale.toFixed(4),
        opacity: Number(m.opacity.toFixed(3)),
        zIndex: m.zIndex,
      } as CSSProperties;
    });
  }, [items, total]);

  const applyTransforms = useCallback(
    (deg: number) => {
      if (total === 0) return;

      let bestIndex = 0;
      let bestAbsRel = Infinity;

      for (let i = 0; i < total; i += 1) {
        const el = itemRefs.current[i];
        const m = getSlideOrbitMetrics(i, total, deg);

        if (Math.abs(m.relDeg) < bestAbsRel) {
          bestAbsRel = Math.abs(m.relDeg);
          bestIndex = i;
        }

        if (el) {
          el.style.setProperty("--sin", m.sin.toFixed(5));
          el.style.setProperty("--cos", m.cos.toFixed(5));
          el.style.setProperty("--orbit-scale", m.scale.toFixed(4));
          el.style.opacity = m.opacity.toFixed(3);
          el.style.zIndex = String(m.zIndex);
        }
      }

      if (bestIndex !== activeIndexRef.current) {
        activeIndexRef.current = bestIndex;
        setActiveIndex(bestIndex);
      }
    },
    [total]
  );

  const rotateToIndex = useCallback(
    (targetIdx: number, announce: boolean, durationOverrideMs?: number, easing: "sine" | "out" = "out") => {
      if (total <= 1) return;
      const safeIndex = ((targetIdx % total) + total) % total;
      const desiredMod = -safeIndex * stepDeg;
      const delta = normalizeSignedAngle(desiredMod - rotationDegRef.current);

      dwellElapsedMsRef.current = 0;
      tweenRef.current = {
        startDeg: rotationDegRef.current,
        targetDeg: rotationDegRef.current + delta,
        startTime: performance.now(),
        durationMs: prefersReducedMotionRef.current ? 80 : (durationOverrideMs ?? 620),
        easing,
      };

      if (announce) {
        const targetItem = items[safeIndex];
        setLiveAnnouncement(
          `Slide ${safeIndex + 1} of ${total}: ${targetItem.title}`
        );
      }
    },
    [items, stepDeg, total]
  );

  const toggleUserPause = useCallback(() => {
    setIsUserPaused((prev) => {
      const next = !prev;
      isUserPausedRef.current = next;
      if (!next) {
        lastFrameTimeRef.current = performance.now();
      }
      return next;
    });
  }, []);

  const openLightbox = useCallback((index: number) => {
    tweenRef.current = null;
    isLightboxOpenRef.current = true;
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
    isLightboxOpenRef.current = false;
    setLightboxIndex(null);
  }, []);

  // Sync <dialog> native modal open/close and Safari backdrop light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lightboxIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
      isLightboxOpenRef.current = true;
    } else if (dialog.open) {
      dialog.close();
      isLightboxOpenRef.current = false;
    }
  }, [lightboxIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.setAttribute("closedby", "any");

    const handleClose = () => {
      isLightboxOpenRef.current = false;
      setLightboxIndex(null);
    };

    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without native <dialog closedby="any">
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

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  // Observe prefers-reduced-motion, document visibility, and viewport intersection
  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      prefersReducedMotionRef.current = motionQuery.matches;
      setPrefersReducedMotion(motionQuery.matches);
    };
    updateMotion();
    motionQuery.addEventListener("change", updateMotion);

    const handleVisibilityChange = () => {
      isDocumentHiddenRef.current = document.hidden;
      if (!document.hidden) {
        lastFrameTimeRef.current = performance.now();
      }
    };
    isDocumentHiddenRef.current = document.hidden;
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (sectionRef.current && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isInViewportRef.current = entry.isIntersecting;
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      motionQuery.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer?.disconnect();
    };
  }, []);

  // Apple-style presentation pacing: ~4.5s crisp dwell per image + smooth 1.35s 3D orbital glide
  useEffect(() => {
    if (total <= 1) return;

    let rafId = 0;

    const tick = (now: number) => {
      const prev = lastFrameTimeRef.current ?? now;
      const dtMs = Math.min(now - prev, 50);
      lastFrameTimeRef.current = now;

      if (tweenRef.current) {
        const tw = tweenRef.current;
        const progress = Math.min(1, (now - tw.startTime) / tw.durationMs);
        const eased = tw.easing === "sine" ? easeInOutSine(progress) : easeOutCubic(progress);
        rotationDegRef.current = tw.startDeg + (tw.targetDeg - tw.startDeg) * eased;
        applyTransforms(rotationDegRef.current);

        if (progress >= 1) {
          rotationDegRef.current = normalizeSignedAngle(tw.targetDeg);
          tweenRef.current = null;
          dwellElapsedMsRef.current = 0;
        }
      } else if (
        !dragRef.current.active &&
        !isUserPausedRef.current &&
        !isHoveredRef.current &&
        !isFocusInsideRef.current &&
        !isDocumentHiddenRef.current &&
        !isLightboxOpenRef.current &&
        isInViewportRef.current &&
        !prefersReducedMotionRef.current
      ) {
        dwellElapsedMsRef.current += dtMs;
        if (dwellElapsedMsRef.current >= READABLE_DWELL_MS) {
          rotateToIndex(activeIndexRef.current + 1, false, AUTO_ORBIT_STEP_MS, "sine");
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyTransforms, rotateToIndex, total]);

  // Pointer drag / mobile swipe handlers (keeps vertical touch scrolling free via touch-action: pan-y)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    tweenRef.current = null;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRotDeg: rotationDegRef.current,
      moved: false,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityDegPerMs: 0,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
      // Yield to vertical scroll on touch if swipe is predominantly vertical
      if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) {
        drag.active = false;
        return;
      }
      drag.moved = true;
      stageRef.current?.setPointerCapture?.(e.pointerId);
    }

    const stageWidth = stageRef.current?.clientWidth || 720;
    const degPerPx = Math.max(0.28, Math.min(0.62, 220 / stageWidth));
    const nextRot = drag.startRotDeg + dx * degPerPx;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    const instantVelocity = ((e.clientX - drag.lastX) * degPerPx) / dt;
    drag.velocityDegPerMs = drag.velocityDegPerMs * 0.65 + instantVelocity * 0.35;
    drag.lastX = e.clientX;
    drag.lastTime = now;

    rotationDegRef.current = nextRot;
    applyTransforms(nextRot);
  };

  const endStageDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const wasDragged = drag.moved;
    const velocity = drag.velocityDegPerMs;
    drag.active = false;
    drag.pointerId = null;

    if (stageRef.current?.hasPointerCapture?.(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }

    if (wasDragged) {
      // Flick momentum + gentle snap to nearest slide slot
      const projectedDeg = rotationDegRef.current + velocity * 140;
      const nearestSlot = Math.round(-projectedDeg / stepDeg);
      rotateToIndex(nearestSlot, true);
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 60);
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName;
    // Allow native activation on nested controls without hijacking Enter/Space
    if ((e.key === "Enter" || e.key === " ") && (tag === "BUTTON" || tag === "A")) {
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      rotateToIndex(activeIndexRef.current + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      rotateToIndex(activeIndexRef.current - 1, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      rotateToIndex(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      rotateToIndex(total - 1, true);
    }
  };

  const handleCardActivate = (index: number) => {
    if (dragRef.current.moved) return;
    if (index === activeIndexRef.current) {
      openLightbox(index);
    } else {
      rotateToIndex(index, true);
    }
  };

  if (total === 0) {
    return null;
  }

  const activeItem = items[activeIndex] ?? items[0];
  const lightboxItem =
    lightboxIndex !== null ? items[lightboxIndex] ?? items[0] : null;
  const accentFrom = theme?.accentFrom || "#0ea5e9";
  const accentTo = theme?.accentTo || "#10b981";
  const glowRgba = theme?.glowRgba || "rgba(14, 165, 233, 0.14)";
  const showPausedLabel = isUserPaused || prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={`${productName} 3D visual showcase`}
      className="surface relative overflow-x-clip px-3 py-5 sm:px-6 sm:py-7"
    >
      {/* Subtle product-accent atmospheric glow behind the hero stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-6 bottom-16 rounded-full blur-3xl opacity-80 dark:opacity-60"
        style={{
          background: `radial-gradient(ellipse 68% 54% at 50% 48%, ${glowRgba}, transparent 74%)`,
        }}
      />

      {/* Interactive 3D orbital stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-label={`${productName} revolving gallery stage. Use left and right arrow keys or drag horizontally to rotate slides.`}
        onKeyDown={handleStageKeyDown}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={endStageDrag}
        onPointerCancel={endStageDrag}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onFocusCapture={() => {
          isFocusInsideRef.current = true;
        }}
        onBlurCapture={(e) => {
          const next = e.relatedTarget as Node | null;
          if (!e.currentTarget.contains(next)) {
            isFocusInsideRef.current = false;
          }
        }}
        className="product-orbit-stage product-orbit-viewport relative mx-auto h-[205px] w-full select-none overflow-visible rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-600 dark:focus-visible:outline-neutral-300 sm:h-[310px] md:h-[360px] lg:h-[430px]"
      >
        <div className="product-orbit-ring h-full w-full">
          {items.map((item, index) => {
            const isActive = index === activeIndex;
            const isLeadInitial = index === 0;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${total}: ${item.title}`}
                style={initialSlideStyles[index]}
                className="product-orbit-item"
              >
                <button
                  type="button"
                  onClick={() => handleCardActivate(index)}
                  aria-label={
                    isActive
                      ? `Open full preview of ${item.title}`
                      : `Rotate ${item.title} (${index + 1} of ${total}) to center`
                  }
                  className={[
                    "group relative block h-full w-full overflow-hidden rounded-xl border bg-white text-left transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-800 dark:focus-visible:outline-white sm:rounded-2xl",
                    isActive
                      ? "cursor-zoom-in border-black/15 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)] dark:border-white/25 dark:shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]"
                      : "cursor-pointer border-black/10 shadow-[0_14px_32px_-20px_rgba(15,23,42,0.28)] dark:border-white/15",
                  ].join(" ")}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    priority={isLeadInitial}
                    fetchPriority={isLeadInitial ? "high" : undefined}
                    loading="eager"
                    draggable={false}
                    sizes="(min-width: 1280px) 650px, (min-width: 1024px) 64vw, (min-width: 640px) 68vw, 84vw"
                    className="h-full w-full bg-white object-contain"
                  />

                  {/* Subtle zoom hint visible cleanly on center card hover/focus */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-neutral-900 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-white/20 dark:bg-neutral-950/85 dark:text-neutral-100"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3.5 w-3.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"
                        />
                      </svg>
                      Inspect
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Soft ambient grounding reflection below hero card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 h-4 w-[52%] -translate-x-1/2 rounded-full blur-xl"
          style={{
            background: `linear-gradient(90deg, transparent, ${glowRgba}, transparent)`,
          }}
        />
      </div>

      {/* Accessibility live status region — announces only manual navigation */}
      <p className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </p>

      {/* Active visual caption + honest promotional label */}
      <div className="relative mt-4 flex flex-col items-center gap-3 border-t border-black/[0.06] pt-4 text-center dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className="inline-flex h-2 w-2 rounded-full"
            style={{
              backgroundImage: `linear-gradient(135deg, ${accentFrom}, ${accentTo})`,
            }}
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[var(--foreground)] sm:text-base">
            {activeItem.title}
          </p>
          <span className="mono-label rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] dark:border-white/15 dark:bg-white/[0.05]">
            Promotional illustration
          </span>
        </div>

        <p className="max-w-2xl text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
          {activeItem.caption}
        </p>

        {/* Minimal tactile controls bar: Pause/Play, Prev, Dots, Next, Expand */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {total > 1 && (
            <button
              type="button"
              onClick={toggleUserPause}
              disabled={prefersReducedMotion}
              aria-pressed={showPausedLabel}
              aria-label={
                prefersReducedMotion
                  ? "Auto-rotation disabled due to reduced motion setting"
                  : isUserPaused
                    ? "Resume showcase rotation"
                    : "Pause showcase rotation"
              }
              style={{ touchAction: "manipulation" }}
              className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/16 dark:hover:brightness-110"
            >
              {showPausedLabel ? (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
                  <path d="M7 5h3.5v14H7V5zm6.5 0H17v14h-3.5V5z" />
                </svg>
              )}
              <span>{showPausedLabel ? "Play" : "Pause"}</span>
            </button>
          )}

          {total > 1 && (
            <div className="flex items-center gap-1 rounded-full border border-black/10 bg-black/[0.025] p-1 dark:border-white/14 dark:bg-white/[0.03]">
              <button
                type="button"
                onClick={() => rotateToIndex(activeIndexRef.current - 1, true)}
                aria-label="Previous visual"
                style={{ touchAction: "manipulation" }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--foreground)] transition hover:bg-black/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <nav aria-label="Choose visual" className="flex items-center">
                {items.map((item, index) => {
                  const isCurrent = index === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => rotateToIndex(index, true)}
                      aria-label={`Slide ${index + 1} of ${total}: ${item.title}`}
                      aria-current={isCurrent ? "true" : undefined}
                      style={{ touchAction: "manipulation" }}
                      className="inline-flex h-8 min-w-7 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-600"
                    >
                      <span
                        aria-hidden="true"
                        className={[
                          "block h-2 rounded-full transition-all duration-300",
                          isCurrent
                            ? "w-6 ring-2 ring-black/15 dark:ring-white/25"
                            : "w-2 bg-neutral-400/70 hover:bg-neutral-500 dark:bg-neutral-600 dark:hover:bg-neutral-400",
                        ].join(" ")}
                        style={
                          isCurrent
                            ? {
                                backgroundImage: `linear-gradient(90deg, ${accentFrom}, ${accentTo})`,
                              }
                            : undefined
                        }
                      />
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => rotateToIndex(activeIndexRef.current + 1, true)}
                aria-label="Next visual"
                style={{ touchAction: "manipulation" }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--foreground)] transition hover:bg-black/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => openLightbox(activeIndex)}
            aria-label={`Inspect ${activeItem.title} in full-size preview`}
            style={{ touchAction: "manipulation" }}
            className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/16 dark:hover:brightness-110"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="h-3.5 w-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
            <span>Expand</span>
          </button>
        </div>

        <p className="text-[11px] text-[var(--muted)]">
          Drag or use arrow keys to rotate · Hover to pause · Click active visual to inspect
        </p>
      </div>

      {/* Native top-layer modal Lightbox */}
      <dialog
        ref={dialogRef}
        aria-labelledby={lightboxHeadingId}
        onKeyDown={(e) => {
          if (lightboxIndex === null) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            const next = (lightboxIndex + 1) % total;
            setLightboxIndex(next);
            rotateToIndex(next, false);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            const prev = (lightboxIndex - 1 + total) % total;
            setLightboxIndex(prev);
            rotateToIndex(prev, false);
          }
        }}
        className="showcase-lightbox rounded-[1.5rem] border border-white/15 bg-[var(--surface-elevated)] p-0 text-[var(--foreground)] shadow-2xl"
      >
        {lightboxItem && (
          <div className="flex max-h-[90dvh] flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-black/10 px-4 py-3.5 dark:border-white/10 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    {productName} · {(lightboxIndex ?? 0) + 1} / {total}
                  </span>
                  <span className="mono-label rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[var(--muted)] dark:border-white/15 dark:bg-white/[0.06]">
                    Promotional illustration
                  </span>
                </div>
                <h1
                  id={lightboxHeadingId}
                  className="mt-0.5 truncate text-base font-semibold sm:text-lg"
                >
                  {lightboxItem.title}
                </h1>
              </div>

              <button
                type="button"
                autoFocus
                onClick={closeLightbox}
                aria-label="Close full-size preview"
                style={{ touchAction: "manipulation" }}
                className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/18"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-neutral-100/80 p-3 dark:bg-neutral-950/60 sm:p-6">
              <Image
                src={lightboxItem.src}
                alt={lightboxItem.alt}
                width={lightboxItem.width}
                height={lightboxItem.height}
                sizes="92vw"
                className="max-h-[64dvh] w-auto max-w-full rounded-xl bg-white object-contain shadow-lg"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-black/10 px-4 py-3.5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                {lightboxItem.caption}
              </p>

              {total > 1 && (
                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      const prev = ((lightboxIndex ?? 0) - 1 + total) % total;
                      setLightboxIndex(prev);
                      rotateToIndex(prev, false);
                    }}
                    aria-label="Previous visual in preview"
                    style={{ touchAction: "manipulation" }}
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/16"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = ((lightboxIndex ?? 0) + 1) % total;
                      setLightboxIndex(next);
                      rotateToIndex(next, false);
                    }}
                    aria-label="Next visual in preview"
                    style={{ touchAction: "manipulation" }}
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-black/12 bg-[var(--button-secondary-bg)] px-3 text-xs font-medium text-[var(--button-secondary-fg)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 dark:border-white/16"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
