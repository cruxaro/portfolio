# Production operations

The public site is [sidbajoji.dev](https://sidbajoji.dev). Cloudflare Pages Free serves project `sidbajoji`, with the assigned [Pages hostname](https://sidbajoji.pages.dev). Render Free runs the [legacy FastAPI service](https://sidbajoji-api.onrender.com). Both build from `main` in the private `orivstelq/portfolio` repository. The scheduled calendar Worker and durable KV snapshot are provisioned separately.

## Cloudflare Pages

In **Workers & Pages → sidbajoji → Settings → Build**, verify Git integration, production branch `main`, root `frontend`, output `build`, and this build command:

```sh
corepack yarn install --frozen-lockfile --non-interactive && corepack yarn build
```

Set the production variables through the project's **Settings → Variables and Secrets**. `REACT_APP_BACKEND_URL` supplies the legacy API origin for the first-build fallback. Use `NODE_VERSION` to select the verified Node release documented in the README. If Pages injects an install step ahead of the command, set `SKIP_DEPENDENCY_INSTALL` to enable skipping it, so Corepack handles the frozen install. Keep the GitHub calendar PAT out of Pages. Confirm the apex is active under **Custom domains**. [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Build image](https://developers.cloudflare.com/pages/configuration/build-image/)

The build writes route-specific HTML, `sitemap.xml`, and `404.html`. Pages serves extensionless routes from the generated files. Keep the Pages default route matching. `public/_headers` is copied into the static output. The hosted Pages rules apply to static responses. [Route matching](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Custom headers](https://developers.cloudflare.com/pages/configuration/headers/)

### Provision and seed the calendar

1. In Cloudflare, create a Workers KV namespace on the existing Free plan. Copy `frontend/worker/wrangler.toml.example` to the ignored `frontend/worker/wrangler.toml` and enter the production namespace ID. The config binds it as `CALENDAR_SNAPSHOTS`, sets an hourly trigger at minute 17 UTC, and routes only `sidbajoji.dev/api/calendar-snapshot` to the Worker. Pages continues to serve the website.
2. From the project root, deploy with the Cloudflare CLI using `wrangler deploy --config frontend/worker/wrangler.toml`. Add a dedicated expiring GitHub token for `orivstelq` in the Worker's encrypted secrets, named `GITHUB_TOKEN`. Use the minimum read access needed for the query. The Dashboard secret form or `wrangler secret put GITHUB_TOKEN --config frontend/worker/wrangler.toml` keeps the value out of tracked files and command history.
3. Wait for the first successful cron run, then verify that `https://sidbajoji.dev/api/calendar-snapshot` returns the intended account, a complete calendar and a recent `fetched_at`. The route is read-only and serves no GitHub credentials. Initial cron configuration can take time to propagate.
4. Promote the Pages build after the Worker is seeded. The build detects `CF_PAGES=1` and `CF_PAGES_BRANCH=main` and requires a snapshot. It embeds the newest valid copy from the Worker and the previous published build. With neither copy available, it tries the legacy Render endpoint once before failing the build. Set `CALENDAR_REQUIRE_SNAPSHOT=1` to apply the same requirement to another build target. `CALENDAR_SNAPSHOT_FILE` supports an explicit validated snapshot for a local build.
5. After publishing, open a private browser window and block the snapshot API. Verify the graph renders on `/skills#activity` and after a reload, with the original last-updated time. Unblock it and use Refresh to verify delivery of the latest stored copy. Inspect the Worker schedule and logs if the saved timestamp stops advancing. Keep the KV key during rollbacks and token rotation.

The scheduled Worker attempts one GraphQL read each hour, independent of visitor traffic. Failed invocations leave the KV key intact. Edge propagation can delay visibility of a new write. [Cloudflare Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) · [Workers routes](https://developers.cloudflare.com/workers/configuration/routing/routes/) · [KV limits](https://developers.cloudflare.com/kv/platform/limits/)

### Calendar credential expiration and renewal

GitHub reported that the credential installed during the Worker rollout expires on **November 28, 2027 at 06:00 UTC**. The expiration was verified with an authenticated GitHub request on November 29, 2026. Record the current expiration in the credential manager after each rotation and start renewal at least 30 days before it expires. GitHub lists token expiration under **Settings → Developer settings → Personal access tokens**. [GitHub personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)

1. Create a replacement token under `orivstelq` with an expiration and only the read access needed for the existing `contributionsCollection` query. Keep the previous token valid during the transition. Store the replacement in the credential manager and enter it only through the Worker secret form or a secure CLI prompt.
2. Record the current `fetched_at` at `https://sidbajoji.dev/api/calendar-snapshot`. In Cloudflare, open **Workers & Pages → sidbajoji-calendar → Settings → Variables and Secrets**. Edit `GITHUB_TOKEN` as a **Secret**, then deploy the secret update. Pages has no GitHub secret and requires no redeploy for token renewal. Preserve the existing KV snapshot. [Cloudflare Worker Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
3. After the next scheduled run at minute 17 UTC, confirm a successful event under **Settings → Trigger Events → View events** and verify that the public endpoint serves a complete `orivstelq` snapshot with a newer `fetched_at`. If the timestamp stalls, check the Cron event and credential access. The site continues to show the last successful snapshot and its original timestamp. [Cloudflare Cron Events](https://developers.cloudflare.com/workers/configuration/cron-triggers/#view-past-events)
4. Check for other consumers before revoking the old token. If Render or a local backend uses the same credential, rotate and verify those consumers first. Revoke the old token in GitHub after the replacement is confirmed everywhere it is used.

## Render

In **Dashboard → sidbajoji-api → Settings**, verify a Python Web Service on the Free instance, branch `main`, root `backend`, and health check path `/api/`. Use:

```sh
python -m pip install --require-hashes -r requirements.txt
python -m uvicorn server:app --host 0.0.0.0 --port "$PORT"
```

The first line is the build command and the second is the start command. In **Environment**, verify `PYTHON_VERSION` selects the tested Python release, `GITHUB_USERNAME` identifies the intended public profile, and `CORS_ORIGINS` lists the exact apex HTTPS origin. Render supplies `PORT`. Store the legacy service's `GITHUB_TOKEN` in Render's environment. Use a dedicated, expiring fine-grained token with the minimum public-read access needed for the query. [Python version](https://render.com/docs/python-version) · [Deploy settings](https://render.com/docs/deploys)

Free services can spin down after inactivity and take about a minute to wake. A process restart clears the legacy API cache. Render cold starts are outside the browser's calendar path. [Render Free limitations](https://render.com/docs/free#spinning-down-on-idle)

### Token rotation

For the legacy API, update its own `GITHUB_TOKEN` in Render, apply the environment change, and verify the legacy API before revoking its old token. Keep token values out of commit history, screenshots, shell arguments, and support logs.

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
4. Check frontend security headers, console and CSP violations, theme and reduced motion, clipboard and links, and a single visitor-driven calendar refresh. Verify the last-updated time, the calendar's behavior with its snapshot endpoint blocked, the redirects, HTTPS, and absence of the analytics beacon.
5. To roll back Pages, open **Deployments → All deployments**, select the prior successful production build, then **Rollback to this deployment**. On Render, select the prior successful deployment and **Rollback**. Verify the restored environment and token behavior, since rollback can reuse deployment-specific settings. Review auto-deploy before re-enabling it. Repeat the health, page, and calendar checks. [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/) · [Render rollback](https://render.com/docs/rollbacks)

Use the [README](../README.md) for localhost, and run lint, tests, both audits, Chromium, and integrity checks before future updates. When changing the approved frontend host, API origin, or theme provider, review and retest the CSP and CORS configuration together.

Run both CI jobs on the approved revision before promoting the Cloudflare Pages build. Verify the font requests are same-origin, the portrait selects an appropriate WebP candidate, and the rollback version remains available. Rerun the homepage Lighthouse presets against the apex and compare to the recorded live baseline in [Known issues](KNOWN_ISSUES.md).
