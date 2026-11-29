import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Nav } from "./Nav";
import { Footer } from "./Footer";

const TITLES = {
  "/": "Sidharth Bajoji | Software Developer, Data Engineering, Applied AI",
  "/projects": "Projects | Sidharth Bajoji",
  "/projects/bevsense": "BevSense case study | Sidharth Bajoji",
  "/projects/unlink": "Unlink case study | Sidharth Bajoji",
  "/projects/studyspace": "StudySpace case study | Sidharth Bajoji",
  "/projects/enigma-machine": "Enigma Machine | Sidharth Bajoji",
  "/projects/monkfish": "MonkFish | Sidharth Bajoji",
  "/experience": "Experience | Sidharth Bajoji",
  "/skills": "Technical skills | Sidharth Bajoji",
  "/education": "Education & certifications | Sidharth Bajoji",
  "/contact": "Contact | Sidharth Bajoji",
};

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] || "Page not found | Sidharth Bajoji";
  }, [pathname]);
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
      }, 120);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
};

export const Layout = () => (
  <>
    <ScrollManager />
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2">
      Skip to content
    </a>
    <Nav />
    <main id="main">
      <Outlet />
    </main>
    <Footer />
  </>
);
