import { NavigationItem } from "@/data/types";
import { buildAbsoluteUrl, resolveSiteUrl } from "@/lib/site-url";

export const siteConfig = {
  name: "Yatish Gurrala",
  shortName: "Yatish",
  siteName: "Yatish",
  positioning: "Engineer · Founder · Creator",
  headline: "I build software, products and digital businesses.",
  title: "Yatish Gurrala — Engineer, Founder & Creator · Software, Products & Digital Businesses",
  description:
    "Personal brand, software products, engineering case studies, technical consulting, and digital resources by Yatish Gurrala — Senior Mobile & Full-Stack Product Engineer and Founder.",
  get siteUrl(): string {
    return resolveSiteUrl();
  },
  discussProjectLabel: "Contact",
  viewWorkLabel: "Explore Products",
  roleSummary: [
    "Engineer · Mobile & Full-Stack",
    "Founder · AI & SaaS Products",
    "Creator · Developer Resources",
    "Advisor · Consulting & Techbckp",
  ],
  heroIndicators: [
    "Android, Kotlin & Flutter",
    "Next.js, TypeScript & AI SaaS",
    "Founder of ResumeLoopAI & CiteGPT",
    "Enterprise & startup delivery",
  ],
  process: [
    "Discovery",
    "Product planning",
    "UI and architecture",
    "Development",
    "Testing",
    "Deployment",
    "Ongoing support",
  ],
  navigation: [
    { label: "Products", href: "/products" },
    { label: "Store", href: "/store" },
    { label: "Projects", href: "/projects" },
    { label: "Articles", href: "/articles" },
    { label: "Services", href: "/services" },
    { label: "About", href: "/about" },
  ] satisfies NavigationItem[],
};

export function absoluteUrl(path = "", baseSiteUrl?: string) {
  return buildAbsoluteUrl(path, baseSiteUrl ?? siteConfig.siteUrl);
}
