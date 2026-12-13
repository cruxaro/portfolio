import { ArrowUpRight } from "lucide-react";
import { getCollab, getProject } from "@/content/projects";
import { covers } from "@/components/art/Covers";
import { ArchitectureDiagram } from "@/components/art/ArchitectureDiagram";
import { HeroRibbons } from "@/components/art/HeroArt";
import { CloudBank } from "@/components/art/Discs";
import { Reveal, RiseHeadline, Sparkle } from "@/components/site/Motion";
import { Pill } from "@/components/site/Pill";
import { SectionHead } from "@/components/site/Sections";
import { ClosingCta } from "@/components/site/ClosingCta";
import { NextWork } from "@/components/site/NextWork";
import CollabStudy from "@/pages/CollabStudy";
import NotFound from "@/pages/NotFound";
import { useParams } from "react-router-dom";
import { cn } from "@/lib/utils";

const Hero = ({ p }) => {
  const [a, b, c] = p.headline;
  return (
    <section className="relative overflow-hidden bg-plum pb-44 pt-40 text-beige sm:pt-48" data-testid="case-hero">
      <HeroRibbons />
      <Sparkle className="absolute left-[9%] top-[40%] text-beige" size={20} />
      <Sparkle className="absolute right-[10%] top-[30%] text-sun" size={24} delay={1.1} />
      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <div className="eyebrow space-y-1 text-sun" data-testid="case-hero-meta">
          <p>{p.index} · {p.name}</p>
          <p>{p.association}</p>
          <p>{p.dates}</p>
        </div>
        <RiseHeadline className="mt-6 text-[clamp(3.2rem,9vw,8.5rem)]" lines={[[a], [{ it: b }, c]]} testId="case-hero-title" />
        <p className="mx-auto mt-7 max-w-2xl text-lg text-beige/80 sm:text-xl">{p.intro}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {p.liveUrl && <Pill href={p.liveUrl} testId="case-live-demo-button">{p.liveLabel ?? "Open the live demo"}</Pill>}
          {p.repoUrl && <Pill href={p.repoUrl} tone={p.liveUrl ? "white" : "sun"} testId="case-repo-button">View the repository</Pill>}
          <span className="text-sm text-beige/60">{p.status}</span>
        </div>
      </div>
      <CloudBank soft={false} className="absolute -bottom-px left-0 h-28 w-full sm:h-36" />
    </section>
  );
};

const Meta = ({ p }) => (
  <dl className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 px-6 text-center sm:grid-cols-3">
    {[
      ["Project", p.tagline],
      ["Context", p.association, p.dates],
      ["Status", p.status],
    ].map(([k, v, v2]) => (
      <div key={k}>
        <dt className="eyebrow text-ink/75">{k}</dt>
        <dd className="mt-2 text-lg font-semibold">{v}</dd>
        {v2 && <dd className="text-lg font-semibold">{v2}</dd>}
      </div>
    ))}
  </dl>
);

const stateCls = { Built: "bg-coal text-beige", Prototype: "bg-sun text-coal", "In progress": "border-2 border-dashed border-lav text-ink" };

const Chapter = ({ c, i }) => (
  <Reveal as="li" className="grid gap-6 border-t border-ink/15 py-14 md:grid-cols-[220px_1fr] md:gap-16" data-testid={`case-chapter-${c.id}`}>
    <div>
      <p aria-hidden="true" className="display text-6xl text-ink/20">{String(i + 1).padStart(2, "0")}</p>
      <p className="eyebrow mt-3 text-ink/75">{c.kicker}</p>
      {c.state !== "Context" && (
        <span className={cn("mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]", stateCls[c.state])} data-testid={`case-chapter-${c.id}-state`}>
          {c.state}
        </span>
      )}
    </div>
    <div>
      <h3 className="display text-[clamp(2rem,3.6vw,3.2rem)]">{c.title}</h3>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/80">{c.body}</p>
    </div>
  </Reveal>
);

export default function CaseStudy() {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) {
    const c = getCollab(slug);
    return c ? <CollabStudy c={c} /> : <NotFound />;
  }
  const Cover = covers[p.slug];

  return (
    <div data-testid={`case-study-${p.slug}`}>
      <Hero p={p} />

      <section className="px-4 sm:px-11">
        <Reveal className="mx-auto -mt-6 max-w-[1320px]">
          <Cover logo={p.logo} className="aspect-[16/9] w-full rounded-[32px]" />
        </Reveal>
        <Meta p={p} />
      </section>

      <section className="px-4 py-24 sm:px-11">
        <SectionHead title="How it" it="fits together." sub="A conceptual map of the system." className="mb-10" />
        <div className="mx-auto max-w-5xl rounded-[32px] bg-paper-2 p-4 sm:p-10">
          <ArchitectureDiagram {...p.diagram} testId="case-diagram" />
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 flex flex-wrap items-center gap-3 text-sm" data-testid="case-state-legend">
            <span className="font-semibold text-ink/75">Status key:</span>
            {Object.keys(stateCls).map((k) => (
              <span key={k} className={cn("rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]", stateCls[k])}>{k}</span>
            ))}
          </div>
          <ol role="list">
            {p.chapters.map((c, i) => (
              <Chapter key={c.id} c={c} i={i} />
            ))}
          </ol>
          {p.contributions && (
            <div className="border-t border-ink/15 py-14" data-testid="case-contributions">
              <p className="eyebrow text-ink/75">My engineering work</p>
              <ul className="mt-5 max-w-3xl space-y-3 text-lg leading-relaxed text-ink/85">
                {p.contributions.map((c) => (
                  <li key={c} className="flex gap-3"><span className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-lav" aria-hidden />{c}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="border-t border-ink/15 py-14" data-testid="case-tech">
            <p className="eyebrow text-ink/75">Technologies</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.tech.map((t) => (
                <li key={t} className="rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-paper">{t}</li>
              ))}
            </ul>
            {p.repoUrl && (
              <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-lg font-semibold underline decoration-2 underline-offset-4 hover:text-lav" data-testid="case-repo-link">
                {p.repoUrl.replace("https://", "")} <ArrowUpRight className="h-5 w-5" aria-hidden />
              </a>
            )}
          </div>
        </div>
      </section>

      <NextWork slug={p.slug} />

      <ClosingCta />
    </div>
  );
}
