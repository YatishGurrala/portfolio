import Link from "next/link";

import { ProductVisual } from "@/components/media/product-visual";
import { ButtonLink } from "@/components/ui/button-link";
import type { ProductMedia, Project } from "@/data/types";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

interface ProjectCardProps {
  project: Project;
}

const PROJECT_ACCENTS: Record<
  string,
  { from: string; to: string; mark: string; logoSrc?: string; coverKind?: ProductMedia["coverKind"] }
> = {
  citegpt: {
    from: "#10b981",
    to: "#0ea5e9",
    mark: "CG",
    logoSrc: "/images/projects/citegpt/logo.png",
    coverKind: "showcase",
  },
  "resumeloop-ai": {
    from: "#10b981",
    to: "#0ea5e9",
    mark: "RL",
    logoSrc: "/images/projects/resumeloop-ai/logo.png",
    coverKind: "showcase",
  },
  "calsnap-ai": {
    from: "#f59e0b",
    to: "#10b981",
    mark: "CS",
    logoSrc: "/images/projects/calsnap-ai/logo.png",
    coverKind: "showcase",
  },
  techbckp: { from: "#141413", to: "#64748b", mark: "TB" },
  "retail-pickup-application": { from: "#10b981", to: "#334155", mark: "RP" },
  "seller-management-application": { from: "#f59e0b", to: "#475569", mark: "SM" },
  "proctoring-application-migration": { from: "#6366f1", to: "#334155", mark: "PM" },
};

export function buildProjectCardMedia(project: Project): ProductMedia {
  const palette = PROJECT_ACCENTS[project.slug] || {
    from: "#10b981",
    to: "#64748b",
    mark: project.title.slice(0, 2).toUpperCase(),
  };
  const isRealRasterCover = /\.(png|jpe?g|webp|avif)$/i.test(project.thumbnail);
  const isConceptual = project.confidentiality.status === "limited";
  const resolvedKind: ProductMedia["coverKind"] = !isRealRasterCover
    ? undefined
    : isConceptual
      ? "conceptual"
      : palette.coverKind || (project.category === "Mobile Apps" ? "mobile" : "desktop");

  return {
    logoSrc: palette.logoSrc,
    logoMark: palette.mark,
    accentFrom: palette.from,
    accentTo: palette.to,
    coverSrc: isRealRasterCover ? project.thumbnail : undefined,
    coverAlt: isConceptual
      ? `${project.title} conceptual architecture illustration`
      : resolvedKind === "showcase"
        ? `${project.title} promotional showcase illustration`
        : resolvedKind === "mobile"
          ? `${project.title} mobile application screen`
          : `${project.title} interface screenshot`,
    coverKind: resolvedKind,
    hasRealCover: isRealRasterCover,
    gallery: [],
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const media = buildProjectCardMedia(project);
  const validLiveUrl = sanitizeExternalHttpsUrl(project.liveUrl);
  const validRepoUrl = sanitizeExternalHttpsUrl(project.repositoryUrl);

  return (
    <article className="grid-card flex h-full flex-col gap-5 !p-4 sm:!p-5">
      <Link
        href={project.caseStudyUrl}
        className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-500"
      >
        <ProductVisual
          title={project.title}
          subtitle={project.shortDescription}
          categoryLabel={project.category}
          statusLabel={project.confidentiality.status === "limited" ? "Confidential" : project.projectType}
          media={media}
        />
      </Link>

      <div className="space-y-2.5 px-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="mono-label uppercase tracking-[0.14em]">{project.category}</span>
          {project.confidentiality.status === "limited" ? (
            <span>· Confidentiality-safe</span>
          ) : null}
        </div>
        <div>
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            <Link
              href={project.caseStudyUrl}
              className="hover:underline decoration-neutral-400 underline-offset-4"
            >
              {project.title}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {project.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2.5 px-1 pt-1">
        <ButtonLink href={project.caseStudyUrl}>Read Case Study</ButtonLink>
        {validLiveUrl ? (
          <ButtonLink href={validLiveUrl} external variant="secondary">
            Live ↗
          </ButtonLink>
        ) : null}
        {validRepoUrl ? (
          <ButtonLink href={validRepoUrl} external variant="secondary">
            Repo
          </ButtonLink>
        ) : null}
      </div>
    </article>
  );
}
