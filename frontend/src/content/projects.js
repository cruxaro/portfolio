// Case-study content, written from the resume. Diagrams are conceptual and labelled as such.
// Chapter "state" separates what is built, what runs as a prototype, and what is still in progress.

export const projects = [
  {
    slug: "bevsense",
    index: "01",
    name: "BevSense",
    tagline: "IoT-based beverage inventory monitoring platform",
    association: "Associated with Precision Monitoring Technologies",
    dates: "Feb 2026 - Present",
    tone: "sun",
    logo: { src: "/brand/bevsense-logo.png", alt: "BevSense logo", ratio: 230 / 46 },
    liveUrl: "https://bevsense.netlify.app/",
    status: "In development, live demo runs in simulation mode",
    headline: ["Inventory that", "reports", "itself."],
    intro:
      "BevSense tracks Bag-in-Box (BiB) syrup consumption from sensor data, so inventory levels and replenishment needs are visible for commercial dining facilities without counting by hand.",
    tech: ["Python", "FastAPI", "TypeScript", "Next.js", "React", "PostgreSQL", "SQLAlchemy", "RESTful APIs", "ESP32", "IoT", "Git", "Pytest"],
    chapters: [
      {
        id: "problem",
        kicker: "The business problem",
        state: "Context",
        title: "Syrup runs out quietly.",
        body: "Beverage stations run on Bag-in-Box syrup. Knowing how much is left, how fast it is being used and when to reorder usually depends on someone checking. BevSense is designed to support that replenishment planning with data instead.",
      },
      {
        id: "telemetry",
        kicker: "Sensor telemetry",
        state: "Built",
        title: "Weight in, data out.",
        body: "Inventory is measured from sensor-generated telemetry. The backend receives those readings through authenticated ingestion, validates them and stores them, so every reading becomes part of the inventory record.",
      },
      {
        id: "backend",
        kicker: "Backend & RESTful APIs",
        state: "Built",
        title: "Python, FastAPI and a clean contract.",
        body: "RESTful APIs and backend services built with Python and FastAPI process and manage the telemetry. Data validation and idempotent processing mean a repeated or duplicated reading does not change inventory twice.",
      },
      {
        id: "database",
        kicker: "PostgreSQL & SQLAlchemy",
        state: "Built",
        title: "Persistent by design.",
        body: "Readings and inventory state are persisted in PostgreSQL through SQLAlchemy, giving the dashboards a reliable history to work from.",
      },
      {
        id: "dashboards",
        kicker: "Dashboards & alerts",
        state: "Built",
        title: "Levels, trends and a heads-up.",
        body: "Responsive Next.js dashboards visualise inventory levels, consumption trends and operational analytics, and surface replenishment alerts.",
      },
      {
        id: "simulation",
        kicker: "Simulation mode",
        state: "Prototype",
        title: "Tested without the hardware.",
        body: "A simulation environment generates telemetry so processing and application behaviour can be validated independently of physical sensors. The public live demo runs on this simulated data.",
      },
      {
        id: "hardware",
        kicker: "ESP32 & load cells",
        state: "In progress",
        title: "Hardware integration, ongoing.",
        body: "I'm contributing to the integration of ESP32 microcontrollers and load cell sensors for automated inventory monitoring. This part of the system is still in development.",
      },
      {
        id: "testing",
        kicker: "Testing & reliability",
        state: "Built",
        title: "Checked with Pytest.",
        body: "The backend is tested with Pytest, alongside the simulation environment used to validate telemetry processing end to end.",
      },
    ],
    diagram: {
      caption: "Conceptual architecture. Illustrative, not a screenshot.",
      nodes: ["Load cells + ESP32", "Simulation mode", "FastAPI backend", "PostgreSQL", "Next.js dashboard", "Replenishment alerts"],
      side: "Hardware: in progress",
    },
  },
  {
    slug: "unlink",
    index: "02",
    name: "Unlink",
    tagline: "Anonymous professional networking platform",
    association: "Independent software engineering project",
    dates: "Sep 2026 - Present",
    tone: "rose",
    logo: { src: "/brand/unlink-wordmark.png", alt: "Unlink wordmark", ratio: 623 / 167 },
    liveUrl: null, // add only once the public URL is confirmed
    status: "In development, not publicly launched",
    headline: ["Talk shop.", "Not", "names."],
    intro:
      "Unlink is a professional network built around pseudonymous profiles, where people can discuss work, share interview experiences and discover companies inside professional communities.",
    tech: ["TypeScript", "JavaScript", "Next.js", "React", "PostgreSQL", "Prisma", "Better Auth", "Tailwind CSS", "RESTful APIs", "Vitest", "Playwright", "Git"],
    chapters: [
      {
        id: "concept",
        kicker: "Product concept",
        state: "Context",
        title: "Honest conversations need a little cover.",
        body: "Members use pseudonymous profiles, so they can talk about careers, interviews and employers openly while still being part of a real professional community.",
      },
      {
        id: "features",
        kicker: "Communities & discovery",
        state: "Built",
        title: "Posts, replies and interview stories.",
        body: "Community discussions, interview experiences, company discovery and professional communities, with posts, replies, media uploads, saved content and search.",
      },
      {
        id: "architecture",
        kicker: "Full-stack architecture",
        state: "Built",
        title: "Next.js, TypeScript, PostgreSQL, Prisma.",
        body: "I designed and implemented the backend services, RESTful APIs, relational database schema and responsive interfaces as one full-stack application.",
      },
      {
        id: "auth",
        kicker: "Authentication & sessions",
        state: "Built",
        title: "Verified access, pseudonymous voice.",
        body: "Secure authentication with email verification and session management, plus role-based access control for what each role is allowed to do.",
      },
      {
        id: "security",
        kicker: "Row-level security & privacy",
        state: "Built",
        title: "Privacy enforced where the data lives.",
        body: "PostgreSQL row-level security and privacy-focused data access rules protect user privacy and application data at the database layer, not only in the interface.",
      },
      {
        id: "moderation",
        kicker: "Moderation & account lifecycle",
        state: "Built",
        title: "Pseudonymous, not lawless.",
        body: "Content reporting and moderation workflows, account lifecycle management and API rate limiting keep communities usable and the platform protected.",
      },
      {
        id: "testing",
        kicker: "Automated testing",
        state: "Built",
        title: "Unit to end-to-end.",
        body: "Automated unit, integration, API and end-to-end browser tests with Vitest and Playwright validate functionality, reliability and security.",
      },
      {
        id: "status",
        kicker: "Current status",
        state: "In progress",
        title: "Still in active development.",
        body: "Unlink is not publicly launched yet. A public link will be added here once it is ready.",
      },
    ],
    diagram: {
      caption: "Conceptual architecture. Illustrative, not a screenshot.",
      nodes: ["Next.js client", "Auth + sessions", "API + rate limits", "PostgreSQL + RLS", "Communities", "Moderation"],
      side: "Vitest + Playwright",
    },
  },
  {
    slug: "studyspace",
    index: "03",
    name: "StudySpace",
    tagline: "Full-stack study location discovery platform",
    category: "Full-stack web application",
    association: "Independent software engineering project",
    dates: "2026",
    tone: "lav",
    logo: null,
    liveUrl: null, // add only once a deployed URL is confirmed
    repoUrl: "https://github.com/orivstelq/studyspace",
    status: "Source code on GitHub",
    headline: ["Find your", "study", "spot."],
    intro:
      "StudySpace helps students discover places to study, compare available amenities, save useful locations, and find spaces that match their preferences.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Auth0", "Tailwind CSS", "Vitest", "Playwright"],
    chapters: [
      {
        id: "overview",
        kicker: "Project overview",
        state: "Context",
        title: "A directory built for studying.",
        body: "StudySpace is a full-stack study location discovery platform for students looking for a good place to work alone or with a group. It combines a searchable directory, authenticated saved collections, personalized study preferences and community features, all backed by a relational database.",
      },
      {
        id: "problem",
        kicker: "The problem",
        state: "Context",
        title: "Good study spots are hard to compare.",
        body: "Finding a quiet table, a group room or somewhere with outlets usually means guessing or asking around. StudySpace puts that information in one place, shows where each listing's details came from, and lets students keep track of the spaces that suit them.",
      },
      {
        id: "product",
        kicker: "Product functionality",
        state: "Built",
        title: "Search, filter, save, recommend.",
        body: "Students can search the directory, filter by category and amenity, page through results and open a detail page for each space. Signed-in users keep database-backed Saved collections, set private study preferences and get recommendation scores that explain why a space matches. Listings also support user reviews and private reports.",
      },
      {
        id: "engineering",
        kicker: "Engineering implementation",
        state: "Built",
        title: "Server-side by default.",
        body: "I built server-side search backed by PostgreSQL, with category and amenity filtering and server-side pagination. Public queries return published listings only, with reviewed listing information and source transparency. An administrative view lets moderators review submitted content.",
      },
      {
        id: "security",
        kicker: "Security & privacy",
        state: "Built",
        title: "Private data stays private.",
        body: "Auth0 handles authentication, with server-side sessions and server-side authorization protecting account features. PostgreSQL row-level security, restricted database roles and least-privilege access keep saved listings, preferences and reports private to each account.",
      },
      {
        id: "testing",
        kicker: "Testing strategy",
        state: "Built",
        title: "Three layers of checks.",
        body: "Vitest covers units of application logic, database integration tests run against a dedicated PostgreSQL test database, and Playwright drives the app in a browser to verify the main flows and responsive layouts.",
      },
    ],
    contributions: [
      "Built a study location discovery application with server-side search, filtering, pagination, and database-backed saved listings.",
      "Implemented authenticated user preferences, private data access, review moderation, and automated Vitest and Playwright tests.",
      "Designed PostgreSQL-backed data access with restricted database privileges and privacy-focused authorization controls.",
    ],
    diagram: {
      caption: "Conceptual architecture. Illustrative, not a screenshot.",
      nodes: ["Next.js + TypeScript", "Auth0 sessions", "Server-side authorization", "Prisma", "PostgreSQL + RLS", "Restricted roles"],
      side: "Vitest + integration + Playwright",
    },
  },
];

