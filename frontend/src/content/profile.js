// Single source of truth for every personal fact on the site (from the supplied resume).
// Rule: no em or en dashes anywhere. Use "-" only.

import seo from "./seo.json";

export const profile = {
  name: "Sidharth Bajoji",
  firstName: "Sidharth",
  title: "Software Developer",
  positioning: "Software Developer | Data Engineering | Applied AI",
  location: "Austin, Texas",
  email: "sidharthbajoji@gmail.com",
  github: { handle: new URL(seo.githubProfile).pathname.slice(1), url: seo.githubProfile },
  resumeUrl: "/resume/Sidharth_AI_ML_Resume.pdf", // approved public PDF, served unchanged
  experienceNote: "3+ years of combined experience",
  summary: [
    "I'm a software developer working across software development, backend engineering, full-stack web development and data processing. I build web applications and RESTful APIs with Python, TypeScript, FastAPI, React and Next.js.",
    "Most of my work sits where application code meets data: relational database design, data integration, authentication, application security and automated testing.",
    "On the AI side, I have foundational knowledge of machine learning, deep learning and generative AI, including LLMs, transformers, prompt engineering and model fine-tuning.",
  ],
};

export const mailtoHref = `mailto:${profile.email}`;
export const gmailComposeUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=sidharthbajoji%40gmail.com";

export const experience = [
  {
    id: "pmt",
    company: "Precision Monitoring Technologies",
    role: "Data Engineer Intern",
    dates: "Aug 2026 - Present",
    location: "Tuscaloosa, AL (Remote)",
    tone: "sun",
    summary: "Data pipelines, backend services and data processing workflows for data-driven applications.",
    points: [
      "Develop and maintain data pipelines, backend services and data processing workflows.",
      "Support data ingestion, transformation, validation and integration with Python and SQL.",
      "Build and maintain RESTful APIs connecting backend services, databases and application interfaces.",
      "Work with relational databases, and support cloud-based development, deployment and data workflows.",
      "Collaborate with the engineering team on testing, debugging, troubleshooting and technical documentation.",
    ],
    tech: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Pandas", "NumPy", "RESTful APIs", "JSON", "Git", "Docker", "Next.js", "Pytest"],
    project: { label: "BevSense case study", to: "/projects/bevsense" },
  },
  {
    id: "ideslabs",
    company: "Ideslabs Private Limited",
    role: "Software Developer",
    dates: "May 2022 - Jun 2023",
    location: "Hyderabad, India",
    tone: "rose",
    summary: "Python applications, API integration, data processing and reporting.",
    points: [
      "Developed and maintained Python-based applications following coding standards and best practices.",
      "Helped develop and integrate RESTful APIs between frontend applications and backend services.",
      "Processed, cleaned and transformed structured datasets with Pandas and NumPy, and built reports with Matplotlib.",
      "Worked with MySQL and SQL queries, and wrote reusable Python modules for routine data processing.",
      "Supported deployment, configuration and troubleshooting on AWS, and tested with Pytest.",
    ],
    tech: ["Python", "Pandas", "NumPy", "Matplotlib", "MySQL", "SQL", "RESTful APIs", "AWS EC2", "AWS S3", "HTML", "CSS", "JavaScript", "JSON", "Git", "Pytest"],
  },
  {
    id: "fixfin",
    company: "FixFin Technologies",
    role: "Assistant Software Engineer Intern",
    dates: "Jul 2021 - Feb 2022",
    location: "Siliguri, India",
    tone: "lav",
    summary: "Web application development, SQL and frontend-backend integration.",
    points: [
      "Helped develop and maintain web applications with HTML, CSS and JavaScript.",
      "Applied object-oriented programming principles to everyday development tasks.",
      "Wrote SQL queries to retrieve, update and manage relational database records.",
      "Supported integration of frontend components with backend services, plus testing and documentation.",
    ],
    tech: ["HTML", "CSS", "JavaScript", "SQL", "MySQL", "OOP", "Git", "VS Code"],
  },
];

export const education = {
  school: "Texas State University",
  location: "San Marcos, Texas, USA",
  field: "Information Systems",
  degree: "Bachelor of Business Administration (BBA)", // official degree, shown once as a detail
  gpa: "3.50",
  courseworkGpa: "3.88",
  graduation: "Expected graduation: December 2027",
  honors: [
    { value: "5", label: "Semesters on the Dean's List" },
    { value: "$80,000", label: "Texas Merit Scholarship" },
    { value: "3.50", label: "Cumulative GPA" },
    { value: "3.88", label: "Information Systems coursework GPA" },
  ],
};

