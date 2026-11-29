import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { nextAfter } from "@/content/projects";

/** "Next" card that walks BevSense > Unlink > StudySpace > Enigma Machine > MonkFish, then back to all work. */
export const NextWork = ({ slug }) => {
  const next = nextAfter(slug);
  const to = next ? `/projects/${next.slug}` : "/projects";
  const kicker = next ? (next.teaser ? "Next: collaborative work" : "Next case study") : "That's everything";
  const title = next ? next.name : "View all work";
  const sub = next ? next.teaser ?? next.tagline.split(" ").slice(0, 2).join(" ") : "Projects overview";
  return (
    <section className="px-4 pb-24 sm:px-11">
      <Link to={to} className="group mx-auto flex max-w-[1520px] flex-col items-start justify-between gap-6 rounded-[32px] bg-sun p-10 text-coal sm:flex-row sm:items-center sm:p-14" data-testid="case-next-project-link">
        <div>
          <p className="eyebrow opacity-70">{kicker}</p>
          <p className="display mt-3 text-[clamp(2.6rem,5vw,4.6rem)]">
            {title} <em className="opacity-70">{sub}</em>
          </p>
        </div>
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-coal text-sun transition-transform duration-300 group-hover:translate-x-2">
          <ArrowRight className="h-7 w-7" />
        </span>
      </Link>
    </section>
  );
};
