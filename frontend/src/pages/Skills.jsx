import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHero, SectionHead } from "@/components/site/Sections";
import { PortalDisc } from "@/components/art/Discs";
import { GithubCalendar } from "@/components/site/GithubCalendar";
import { ClosingCta } from "@/components/site/ClosingCta";
import { skillFamilies } from "@/content/profile";
import { cn } from "@/lib/utils";

const FamilyPanel = ({ f }) => (
  <motion.div key={f.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }} data-testid={`skill-panel-${f.id}`}>
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end">
      <div className="w-[200px] shrink-0 scale-[0.74] sm:-ml-6 sm:-mt-10 sm:origin-bottom-left">
        <PortalDisc tone={f.tone} kind={f.kind} />
      </div>
      <div className="pb-2 text-center sm:text-left">
        {f.foundational && <span className="eyebrow mb-2 inline-block rounded-full bg-lav px-3 py-1 text-plum-deep">Foundational</span>}
        <p className="text-lg text-ink/80">{f.blurb}</p>
      </div>
    </div>
    <div className="mt-6 space-y-6">
      {f.groups.map((g) => (
        <div key={g.name}>
          <p className="eyebrow mb-2.5 text-ink/75">{g.name}</p>
          <ul className="flex flex-wrap gap-2">
            {g.items.map((it) => (
              <li key={it} className="rounded-full bg-ink px-3.5 py-1.5 text-[14px] font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5">
                {it}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </motion.div>
);

const SkillExplorer = () => {
  const [active, setActive] = useState(skillFamilies[0].id);
  const f = skillFamilies.find((x) => x.id === active);

  const moveTabFocus = (event, index) => {
    const last = skillFamilies.length - 1;
    const next = {
      ArrowDown: (index + 1) % skillFamilies.length,
      ArrowUp: (index + last) % skillFamilies.length,
      Home: 0,
      End: last,
    }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    event.currentTarget.parentElement.children[next].focus();
  };

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14" data-testid="skill-explorer">
      <div className="lg:sticky lg:top-28">
        <div role="tablist" aria-label="Skill families" aria-orientation="vertical" className="space-y-1">
          {skillFamilies.map((x, i) => (
            <button
              key={x.id}
              id={`skill-tab-${x.id}`}
              type="button"
              role="tab"
              aria-controls="skill-family-panel"
              aria-selected={active === x.id}
              tabIndex={active === x.id ? 0 : -1}
              onKeyDown={(event) => moveTabFocus(event, i)}
              onMouseEnter={() => setActive(x.id)}
              onFocus={() => setActive(x.id)}
              onClick={() => setActive(x.id)}
              data-testid={`skill-group-${x.id}`}
              className={cn("flex w-full items-baseline gap-5 border-b border-ink/15 py-4 text-left transition-colors duration-300", active === x.id ? "text-ink" : "text-ink/75 hover:text-ink")}
            >
              <span aria-hidden="true" className="text-sm font-semibold">0{i + 1}</span>
              <span className={cn("display text-[clamp(1.9rem,3.8vw,3.3rem)] transition-transform duration-300", active === x.id && "translate-x-2")}>
                {x.name.split(" ").slice(0, -1).join(" ")} <em>{x.name.split(" ").slice(-1)}</em>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-6 text-[15px] text-ink/75">No proficiency scores: these are the tools and areas listed on my resume.</p>
      </div>
      <div className="rounded-[32px] bg-paper-2 p-6 sm:p-10" id="skill-family-panel" role="tabpanel" aria-labelledby={`skill-tab-${active}`} tabIndex={0}>
        <AnimatePresence mode="wait">
          <FamilyPanel f={f} />
        </AnimatePresence>
      </div>
    </div>
  );
};

export default function Skills() {
  return (
    <div data-testid="skills-page">
      <PageHero eyebrow="Technical skills" lines={[["What I"], [{ it: "work with." }]]} sub="My stack, grouped by what it's for. Practical engineering first, foundational AI and ML kept separate." testId="skills-hero" />
      <section className="px-6 pb-24 pt-6">
        <SkillExplorer />
      </section>
      <section className="scroll-mt-24 px-4 py-24 sm:px-11" id="activity">
        <SectionHead title="Commit by commit." it="In the open." sub="The latest saved snapshot from the GitHub API. Hover, tap or tab through any day." className="mb-12" />
        <div className="mx-auto max-w-6xl">
          <GithubCalendar />
        </div>
      </section>
      <ClosingCta />
    </div>
  );
}
