import { OG_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-template";

export const dynamic = "force-static";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Yatish — Engineer, Founder & Creator";

export default function OpenGraphImage() {
  return renderOgImage({
    eyebrow: "Yatish Gurrala",
    title: "I build software, products and digital businesses.",
    subtitle:
      "AI SaaS products, mobile applications, engineering case studies, technical consulting, and practical developer resources.",
    badge: "yatish.io",
    accent: "#10b981",
  });
}
