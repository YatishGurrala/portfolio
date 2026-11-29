import type { Product, ProductCategory } from "@/data/types";
import { isPublishedProduct } from "@/lib/catalog-utils";

export const productCategories: readonly ("All" | ProductCategory)[] = [
  "All",
  "SaaS",
  "Mobile Apps",
  "Mini Apps",
  "Developer Tools",
] as const;

/**
 * Verified commercial software products built by Yatish.
 * Each product can optionally link to its deeper technical architecture write-up
 * via `caseStudySlug` (resolving to `/projects/[slug]`).
 *
 * Future products (e.g. Marketing Agent, Coding Agent, mini apps, developer tools)
 * can be added here directly once verified and ready for public listing.
 */
export const products: Product[] = [
  {
    slug: "resumeloop-ai",
    name: "ResumeLoopAI",
    tagline:
      "AI-powered career operating system for resume alignment, cover letter drafting, and Kanban application tracking.",
    description:
      "ResumeLoopAI consolidates fragmented job-search workflows into one platform for PDF resume parsing, context-grounded tailoring against job descriptions, and visual application pipeline tracking.",
    category: "SaaS",
    status: "live",
    statusLabel: "Live",
    publicationStatus: "published",
    featured: true,
    thumbnail: "/images/projects/resumeloop-ai/cover.webp",
    media: {
      logoSrc: "/images/projects/resumeloop-ai/logo.png",
      logoMark: "RL",
      accentFrom: "#10b981",
      accentTo: "#0ea5e9",
      coverSrc: "/images/projects/resumeloop-ai/cover.webp",
      coverAlt: "ResumeLoopAI resume optimization and keyword match dashboard",
      coverKind: "showcase",
      hasRealCover: true,
      gallery: [
        {
          id: "resumeloop-match-dashboard",
          src: "/images/projects/resumeloop-ai/cover.webp",
          alt: "ResumeLoopAI resume tailoring view with job description, tailored resume editor, and 87% keyword match dashboard",
          caption: "Resume tailoring workflow comparing a target job description, tailored resume edits, keyword match score, and suggested bullet improvements.",
          kind: "desktop",
          isRealScreenshot: true,
        },
        {
          id: "resumeloop-kanban-tracker",
          src: "/images/projects/resumeloop-ai/tracker.webp",
          alt: "ResumeLoopAI Kanban job application tracker board across Wishlist, Applied, Interview, Offer, and Rejected columns",
          caption: "Unified Kanban job-search tracker with status columns and application pipeline overview.",
          kind: "desktop",
          isRealScreenshot: true,
        },
      ],
    },
    liveUrl: "https://resumeloopai.com",
    caseStudySlug: "resumeloop-ai",
    audience: "Job seekers, software engineers, and career transitioners managing multiple active applications.",
    highlights: [
      "Context-grounded resume alignment paired with target job specifications",
      "ATS-friendly document structure and PDF text extraction",
      "Unified Kanban board spanning Saved, Ready, Applied, Interviewing, and Offer stages",
    ],
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "OpenAI"],
    displayOrder: 0,
  },
  {
    slug: "citegpt",
    name: "CiteGPT",
    tagline:
      "B2B AI website chatbot platform delivering source-cited answers, embeddable widgets, and visitor lead capture.",
    description:
      "CiteGPT trains custom AI assistants on business website sitemaps, documents, and FAQs so visitors get grounded answers with clickable source citations while teams capture intent-driven leads.",
    category: "SaaS",
    status: "live",
    statusLabel: "Live",
    publicationStatus: "published",
    featured: true,
    thumbnail: "/images/projects/citegpt/cover.webp",
    media: {
      logoSrc: "/images/projects/citegpt/logo.png",
      logoMark: "CG",
      accentFrom: "#10b981",
      accentTo: "#0ea5e9",
      coverSrc: "/images/projects/citegpt/cover.webp",
      coverAlt: "CiteGPT live embeddable AI website chatbot assistant interface",
      coverKind: "desktop",
      hasRealCover: true,
      gallery: [
        {
          id: "citegpt-live-widget",
          src: "/images/projects/citegpt/cover.webp",
          alt: "CiteGPT live website chatbot widget open on a web page answering visitor questions",
          caption: "Live CiteGPT embeddable assistant widget answering visitor questions directly inside a business website.",
          kind: "desktop",
          isRealScreenshot: true,
        },
        {
          id: "citegpt-workspace-dashboard",
          src: "/images/projects/citegpt/dashboard.webp",
          alt: "CiteGPT workspace dashboard showing sessions, conversations, leads captured, resolution rate, and active chatbots",
          caption: "Workspace analytics dashboard monitoring conversation volume, resolution rates, lead capture, and active chatbots.",
          kind: "desktop",
          isRealScreenshot: true,
        },
      ],
    },
    liveUrl: "https://citegpt.xyz",
    caseStudySlug: "citegpt",
    audience: "Businesses, startups, and service providers looking to automate support questions and capture qualified leads.",
    highlights: [
      "Automatic website and sitemap ingestion with clean text extraction",
      "PostgreSQL pgvector retrieval with clickable source citations on every answer",
      "Lightweight embeddable chat widget, testing playground, and lead capture flow",
    ],
    techStack: ["Next.js", "TypeScript", "pgvector", "RAG", "OpenAI"],
    displayOrder: 1,
  },
  {
    slug: "calsnap-ai",
    name: "CalSnapAI",
    tagline:
      "Cross-platform Flutter nutrition and calorie tracker turning meal photos and nutrition labels into editable macro estimates.",
    description:
      "CalSnapAI removes manual food-logging friction by combining photo-first meal recognition and Nutrition Facts label parsing with an editable review workflow and offline-ready mobile sync.",
    category: "Mobile Apps",
    status: "launch_preparation",
    statusLabel: "Launch preparation",
    publicationStatus: "published",
    featured: true,
    thumbnail: "/images/projects/calsnap-ai/cover.webp",
    media: {
      logoSrc: "/images/projects/calsnap-ai/logo.png",
      logoMark: "CS",
      accentFrom: "#f59e0b",
      accentTo: "#10b981",
      coverSrc: "/images/projects/calsnap-ai/cover.webp",
      coverAlt: "CalSnapAI mobile nutrition dashboard showing daily calories remaining, macro rings, hydration, and recent meals",
      coverKind: "mobile",
      hasRealCover: true,
      gallery: [
        {
          id: "calsnap-today-dashboard",
          src: "/images/projects/calsnap-ai/cover.webp",
          alt: "CalSnapAI Today screen showing calories remaining, protein, carbs, fat rings, water intake, and logged meals",
          caption: "Daily nutrition overview combining remaining calorie targets, macronutrient rings, hydration controls, and recent meals.",
          kind: "mobile",
          isRealScreenshot: true,
        },
        {
          id: "calsnap-welcome-onboarding",
          src: "/images/projects/calsnap-ai/welcome.webp",
          alt: "CalSnapAI mobile onboarding welcome screen",
          caption: "Photo-first onboarding screen introducing instant AI calorie and macro logging.",
          kind: "mobile",
          isRealScreenshot: true,
        },
        {
          id: "calsnap-progress-analytics",
          src: "/images/projects/calsnap-ai/progress.webp",
          alt: "CalSnapAI Progress screen showing daily streak and goal trend chart",
          caption: "Progress and streak tracking screen with goal trend visualization.",
          kind: "mobile",
          isRealScreenshot: true,
        },
      ],
    },
    caseStudySlug: "calsnap-ai",
    audience: "Individuals and fitness enthusiasts who want faster daily calorie, macro, and hydration tracking.",
    highlights: [
      "Dual AI vision workflows for meal photos and packaged Nutrition Facts labels",
      "Editable breakdown review cards so users stay in control of portion estimates",
      "Offline-ready Flutter Clean Architecture with Firestore sync and progress charts",
    ],
    techStack: ["Flutter", "Dart", "Gemini AI", "Firebase"],
    displayOrder: 2,
  },
];

export function filterPublishedProducts(list: readonly Product[]): Product[] {
  return list
    .filter(isPublishedProduct)
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function findPublishedProductBySlug(list: readonly Product[], slug: string): Product | null {
  return list.find((item) => item.slug === slug && isPublishedProduct(item)) ?? null;
}
