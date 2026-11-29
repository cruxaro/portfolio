import { Disc } from "@/components/art/Discs";
import { Reveal, Sparkle } from "./Motion";
import { Pill } from "./Pill";
import { profile, mailtoHref } from "@/content/profile";

/** Closing call-to-action band shared by most pages. */
export const ClosingCta = () => (
  <section className="px-4 pb-24 sm:px-11" data-testid="closing-cta">
    <div className="relative mx-auto max-w-[1520px] overflow-hidden rounded-[32px] bg-plum px-6 py-24 text-center text-beige sm:py-32">
      <Sparkle className="absolute left-[10%] top-[20%] text-beige" size={22} />
      <Sparkle className="absolute right-[14%] bottom-[22%] text-sun" size={18} delay={1.2} />
      <div className="pointer-events-none absolute -left-10 bottom-[-40px] hidden w-56 opacity-90 md:block">
        <Disc tone="sun" kind="data" size={220} tilt={-40} className="h-auto w-full" />
      </div>
      <div className="pointer-events-none absolute -right-6 top-[-30px] hidden w-44 md:block">
        <Disc tone="rose" kind="code" size={180} tilt={22} className="h-auto w-full" />
      </div>
      <Reveal>
        <h2 className="display mx-auto max-w-4xl text-[clamp(2.8rem,6vw,5.6rem)]">
          Let's build what <em>comes next.</em>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-beige/80">If you're working on something interesting or hiring for software, data, or AI roles, I'd be glad to hear from you.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          {profile.email ? (
            <Pill href={mailtoHref} testId="closing-cta-email-button">Email me</Pill>
          ) : (
            <Pill to="/contact" testId="closing-cta-contact-button">Get in touch</Pill>
          )}
          <Pill href={profile.github.url} tone="white" testId="closing-cta-github-button">GitHub</Pill>
        </div>
      </Reveal>
    </div>
  </section>
);