// Collaborative work: shared repositories where I took part as a collaborator.
// Personal contribution details stay off the site until confirmed.
export const collaborations = [
  {
    slug: "enigma-machine",
    index: "04",
    name: "Enigma Machine",
    category: "Systems programming and historical cryptography simulation",
    teaser: "Cipher simulator",
    roleNote: "I worked alongside a friend on a C++ simulator of the historical Enigma cipher machine, contributing to selected parts of the project and exploring how mechanical encryption can be represented in software.",
    summary: "A command-line simulator of the historical Enigma M3 cipher machine, recreating its rotor-based encryption and decryption mechanics using modern C++.",
    overview:
      "The simulator models the machine through separate rotor, plugboard, machine-controller and terminal-interface components. Each character passes through configurable rotor mappings, the reflector and the return path, reproducing how the original machine encrypted text. It is a historical, educational simulation, not a secure modern encryption system.",
    features: [
      "Interactive command-line interface",
      "Rotor-based encryption and decryption",
      "Configurable plugboard connections",
      "Adjustable rotor starting positions",
      "Historically documented rotor configurations",
      "Modular object-oriented architecture",
      "Automated component and integration tests",
      "Cross-platform builds, Docker and CI workflows",
    ],
    tech: ["C++", "Object-oriented programming", "CMake", "Docker", "GoogleTest", "GitHub Actions"],
    repoUrl: "https://github.com/imraghavojha/Enigma-Machine",
    liveUrl: null,
    art: "enigma",
  },
  {
    slug: "monkfish",
    index: "05",
    name: "MonkFish",
    category: "Chess engine and algorithmic decision-making",
    teaser: "Balanced chess",
    roleNote: "MonkFish gave me the opportunity to contribute to a shared Python project built around Stockfish and an unconventional approach to chess, where maintaining balance matters more than immediately pursuing an advantage.",
    summary: "A Stockfish-powered chess engine that prioritizes balanced positions and responds to opportunities created by an opponent's mistakes.",
    overview:
      "MonkFish builds on Stockfish's existing chess evaluation. Configurable evaluation and move-selection behavior favors balanced continuations, with Python-based integration and Universal Chess Interface support for compatible chess interfaces. Stockfish is the underlying chess engine.",
    features: [
      "Stockfish-based move evaluation",
      "Selection of balanced chess positions",
      "Evaluation-driven move selection",
      "Configurable engine settings",
      "UCI-compatible engine integration",
      "Works with supported chess interfaces",
      "Automated Stockfish setup",
      "Test games and automated tests",
    ],
    tech: ["Python", "Stockfish", "UCI", "Shell scripting", "JSON configuration", "Automated testing"],
    repoUrl: "https://github.com/imraghavojha/MonkFish",
    liveUrl: "https://celebrated-banoffee-603370.netlify.app/",
    art: "monkfish",
  },
];

export const getProject = (slug) => projects.find((p) => p.slug === slug);
export const getCollab = (slug) => collaborations.find((c) => c.slug === slug);

// Reading order for the "Next" card: primary case studies, then collaborative work, then the overview.
export const workSequence = [...projects, ...collaborations];
export const nextAfter = (slug) => workSequence[workSequence.findIndex((w) => w.slug === slug) + 1] ?? null;
