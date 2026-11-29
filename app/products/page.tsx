import { ProductsExplorer } from "@/components/products/products-explorer";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContentRepository } from "@/lib/content-repository";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Products | Software, SaaS & Mobile Applications by Yatish",
  description:
    "Explore software products built by Yatish Gurrala across AI SaaS, mobile applications, mini apps, and developer tools.",
  path: "/products",
});

export default async function ProductsPage() {
  const repository = await getContentRepository();
  const products = await repository.getPublishedProducts();

  return (
    <section className="section-space">
      <div className="page-shell space-y-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Products"
            title="Software products and applications"
            description="Commercial SaaS platforms, mobile apps, and upcoming developer tools built and operated independently. Looking for technical architecture write-ups and enterprise engineering history? Visit Engineering Projects."
          />
          <ButtonLink href="/projects" variant="secondary">
            View Engineering Projects
          </ButtonLink>
        </div>

        <ProductsExplorer products={products} />
      </div>
    </section>
  );
}
