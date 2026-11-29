import { HomeHero } from "@/components/home/HomeHero";
import { SkyTransition } from "@/components/home/SkyTransition";
import { ExperienceCarousel } from "@/components/home/ExperienceCarousel";
import { Faq } from "@/components/home/Faq";
import { Intro } from "@/components/home/Intro";
import { Moments } from "@/components/home/Moments";
import { PortalDisc } from "@/components/art/Discs";
import { ProjectCard } from "@/components/site/ProjectCard";
import { SectionHead } from "@/components/site/Sections";
import { Reveal } from "@/components/site/Motion";
import { Pill } from "@/components/site/Pill";
import { ClosingCta } from "@/components/site/ClosingCta";
import { CollabWork } from "@/components/site/CollabWork";
import { Stats } from "@/components/home/Stats";
import { projects } from "@/content/projects";
import { disciplines } from "@/content/profile";

export default function Home() {
  return (
    <div data-testid="home-page">
      <HomeHero />
      <SkyTransition />
      <Intro />

      <section className="px-4 pb-28 sm:px-11">
        <SectionHead title="Selected" it="work." sub="Three projects I'm building, each with its own case study, plus two collaborations." className="mb-16" />
        <div className="mx-auto max-w-[1520px] space-y-10">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} stackIndex={i} />
          ))}
        </div>
        <CollabWork />
      </section>

      <section className="px-6 py-24">
        <SectionHead title="Three" it="disciplines." sub="Practical engineering experience in the first two, foundational knowledge in the third." className="mb-14" />
        <div className="mx-auto grid max-w-6xl gap-14 sm:grid-cols-2 lg:grid-cols-3">
          {disciplines.map((g, i) => (
            <Reveal key={g.id} delay={i * 0.1} className="text-center">
              <PortalDisc tone={g.tone} kind={g.kind} testId={`discipline-${g.id}`} />
              <h3 className="mt-6 text-[28px] font-semibold">{g.name}</h3>
              <p className="mx-auto mt-2 max-w-xs text-lg text-ink/80">{g.blurb}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-16">
        <Stats />
      </section>

      <section className="px-4 py-24 sm:px-11">
        <SectionHead title="Where I've" it="worked." sub="Three roles across software and data, newest first." className="mb-12" />
        <div className="mx-auto max-w-[1520px]">
          <ExperienceCarousel />
          <div className="mt-8 text-center">
            <Pill to="/experience" tone="ink" testId="home-all-experience-button">All experience</Pill>
          </div>
        </div>
      </section>

      <section className="px-6 py-24 text-center">
        <SectionHead title="Commit by commit." it="In the open." sub="My GitHub activity for the last twelve months, from the latest saved snapshot." />
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Pill to="/skills#activity" testId="home-github-activity-button">See the activity</Pill>
          <Pill to="/skills" tone="ink" testId="home-skills-button">Technical skills</Pill>
        </div>
      </section>

      <section className="px-6 py-24">
        <SectionHead title="Quick" it="answers." className="mb-12" />
        <Faq />
      </section>

      <Moments />

      <ClosingCta />
    </div>
  );
}
