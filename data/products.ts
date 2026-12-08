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
      logoSrc: "/images/projects/resumeloop-ai/logo-mark.png",
      logoMark: "RL",
      accentFrom: "#10b981",
      accentTo: "#0ea5e9",
      coverSrc: "/images/projects/resumeloop-ai/cover.webp",
      coverAlt: "ResumeLoopAI resume optimization and keyword match dashboard",
      coverKind: "showcase",
      hasRealCover: true,
      showcaseTheme: {
        accentFrom: "#2563eb",
        accentTo: "#0ea5e9",
        glowRgba: "rgba(37, 99, 235, 0.16)",
      },
      showcase: [
        {
          id: "resumeloop-job-companion",
          src: "/images/projects/resumeloop-ai/showcase-job-search-companion.webp",
          title: "Unified Job Search Companion",
          caption: "Promotional illustration — Build, optimize, apply, and review resume analysis from one synchronized workspace.",
          alt: "ResumeLoopAI promotional illustration displaying the Job Search Companion overview across laptop and smartphone",
          width: 1600,
          height: 901,
          kind: "promotional",
        },
        {
          id: "resumeloop-land-interviews",
          src: "/images/projects/resumeloop-ai/showcase-land-interviews.webp",
          title: "Resume Analysis & ATS Score",
          caption: "Promotional illustration — Analyze your resume, surface missing keywords, and boost role alignment across desktop and mobile.",
          alt: "ResumeLoopAI promotional illustration showing Resume Analysis with 92% Match Score and suggestions on laptop and smartphone",
          width: 1600,
          height: 900,
          kind: "promotional",
        },
        {
          id: "resumeloop-ai-tailoring",
          src: "/images/projects/resumeloop-ai/showcase-ai-resume-tailoring.webp",
          title: "AI Resume & Cover Letter Tailoring",
          caption: "Promotional illustration — Upload a base resume, attach a target job description, and generate role-specific edits and cover letters.",
          alt: "ResumeLoopAI promotional illustration presenting Tailor Resume with AI on laptop and Cover Letter Generator on phone",
          width: 1600,
          height: 901,
          kind: "promotional",
        },
        {
          id: "resumeloop-tracking-dashboard",
          src: "/images/projects/resumeloop-ai/showcase-job-tracking-dashboard.webp",
          title: "Application Progress & Tracker",
          caption: "Promotional illustration — Track Applied, Interview, Rejected, and Offer counts alongside follow-up schedules across web and mobile.",
          alt: "ResumeLoopAI promotional illustration displaying the Job Tracker dashboard and mobile pipeline view",
          width: 1536,
          height: 1024,
          kind: "promotional",
        },
        {
          id: "resumeloop-mobile-supercharged",
          src: "/images/projects/resumeloop-ai/showcase-mobile-supercharged.webp",
          title: "Mobile Workflow Companion",
          caption: "Promotional illustration — Quick mobile access to Resume Optimizer, Cover Letter Generator, Job Tracker, and match score checks.",
          alt: "ResumeLoopAI promotional illustration showcasing dual mobile screens for home workspace and 92% Match Score optimization",
          width: 1600,
          height: 900,
          kind: "promotional",
        },
      ],
      gallery: [
        {
          id: "resumeloop-match-dashboard",
          src: "/images/projects/resumeloop-ai/cover.webp",
          title: "AI Resume Tailoring & Keyword Match",
          alt: "ResumeLoopAI resume tailoring view with job description, tailored resume editor, and 87% keyword match dashboard",
          caption: "Resume tailoring workflow comparing a target job description, tailored resume edits, keyword match score, and suggested bullet improvements.",
          width: 1600,
          height: 900,
          kind: "desktop",
          isRealScreenshot: true,
        },
        {
          id: "resumeloop-kanban-tracker",
          src: "/images/projects/resumeloop-ai/tracker.webp",
          title: "Application Pipeline & Job Tracker",
          alt: "ResumeLoopAI Kanban job application tracker board across Wishlist, Applied, Interview, Offer, and Rejected columns",
          caption: "Unified Kanban job-search tracker with status columns and application pipeline overview.",
          width: 1586,
          height: 992,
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
      showcaseTheme: {
        accentFrom: "#10b981",
        accentTo: "#059669",
        glowRgba: "rgba(16, 185, 129, 0.16)",
      },
      showcase: [
        {
          id: "citegpt-website-assistant",
          src: "/images/projects/citegpt/showcase-ai-website-assistant.webp",
          title: "Website to AI Assistant",
          caption: "Promotional illustration — Combine instant grounded answers, interactive demos, and workspace monitoring for customer-facing sites.",
          alt: "CiteGPT promotional illustration highlighting website assistant live demo and workspace overview panels",
          width: 1600,
          height: 900,
          kind: "promotional",
        },
        {
          id: "citegpt-trusted-answers",
          src: "/images/projects/citegpt/showcase-trusted-answers.webp",
          title: "Trusted Answers Right on Your Site",
          caption: "Promotional illustration — Answer visitor questions from your own pages with clickable source citations embedded inside the widget.",
          alt: "CiteGPT promotional illustration showing an embedded website assistant answering questions with a clickable pricing source link",
          width: 1600,
          height: 900,
          kind: "promotional",
        },
        {
          id: "citegpt-smarter-conversations",
          src: "/images/projects/citegpt/showcase-smarter-conversations.webp",
          title: "Knowledge Sources & Lead Capture",
          caption: "Promotional illustration — Index website content, documents, and FAQs while capturing visitor contact requests inline.",
          alt: "CiteGPT promotional illustration showing Website, Documents, and FAQs knowledge sources paired with a lead capture chat widget",
          width: 1600,
          height: 901,
          kind: "promotional",
        },
        {
          id: "citegpt-dashboard-analytics",
          src: "/images/projects/citegpt/showcase-dashboard-analytics.webp",
          title: "Conversation & Lead Analytics",
          caption: "Promotional illustration — Monitor conversation volume, leads captured, and resolution metrics across deployed chatbots.",
          alt: "CiteGPT promotional illustration featuring example workspace conversation analytics and lead insights dashboard",
          width: 1600,
          height: 900,
          kind: "promotional",
        },
      ],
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
      showcaseTheme: {
        accentFrom: "#14b8a6",
        accentTo: "#10b981",
        glowRgba: "rgba(20, 184, 166, 0.16)",
      },
      showcase: [
        {
          id: "calsnap-calorie-tracking",
          src: "/images/projects/calsnap-ai/showcase-calorie-tracking.webp",
          title: "Daily Calories & Progress View",
          caption: "Promotional illustration — Pair daily calorie, water, and streak cards with weight trend progress in one clean flow.",
          alt: "CalSnapAI promotional illustration showing Today nutrition targets alongside weight and goal progress screens",
          width: 1600,
          height: 900,
          kind: "promotional",
        },
        {
          id: "calsnap-nutrition-snapshot",
          src: "/images/projects/calsnap-ai/showcase-nutrition-snapshot.webp",
          title: "Snap Meals for Instant Macro Estimates",
          caption: "Illustrative preview — Capture a meal photo to review estimated calories, protein, carbs, fat, and quick-add shortcuts.",
          alt: "CalSnapAI promotional illustration showing the Today dashboard and Meal Analysis estimate for Chicken Salad on two phones",
          width: 1600,
          height: 901,
          kind: "promotional",
        },
        {
          id: "calsnap-daily-nutrition",
          src: "/images/projects/calsnap-ai/showcase-daily-nutrition.webp",
          title: "Calories, Macros & Hydration Breakdown",
          caption: "Promotional illustration — Inspect daily calorie totals and weekly protein, carb, fat, and hydration summaries at a glance.",
          alt: "CalSnapAI promotional illustration presenting Today calorie balance alongside weekly stacked macronutrient breakdown chart",
          width: 1600,
          height: 901,
          kind: "promotional",
        },
        {
          id: "calsnap-progress-insights",
          src: "/images/projects/calsnap-ai/showcase-progress-insights.webp",
          title: "Long-Term Habit & Goal Insights",
          caption: "Illustrative preview — Review weight trends, active streaks, weekly calorie charts, and habit consistency over time.",
          alt: "CalSnapAI promotional illustration featuring Progress tracking cards, daily streaks, and nutrition trend insights",
          width: 1600,
          height: 901,
          kind: "promotional",
        },
      ],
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
