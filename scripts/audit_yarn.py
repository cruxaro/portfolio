"""Fail on unapproved Yarn Classic advisories or an incomplete audit report."""

import argparse
import json
import subprocess
from collections import Counter
from pathlib import Path

FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
SVGO_PATH = "react-scripts>@svgr/webpack>@svgr/plugin-svgo>svgo"
SVGO_EXCEPTIONS = {
    "GHSA-2p49-hgcm-8545": "high",
    "GHSA-w27v-7q3p-w38r": "high",
    "GHSA-4vpr-x523-8j87": "moderate",
}
SEVERITY_BITS = {"info": 1, "low": 2, "moderate": 4, "high": 8, "critical": 16}


def is_exception(advisory, path, runtime_only):
    identifier = advisory["github_advisory_id"]
    versions = {
        finding["version"]
        for finding in advisory["findings"]
        if path in finding["paths"]
    }
    return (
        not runtime_only
        and identifier in SVGO_EXCEPTIONS
        and advisory["severity"] == SVGO_EXCEPTIONS[identifier]
        and advisory["module_name"] == "svgo"
        and path == SVGO_PATH
        and versions == {"1.3.2"}
    )


def inspect_report(output, status, runtime_only=False):
    events = [json.loads(line) for line in output.splitlines() if line.strip()]
    summaries = [entry["data"]["vulnerabilities"] for entry in events if entry["type"] == "auditSummary"]
    if len(summaries) != 1 or any(entry["type"] == "error" for entry in events):
        raise ValueError("registry advisory summary is missing")
    counts = summaries[0]
    if counts.keys() != SEVERITY_BITS.keys() or any(type(n) is not int or n < 0 for n in counts.values()):
        raise ValueError("registry advisory summary is invalid")
    expected_status = sum(bit for level, bit in SEVERITY_BITS.items() if counts[level] > 0)
    if status != expected_status:
        raise ValueError("Yarn exit status and advisory summary disagree")

    found = Counter()
    remaining = []
    accepted = []
    for entry in events:
        if entry["type"] != "auditAdvisory":
            continue
        data = entry["data"]
        advisory, path = data["advisory"], data["resolution"]["path"]
        found[advisory["severity"]] += 1
        finding = (advisory["github_advisory_id"], advisory["module_name"], advisory["severity"], path)
        if is_exception(advisory, path, runtime_only):
            accepted.append(finding)
        else:
            remaining.append(finding)
    if found != Counter({key: value for key, value in counts.items() if value}):
        raise ValueError("registry advisory details do not match the summary")
    return accepted, remaining


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime-only", action="store_true")
    args = parser.parse_args()
    command = ["corepack", "yarn", "audit", "--json"]
    if args.runtime_only:
        command += ["--groups", "dependencies"]
    scope = "Runtime" if args.runtime_only else "Full frontend"
    try:
        result = subprocess.run(command, cwd=FRONTEND, capture_output=True, text=True, timeout=120)
        accepted, remaining = inspect_report(result.stdout, result.returncode, args.runtime_only)
    except (subprocess.TimeoutExpired, OSError, ValueError, KeyError, TypeError):
        raise SystemExit(f"{scope} audit unavailable or incomplete. No security decision was made.")
    for finding in accepted:
        print("Documented exception:", *finding)
    for finding in remaining:
        print("Unapproved advisory:", *finding)
    print(f"{scope} audit: {len(remaining)} unapproved findings, {len(accepted)} documented exceptions.")
    return int(bool(remaining))


if __name__ == "__main__":
    raise SystemExit(main())
