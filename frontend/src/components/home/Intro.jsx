import { Portrait } from "@/components/art/Portrait";
import { Reveal } from "@/components/site/Motion";
import { Pill } from "@/components/site/Pill";
import { education, profile } from "@/content/profile";

const facts = [profile.location, `${education.field}, ${education.school}`];

/** Compact availability note: an editorial status line, no motion beyond the page reveal. */
const Seeking = () => (
  <aside className="mt-7 flex max-w-xl gap-4 rounded-2xl border border-ink/15 bg-paper-2/60 p-5" aria-labelledby="seeking-title" data-testid="intro-availability">
    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-sun ring-4 ring-sun/25" aria-hidden />
    <div>
      <h3 id="seeking-title" className="eyebrow text-ink/70">Currently seeking</h3>
      <p className="mt-2 text-[17px] leading-relaxed text-ink/85">
        Open to 2027 internships and early-career opportunities in software engineering, full-stack development, data engineering, and applied AI/ML.
      </p>
      <p className="mt-1 text-[15px] font-semibold text-ink/70">Expected graduation: December 2027.</p>
    </div>
  </aside>
);

export const Intro = () => (
  <section className="px-6 pb-28 pt-6" data-testid="home-intro">
    <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
      <Reveal>
        <Portrait />
      </Reveal>
      <Reveal delay={0.1}>
        <p className="eyebrow text-ink/75">Hello, I'm {profile.firstName}</p>
        <h2 className="display mt-4 text-[clamp(2.8rem,5.6vw,5rem)]">
          The <em>software</em> developer.
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-ink/85 sm:text-xl" data-testid="intro-summary">{profile.summary[0]}</p>
        <p className="mt-4 text-lg leading-relaxed text-ink/70">{profile.summary[1]}</p>
        <ul className="mt-7 flex flex-wrap gap-2" data-testid="intro-facts">
          {facts.map((f) => (
            <li key={f} className="rounded-full bg-paper-2 px-4 py-2 text-[15px] font-semibold">{f}</li>
          ))}
        </ul>
        <Seeking />
        <div className="mt-8 flex flex-wrap gap-3">
          <Pill to="/experience" tone="ink" testId="intro-experience-button">Experience</Pill>
          <Pill to="/skills" tone="ghost" testId="intro-skills-button">Technical skills</Pill>
        </div>
      </Reveal>
    </div>
  </section>
);
