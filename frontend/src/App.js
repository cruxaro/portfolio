import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Providers } from "@/components/site/Providers";
import { Layout } from "@/components/site/Layout";
import Home from "@/pages/Home";
import Projects from "@/pages/Projects";
import CaseStudy from "@/pages/CaseStudy";
import Experience from "@/pages/Experience";
import Skills from "@/pages/Skills";
import Education from "@/pages/Education";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/NotFound";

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
