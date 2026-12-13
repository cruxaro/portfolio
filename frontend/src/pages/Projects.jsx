import { PageHero } from "@/components/site/Sections";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ClosingCta } from "@/components/site/ClosingCta";
import { CollabWork } from "@/components/site/CollabWork";
import { Pill } from "@/components/site/Pill";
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
        <section aria-labelledby="counterlap-heading" className="mx-auto mt-24 max-w-[1320px] rounded-[32px] border border-ink/15 p-6 sm:p-10">
          <h2 id="counterlap-heading" className="display text-4xl sm:text-5xl">
            Counterlap
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-ink/75">
            Replay the synthetic Breakwater race and compare lap telemetry.
          </p>
          <div className="mt-6">
            <Pill href="https://counterlap.sidbajoji.dev/" tone="ink" testId="counterlap-demo-link">
              Open Counterlap demo
            </Pill>
          </div>
        </section>
      </section>
      <ClosingCta />
    </div>
  );
}
