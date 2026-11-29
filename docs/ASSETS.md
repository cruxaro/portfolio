# Assets

All approved media is served from `frontend/public/`. Run `shasum -a 256 -c docs/media.sha256` from the project root to verify the 28-file preservation baseline.

| Path | Purpose |
|---|---|
| `moments/` | 23 local WebP photographs, 4,947,468 bytes total. The order and dimensions come from `frontend/src/content/moments.js`. |
| `img/portrait.png` | Approved transparent portrait, 941 × 1672, 2,388,607 bytes. |
| `brand/bevsense-logo.png` | Approved BevSense cover logo, 230 × 46. |
| `brand/unlink-wordmark.png` | Approved Unlink cover wordmark, 623 × 167. |
| `og-image.jpg` | Approved Open Graph and Twitter image, 1200 × 630. |
| `resume/Sidharth_AI_ML_Resume.pdf` | Approved three-page resume, 200,382 bytes. |

Resume SHA-256: `82337ec51a079fae36d1624d8c5bfd4d8adaa3347cddbd3d2aaadd1db3c0f032`

The seven recovered gallery photos are `IMG_2809`, `IMG_2889`, `IMG_3161`, `IMG_3169`, `IMG_3170`, `IMG_5653`, and `IMG_6756`. They and the HD portrait were historically hosted on Emergent. Their active URLs now point into `frontend/public/`. The public gallery contains photographs only.

The five project illustrations are JSX/SVG in `components/art/Covers.jsx` and `components/art/CollabArt.jsx`. StudySpace uses its existing text wordmark. The favicon is an inline data URL. Fonts are Fraunces, Hanken Grotesk, and Bricolage Grotesque, loaded by the HTML shell from Google Fonts.

The recovery workspace retains archival references in `assets_src/` and the original-host media generation scripts. The initial Git import contains the approved public media and its checksum manifest. The archival references and scripts stay local.
