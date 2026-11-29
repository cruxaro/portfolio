const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "../frontend/node_modules/playwright");

const BASE = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";
const API = process.env.PORTFOLIO_API || "http://127.0.0.1:8001";
const RESUME = "/resume/Sidharth_AI_ML_Resume.pdf";
const RESUME_SHA256 = "82337ec51a079fae36d1624d8c5bfd4d8adaa3347cddbd3d2aaadd1db3c0f032";
const projects = ["bevsense", "unlink", "studyspace", "enigma-machine", "monkfish"];
const gallery = [
  "IMG_2114", "IMG_1031", "IMG_2889", "IMG_9301", "IMG_2148", "IMG_6756",
  "IMG_3484", "IMG_3161", "IMG_9510", "IMG_1450", "IMG_2824", "IMG_3169",
  "IMG_1032", "IMG_2809", "IMG_9402", "IMG_1977", "IMG_5653", "IMG_2233",
  "IMG_3456", "IMG_3170", "IMG_3647", "IMG_5284", "IMG_9404",
];
const routes = [
  ["/", "home-page"], ["/projects", "projects-page"], ["/experience", "experience-page"],
  ["/skills", "skills-page"], ["/education", "education-page"], ["/contact", "contact-page"],
  ...projects.map((slug, index) => [`/projects/${slug}`, `${index < 3 ? "case" : "collab"}-study-${slug}`]),
  ["/unknown", "not-found"], ["/projects/unknown", "not-found"],
];
const allowedHosts = new Set([new URL(BASE).hostname, new URL(API).hostname]);

