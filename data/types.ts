export type PublicationStatus = "draft" | "published" | "archived";

export type ProductCategory = "SaaS" | "Mobile Apps" | "Mini Apps" | "Developer Tools";

export type ProductStatus =
  | "live"
  | "beta"
  | "launch_preparation"
  | "in_development"
  | "archived";

export type DigitalProductFormat =
  | "Code Template"
  | "SaaS Boilerplate"
  | "Android Starter Kit"
  | "Flutter Starter Kit"
  | "Developer Resource"
  | "Book & Guide"
  | "Course"
  | "Bundle";

export type CheckoutProvider = "polar" | "lemonsqueezy" | "gumroad";

export type ProjectCategory =
  | "AI and SaaS"
  | "Mobile Apps"
  | "Web Apps"
  | "Agency Work"
  | "Professional Experience";

export interface NavigationItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  note?: string;
}

export interface ContactFormConfig {
  formspreeEndpoint: string;
  emailLink: string;
  calendlyLink: string;
  googleFormLink: string;
  placeholderNote: string;
}

export interface SkillCategory {
  title: string;
  items: string[];
}

export interface Service {
  slug: string;
  title: string;
  summary: string;
  businessOutcome: string;
  deliverables: string[];
  category: "Core" | "Engagement";
}

export interface ContentPillar {
  slug: string;
  name: string;
  description: string;
  accent: string;
}

export type NewsletterProvider =
  | "substack"
  | "brevo"
  | "kit"
  | "buttondown"
  | "beehiiv";

export interface NewsletterConfig {
  enabled: boolean;
  provider: NewsletterProvider;
  providerLabel: string;
  publicationName: string;
  publicationUrl?: string;
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
}

export interface ArticleTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface Article {
  slug: string;
  articleType: "native" | "external";
  title: string;
  description: string;
  author: string;
  category: string;
  platform: string;
  publishedAt: string;
  updatedAt?: string;
  publicationStatus: PublicationStatus;
  coverImage: string;
  coverAlt?: string;
  externalUrl: string;
  canonicalUrl?: string;
  tags: string[];
  readingTimeMinutes?: number;
  relatedProductSlugs?: string[];
  relatedArticleSlugs?: string[];
  relatedResourceSlugs?: string[];
  syndicationTargets?: string[];
  mdxBody?: string;
  toc?: ArticleTocItem[];
  placeholder?: boolean;
}

export interface Screenshot {
  src: string;
  alt: string;
  caption: string;
  type: "desktop" | "mobile" | "mockup" | "diagram" | "video";
  videoUrl?: string;
}

export interface FeatureItem {
  title: string;
  description: string;
}

export interface ChallengeItem {
  challenge: string;
  solution: string;
}

export interface ArchitectureSection {
  label: string;
  items: string[];
}

export interface Project {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: ProjectCategory;
  tags: string[];
  thumbnail: string;
  featured: boolean;
  liveUrl?: string;
  repositoryUrl?: string;
  caseStudyUrl: string;
  confidentiality: {
    status: "public" | "limited";
    label: string;
    note?: string;
  };
  role: string;
  duration: string;
  projectType: string;
  heroSummary: string;
  overview: {
    product: string;
    audience: string;
    purpose: string;
  };
  problem: string[];
  solution: string[];
  responsibilities: string[];
  keyFeatures: FeatureItem[];
  screenshots: Screenshot[];
  architecture: ArchitectureSection[];
  challenges: ChallengeItem[];
  developmentProcess: string[];
  results: string[];
  lessonsLearned: string[];
  nextSteps: string[];
}

export interface WorkExperience {
  organization: string;
  role: string;
  employmentType?: string;
  startDate: string; // YYYY-MM format
  endDate?: string;  // YYYY-MM format
  current: boolean;
  location?: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  relatedProjectSlugs?: string[];
  confidentialitySafeName?: string;
  featured: boolean;
}

export interface ProductMediaItem {
  id: string;
  src: string;
  darkSrc?: string;
  title?: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  kind: "desktop" | "mobile" | "conceptual" | "diagram";
  /** True only for real product screenshots (not conceptual diagrams or placeholders). */
  isRealScreenshot?: boolean;
}

export interface ProductShowcaseItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
  kind?: "promotional" | "screenshot";
}

export interface ProductShowcaseTheme {
  accentFrom: string;
  accentTo: string;
  glowRgba: string;
}

export interface ProductMedia {
  logoSrc?: string;
  logoMark: string;
  accentFrom: string;
  accentTo: string;
  coverSrc?: string;
  coverDarkSrc?: string;
  coverAlt?: string;
  coverKind?: "desktop" | "mobile" | "showcase" | "conceptual";
  /** True only when coverSrc is a verified screenshot or bespoke conceptual illustration. */
  hasRealCover?: boolean;
  demoVideoUrl?: string;
  gallery: ProductMediaItem[];
  showcase?: ProductShowcaseItem[];
  showcaseTheme?: ProductShowcaseTheme;
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  statusLabel: string;
  publicationStatus: PublicationStatus;
  featured: boolean;
  thumbnail: string;
  media?: ProductMedia;
  liveUrl?: string;
  appStoreUrl?: string;
  playStoreUrl?: string;
  repositoryUrl?: string;
  caseStudySlug?: string;
  audience: string;
  highlights: string[];
  techStack: string[];
  displayOrder: number;
}

export interface DigitalProduct {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  format: DigitalProductFormat;
  publicationStatus: PublicationStatus;
  featured: boolean;
  /** Integer minor currency units (e.g., 4900 for $49.00 USD). Never floats. */
  priceMinorUnits: number;
  currency: "USD";
  thumbnail: string;
  checkoutProvider?: CheckoutProvider;
  checkoutUrl?: string;
  previewUrl?: string;
  deliverables: string[];
  compatibility: string[];
  licenseName: string;
  licenseSummary: string;
  targetAudience: string[];
  tags: string[];
  displayOrder: number;
}

export interface EnterpriseBrandItem {
  id: "usaa" | "walmart" | "prometric" | "gap";
  name: string;
  logoSrc: string;
  logoWidth: number;
  logoHeight: number;
  maxHeightClass: string;
}

export interface EnterpriseDomainHighlight {
  title: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  level: string;
}

