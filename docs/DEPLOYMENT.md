# Hosting preparation

Phase 2 establishes a local baseline. Follow the [root README](../README.md) to install, start, and verify it on loopback.

## Runtime shape

- Serve `frontend/build/` as static files with SPA fallback to `index.html` for page navigation. Serve real asset paths first and retain a real 404 for missing media.
- Serve the API through a small Uvicorn process, using `backend/requirements.txt` and permitting outbound HTTPS to GitHub for the configured calendar. A single worker shares one in-memory calendar cache.
- Set `REACT_APP_BACKEND_URL` to a public HTTPS API base for a cross-origin configuration. For a reverse proxy serving `/api` under the same origin, leave the frontend base blank. Build again after changing it.
- Set `CORS_ORIGINS` to the exact site origin for a cross-origin configuration. Use an empty value for same-origin-only access. Set `GITHUB_USERNAME` and inject the token through the backend environment.
- Keep the interactive documentation endpoints disabled on the public API. Use HTTPS and configure an ingress request limit if the service becomes public.

## Share metadata

The SPA uses the approved shared page metadata and relative `/og-image.jpg` references in the initial HTML. Confirm the hostname before setting absolute image and canonical URLs and validating share previews. Route-specific titles are applied in the browser.

## Hosting acceptance checks

1. Open and reload a case study, Contact, and Skills on the final host.
2. Check both API endpoints, same-origin routing or exact CORS, and the real calendar with a privately configured token.
3. Verify the served PDF and public media against `docs/media.sha256`.
4. Check the runtime network requests and social preview. Use the configured site and API origins only.

The recovered Emergent preview script, analytics, overlays, development health plugin, and private Python integration are recorded in project history. Local operation uses the public dependency locks and the FastAPI health endpoint.
