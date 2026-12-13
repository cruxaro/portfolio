import { Link } from "react-router-dom";
import { covers } from "@/components/art/Covers";
import { Pill } from "@/components/site/Pill";
import { cn } from "@/lib/utils";

const skins = {
  sun: { card: "bg-sun text-coal", chip: "bg-coal/10", cta: "ink" },
  rose: { card: "bg-coal text-beige", chip: "bg-beige/10", cta: "sun" },
  lav: { card: "bg-lav-soft text-coal", chip: "bg-coal/10", cta: "ink" },
};

/** Number, then association and date on their own lines, identical for every project. */
export const ProjectMeta = ({ project, className, testId }) => (
  <div className={cn("eyebrow space-y-1", className)} data-testid={testId}>
    <p>{project.index}</p>
    <p>{project.association}</p>
    {project.dates && <p>{project.dates}</p>}
  </div>
);

const Marquee = ({ items, chip }) => (
  <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-hidden>
    <div className="anim-marquee flex w-max gap-2">
      {[...items, ...items].map((t, i) => (
        <span key={i} className={cn("whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold", chip)}>
          {t}
        </span>
      ))}
    </div>
  </div>
);

/** Large, sticky-stacking project card modelled on the reference's audience cards. */
export const ProjectCard = ({ project, stackIndex = 0 }) => {
  const s = skins[project.tone];
  const Cover = covers[project.slug];
  const [first, mid, last] = project.headline;
  return (
    <article
      className={cn("sticky rounded-[32px] p-4 shadow-[0_-20px_60px_-30px_rgba(0,0,0,.35)] sm:p-6 lg:p-7", s.card)}
      style={{ top: `${88 + stackIndex * 22}px` }}
      data-testid={`project-card-${project.slug}`}
    >
      <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <Link to={`/projects/${project.slug}`} className="group block min-w-0 overflow-hidden rounded-[24px]" aria-label={`${project.name} case study`} data-testid={`project-card-${project.slug}-cover-link`}>
          <Cover logo={project.logo} className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
        </Link>
        <div className="min-w-0 px-2 pb-4 lg:pb-0 lg:pr-6">
          <ProjectMeta project={project} className="opacity-90" testId={`project-card-${project.slug}-meta`} />
          <h3 className="display mt-4 text-[clamp(3rem,6vw,5.6rem)]">
            {first} <em>{mid}</em> {last}
          </h3>
          <p className="mt-6 text-lg leading-relaxed">
            <strong className="font-bold">{project.name}: {project.tagline}.</strong> {project.intro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Pill to={`/projects/${project.slug}`} tone={s.cta} testId={`project-card-${project.slug}-case-study-button`}>
              Read the case study
            </Pill>
            {project.liveUrl && (
              <Pill href={project.liveUrl} tone="ghost" testId={`project-card-${project.slug}-live-demo-button`}>
                {project.liveLabel ?? "Live demo"}
              </Pill>
            )}
            {project.repoUrl && (
              <Pill href={project.repoUrl} tone="ghost" testId={`project-card-${project.slug}-repo-button`}>
                View repository
              </Pill>
            )}
          </div>
          <Marquee items={project.chapters.map((c) => c.kicker)} chip={s.chip} />
        </div>
      </div>
    </article>
  );
};
