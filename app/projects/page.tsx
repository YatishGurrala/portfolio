import { buildMetadata } from "@/lib/metadata";
import { ProjectsExplorer } from "@/components/projects/projects-explorer";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContentRepository } from "@/lib/content-repository";

export const metadata = buildMetadata({
  title: "Projects | Engineering Case Studies & Professional Experience — Yatish",
  description:
    "Browse engineering case studies across AI SaaS architecture, mobile apps, agency systems, and confidentiality-safe enterprise Android experience.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const repository = await getContentRepository();
  const projects = await repository.getPublishedProjects();

  return (
    <section className="section-space">
      <div className="page-shell space-y-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Engineering projects"
            title="Technical architecture, engineering work, and case studies"
            description="Detailed write-ups of system design, implementation trade-offs, and confidentiality-safe enterprise mobile work. Looking for commercial software products? Visit Products."
          />
          <ButtonLink href="/products" variant="secondary">
            Explore Products
          </ButtonLink>
        </div>
        <div id="case-studies" className="scroll-mt-28">
          <ProjectsExplorer projects={projects} />
        </div>
      </div>
    </section>
  );
}
