const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const { dirname, resolve } = require("node:path");
const { metadataFor, profileGraph } = require("../src/lib/seo");
const { origin, routes } = require("../src/content/seo.json");
const { SNAPSHOT_ELEMENT_ID, SNAPSHOT_FILE } = require("../src/lib/githubCalendar.js");
const { snapshotForBuild } = require("./calendar-snapshot.cjs");

const build = resolve(process.env.BUILD_PATH || "build");
const index = resolve(build, "index.html");
const shell = readFileSync(index, "utf8");
const marker = /<meta\b[^>]*\bname=(?:"portfolio-metadata"|'portfolio-metadata'|portfolio-metadata)(?=[\s/>])[^>]*>/;
if (!marker.test(shell)) throw new Error("Build metadata marker missing");

const escape = (value) => value.replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[ch]);

function htmlFor(path, calendar) {
  const { title, tags, canonical } = metadataFor(path);
  const head = tags.filter(([, , value]) => value !== null)
    .map(([attribute, key, value]) => `<meta ${attribute}="${key}" content="${escape(value)}">`);
  if (canonical) head.push(`<link rel="canonical" href="${canonical}">`);
  if (path === "/") head.push(`<script type="application/ld+json" id="profile-structured-data">${JSON.stringify(profileGraph).replace(/</g, "\\u003c")}</script>`);
  if (calendar) head.push(`<script type="application/json" id="${SNAPSHOT_ELEMENT_ID}">${calendar}</script>`);
  return shell.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(marker, () => head.join(""));
}

async function writePages() {
  const snapshot = await snapshotForBuild();
  const calendar = snapshot ? JSON.stringify(snapshot).replace(/</g, "\\u003c") : null;
  if (calendar) writeFileSync(resolve(build, SNAPSHOT_FILE.slice(1)), calendar);

  for (const path of Object.keys(routes)) {
    const file = path === "/" ? index : resolve(build, path.slice(1) + ".html");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, htmlFor(path, calendar));
  }
  writeFileSync(resolve(build, "404.html"), htmlFor("/404", calendar));
  const urls = Object.keys(routes).map((path) => `  <url><loc>${escape(origin + path)}</loc></url>`).join("\n");
  writeFileSync(resolve(build, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}

writePages().catch((error) => {
  // Avoid printing third-party response data or local file contents on a build failure.
  console.error(error instanceof SyntaxError ? "Invalid calendar or metadata JSON" : error.message);
  process.exitCode = 1;
});
