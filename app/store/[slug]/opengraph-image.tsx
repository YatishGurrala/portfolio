import { formatMinorCurrency, isPurchasableDigitalProduct } from "@/lib/catalog-utils";
import { getContentRepository } from "@/lib/content-repository";
import { OG_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Digital Product by Yatish";

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const items = await repository.getPublishedStoreItems();
  return items.map((item) => ({ slug: item.slug }));
}

export default async function StoreItemOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const item = await repository.getStoreItemBySlug(slug);

  if (!item || !isPurchasableDigitalProduct(item)) {
    return renderOgImage({
      eyebrow: "Digital Store",
      title: "Templates, Starter Kits & Guides",
      subtitle: "Practical developer resources by Yatish at yatish.io/store.",
      footerLabel: "yatish.io/store",
    });
  }

  return renderOgImage({
    eyebrow: `Store · ${item.format}`,
    title: item.title,
    subtitle: item.tagline,
    badge: formatMinorCurrency(item.priceMinorUnits, item.currency),
    accent: "#f59e0b",
    footerLabel: `yatish.io/store/${item.slug}`,
  });
}
