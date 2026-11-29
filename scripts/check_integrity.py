"""Verify the approved media, their local references, and the independent build."""

import argparse
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"
PUBLIC = FRONTEND / "public"
RESUME = Path("resume/Sidharth_AI_ML_Resume.pdf")
RESUME_HASH = "82337ec51a079fae36d1624d8c5bfd4d8adaa3347cddbd3d2aaadd1db3c0f032"
PLATFORM = re.compile(
    r"emergent\.sh|emergentagent\.(?:net|com)|@emergentbase/|"
    r"\bemergentintegrations\b|\bposthog\b|ENABLE_HEALTH_CHECK|DISABLE_EMERGENT_OVERLAY",
    re.IGNORECASE,
)


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def manifest():
    approved = {}
    for line in (ROOT / "docs/media.sha256").read_text().splitlines():
        digest, name = line.split("  ", 1)
        path = Path(name).relative_to("frontend/public")
        require(".." not in path.parts and path not in approved, f"Invalid media manifest path: {path}")
        require(re.fullmatch(r"[a-f0-9]{64}", digest), f"Invalid SHA-256 for {path}")
        approved[path] = digest
    require(len(approved) == 28 and approved.get(RESUME) == RESUME_HASH, "Approved media or resume baseline changed")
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
        "public/index.html": [
            'property="og:image" content="/og-image.jpg"',
            'name="twitter:image" content="/og-image.jpg"',
        ],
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


def check_independence(build):
    active = list((FRONTEND / "src").rglob("*"))
    active += [FRONTEND / name for name in (
        "package.json", "yarn.lock", "craco.config.js", "public/index.html", ".env.example"
    )]
    active += [ROOT / "backend" / name for name in ("server.py", "requirements.in", "requirements.txt", ".env.example")]
    if build:
        active += [p for p in build.rglob("*") if p.suffix in {".html", ".js", ".css", ".map", ".json"}]
    for path in active:
        if path.is_file():
            require(not PLATFORM.search(path.read_text()), f"Active Emergent or PostHog reference in {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path)
    args = parser.parse_args()
    approved = manifest()
    public_files = {p.relative_to(PUBLIC) for p in PUBLIC.rglob("*") if p.is_file()}
    require(public_files == approved.keys() | {Path("index.html")}, "Unexpected or missing files in public media")
    check_hashes(PUBLIC, approved)
    check_references(approved)
    if args.build_dir:
        require((args.build_dir / "index.html").is_file(), "Production build is missing index.html")
        check_hashes(args.build_dir, approved)
    check_independence(args.build_dir)
    print("Verified 28 approved media files, the resume SHA-256, local references, and platform independence"
          + (" in source and production output." if args.build_dir else " in source."))
