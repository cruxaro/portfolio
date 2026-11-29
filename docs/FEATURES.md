# Features

| Feature | Behaviour | Files |
|---|---|---|
| Homepage | Hero headline, title and location lines, See my work; intro; stats; selected work; collaborative work; experience carousel; FAQ; gallery; closing contact | `pages/Home.jsx`, `components/home/HomeHero.jsx` |
| Step inside introduction | Portrait in yellow arch, summary paragraphs, location and education chips | `components/home/Intro.jsx`, `components/art/Portrait.jsx`, `content/profile.js` (`summary`) |
| Availability panel | "Currently seeking": 2027 internships and early-career roles, expected graduation December 2027 | `components/home/Intro.jsx` (`Seeking`) |
| Quick answers | 8-question accordion (shadcn/Radix, keyboard accessible) | `components/home/Faq.jsx` |
| Experience | Three roles, newest first; homepage carousel | `pages/Experience.jsx`, `components/home/ExperienceCarousel.jsx`, `content/profile.js` (`experience`) |
| Education | Information Systems, Texas State University, Cumulative GPA 3.50, IS coursework GPA 3.88, honors, BBA as a small detail | `pages/Education.jsx`, `content/profile.js` (`education`) |
| Academic statistics | Count-up: 3.50, 3.88, $80,000, 5, 3+ | `components/home/Stats.jsx` |
| Certifications | Listed with status | `pages/Education.jsx` (`#certifications`), `content/profile.js` (`certifications`) |
| Technical skills | Grouped skills | `pages/Skills.jsx`, `content/profile.js` |
| GitHub calendar | Saved last-12-months calendar with tooltips and a last-updated time. The hourly Worker updates durable storage. Refresh reads the latest saved copy while keeping the graph visible. | `components/site/GithubCalendar.jsx`, `frontend/worker/calendar.mjs` |
| BevSense | Case study, live demo https://bevsense.netlify.app/ | `content/projects.js`, `pages/CaseStudy.jsx`, `components/art/Covers.jsx` |
| Unlink | Case study, no public link | same |
| StudySpace | Case study, repo https://github.com/orivstelq/studyspace, wordmark plate | same |
| Enigma Machine | Collaborative detail page, repo https://github.com/imraghavojha/Enigma-Machine | `pages/CollabStudy.jsx`, `components/site/CollabWork.jsx`, `components/art/CollabArt.jsx` |
| MonkFish | Collaborative detail page, repo https://github.com/imraghavojha/MonkFish, demo https://celebrated-banoffee-603370.netlify.app/, pawn animation | same |
| Case study navigation | Next card: BevSense > Unlink > StudySpace > Enigma Machine > MonkFish > "View all work" (`/projects`) | `components/site/NextWork.jsx`, `content/projects.js` (`workSequence`, `nextAfter`) |
| Collaborative work section | Compact on home, detailed on `/projects#collaborative`, "Project details" links | `components/site/CollabWork.jsx` |
| Project cards | Sticky stacked cards; number, association, date on separate lines; Read the case study, Live demo, View repository | `components/site/ProjectCard.jsx` |
| Personal gallery | 23 local photos, lazy, no captions/locations, More moments / Show fewer, reduced-motion support | `components/home/Moments.jsx`, `content/moments.js` |
| Apple Music | Link to https://music.apple.com/profile/wakeupsid (new tab); no player or audio | `components/home/Moments.jsx` |
| Contact page | "Let's connect."; Email / GitHub / Resume cards aligned | `pages/Contact.jsx` |
| Email | Plain `mailto:sidharthbajoji@gmail.com` anchors (closing CTA, Contact, footer) | `content/profile.js` (`mailtoHref`) |
| Copy email | Clipboard API with `execCommand` fallback; "Copied" or "Copy blocked, address selected" (selects text); live region | `pages/Contact.jsx` |
| Open in Gmail | `https://mail.google.com/mail/?view=cm&fs=1&to=sidharthbajoji%40gmail.com`, new tab | `pages/Contact.jsx`, `content/profile.js` |
| Resume links | `/resume/Sidharth_AI_ML_Resume.pdf` (nav on wide screens, mobile menu, footer, Contact) | `public/resume/`, `content/profile.js` (`resumeUrl`) |
| Navigation | Hide on scroll down / show on scroll up, dropdowns, mobile menu | `components/site/Nav.jsx`, `content/profile.js` (`navGroups`) |
| Theme switching | Light/dark via `next-themes` (`class` on `<html>`, default light) | `components/site/ThemeToggle.jsx`, `components/site/Providers.jsx` |
| Back to top | Footer button | `components/site/Footer.jsx` |
| Page titles | Per-route `document.title` | `components/site/Layout.jsx` |
| Social sharing | Description, Open Graph and Twitter tags in initial HTML; `og-image.jpg` 1200x630 | `public/index.html`, `public/og-image.jpg` |
| 404 | Unknown routes and unknown project slugs | `pages/NotFound.jsx` |
