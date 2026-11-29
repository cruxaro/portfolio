# Security

## Local boundary

- GitHub authentication stays in the calendar Worker and optional legacy backend. The fixed GraphQL endpoint receives the token through the HTTPS authorization header. The Worker publishes only validated public calendar data. Its token stays in Worker Secrets and is excluded from Pages build settings.
- The frontend API base is public build-time configuration. Keep secrets out of the frontend environment and use a private backend dotenv file for local work.
- The web server and API bind to `127.0.0.1` for local work. The FastAPI API uses exact CORS origins, allows GET and standard safelisted headers, and disables browser credentials. Interactive docs and OpenAPI are disabled.
- GitHub requests have a 10-second deadline and one shared in-flight task per API worker. Failures trigger a cooldown of at least 60 seconds. A valid GitHub retry interval or exhausted-quota reset extends the cooldown. The last successful response stays available as stale during a failure.
- The browser validates calendar responses and uses a finite timeout. The HTML shell uses local font files. The repository build contains no Emergent JavaScript or analytics scripts.
- The approved PDF contains the public resume's approved contact details. The 23 gallery WebP containers had zero EXIF or XMP chunks during the recovery audit.

## Production response policy

Pages reads `frontend/public/_headers`. The CSP permits same-origin scripts, stylesheets and fonts, one hash for the existing next-themes bootstrap, local images and inline data images, and same-origin connections to the snapshot endpoint. Inline style attributes support current React and Framer Motion behavior. Inline style elements and general inline scripts remain restricted. The browser suite adds a loopback API origin for fixtures, checks for CSP violations, and verifies the exact executable inline hash against the header. Recheck the hash after changes to the JavaScript build.

The Pages configuration denies framing and disables camera, microphone, and geolocation. HSTS is scoped to the apex. The API adds a restrictive JSON-response policy, frame denial, nosniff, and no-referrer responses. Render terminates production TLS. Keep the production origin allowlist explicit. Chromium observed the Cloudflare beacon in deployed HTML on November 29, 2026 and the live CSP blocked it before download. See the deployment runbook for the remaining edge configuration check.

## Dependency audit

The Phase 2 baseline used Yarn Classic's registry audit and `pip-audit` against the hash-locked Python requirements. Findings are a point-in-time result.

| Scope | Result |
|---|---|
| Frontend production dependency group | 205 reported dependencies, zero findings |
| Full frontend tree | 1,559 reported dependencies, two High and one Moderate finding, all in the legacy SVG build loader |
| Python runtime lock | 18 packages, zero known findings. Hash-checked installation and `pip check` passed. |

The frontend fixes removed the unused vulnerable Zod dependency and updated `follow-redirects` to 1.16.2, `fast-uri` to 3.1.9, `qs` to 6.16.1, `serialize-javascript` to 7.1.3, and `webpack-dev-server` to 5.2.7. The lock also picked up `body-parser` 1.20.9, `launch-editor` 2.14.2, and `postcss-selector-parser` 6.1.6 for the existing major-6 selectors. The lock retains major 7 for consumers requesting it. CRA, the template scaffold, and the Tailwind animation plugin are classified as development tooling.

### CI advisory policy

CI runs a production-group Yarn audit, a full Yarn audit, and a strict `pip-audit` check of the hash-pinned runtime lock. The production-group and Python audits use zero exceptions. The full Yarn gate accepts only the three exact findings below. Any other finding fails the job. A missing, invalid, or unavailable advisory report fails the job as incomplete. A zero-finding report reflects the advisory data available at the time of the run.

All three exceptions apply to `svgo@1.3.2` at the exact build-time path `react-scripts > @svgr/webpack > @svgr/plugin-svgo > svgo`. The current loader calls the SVGO 1.x API. The portfolio uses trusted inline JSX illustrations and has no SVG file imports, uploads, or runtime SVG processing.

| Advisory | Severity | Reason for temporary acceptance and actual exposure | Remediation and review condition |
|---|---|---|---|
| GHSA-2p49-hgcm-8545 | High | Incomplete removal of executable SVG content matters when using SVGO as a sanitizer. Current project artwork does not enter this loader. | Update the loader chain to a compatible patched SVGO. Review on a toolchain or lockfile change, before introducing SVG file inputs, or if the advisory scope changes. [Advisory](https://github.com/advisories/GHSA-2p49-hgcm-8545) |
| GHSA-w27v-7q3p-w38r | High | Incomplete removal of executable links concerns SVG passed through the old build optimizer. The site never accepts such input from visitors. | Update the loader chain to a compatible patched SVGO. Review on a toolchain or lockfile change, before introducing SVG file inputs, or if the advisory scope changes. [Advisory](https://github.com/advisories/GHSA-w27v-7q3p-w38r) |
| GHSA-4vpr-x523-8j87 | Moderate | Incomplete sanitization of executable HTML inside SVG applies to untrusted SVG given to the loader. The production app contains no runtime SVG sanitization path. | Update the loader chain to a compatible patched SVGO. Review on a toolchain or lockfile change, before introducing SVG file inputs, or if the advisory scope changes. [Advisory](https://github.com/advisories/GHSA-4vpr-x523-8j87) |

SVGO 2.8.4 addresses all three within the 2.x line. Test the loader and asset build before changing its major version. Remove each exception when its finding clears.

From the repository root, with the Corepack cache variables set as in the README:

```sh
python3.13 scripts/audit_yarn.py --runtime-only
python3.13 scripts/audit_yarn.py
```

### Rerun the Python audit

From the project root, create a separate environment for the audit and lock tools.

```sh
python3.13 -m venv .cache/python-tools
PIP_CACHE_DIR="$PWD/.cache/pip" .cache/python-tools/bin/python -m pip install 'pip-audit==2.10.1' 'pip-tools==7.7.0'
.cache/python-tools/bin/pip-audit --strict --require-hashes --disable-pip -r backend/requirements.txt --cache-dir .cache/pip-audit
```

After an intentional version change in `backend/requirements.in`, regenerate the lock with:

```sh
PIP_CACHE_DIR="$PWD/.cache/pip" .cache/python-tools/bin/pip-compile --generate-hashes --no-emit-index-url --output-file=backend/requirements.txt backend/requirements.in
```
