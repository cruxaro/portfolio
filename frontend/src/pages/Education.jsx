import { GraduationCap } from "lucide-react";
import { PageHero, SectionHead } from "@/components/site/Sections";
import { Reveal } from "@/components/site/Motion";
import { Disc, PortalDisc } from "@/components/art/Discs";
import { ClosingCta } from "@/components/site/ClosingCta";
import { certifications, education } from "@/content/profile";
import { cn } from "@/lib/utils";

const School = () => (
  <Reveal className="mx-auto grid max-w-[1320px] items-center gap-10 overflow-hidden rounded-[32px] bg-sun p-8 text-coal sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:p-16" data-testid="education-school-card">
    <div>
      <p className="eyebrow flex items-center gap-2 opacity-90">
        <GraduationCap className="h-4 w-4" /> Undergraduate studies
      </p>
      <h2 className="display mt-5 text-[clamp(2.6rem,5.4vw,5rem)]" data-testid="education-field">
        Information <em>Systems</em>
      </h2>
      <p className="mt-5 text-xl font-semibold">{education.school}</p>
      <ul className="mt-3 space-y-1 text-lg" data-testid="education-details">
        <li>{education.graduation}</li>
        <li>Cumulative GPA: {education.gpa}</li>
        <li>Information Systems coursework GPA: {education.courseworkGpa}</li>
      </ul>
      <p className="mt-4 text-[15px] opacity-90">{education.degree} · {education.location}</p>
    </div>
    <PortalDisc tone="lav" kind="ai" testId="education-disc" />
  </Reveal>
);

const Honors = () => (
  <div className="mx-auto mt-16 grid max-w-6xl grid-cols-2 gap-10 lg:grid-cols-4" data-testid="education-honors">
    {education.honors.map((h, i) => (
      <Reveal key={h.label} delay={i * 0.08} className="text-center">
        <p className="display text-[clamp(2.8rem,5vw,4rem)]">{h.value}</p>
        <p className="mt-1 text-lg text-ink/80">{h.label}</p>
      </Reveal>
    ))}
  </div>
);

const CertCard = ({ c, featured }) => {
  const done = c.status === "Completed";
  return (
    <Reveal
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-[28px] p-8 sm:p-10",
        done ? "bg-coal text-beige" : "border-2 border-dashed border-lav bg-paper-2 text-ink",
        featured ? "min-h-[380px]" : "min-h-[380px]"
      )}
      data-testid={`certification-${c.id}`}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 w-36 transition-transform duration-700 group-hover:rotate-12">
        <Disc tone={c.tone} kind={done ? "ai" : "code"} size={150} tilt={20} className="h-auto w-full" />
      </div>
      <span className={cn("w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.14em]", done ? "bg-sun text-coal" : "bg-lav text-plum-deep")} data-testid={`certification-${c.id}-status`}>
        {c.status}
      </span>
      <div className="mt-16">
        <h3 className="display text-[clamp(2rem,3.4vw,3rem)]">{c.title}</h3>
        <p className="mt-4 text-lg opacity-75">{c.issuer}{c.year ? ` · ${c.year}` : ""}</p>
        <p className="mt-2 text-sm opacity-65">{c.note}</p>
      </div>
    </Reveal>
  );
};

export default function Education() {
  return (
    <div data-testid="education-page">
      <PageHero eyebrow="Education & certifications" lines={[["Still"], [{ it: "learning." }]]} sub={`${education.field} at ${education.school}.`} testId="education-hero" />
      <section className="px-4 pb-16 pt-6 sm:px-11">
        <School />
        <Honors />
      </section>
      <section className="scroll-mt-24 px-4 py-24 sm:px-11" id="certifications">
        <SectionHead title="The good" it="stuff." sub="Professional development in AI and machine learning. Completed and in-progress work are marked clearly." className="mb-12" />
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          {certifications.map((c, i) => (
            <CertCard key={c.id} c={c} featured={i === 0} />
          ))}
        </div>
      </section>
      <ClosingCta />
    </div>
  );
}
