import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { homeUrl, metadataFor, profileGraph } from "@/lib/seo";

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const { title, canonical, tags } = metadataFor(pathname);
    document.title = title;
    for (const [attribute, key, content] of tags) {
      const existing = document.head.querySelector(`meta[${attribute}="${key}"]`);
      if (content === null) {
        existing?.remove();
      } else {
        const meta = existing ?? document.createElement("meta");
        meta.setAttribute(attribute, key);
        meta.content = content;
        if (!existing) document.head.append(meta);
      }
    }
    const existing = document.head.querySelector('link[rel="canonical"]');
    if (canonical) {
      const link = existing ?? document.createElement("link");
      link.rel = "canonical";
      link.href = canonical;
      if (!existing) document.head.append(link);
    } else {
      existing?.remove();
    }
    const graph = document.getElementById("profile-structured-data");
    if (canonical === homeUrl && !graph) {
      const script = document.createElement("script");
      script.id = "profile-structured-data";
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(profileGraph);
      document.head.append(script);
    } else if (canonical !== homeUrl) {
      graph?.remove();
    }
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
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:text-coal">
      Skip to content
    </a>
    <Nav />
    <main id="main" tabIndex={-1}>
      <Suspense fallback={null}>
        <Outlet />
        <ScrollManager />
      </Suspense>
    </main>
    <Footer />
  </>
);
