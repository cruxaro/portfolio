# Production operations

The public site is [sidbajoji.dev](https://sidbajoji.dev). Cloudflare Pages Free serves project `sidbajoji`, with the assigned [Pages hostname](https://sidbajoji.pages.dev). Render Free runs the [FastAPI service](https://sidbajoji-api.onrender.com). Both build from `main` in the private `orivstelq/portfolio` repository. Cloudflare Registrar manages the domain. The site uses HTTPS and a process-local calendar cache.

## Cloudflare Pages

In **Workers & Pages → sidbajoji → Settings → Build**, verify Git integration, production branch `main`, root `frontend`, output `build`, and this build command:

```sh
corepack yarn install --frozen-lockfile --non-interactive && corepack yarn build
```

Set the production variables through the project's **Settings → Variables and Secrets**. `REACT_APP_BACKEND_URL` is the public API origin and is embedded in the build. Use `NODE_VERSION` to select the verified Node release documented in the README. If Pages injects an install step ahead of the command, set `SKIP_DEPENDENCY_INSTALL` to enable skipping it, so Corepack handles the frozen install. The package manifest pins Yarn Classic. Keep the GitHub calendar PAT out of Pages. Confirm the apex is active under **Custom domains**. [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Build image](https://developers.cloudflare.com/pages/configuration/build-image/)

The build writes route-specific HTML, `sitemap.xml`, and `404.html`. Pages serves extensionless routes from the generated files. Keep the Pages default route matching. `public/_headers` is copied into the static output. The hosted Pages rules apply to static responses. [Route matching](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Custom headers](https://developers.cloudflare.com/pages/configuration/headers/)

## Render

In **Dashboard → sidbajoji-api → Settings**, verify a Python Web Service on the Free instance, branch `main`, root `backend`, and health check path `/api/`. Use:

```sh
python -m pip install --require-hashes -r requirements.txt
python -m uvicorn server:app --host 0.0.0.0 --port "$PORT"
```

The first line is the build command and the second is the start command. In **Environment**, verify `PYTHON_VERSION` selects the tested Python release, `GITHUB_USERNAME` identifies the intended public profile, and `CORS_ORIGINS` lists the exact apex HTTPS origin. Render supplies `PORT`. Store `GITHUB_TOKEN` exclusively in Render for production. Use a dedicated, expiring fine-grained token with the minimum public-read access needed for the query. [Python version](https://render.com/docs/python-version) · [Deploy settings](https://render.com/docs/deploys)

Free services can spin down after inactivity and take about a minute to wake. A process restart clears the calendar cache. The frontend gives a visible visit one retry and keeps the last successful data for that visit. [Render Free limitations](https://render.com/docs/free#spinning-down-on-idle)

### Token rotation

Create the replacement token in GitHub. Update only the service's `GITHUB_TOKEN` in Render, apply the environment change, and load Skills on the apex. Confirm the calendar receives live data, then revoke the old token in GitHub. Keep token values out of commit history, screenshots, shell arguments, and support logs.

## Dashboard redirects and analytics

The deployed production hardening revision is `589d01e71bf0ca1e6a5585b3b337e5479c70f3d9`. On November 29, 2026, both aliases returned 301 and preserved the path and query for `/projects/bevsense?source=phase7`.

1. **Analytics.** Pages Web Analytics was disabled in the project dashboard. A fresh apex HTML response still contained the Cloudflare beacon and Chromium reported it blocked by CSP. The build contains no beacon. Check automatic injection for the apex in account **Web Analytics → Manage Site** and zone **Speed → Observatory**. This is the likely edge source. Verify a fresh response omits the tag after any authorized adjustment. [Cloudflare edge injection](https://developers.cloudflare.com/speed/observatory/rum-beacon/) · [Pages Web Analytics](https://developers.cloudflare.com/pages/how-to/web-analytics/)
2. **www.** Keep the proxied CNAME and the Single Redirect matching `http.host eq "www.sidbajoji.dev"` under **Rules → Redirect Rules**. The dynamic target is `concat("https://sidbajoji.dev", http.request.uri.path)` with **Preserve query string** and status **301**. [Single Redirects](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-dashboard/)
3. **Pages alias.** The assigned Pages hostname uses an account Bulk Redirect with status **301**, **Subpath matching**, **Preserve path suffix**, and **Preserve query string**. Leave **Include subdomains** off to retain separate preview URLs. [Pages alias redirect](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/)
4. **HTTPS and renewal.** Verify HTTP upgrades and the apex HSTS header after a deploy. In **Domain Registration → Manage Domains → sidbajoji.dev**, check the expiry date, auto-renew preference, and account renewal readiness. [Domain renewal](https://developers.cloudflare.com/registrar/account-options/renew-domains/)

Test both redirects using `/projects/bevsense?source=redirect-check`. The final URL should be the same path and query on the apex. The apex itself must serve the page without redirecting to either alias. Redirects are dashboard rules. The repository owns canonical metadata and the Pages response headers.

## Deploy, verify, and roll back

1. Review the local commit and authorize a push. Keep automatic production deployment paused during review if a push would otherwise deploy immediately. Run both [CI jobs](../.github/workflows/ci.yml) on the approved change before promoting it to production.
2. Verify the dashboard settings above and disable analytics injection before applying the enforced frontend policy. Promote the approved commit in Pages and Render. Record the prior successful deployment for each service.
3. Check all 11 routes by direct load and refresh, both missing routes with HTTP 404, `robots.txt`, `sitemap.xml`, canonical and social tags in raw HTML, and the absolute preview image. Recheck media and the served PDF with [the checksum manifest](media.sha256).
4. Check frontend security headers, console and CSP violations, theme and reduced motion, clipboard and links, and a single visitor-driven calendar refresh. Check the API health, allowed apex CORS, rejection of an unlisted origin, and the live calendar. Verify the redirects, HTTPS, and absence of the analytics beacon. Use a normal visit after inactivity to observe provider wake-up.
5. To roll back Pages, open **Deployments → All deployments**, select the prior successful production build, then **Rollback to this deployment**. On Render, select the prior successful deployment and **Rollback**. Verify the restored environment and token behavior, since rollback can reuse deployment-specific settings. Review auto-deploy before re-enabling it. Repeat the health, page, and calendar checks. [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/) · [Render rollback](https://render.com/docs/rollbacks)

Use the [README](../README.md) for localhost, and run lint, tests, both audits, Chromium, and integrity checks before future updates. When changing the approved frontend host, API origin, or theme provider, review and retest the CSP and CORS configuration together.

For the Phase 7 review, run both CI jobs on the approved revision before promoting the Cloudflare Pages build. The existing Render service and environment can continue serving the calendar. Verify the font requests are same-origin, the portrait selects an appropriate WebP candidate, and the rollback version remains available. Rerun the homepage Lighthouse presets against the apex and compare to the recorded live baseline in [Known issues](KNOWN_ISSUES.md).
