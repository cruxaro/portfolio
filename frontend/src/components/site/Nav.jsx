import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, FileText, Github, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { navGroups, profile } from "@/content/profile";
import { cn } from "@/lib/utils";

const DropPanel = ({ items, onPick }) => (
  <motion.div
    initial={{ opacity: 0, y: -8, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -6, scale: 0.98 }}
    transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
    className="absolute left-1/2 top-full z-50 mt-3 w-72 -translate-x-1/2 rounded-2xl bg-beige p-2 text-coal shadow-[0_24px_60px_-20px_rgba(36,19,74,.45)] before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-['']"
  >
    {items.map((it) => (
      <Link
        key={it.to}
        to={it.to}
        onClick={onPick}
        data-testid={`nav-dropdown-${it.label.toLowerCase().replace(/\s+/g, "-")}-link`}
        className="group block rounded-xl px-4 py-3 transition-colors hover:bg-sun"
      >
        <span className="block font-semibold">{it.label}</span>
        <span className="block text-sm text-coal/60 group-hover:text-coal/80">{it.hint}</span>
      </Link>
    ))}
  </motion.div>
);

const DesktopGroup = ({ group }) => {
  const [open, setOpen] = useState(false);
  if (group.to) {
    return (
      <NavLink to={group.to} data-testid={`nav-${group.label.toLowerCase()}-link`} className="rounded-lg px-3 py-2 text-[15px] font-semibold text-coal transition-colors hover:bg-coal/10">
        {group.label}
      </NavLink>
    );
  }
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        data-testid={`nav-${group.label.toLowerCase()}-trigger`}
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-[15px] font-semibold text-coal transition-colors hover:bg-coal/10"
      >
        {group.label}
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", open && "rotate-180")} />
      </button>
      <AnimatePresence>{open && <DropPanel items={group.items} onPick={() => setOpen(false)} />}</AnimatePresence>
    </div>
  );
};

const MobileMenu = ({ onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: -16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -16 }}
    transition={{ duration: 0.3 }}
    className="fixed inset-x-3 top-[76px] z-50 max-h-[calc(100vh-90px)] overflow-auto rounded-3xl bg-sun p-6 text-coal shadow-2xl lg:hidden"
    data-testid="mobile-menu"
  >
    <Link to="/" onClick={onClose} className="display block py-2 text-4xl" data-testid="mobile-nav-home-link">Home</Link>
    {navGroups.map((g) =>
      g.to ? (
        <Link key={g.label} to={g.to} onClick={onClose} className="display block py-2 text-4xl" data-testid={`mobile-nav-${g.label.toLowerCase()}-link`}>
          {g.label}
        </Link>
      ) : (
        <div key={g.label} className="border-t border-coal/15 py-3">
          <p className="eyebrow mb-1 text-coal/60">{g.label}</p>
          {g.items.map((it) => (
            <Link key={it.to} to={it.to} onClick={onClose} className="display block py-1.5 text-3xl" data-testid={`mobile-nav-${it.label.toLowerCase().replace(/\s+/g, "-")}-link`}>
              {it.label}
            </Link>
          ))}
        </div>
      )
    )}
    {profile.resumeUrl && (
      <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2 border-t border-coal/15 pt-4 font-semibold" data-testid="mobile-nav-resume-link">
        <FileText className="h-5 w-5" /> Download resume (PDF)
      </a>
    )}
    <a href={profile.github.url} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2 border-t border-coal/15 pt-4 font-semibold" data-testid="mobile-nav-github-link">
      <Github className="h-5 w-5" /> github.com/{profile.github.handle}
    </a>
  </motion.div>
);

/**
 * Hides the floating nav while scrolling down and brings it back on scroll up.
 * One passive listener, batched with rAF; React state only changes when direction flips past a threshold.
 * Never hides near the top, while a dropdown/menu is open, or while focus is inside the nav.
 */
const useHideOnScroll = (ref, locked) => {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const el = ref.current;
      const busy = locked || el?.contains(document.activeElement) || el?.querySelector('[aria-expanded="true"]');
      if (y < 80 || busy) {
        setHidden(false);
        last = y;
      } else if (Math.abs(y - last) > 8) {
        setHidden(y > last);
        last = y;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ref, locked]);
  return [hidden && !locked, setHidden];
};

export const Nav = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const header = useRef(null);
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  const [hidden, setHidden] = useHideOnScroll(header, mobileOpen);

  return (
    <header
      ref={header}
      onFocus={() => setHidden(false)}
      data-hidden={hidden ? "true" : undefined}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-4 transition-[transform,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] data-[hidden=true]:-translate-y-[130%] data-[hidden=true]:opacity-0 motion-reduce:transition-none sm:px-6"
      data-testid="site-nav"
    >
      <div className="relative flex items-center justify-between lg:justify-center">
        <nav className="pointer-events-auto flex items-center gap-1 rounded-xl bg-sun py-1.5 pl-4 pr-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] lg:gap-3 lg:px-6">
          <Logo className="mr-2" />
          <div className="hidden items-center gap-1 lg:flex">
            {navGroups.map((g) => (
              <DesktopGroup key={g.label} group={g} />
            ))}
          </div>
          <button
            type="button"
            className="ml-2 rounded-lg p-2 text-coal hover:bg-coal/10 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            data-testid="mobile-menu-toggle"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        <div className="pointer-events-auto flex items-center gap-2 lg:absolute lg:right-0">
          <a
            href={profile.github.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            data-testid="nav-github-link"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-coal/80 text-beige backdrop-blur transition-transform hover:-translate-y-0.5 sm:flex"
          >
            <Github className="h-[18px] w-[18px]" />
          </a>
          <ThemeToggle />
          {profile.resumeUrl && (
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="pill hidden whitespace-nowrap border border-coal/30 bg-beige text-coal xl:inline-flex" data-testid="nav-resume-download">
              Resume
            </a>
          )}
        </div>
      </div>
      <AnimatePresence>{mobileOpen && <div className="pointer-events-auto"><MobileMenu onClose={() => setMobileOpen(false)} /></div>}</AnimatePresence>
    </header>
  );
};
