import { collabArt } from "@/components/art/CollabArt";
import { Pill } from "@/components/site/Pill";
import { Reveal } from "@/components/site/Motion";
import { SectionHead } from "@/components/site/Sections";
import { collaborations } from "@/content/projects";

const CollabCard = ({ c, detailed }) => {
  const Art = collabArt[c.art];
  return (
    <Reveal as="article" id={c.slug} className="flex scroll-mt-28 flex-col overflow-hidden rounded-[28px] bg-paper-2" data-testid={`collab-card-${c.slug}`}>
      <Art className="aspect-[16/8] w-full" />
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <p className="eyebrow text-ink/60" data-testid={`collab-card-${c.slug}-meta`}>{c.index}</p>
        <h3 className="display mt-4 text-[clamp(2rem,3.4vw,2.8rem)]">{c.name}</h3>
        <p className="mt-1 text-[15px] font-semibold text-ink/70">{c.category}</p>
        <p className="mt-4 text-lg leading-relaxed text-ink/85">{c.summary}</p>
        <div className="mt-5 border-l-2 border-ink/25 pl-4" data-testid={`collab-card-${c.slug}-role`}>
          <p className="text-[16px] leading-relaxed text-ink/80">{c.roleNote}</p>
        </div>
        {detailed && (
          <>
            <p className="mt-5 text-[17px] leading-relaxed text-ink/80">{c.overview}</p>
            <ul className="mt-4 grid gap-x-6 gap-y-1.5 text-[16px] text-ink/80 sm:grid-cols-2" data-testid={`collab-card-${c.slug}-features`}>
              {c.features.map((f) => (
                <li key={f} className="flex gap-2"><span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/50" aria-hidden />{f}</li>
              ))}
            </ul>
          </>
        )}
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {c.tech.map((t) => (
            <li key={t} className="rounded-full bg-ink/10 px-3 py-1.5 text-[14px] font-semibold">{t}</li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-3 pt-7">
          <Pill to={`/projects/${c.slug}`} tone="ink" testId={`collab-card-${c.slug}-details-button`}>Project details</Pill>
          <Pill href={c.repoUrl} tone="ghost" testId={`collab-card-${c.slug}-repo-button`}>View repository</Pill>
          {c.liveUrl && <Pill href={c.liveUrl} tone="ghost" testId={`collab-card-${c.slug}-live-demo-button`}>Live demo</Pill>}
        </div>
      </div>
    </Reveal>
  );
};

/** Compact, clearly separated block for shared repositories. */
export const CollabWork = ({ detailed = false }) => (
  <div id="collaborative" className="mx-auto mt-24 max-w-[1320px] scroll-mt-28" data-testid="collaborative-work">
    <SectionHead title="Collaborative" it="work." sub="Projects I worked on with a friend. The repositories are shared, and I contributed to parts of each." className="mb-12" />
    <div className="grid gap-6 lg:grid-cols-2">
      {collaborations.map((c) => (
        <CollabCard key={c.slug} c={c} detailed={detailed} />
      ))}
    </div>
  </div>
);
