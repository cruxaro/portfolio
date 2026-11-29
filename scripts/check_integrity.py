"""Verify the approved media, their local references, and the independent build."""

import argparse
import hashlib
import json
import re
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"
PUBLIC = FRONTEND / "public"
RESUME = Path("resume/Sidharth_AI_ML_Resume.pdf")
RESUME_HASH = "82337ec51a079fae36d1624d8c5bfd4d8adaa3347cddbd3d2aaadd1db3c0f032"
PLATFORM = re.compile(
    r"emergent\.sh|emergentagent\.(?:net|com)|@emergentbase/|"
    r"\bemergentintegrations\b|\bposthog\b|static\.cloudflareinsights\.com|/cdn-cgi/rum|"
    r"ENABLE_HEALTH_CHECK|DISABLE_EMERGENT_OVERLAY",
    re.IGNORECASE,
)


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def manifest(name):
    approved = {}
    for line in (ROOT / "docs" / name).read_text().splitlines():
        digest, name = line.split("  ", 1)
        path = Path(name).relative_to("frontend/public")
        require(".." not in path.parts and path not in approved, f"Invalid media manifest path: {path}")
        require(re.fullmatch(r"[a-f0-9]{64}", digest), f"Invalid SHA-256 for {path}")
        approved[path] = digest
    return approved


def check_hashes(directory, approved):
    for name, digest in approved.items():
        path = directory / name
        require(path.is_file() and not path.is_symlink(), f"Missing or linked media: {path}")
        with path.open("rb") as file:
            require(hashlib.file_digest(file, "sha256").hexdigest() == digest, f"Media hash mismatch: {path}")


def check_references(approved):
    moments = (FRONTEND / "src/content/moments.js").read_text()
    gallery = re.findall(r'^\s*P\("(IMG_\d+)", \d+, \d+\),?\s*$', moments, re.MULTILINE)
    require(len(gallery) == 23 and len(set(gallery)) == 23, "Expected 23 distinct local gallery references")
    require("`/moments/${id}.webp`" in moments, "Gallery paths must resolve locally")
    references = {
        "src/components/art/Portrait.jsx": ["/img/portrait.png"],
        "src/content/projects.js": ["/brand/bevsense-logo.png", "/brand/unlink-wordmark.png"],
        "src/content/profile.js": [f"/{RESUME}"],
        "src/content/seo.json": ["/og-image.jpg"],
    }
    for path, values in references.items():
        source = (FRONTEND / path).read_text()
        require(all(f'"{value}"' in source if value.startswith("/") else value in source for value in values),
                f"Missing expected media reference in {path}")
    expected = {
        Path(f"moments/{name}.webp") for name in gallery
    } | {Path("img/portrait.png"), Path("brand/bevsense-logo.png"), Path("brand/unlink-wordmark.png"),
         Path("og-image.jpg"), RESUME}
    require(expected == approved.keys(), "Public media references and the approved manifest differ")

def check_metadata(build):
    seo = json.loads((FRONTEND / "src/content/seo.json").read_text())
    origin = seo["origin"]
    urls = [node.text for node in ElementTree.parse(build / "sitemap.xml").iterfind("{*}url/{*}loc")]
    require(urls == [origin + path for path in seo["routes"]], "Sitemap URLs differ from public routes")
    require(f"Sitemap: {origin}/sitemap.xml" in (build / "robots.txt").read_text(), "Missing sitemap discovery")
    snapshot_file = build / "calendar-snapshot.json"
    snapshot = snapshot_file.read_text() if snapshot_file.is_file() else None
    snapshot_tag = re.compile(r'<script type="application/json" id="github-calendar-snapshot">([^<]*)</script>')
    expected_calendar = [snapshot] if snapshot else []
    for route in seo["routes"]:
        file = build / ("index.html" if route == "/" else route[1:] + ".html")
        html = file.read_text()
        require(snapshot_tag.findall(html) == expected_calendar, f"Invalid embedded calendar for {route}")
        require(html.count(f'<link rel="canonical" href="{origin + route}">') == 1, f"Invalid canonical for {route}")
        for key in ("og:image", "twitter:image"):
            require(f'{key}" content="{origin + seo["image"]}"' in html, f"Missing absolute preview for {route}")
    missing = (build / "404.html").read_text()
    require(snapshot_tag.findall(missing) == expected_calendar, "Invalid embedded calendar for the 404 shell")
    require('name="robots" content="noindex, follow"' in missing and 'rel="canonical"' not in missing,
            "404 must be noindex with no canonical")
    home = (build / "index.html").read_text()
    match = re.search(r'<script type="application/ld\+json" id="profile-structured-data">(.*?)</script>', home)
    require(match, "Missing homepage structured data")
    graph = json.loads(match[1])["@graph"]
    types = {node["@type"]: node for node in graph}
    require(set(types) == {"Person", "ProfilePage", "WebSite"}, "Unexpected structured data types")
    require(types["ProfilePage"]["mainEntity"]["@id"] == types["Person"]["@id"], "ProfilePage must reference Person")
    require(not any(key in node for node in graph for key in ("telephone", "email", "address")),
            "Unexpected contact data in structured data")


def check_independence(build):
    active = list((FRONTEND / "src").rglob("*"))
    active += list(PUBLIC.rglob("*.css"))
    active += [FRONTEND / name for name in ("package.json", "yarn.lock", "craco.config.js", "public/index.html", ".env.example")]
    active += [ROOT / "backend" / name for name in ("server.py", "requirements.in", "requirements.txt", ".env.example")]
    if build:
        active += [p for p in build.rglob("*") if p.suffix in {".html", ".js", ".css", ".map", ".json"}]
    for path in active:
        if path.is_file():
            require(not PLATFORM.search(path.read_text()), f"Active platform or analytics reference in {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path)
    args = parser.parse_args()
    approved = manifest("media.sha256")
    require(len(approved) == 28 and approved.get(RESUME) == RESUME_HASH, "Approved media or resume baseline changed")
    delivery = manifest("delivery.sha256")
    require(not approved.keys() & delivery.keys(), "Delivery manifest overlaps approved originals")
    assets = approved | delivery
    public_files = {p.relative_to(PUBLIC) for p in PUBLIC.rglob("*") if p.is_file()}
    require(public_files == assets.keys() | {Path(name) for name in ("index.html", "_headers", "robots.txt")},
            "Unexpected or missing files in public media")
    check_hashes(PUBLIC, assets)
    check_references(approved)
    portrait = (FRONTEND / "src/components/art/Portrait.jsx").read_text()
    require(all(f'"/{path}"' in portrait for path in delivery if path.suffix == ".webp"),
            "Missing expected portrait delivery reference")
    fonts = (PUBLIC / "fonts/fonts.css").read_text()
    require({Path("fonts", url) for url in re.findall(r"url\(([^)]+)\)", fonts)}
            == {path for path in delivery if path.suffix == ".woff2"}, "Font references differ from delivery manifest")
    if args.build_dir:
        require((args.build_dir / "index.html").is_file(), "Production build is missing index.html")
        check_hashes(args.build_dir, assets)
        check_metadata(args.build_dir)
    check_independence(args.build_dir)
    print("Verified 28 approved media files, the resume SHA-256, delivery assets, local references, and platform independence"
          + (" in source and production output." if args.build_dir else " in source."))
