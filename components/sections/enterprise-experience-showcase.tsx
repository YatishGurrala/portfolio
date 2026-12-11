import Image from "next/image";
import Link from "next/link";

import { enterpriseShowcase } from "@/data/experience";
import type { EnterpriseBrandItem } from "@/data/types";

export function EnterpriseLogoPlate({
  item,
}: {
  item: Pick<EnterpriseBrandItem, "name" | "logoSrc" | "logoWidth" | "logoHeight" | "maxHeightClass">;
}) {
  const isSvg = item.logoSrc.toLowerCase().endsWith(".svg");

  return (
    <div
      className="flex h-14 w-full items-center justify-center rounded-xl border border-black/[0.06] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(20,20,19,0.04)] dark:border-white/15 dark:bg-white/[0.96]"
      title={item.name}
    >
      <Image
        src={item.logoSrc}
        alt={`${item.name} logo`}
        width={item.logoWidth}
        height={item.logoHeight}
        unoptimized={isSvg}
        className={`w-auto object-contain ${item.maxHeightClass} max-w-[128px]`}
      />
    </div>
  );
}

export function EnterpriseLogosStrip() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {enterpriseShowcase.map((item) => (
        <EnterpriseLogoPlate key={item.id} item={item} />
      ))}
    </div>
  );
}

export function EnterpriseExperienceShowcase() {
  return (
    <section
      id="enterprise-experience"
      aria-labelledby="enterprise-experience-heading"
      className="pb-12 sm:pb-16"
    >
      <div className="page-shell">
        <div className="surface space-y-5 p-6 sm:p-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-1.5">
              <p className="eyebrow">Prior engagements</p>
              <h2
                id="enterprise-experience-heading"
                className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-3xl"
              >
                Enterprise experience. Founder mindset.
              </h2>
              <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                Bringing years of software engineering experience in corporate America to building innovative products and solving real-world business problems.
              </p>
            </div>
            <Link
              href="/about#background"
              className="shrink-0 text-sm font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:decoration-neutral-700 dark:hover:text-white"
            >
              About my background →
            </Link>
          </div>

          <EnterpriseLogosStrip />

          <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Organizations supported through prior professional and engineering engagements — not customers, sponsors, or endorsers of my independent products.
          </p>
        </div>
      </div>
    </section>
  );
}
