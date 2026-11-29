import { getContentRepository } from "@/lib/content-repository";
import { OG_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Engineering Case Study by Yatish";

export async function generateStaticParams() {
  const repository = await getContentRepository();
  const projects = await repository.getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repository = await getContentRepository();
  const project = await repository.getProjectBySlug(slug);

  if (!project) {
    return renderOgImage({
      eyebrow: "Engineering Case Studies",
      title: "Engineering Projects by Yatish",
      subtitle: "System architecture, mobile engineering, and full-stack product delivery.",
      footerLabel: "yatish.io/projects",
    });
  }

  return renderOgImage({
    eyebrow: `Case Study · ${project.category}`,
    title: project.title,
    subtitle: project.shortDescription,
    badge: project.projectType,
    accent: "#38bdf8",
    footerLabel: `yatish.io/projects/${project.slug}`,
  });
}
