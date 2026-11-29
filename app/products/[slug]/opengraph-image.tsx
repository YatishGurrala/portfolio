import { getContentRepository } from "@/lib/content-repository";
import { OG_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Product by Yatish";

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const products = await repository.getPublishedProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const product = await repository.getProductBySlug(slug);

  if (!product) {
    return renderOgImage({
      eyebrow: "Products",
      title: "Software products by Yatish",
      subtitle: "Explore AI SaaS platforms, mobile apps, and developer tools at yatish.io/products.",
      footerLabel: "yatish.io/products",
    });
  }

  return renderOgImage({
    eyebrow: `Product · ${product.category}`,
    title: product.name,
    subtitle: product.tagline,
    badge: product.statusLabel,
    accent: product.media?.accentFrom || "#10b981",
    footerLabel: `yatish.io/products/${product.slug}`,
  });
}