export const certifications = [
  {
    id: "genai-llm",
    title: "Generative AI with Large Language Models",
    issuer: "AWS & DeepLearning.AI",
    status: "Completed",
    year: "2026",
    note: "Online course, completed with a certificate of completion. Not an exam-based AWS certification.",
    tone: "sun",
  },
  {
    id: "ml-spec",
    title: "Machine Learning Specialization",
    issuer: "DeepLearning.AI & Stanford Online",
    status: "In progress",
    year: null,
    note: "Coursework underway. Not yet completed.",
    tone: "lav",
  },
];

// Resume skill categories grouped into four families so the page stays compact.
export const skillFamilies = [
  {
    id: "build",
    name: "Build software",
    tone: "rose",
    kind: "code",
    blurb: "Languages and frameworks I use to build web applications and APIs.",
    groups: [
      { name: "Programming languages", items: ["Python", "TypeScript", "JavaScript", "SQL", "Java", "C++", "Go", "Bash"] },
      { name: "Backend & web", items: ["FastAPI", "Node.js", "RESTful APIs", "WebSockets", "JSON", "API Integration"] },
      { name: "Frontend", items: ["React", "Next.js", "HTML5", "CSS3", "Tailwind CSS", "Responsive Web Development"] },
    ],
  },
  {
    id: "data",
    name: "Work with data",
    tone: "sun",
    kind: "data",
    blurb: "Moving, cleaning, storing and visualising data.",
    groups: [
      { name: "Data engineering", items: ["Pandas", "NumPy", "Data Processing", "Data Cleaning", "Data Transformation", "Data Validation", "Data Integration", "Telemetry Processing"] },
      { name: "Databases & ORM", items: ["PostgreSQL", "MySQL", "Supabase", "Prisma", "SQLAlchemy", "Relational Database Design"] },
      { name: "Visualization & analytics", items: ["Matplotlib", "Jupyter Notebook", "Exploratory Data Analysis", "Dashboard Development"] },
    ],
  },
  {
    id: "ship",
    name: "Ship it safely",
    tone: "ember",
    kind: "systems",
    blurb: "Testing, security, cloud and the workflow around the code.",
    groups: [
      { name: "Application security", items: ["Authentication", "Authorization", "RBAC", "Row-Level Security", "Session Management", "API Security"] },
      { name: "Software testing", items: ["Pytest", "Vitest", "Playwright", "Unit", "Integration", "API", "End-to-End"] },
      { name: "Cloud & DevOps", items: ["AWS (EC2, S3)", "Docker", "Git", "GitHub Actions", "CI/CD", "Linux"] },
      { name: "Tools & methods", items: ["VS Code", "GitHub", "OOP", "SDLC", "Debugging", "Technical Documentation"] },
    ],
  },
  {
    id: "ai",
    name: "Applied AI",
    tone: "lav",
    kind: "ai",
    blurb: "Foundational knowledge, separate from my day-to-day engineering experience.",
    foundational: true,
    groups: [
      { name: "Generative AI & LLMs", items: ["Large Language Models", "Prompt Engineering", "Model Fine-Tuning", "PyTorch", "Hugging Face", "OpenAI API", "Anthropic API", "MCP"] },
      { name: "Machine & deep learning (foundational)", items: ["Supervised Learning", "Unsupervised Learning", "Classification", "Regression", "Neural Networks", "Transformers", "Model Evaluation"] },
    ],
  },
];

// Three disciplines shown on the home page.
export const disciplines = [
  { id: "software", name: "Software development", tone: "rose", kind: "code", blurb: "Web applications and RESTful APIs with Python, TypeScript, FastAPI, React and Next.js." },
  { id: "data", name: "Data engineering", tone: "sun", kind: "data", blurb: "Ingestion, validation, transformation and relational database design." },
  { id: "ai", name: "Applied AI", tone: "lav", kind: "ai", blurb: "Foundational ML, deep learning and generative AI, including LLMs and prompt engineering." },
];

export const navGroups = [
  {
    label: "Work",
    items: [
      { label: "Projects", to: "/projects", hint: "BevSense, Unlink and StudySpace" },
      { label: "Collaborative work", to: "/projects#collaborative", hint: "Enigma Machine and MonkFish" },
      { label: "Experience", to: "/experience", hint: "Three roles, newest first" },
    ],
  },
  {
    label: "Background",
    items: [
      { label: "Technical skills", to: "/skills", hint: "Stack, grouped by what it's for" },
      { label: "GitHub activity", to: "/skills#activity", hint: "Last 12 months of activity" },
      { label: "Education", to: "/education", hint: "Information Systems, Texas State" },
      { label: "Certifications", to: "/education#certifications", hint: "AI and ML coursework" },
    ],
  },
  { label: "Contact", to: "/contact" },
];
