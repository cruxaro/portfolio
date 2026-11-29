import { collabArt } from "@/components/art/CollabArt";
import { HeroRibbons } from "@/components/art/HeroArt";
import { CloudBank } from "@/components/art/Discs";
import { Reveal, RiseHeadline } from "@/components/site/Motion";
import { Pill } from "@/components/site/Pill";
import { ClosingCta } from "@/components/site/ClosingCta";
import { NextWork } from "@/components/site/NextWork";

/** Compact detail page for a collaborative project: project-level facts first, my involvement kept separate. */
export default function CollabStudy({ c }) {
  const Art = collabArt[c.art];
  return (
    <div data-testid={`collab-study-${c.slug}`}>
      <section className="relative overflow-hidden bg-plum pb-40 pt-40 text-beige sm:pt-48" data-testid="collab-hero">
        <HeroRibbons />
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <p className="eyebrow text-sun">{c.index} · Collaborative work</p>
          <RiseHeadline className="mt-6 text-[clamp(3rem,8vw,7rem)]" lines={[[c.name]]} testId="collab-hero-title" />
          <p className="mx-auto mt-4 max-w-2xl text-[15px] font-semibold uppercase tracking-[0.14em] text-beige/70">{c.category}</p>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-beige/80 sm:text-xl">{c.summary}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Pill href={c.repoUrl} testId="collab-repo-button">View the repository</Pill>
            {c.liveUrl && <Pill href={c.liveUrl} tone="white" testId="collab-live-demo-button">Open the live demo</Pill>}
          </div>
        </div>
        <CloudBank soft={false} className="absolute -bottom-px left-0 h-28 w-full sm:h-36" />
      </section>

      <section className="px-4 sm:px-11">
        <Reveal className="mx-auto -mt-6 max-w-[1320px]">
          <Art className="aspect-[16/8] w-full rounded-[32px]" />
        </Reveal>
      </section>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <Reveal className="grid gap-6 border-t border-ink/15 py-14 md:grid-cols-[220px_1fr] md:gap-16" data-testid="collab-overview">
            <p className="eyebrow text-ink/60">The project</p>
            <div>
              <p className="max-w-2xl text-lg leading-relaxed text-ink/80">{c.overview}</p>
              <ul className="mt-6 grid gap-x-8 gap-y-2 text-[17px] text-ink/80 sm:grid-cols-2">
                {c.features.map((f) => (
                  <li key={f} className="flex gap-2"><span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/50" aria-hidden />{f}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal className="grid gap-6 border-t border-ink/15 py-14 md:grid-cols-[220px_1fr] md:gap-16" data-testid="collab-involvement">
            <p className="eyebrow text-ink/60">My involvement</p>
            <p className="max-w-2xl text-lg leading-relaxed text-ink/85">{c.roleNote}</p>
          </Reveal>
          <div className="border-t border-ink/15 py-14" data-testid="collab-tech">
            <p className="eyebrow text-ink/60">Technologies</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {c.tech.map((t) => (
                <li key={t} className="rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-paper">{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <NextWork slug={c.slug} />
      <ClosingCta />
    </div>
  );
}
