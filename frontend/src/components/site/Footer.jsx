import { Link, useLocation } from "react-router-dom";
import { ArrowUp, Github } from "lucide-react";
import { profile, mailtoHref } from "@/content/profile";

const toTop = () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
};

const cols = [
  {
    title: "Work",
    links: [
      { label: "All projects", to: "/projects" },
      { label: "BevSense", to: "/projects/bevsense" },
      { label: "Unlink", to: "/projects/unlink" },
      { label: "StudySpace", to: "/projects/studyspace" },
      { label: "Collaborative work", to: "/projects#collaborative" },
      { label: "Experience", to: "/experience" },
    ],
  },
  {
    title: "Background",
    links: [
      { label: "Technical skills", to: "/skills" },
      { label: "GitHub activity", to: "/skills#activity" },
      { label: "Education", to: "/education" },
      { label: "Certifications", to: "/education#certifications" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "GitHub", href: profile.github.url },
      { label: "BevSense live demo", href: "https://bevsense.netlify.app/" },
    ],
  },
  {
    title: "Get in touch",
    links: [
      { label: "Contact", to: "/contact" },
      { label: profile.email, href: mailtoHref },
      ...(profile.resumeUrl ? [{ label: "Download resume", href: profile.resumeUrl }] : []),
    ],
  },
];

const FootLink = ({ l }) => {
  const { pathname } = useLocation();
  const id = `footer-${l.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-link`;
  const cls = "break-words text-[17px] text-beige/90 transition-colors hover:text-sun [overflow-wrap:anywhere]";
  const ext = l.href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return l.href ? (
    <a href={l.href} className={cls} data-testid={id} {...ext}>
      {l.label}
    </a>
  ) : (
    // same-page links (e.g. Contact while on /contact) still take the visitor to the top of that page
    <Link to={l.to} onClick={() => l.to === pathname && toTop()} className={cls} data-testid={id}>
      {l.label}
    </Link>
  );
};

export const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-coal pt-20 text-beige" data-testid="site-footer">
      <div className="mx-auto max-w-[1520px] px-6 sm:px-11">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-3 text-[17px] text-beige/60">{c.title}</p>
              <ul className="space-y-1.5">
                {c.links.map((l) => (
                  <li key={l.label}><FootLink l={l} /></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-b border-beige/15 pb-6">
          <div className="flex items-center gap-4">
            <span className="text-[17px]">Follow along</span>
            <a href={profile.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-sun" data-testid="footer-github-icon">
              <Github className="h-5 w-5" />
            </a>
          </div>
          <span className="text-[17px] text-beige/60">{profile.location}</span>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-beige/60">© 2026 Sidharth Bajoji</p>
          <button type="button" onClick={toTop} className="group inline-flex items-center gap-1.5 rounded-full text-[15px] font-semibold text-beige/80 transition-colors hover:text-sun focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun" data-testid="footer-back-to-top">
            Back to top <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
          </button>
        </div>
      </div>

      <div aria-hidden="true" className="footer-wordmark pointer-events-none relative mt-12 w-full select-none overflow-hidden" data-testid="footer-wordmark">
        <span className="footer-wordmark-text font-mark font-extrabold uppercase text-beige">SIDHARTH</span>
      </div>
    </footer>
  );
};
