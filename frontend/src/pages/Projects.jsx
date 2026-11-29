import { PageHero } from "@/components/site/Sections";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ClosingCta } from "@/components/site/ClosingCta";
import { CollabWork } from "@/components/site/CollabWork";
import { projects } from "@/content/projects";

export default function Projects() {
  return (
    <div data-testid="projects-page">
      <PageHero eyebrow="Featured projects" lines={[["Selected"], [{ it: "work." }]]} sub="Three primary projects, each with its own case study: the problem, the architecture and the engineering behind it. Two collaborative projects follow." testId="projects-hero" />
      <section className="px-4 pb-28 pt-6 sm:px-11">
        <div className="mx-auto max-w-[1520px] space-y-10">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} stackIndex={i} />
          ))}
        </div>
        <CollabWork detailed />
      </section>
      <ClosingCta />
    </div>
  );
}
