import "@/App.css";
import { lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Providers } from "@/components/site/Providers";
import { Layout } from "@/components/site/Layout";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";

const Projects = lazy(() => import("@/pages/Projects"));
const CaseStudy = lazy(() => import("@/pages/CaseStudy"));
const Experience = lazy(() => import("@/pages/Experience"));
const Skills = lazy(() => import("@/pages/Skills"));
const Education = lazy(() => import("@/pages/Education"));
const Contact = lazy(() => import("@/pages/Contact"));

function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:slug" element={<CaseStudy />} />
            <Route path="experience" element={<Experience />} />
            <Route path="skills" element={<Skills />} />
            <Route path="education" element={<Education />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Providers>
  );
}

export default App;
