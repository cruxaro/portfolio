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

The five project illustrations are JSX/SVG in `components/art/Covers.jsx` and `components/art/CollabArt.jsx`. StudySpace uses its existing text wordmark. The favicon is an inline data URL.

## Delivery files

The portrait uses responsive WebP variants, with the original PNG as its HTML fallback. Both were made directly from the original with `cwebp -q 95 -exact -alpha_q 100 -m 6 -sharp_yuv -metadata icc`. The 480 px file also uses `-resize 480 0`. The original PNG stays in the preservation baseline.

| Delivery file | Dimensions | Size | Reduction from original |
|---|---|---:|---:|
| `img/portrait-v1-480.webp` | 480 × 853 | 138,438 bytes | 94.2% |
| `img/portrait-v1-941.webp` | 941 × 1672 | 509,010 bytes | 78.7% |

The originally configured Fraunces v38, Hanken Grotesk v12, and Bricolage Grotesque v9 faces are served locally as the upstream Google Fonts WOFF2 files. `frontend/public/fonts/fonts.css` keeps the weight, style, and Unicode ranges from the original CSS response. The site preloads the Latin heading and body faces used above the fold. The three SIL Open Font Licenses ship alongside the fonts. [Google Fonts licensing](https://fonts.google.com/faq)

`docs/delivery.sha256` records the delivery files separately from the 28-file preservation baseline. Run `python3.13 scripts/check_integrity.py` to verify both manifests and their public references.

The recovery workspace retains archival references in `assets_src/` and the original-host media generation scripts. The initial Git import contains the approved public media and its checksum manifest. The archival references and scripts stay local.
