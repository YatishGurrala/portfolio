import { StoreExplorer } from "@/components/store/store-explorer";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContentRepository } from "@/lib/content-repository";
import { buildMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  const repository = await getContentRepository();
  const [items, siteProfile] = await Promise.all([
    repository.getPublishedStoreItems(),
    repository.getSiteProfile(),
  ]);

  const base = buildMetadata(
    {
      title: "Store | Templates, Starter Kits, Books & Courses by Yatish",
      description:
        "Digital products by Yatish Gurrala — code templates, SaaS boilerplates, Android and Flutter starter kits, technical books, and courses.",
      path: "/store",
    },
    siteProfile || undefined
  );

  if (items.length === 0) {
    return {
      ...base,
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  return base;
}

export default async function StorePage() {
  const repository = await getContentRepository();
  const items = await repository.getPublishedStoreItems();

  return (
    <section className="section-space">
      <div className="page-shell space-y-12">
        <SectionHeading
          eyebrow="Digital store"
          title="Templates, starter kits, guides and courses"
          description="Practical digital assets built for software engineers and independent founders. Only verified, ready-to-deliver products are listed for purchase."
        />

        <StoreExplorer items={items} />
      </div>
    </section>
  );
}
