import { HeroRibbons } from "@/components/art/HeroArt";
import { CloudBank } from "@/components/art/Discs";
import { Sparkle, RiseHeadline } from "./Motion";
import { cn } from "@/lib/utils";

/** Plum hero used on inner pages: ribbons, sparkles, serif headline, cloud edge into the page. */
export const PageHero = ({ eyebrow, lines, sub, children, testId, className }) => (
  <section className={cn("relative overflow-hidden bg-plum pb-40 pt-40 text-beige sm:pt-48", className)} data-testid={testId}>
    <HeroRibbons />
    <Sparkle className="absolute left-[8%] top-[34%] text-beige" size={20} />
    <Sparkle className="absolute right-[12%] top-[28%] text-lav-soft" size={26} delay={1.3} />
    <Sparkle className="absolute right-[30%] bottom-[34%] text-beige" size={12} delay={2.1} />
    <div className="relative mx-auto max-w-6xl px-6 text-center">
      {eyebrow && <p className="eyebrow mb-6 text-sun">{eyebrow}</p>}
      <RiseHeadline lines={lines} className="text-[clamp(3rem,8vw,7.5rem)]" testId={testId ? `${testId}-title` : undefined} />
      {sub && <p className="mx-auto mt-7 max-w-2xl text-lg text-beige/80 sm:text-xl">{sub}</p>}
      {children}
    </div>
    <CloudBank soft={false} className="absolute -bottom-px left-0 h-28 w-full sm:h-36" />
  </section>
);

/** Centered serif section heading with an optional italic tail and subline, as used throughout the reference. */
export const SectionHead = ({ title, it, sub, className, id }) => (
  <div className={cn("mx-auto max-w-3xl text-center", className)} id={id}>
    <h2 className="display hover-float text-[clamp(2.6rem,5.4vw,4.75rem)]">
      {title} {it && <em>{it}</em>}
    </h2>
    {sub && <p className="mt-5 text-lg text-ink/75 sm:text-xl">{sub}</p>}
  </div>
);
