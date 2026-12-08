import Image from "next/image";
import type { Product } from "@/data/types";

interface ProductBrandBannerProps {
  product: Product;
  priority?: boolean;
}

type BannerVariant = "resumeloop" | "citegpt" | "calsnap";

export function supportsMinimalBrandBanner(slug: string): boolean {
  return resolveBannerVariant(slug) !== null;
}

function resolveBannerVariant(slug: string): BannerVariant | null {
  if (slug === "resumeloop-ai") return "resumeloop";
  if (slug === "citegpt") return "citegpt";
  if (slug === "calsnap-ai") return "calsnap";
  return null;
}

const BANNER_THEME: Record<
  BannerVariant,
  {
    surfaceClass: string;
    glowPrimary: string;
    glowSecondary: string;
    ringStrokeClass: string;
  }
> = {
  resumeloop: {
    surfaceClass:
      "bg-gradient-to-br from-[#f8fbff] via-[#eaf2ff] to-[#dbeafe] dark:from-[#081224] dark:via-[#0d1c38] dark:to-[#091529]",
    glowPrimary:
      "radial-gradient(circle at 50% 48%, rgba(37, 99, 235, 0.24), transparent 62%)",
    glowSecondary:
      "radial-gradient(circle at 82% 18%, rgba(14, 165, 233, 0.20), transparent 52%)",
    ringStrokeClass: "text-blue-600/15 dark:text-sky-400/15",
  },
  citegpt: {
    surfaceClass:
      "bg-gradient-to-br from-[#f6fef9] via-[#e7fced] to-[#d4f7e2] dark:from-[#061510] dark:via-[#0b231b] dark:to-[#071913]",
    glowPrimary:
      "radial-gradient(circle at 50% 48%, rgba(16, 185, 129, 0.24), transparent 62%)",
    glowSecondary:
      "radial-gradient(circle at 18% 82%, rgba(5, 150, 105, 0.18), transparent 52%)",
    ringStrokeClass: "text-emerald-700/15 dark:text-emerald-400/15",
  },
  calsnap: {
    surfaceClass:
      "bg-gradient-to-br from-[#f3fefb] via-[#dffcf3] to-[#ccf7ec] dark:from-[#061816] dark:via-[#0a2622] dark:to-[#061a18]",
    glowPrimary:
      "radial-gradient(circle at 50% 48%, rgba(20, 184, 166, 0.24), transparent 62%)",
    glowSecondary:
      "radial-gradient(circle at 82% 80%, rgba(52, 211, 153, 0.18), transparent 52%)",
    ringStrokeClass: "text-teal-700/15 dark:text-teal-300/15",
  },
};

function BannerBackdropPattern({ variant, className }: { variant: BannerVariant; className: string }) {
  if (variant === "resumeloop") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 250"
        fill="none"
        className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      >
        <circle cx="200" cy="125" r="76" stroke="currentColor" strokeWidth="1" />
        <circle cx="200" cy="125" r="118" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 6" />
        <ellipse cx="200" cy="125" rx="164" ry="86" stroke="currentColor" strokeWidth="0.85" />
      </svg>
    );
  }

  if (variant === "citegpt") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 250"
        fill="none"
        className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      >
        <polygon
          points="200,32 280,78 280,172 200,218 120,172 120,78"
          stroke="currentColor"
          strokeWidth="1"
        />
        <polygon
          points="200,12 312,68 312,182 200,238 88,182 88,68"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeDasharray="5 5"
        />
        <line x1="20" y1="125" x2="380" y2="125" stroke="currentColor" strokeWidth="0.65" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 250"
      fill="none"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <circle cx="200" cy="125" r="72" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="200" cy="125" r="108" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 5" />
      <circle cx="200" cy="125" r="146" stroke="currentColor" strokeWidth="0.75" />
    </svg>
  );
}

/**
 * Minimalist 16:10 brand banner used on homepage and /products listing cards.
 * Uses unmodified original product logos (ResumeLoopAI, CiteGPT) and a clean
 * wordmark for pre-launch CalSnapAI while preserving showcase galleries for detail pages.
 */
export function ProductBrandBanner({ product, priority = false }: ProductBrandBannerProps) {
  const variant = resolveBannerVariant(product.slug);

  if (!variant) {
    return null;
  }

  const theme = BANNER_THEME[variant];

  return (
    <div
      className={`group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${theme.surfaceClass}`}
    >
      {/* Ambient studio lighting blooms */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: `${theme.glowPrimary}, ${theme.glowSecondary}` }}
      />

      {/* Subtle architectural geometric rings */}
      <BannerBackdropPattern variant={variant} className={theme.ringStrokeClass} />

      {/* Centered minimalist brand lockup */}
      <div className="relative z-10 flex h-full w-full items-center justify-center p-4 sm:p-5">
        {variant === "resumeloop" && product.media?.logoSrc ? (
          <div className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border border-blue-950/[0.07] bg-white/82 px-4 py-2.5 shadow-[0_18px_42px_-14px_rgba(37,99,235,0.26)] backdrop-blur-md transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.035] dark:border-white/[0.14] dark:bg-neutral-950/72 dark:shadow-[0_20px_48px_-14px_rgba(59,130,246,0.36)] sm:min-h-[66px] sm:gap-3 sm:px-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#fefeff] p-0.5 shadow-xs ring-1 ring-blue-950/[0.08] sm:h-9 sm:w-9 sm:rounded-xl">
              <Image
                src={product.media.logoSrc}
                alt={`${product.name} logo`}
                width={384}
                height={384}
                priority={priority}
                sizes="36px"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-[1.18rem] font-bold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-[1.32rem]">
              ResumeLoop
              <span className="text-[#0264ff] dark:text-sky-400">Ai</span>
            </span>
          </div>
        ) : variant === "citegpt" && product.media?.logoSrc ? (
          <div className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border border-emerald-950/[0.07] bg-white/82 px-4 py-2.5 shadow-[0_18px_42px_-14px_rgba(5,150,105,0.26)] backdrop-blur-md transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.035] dark:border-white/[0.14] dark:bg-neutral-950/72 dark:shadow-[0_20px_48px_-14px_rgba(16,185,129,0.36)] sm:min-h-[66px] sm:gap-3 sm:px-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg ring-1 ring-black/10 dark:ring-emerald-400/25 sm:h-9 sm:w-9 sm:rounded-xl">
              <Image
                src={product.media.logoSrc}
                alt={`${product.name} logo`}
                width={192}
                height={192}
                priority={priority}
                sizes="36px"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-[1.18rem] font-bold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-[1.32rem]">
              Cite
              <span className="text-emerald-600 dark:text-emerald-400">GPT</span>
            </span>
          </div>
        ) : (
          <div
            role="img"
            aria-label={`${product.name} wordmark`}
            className="flex min-h-[60px] items-center justify-center rounded-2xl border border-teal-950/[0.07] bg-white/82 px-5 py-2.5 shadow-[0_18px_42px_-14px_rgba(13,148,136,0.26)] backdrop-blur-md transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.035] dark:border-white/[0.14] dark:bg-neutral-950/72 dark:shadow-[0_20px_48px_-14px_rgba(20,184,166,0.36)] sm:min-h-[66px] sm:px-6"
          >
            <span className="text-[1.18rem] font-bold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-[1.32rem]">
              CalSnap
              <span className="text-teal-600 dark:text-teal-400">AI</span>
            </span>
          </div>
        )}
      </div>

      {/* Soft top sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent dark:from-white/[0.04]"
      />
    </div>
  );
}
