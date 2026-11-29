import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHero } from "@/components/site/Sections";
import { Reveal } from "@/components/site/Motion";
import { ClosingCta } from "@/components/site/ClosingCta";
import { experience } from "@/content/profile";
import { cn } from "@/lib/utils";

const skin = { sun: "bg-sun text-coal", rose: "bg-rose-soft text-coal", lav: "bg-lav text-beige" };
const chip = { sun: "bg-coal/10", rose: "bg-coal/10", lav: "bg-beige/15" };

const Role = ({ e, i }) => (
  <Reveal>
    <article className={cn("group relative overflow-hidden rounded-[28px] p-7 sm:p-10 lg:p-12", skin[e.tone])} data-testid={`experience-role-${e.id}`}>
      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <header>
          <p className="eyebrow opacity-70">
            0{i + 1} · {e.dates}
          </p>
          <h2 className="display mt-3 text-[clamp(2rem,3.6vw,3.2rem)]">
            {e.role.split(" ").slice(0, -1).join(" ")} <em>{e.role.split(" ").slice(-1)}</em>
          </h2>
          <p className="mt-3 text-xl font-bold">{e.company}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[15px] opacity-75">
            <MapPin className="h-4 w-4" /> {e.location}
          </p>
          <p className="mt-5 text-lg opacity-90">{e.summary}</p>
          {e.project && (
            <Link to={e.project.to} className="mt-6 inline-flex items-center gap-2 rounded-full bg-coal px-5 py-2.5 font-semibold text-beige transition-transform hover:-translate-y-0.5" data-testid={`experience-${e.id}-project-link`}>
              {e.project.label} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </header>
        <div>
          <ul className="space-y-2.5 text-[17px] leading-relaxed">
            {e.points.map((pt) => (
              <li key={pt} className="flex gap-3">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                {pt}
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
            {e.tech.map((t) => (
              <li key={t} className={cn("rounded-full px-3 py-1 text-[13px] font-semibold", chip[e.tone])}>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  </Reveal>
);

export default function Experience() {
  return (
    <div data-testid="experience-page">
      <PageHero eyebrow="Experience" lines={[["Where I've"], [{ it: "worked." }]]} sub="3+ years of combined experience across three roles, newest first." testId="experience-hero" />
      <section className="px-4 pb-24 pt-4 sm:px-11">
        <div className="mx-auto max-w-[1320px] space-y-6">
          {experience.map((e, i) => (
            <Role key={e.id} e={e} i={i} />
          ))}
        </div>
      </section>
      <ClosingCta />
    </div>
  );
}