async function smoke() {
  const browser = await chromium.launch({ args: ["--disable-crash-reporter"] });
  const errors = [];
  const hosts = new Set();
  let passed = 0;

  async function context(viewport, options) {
    const ctx = await browser.newContext({ viewport, ...options });
    ctx.on("page", (page) => {
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (event) => {
        const expected404 = routes.some(([path, id]) =>
          id === "not-found" && event.location().url === BASE + path) && /status of 404/.test(event.text());
        if (event.type() === "error" && !expected404) errors.push(event.text());
      });
    });
    ctx.on("request", (request) => hosts.add(new URL(request.url()).hostname));
    await ctx.route("**/*", (route) => {
      const url = new URL(route.request().url());
      return allowedHosts.has(url.hostname) ? route.continue() : route.abort();
    });
    await ctx.addInitScript(() => {
      window.policyViolations = [];
      addEventListener("securitypolicyviolation", (event) => window.policyViolations.push(event.effectiveDirective));
    });
    return ctx;
  }

  async function visit(page, pathname, testId) {
    const response = await page.goto(BASE + pathname);
    assert.equal(response.status(), testId === "not-found" ? 404 : 200, pathname);
    assert.match(response.headers()["content-security-policy"], /frame-ancestors 'none'/);
    await page.getByTestId(testId).waitFor();
    const families = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...new Set([...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family))];
    });
    assert.ok(["Bricolage Grotesque", "Fraunces", "Hanken Grotesk"].every((name) => families.includes(name)),
      `Approved fonts did not load for ${pathname}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, pathname);
    assert.deepEqual(await page.evaluate(() => window.policyViolations), [], pathname);
    if (pathname === "/") {
      const inline = await page.locator("script:not([src]):not([type])").allTextContents();
      assert.equal(inline.length, 1, "Expected only the theme bootstrap as executable inline script");
      const hash = createHash("sha256").update(inline[0]).digest("base64");
      assert.ok(response.headers()["content-security-policy"].includes(`'sha256-${hash}'`));
    }
  }

  async function check(name, fn) {
    await fn();
    passed += 1;
    console.log(`PASS ${name}`);
  }

  try {
    for (const width of [1440, 390]) {
      const ctx = await context({ width, height: width === 1440 ? 1000 : 844 });
      const page = await ctx.newPage();
      await check(`13 direct routes, reloads, 404s, project order and artwork at ${width}px`, async () => {
        for (const [path, id] of routes) {
          await visit(page, path, id);
          if (path === "/" && process.env.SCREENSHOTS_DIR) {
            mkdirSync(process.env.SCREENSHOTS_DIR, { recursive: true });
            await page.screenshot({
              path: join(process.env.SCREENSHOTS_DIR, `after-home-${width}.png`), animations: "disabled",
            });
            console.log("Loaded homepage fonts", width, await page.evaluate(() =>
              [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family)));
          }
          assert.equal((await page.reload()).status(), id === "not-found" ? 404 : 200, path);
          await page.getByTestId(id).waitFor();
          const slug = path.split("/").at(-1);
          const index = projects.indexOf(slug);
          if (index >= 0) {
            const art = page.getByTestId(index < 3 ? `cover-${slug}` : `art-${slug}`);
            await art.locator("svg").first().waitFor();
            assert.equal(await page.getByTestId("case-next-project-link").getAttribute("href"),
              index < projects.length - 1 ? `/projects/${projects[index + 1]}` : "/projects");
            if (index < 2) {
              const logo = art.getByRole("img");
              await logo.evaluate(async (img) => {
                img.scrollIntoView({ behavior: "instant", block: "center" });
                await img.decode();
              });
            }
          }
        }
      });

      await check(`ordered gallery expansion, 23 image decodes and HD portrait at ${width}px`, async () => {
        await visit(page, "/", "home-page");
        const portrait = page.getByTestId("intro-portrait").getByRole("img", { name: "Photograph of Sidharth Bajoji" });
        await portrait.scrollIntoViewIfNeeded();
        assert.deepEqual(await portrait.evaluate(async (img) => {
          await img.decode();
          return [new URL(img.currentSrc).pathname, new URL(img.src).pathname, img.width > 0,
            img.getAttribute("width"), img.getAttribute("height")];
        }), ["/img/portrait-v1-480.webp", "/img/portrait.png", true, "941", "1672"]);

        const images = page.locator('img[src^="/moments/"]');
        const initial = width === 390 ? 8 : 12;
        await page.getByTestId(`moment-${gallery[initial - 1]}`).waitFor();
        assert.equal(await images.count(), initial);
        const toggle = page.getByTestId("moments-more-button");
        await toggle.click();
        assert.equal(await toggle.getAttribute("aria-expanded"), "true");
        assert.deepEqual(await images.evaluateAll((nodes) => nodes.map((img) => img.getAttribute("src"))),
          gallery.map((id) => `/moments/${id}.webp`));
        for (const [index, id] of gallery.entries()) {
          const img = page.getByTestId(`moment-${id}`).locator("img");
          assert.equal(await img.getAttribute("alt"), `Personal photograph ${index + 1} of ${gallery.length}`);
          await img.scrollIntoViewIfNeeded();
          await page.waitForFunction((imageId) => {
            const node = document.querySelector(`[data-testid="moment-${imageId}"] img`);
            return node?.complete && node.naturalWidth > 0;
          }, id);
          await img.evaluate((node) => node.decode());
        }
        await toggle.click();
        assert.equal(await images.count(), initial);
      });

      await check(`navigation, keyboard, theme and resume links at ${width}px`, async () => {
        await visit(page, "/", "home-page");
        const nav = page.getByTestId("site-nav");
        const theme = page.getByTestId("theme-toggle");
        assert.match(await theme.getAttribute("aria-label"), /dark mode/);
        await theme.press("Enter");
        await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
        await page.reload();
        await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
        assert.deepEqual(await page.evaluate(() => window.policyViolations), []);
        await theme.click();
        await page.waitForFunction(() => document.documentElement.classList.contains("light"));
        await page.evaluate(() => document.activeElement.blur());
        await page.mouse.move(width - 5, 100);
        await page.evaluate(() => window.scrollTo({ top: 950, behavior: "instant" }));
        await page.waitForFunction(() => document.querySelector('[data-testid="site-nav"]').dataset.hidden === "true");
        await page.evaluate(() => window.scrollTo({ top: 550, behavior: "instant" }));
        await page.waitForFunction(() => !document.querySelector('[data-testid="site-nav"]').dataset.hidden);
        await page.getByTestId("footer-back-to-top").click();
        await page.waitForFunction(() => scrollY === 0);
        await nav.waitFor();
        if (width === 390) {
          const toggle = page.getByTestId("mobile-menu-toggle");
          await toggle.press("Enter");
          await page.getByTestId("mobile-menu").waitFor();
          assert.equal(await page.getByTestId("mobile-nav-resume-link").getAttribute("href"), RESUME);
          await page.getByTestId("mobile-nav-education-link").click();
          await page.getByTestId("education-page").waitFor();
          await page.getByTestId("mobile-menu").waitFor({ state: "hidden" });
        } else {
          await page.getByTestId("nav-work-trigger").press("Enter");
          await page.getByTestId("nav-dropdown-projects-link").waitFor();
          await page.keyboard.press("Tab");
          assert.equal(await page.evaluate(() => document.activeElement.dataset.testid), "nav-dropdown-projects-link");
          await page.keyboard.press("Enter");
          await page.getByTestId("projects-page").waitFor();
          await page.getByTestId("nav-background-trigger").hover();
          await page.getByTestId("nav-dropdown-certifications-link").waitFor();
          await page.getByTestId("nav-dropdown-certifications-link").click();
          await page.getByTestId("education-page").waitFor();
          assert.equal(await page.getByTestId("nav-resume-download").getAttribute("href"), RESUME);
        }
        assert.equal(await page.getByTestId("footer-download-resume-link").getAttribute("href"), RESUME);
        await visit(page, "/", "home-page");
        await page.keyboard.press("Tab");
        const skip = page.getByRole("link", { name: "Skip to content" });
        assert.equal(await skip.evaluate((link) => link.matches(":focus-visible")), true);
        assert.notEqual(await skip.evaluate((link) => getComputedStyle(link).boxShadow), "none");
        await page.keyboard.press("Enter");
        assert.equal(await page.evaluate(() => document.activeElement.id), "main");
      });
      await ctx.close();
    }

    const desktop = { width: 1440, height: 1000 };
    const ctx = await context(desktop, { permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    await check("contact actions and exact served resume", async () => {
      await visit(page, "/contact", "contact-page");
      const mailto = page.getByTestId("contact-email-link");
      const mail = await mailto.getAttribute("href");
      assert.equal(mailto && mail.startsWith("mailto:"), true);
      assert.equal(await mailto.getAttribute("target"), null);
      const gmail = new URL(await page.getByTestId("contact-gmail-link").getAttribute("href"));
      assert.equal(gmail.hostname, "mail.google.com");
      assert.equal(gmail.searchParams.get("to"), mail.slice(7));
      await page.getByTestId("contact-copy-email-button").click();
      await page.getByText("Email address copied to clipboard", { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), mail.slice(7));
      assert.equal(await page.getByTestId("contact-resume-download").getAttribute("href"), RESUME);
      const response = await ctx.request.get(BASE + RESUME);
      assert.equal(response.status(), 200);
      assert.match(response.headers()["content-type"], /^application\/pdf/);
      assert.equal(createHash("sha256").update(await response.body()).digest("hex"), RESUME_SHA256);
    });

    await check("local API disconnected state and no counted activity", async () => {
      await visit(page, "/skills#activity", "skills-page");
      await page.getByText(/once the GitHub connection is configured/).waitFor();
      assert.equal((await page.getByTestId("github-calendar-total").innerText()).trim(), "Not connected yet");
      assert.equal(await page.getByRole("group", { name: "GitHub contribution calendar" }).count(), 0);
    });

    await check("skill tabs and labelled panel work with the keyboard", async () => {
      await visit(page, "/skills", "skills-page");
      const tabs = page.getByRole("tablist", { name: "Skill families" }).getByRole("tab");
      await tabs.first().press("ArrowDown");
      assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true");
      await page.keyboard.press("End");
      assert.equal(await tabs.last().getAttribute("aria-selected"), "true");
      await page.getByTestId("skill-panel-ai").waitFor();
      await page.keyboard.press("Tab");
      const panel = page.getByRole("tabpanel");
      assert.equal(await panel.evaluate((element) => document.activeElement === element), true);
      assert.equal(await panel.getAttribute("aria-labelledby"), await tabs.last().getAttribute("id"));
    });
    await ctx.close();

    const mocked = await context(desktop);
    const calendarPage = await mocked.newPage();
    await check("calendar loading, success, stale, malformed and cold error states", async () => {
      const base = { login: "test-login", status: "ok", total: 4, stale: false,
        weeks: [[{ date: "2026-11-26", count: 4, level: "FIRST_QUARTILE", weekday: 4 }]],
        fetched_at: "2026-11-28T13:20:00Z",
      };
      let current = base;
      let unblock;
      const gate = new Promise((resolve) => { unblock = resolve; });
      const refresh = [];
      await mocked.route("**/api/github/contributions**", async (route) => {
        refresh.push(new URL(route.request().url()).searchParams.get("refresh"));
        await gate;
        await route.fulfill({ json: current, headers: { "Access-Control-Allow-Origin": BASE } });
      });
      await visit(calendarPage, "/skills#activity", "skills-page");
      assert.equal(await calendarPage.getByTestId("github-calendar-refresh-button").isDisabled(), true);
      assert.equal(await calendarPage.getByTestId("github-calendar-unavailable").count(), 0);
      unblock();
      const calendar = calendarPage.getByRole("group", { name: "GitHub contribution calendar" });
      const contributionDay = calendar.getByRole("button", { name: /4 contributions/ });
      await contributionDay.waitFor();
      await contributionDay.press("Enter");
      assert.match(await calendarPage.getByTestId("github-calendar-day-detail").innerText(), /4 contributions/);
      current = { ...base, stale: true };
      await calendarPage.getByTestId("github-calendar-refresh-button").click();
      await calendarPage.getByTestId("github-calendar-refresh-failed").waitFor();
      assert.equal(refresh.at(-1), "true");
      await contributionDay.waitFor();
      current = { ...base, fetched_at: "malformed" };
      await calendarPage.getByTestId("github-calendar-refresh-button").click();
      await calendarPage.getByTestId("github-calendar-refresh-failed").waitFor();
      await contributionDay.waitFor();
      assert.deepEqual(refresh.slice(-2), ["true", "true"]);
      current = { login: "test-login", status: "error", error_kind: "auth" };
      assert.equal((await calendarPage.reload()).status(), 200);
      await calendarPage.getByText(/GitHub rejected the access token/).waitFor();
      assert.equal(await calendarPage.getByRole("group", { name: "GitHub contribution calendar" }).count(), 0);
    });
    await mocked.close();

    const waking = await context(desktop);
    const wakingPage = await waking.newPage();
    await check("Render wake page keeps loading and recovers after one retry", async () => {
      await wakingPage.clock.install();
      let attempts = 0;
      await waking.route("**/api/github/contributions**", async (route) => {
        const headers = { "Access-Control-Allow-Origin": BASE };
        if (++attempts === 1) {
          await route.fulfill({ contentType: "text/html", body: "<p>Starting service</p>", headers });
        } else {
          await route.fulfill({ headers, json: { login: "test-login", status: "unconfigured" } });
        }
      });
      await visit(wakingPage, "/skills#activity", "skills-page");
      await wakingPage.waitForFunction(() => document.querySelector('[data-testid="github-calendar-refresh-button"]').disabled);
      assert.equal(attempts, 1);
      assert.equal(await wakingPage.getByTestId("github-calendar-unavailable").count(), 0);
      await wakingPage.clock.fastForward(46_000);
      await wakingPage.getByText(/once the GitHub connection is configured/).waitFor();
      assert.equal(attempts, 2);
    });
    await waking.close();

    const reduced = await context({ width: 390, height: 844 }, {
      reducedMotion: "reduce", colorScheme: "dark", deviceScaleFactor: 2,
    });
    const reducedPage = await reduced.newPage();
    await check("reduced-motion gallery and hash scroll, plus hidden-tab pause", async () => {
      await reducedPage.addInitScript(() => {
        const original = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (options) {
          if (this.id === "certifications") window.hashScrollBehavior = options.behavior;
          return original.call(this, options);
        };
      });
      await visit(reducedPage, "/", "home-page");
      const portrait = reducedPage.getByTestId("intro-portrait").locator("img");
      await portrait.scrollIntoViewIfNeeded();
      assert.equal(await portrait.evaluate(async (img) => {
        await img.decode();
        return new URL(img.currentSrc).pathname;
      }), "/img/portrait-v1-941.webp");
      const photo = reducedPage.getByTestId(`moment-${gallery[0]}`);
      assert.equal(await photo.evaluate((node) => getComputedStyle(node).opacity), "1");
      await reducedPage.evaluate(() => {
        Object.defineProperty(document, "hidden", { configurable: true, value: true });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      const animation = reducedPage.locator(".anim-twinkle").first();
      assert.equal(await animation.evaluate((node) => getComputedStyle(node).animationPlayState), "paused");
      await visit(reducedPage, "/education#certifications", "education-page");
      await reducedPage.waitForFunction(() => window.hashScrollBehavior === "instant");
    });
    await reduced.close();

    await check("browser console and network allowlist", async () => {
      assert.deepEqual(errors, []);
      assert.deepEqual([...hosts].filter((host) => !allowedHosts.has(host)), []);
      console.log("Observed request hosts", [...hosts].sort().join(", "));
    });
    console.log(`Browser smoke checks passed: ${passed}. Chromium ${browser.version()}.`);
  } finally {
    await browser.close();
  }
}

smoke().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
