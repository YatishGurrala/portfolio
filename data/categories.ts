import type { ContentPillar } from "@/data/types";

/**
 * Configurable editorial content pillars for yatish.io.
 * Add new pillars here without requiring architectural changes — the articles
 * directory, MDX frontmatter validator, OG cards, and feeds adapt automatically.
 */
export const contentPillars: readonly ContentPillar[] = [
  {
    slug: "software-engineering-ai",
    name: "Software Engineering & AI",
    description:
      "Architecture, mobile development, full-stack engineering, and AI-assisted development.",
    accent: "#10b981",
  },
  {
    slug: "product-building",
    name: "Product Building",
    description:
      "Building SaaS, validating ideas, launching products, and sharing practical lessons.",
    accent: "#0ea5e9",
  },
  {
    slug: "entrepreneurship-growth",
    name: "Entrepreneurship & Growth",
    description:
      "Business models, marketing, distribution, monetization, and founder experiences.",
    accent: "#f59e0b",
  },
  {
    slug: "career-professional-growth",
    name: "Career & Professional Growth",
    description:
      "Engineering careers, interviews, skills, and long-term professional development.",
    accent: "#6366f1",
  },
  {
    slug: "life-mind-human-behavior",
    name: "Life, Mind & Human Behavior",
    description:
      "Productivity, fitness, discipline, decision-making, and personal experiences.",
    accent: "#ec4899",
  },
] as const;

export const contentPillarNames: readonly string[] = contentPillars.map((pillar) => pillar.name);

export function findContentPillar(nameOrSlug: string): ContentPillar | undefined {
  const normalized = nameOrSlug.trim().toLowerCase();
  return contentPillars.find(
    (pillar) =>
      pillar.name.toLowerCase() === normalized || pillar.slug.toLowerCase() === normalized
  );
}

export function getCategoryAccent(category: string): string {
  return findContentPillar(category)?.accent || "#10b981";
}
