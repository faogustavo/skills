#!/usr/bin/env python3
"""Check packages against the OSV vulnerability database (https://osv.dev).

Input: one package per line, three tab-separated fields:

    <ecosystem>\t<name>\t<version>

Lines that are empty or start with "#" are ignored. Read from a file given
with --input, or from standard input.

Output (stdout): JSON. One entry per package, with its known vulnerabilities:

    [{"ecosystem": "npm", "name": "lodash", "version": "4.17.15",
      "status": "vulnerable" | "clean" | "error",
      "vulns": [{"id": ..., "aliases": [...], "summary": ...,
                 "severity": ..., "cvss": [...], "fixed": [...],
                 "url": "https://osv.dev/vulnerability/<id>"}],
      "error": "<only when status is error>"}]

A summary goes to stderr. Exit code: 0 when every query was answered,
3 when one or more queries failed, 2 for bad input.

Example:

    printf 'npm\\tlodash\\t4.17.15\\nMaven\\tcom.squareup.okhttp3:okhttp\\t4.9.0\\n' \\
      | python3 scripts/osv_check.py

Send only public packages. Each name goes to a public service.
Uses the Python 3 standard library only.
"""

import argparse
import json
import sys
import urllib.error
import urllib.request

API = "https://api.osv.dev/v1"
TIMEOUT = 30
BATCH = 500
HEADERS = {"Content-Type": "application/json", "User-Agent": "do-code-review-osv-check"}


def post(path, body):
    req = urllib.request.Request(f"{API}/{path}", data=json.dumps(body).encode(), headers=HEADERS)
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        return json.load(resp)


def get(path):
    req = urllib.request.Request(f"{API}/{path}", headers=HEADERS)
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        return json.load(resp)


def read_packages(stream):
    pkgs, bad = [], []
    for n, raw in enumerate(stream, 1):
        line = raw.rstrip("\n")
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        parts = [p.strip() for p in line.split("\t")]
        if len(parts) != 3 or not all(parts):
            bad.append(n)
            continue
        pkgs.append({"ecosystem": parts[0], "name": parts[1], "version": parts[2]})
    return pkgs, bad


def query_ids(pkgs):
    """Return a list (one per package) of vuln id lists, or an error string."""
    results = []
    for start in range(0, len(pkgs), BATCH):
        chunk = pkgs[start:start + BATCH]
        queries = [{"package": {"ecosystem": p["ecosystem"], "name": p["name"]}, "version": p["version"]} for p in chunk]
        try:
            answer = post("querybatch", {"queries": queries})
        except (urllib.error.URLError, TimeoutError, ValueError) as exc:
            results.extend([f"query failed: {exc}"] * len(chunk))
            continue
        for q, res in zip(queries, answer.get("results", [])):
            ids = [v["id"] for v in res.get("vulns", [])]
            token = res.get("next_page_token")
            try:
                while token:
                    page = post("query", {**q, "page_token": token})
                    ids += [v["id"] for v in page.get("vulns", [])]
                    token = page.get("next_page_token")
            except (urllib.error.URLError, TimeoutError, ValueError) as exc:
                ids = f"query failed: {exc}"
            results.append(ids)
    return results


def fixed_versions(vuln, pkg):
    fixed = set()
    for aff in vuln.get("affected", []):
        p = aff.get("package", {})
        if p.get("name") != pkg["name"] or p.get("ecosystem", "").split(":")[0] != pkg["ecosystem"]:
            continue
        for rng in aff.get("ranges", []):
            for event in rng.get("events", []):
                if "fixed" in event:
                    fixed.add(event["fixed"])
    return sorted(fixed)


def details(vid, pkg, cache):
    if vid not in cache:
        cache[vid] = get(f"vulns/{vid}")
    v = cache[vid]
    severity = (v.get("database_specific") or {}).get("severity")
    if not severity:
        for aff in v.get("affected", []):
            severity = (aff.get("ecosystem_specific") or {}).get("severity") or (aff.get("database_specific") or {}).get("severity")
            if severity:
                break
    return {
        "id": vid,
        "aliases": v.get("aliases", []),
        "summary": v.get("summary", ""),
        "severity": severity,
        "cvss": [s.get("score") for s in v.get("severity", []) if s.get("score")],
        "fixed": fixed_versions(v, pkg),
        "url": f"https://osv.dev/vulnerability/{vid}",
    }


def main():
    parser = argparse.ArgumentParser(
        description="Check packages against OSV. Input lines: <ecosystem>TAB<name>TAB<version>.",
        epilog="Example: printf 'npm\\tlodash\\t4.17.15\\n' | python3 scripts/osv_check.py",
    )
    parser.add_argument("--input", help="file with one package per line (default: stdin)")
    args = parser.parse_args()

    try:
        stream = open(args.input, encoding="utf-8") if args.input else sys.stdin
    except OSError as exc:
        print(f"error: cannot read {args.input}: {exc.strerror}", file=sys.stderr)
        return 2
    with stream:
        pkgs, bad = read_packages(stream)
    if bad:
        print(f"error: lines {bad} need three tab-separated fields: ecosystem, name, version", file=sys.stderr)
        return 2
    if not pkgs:
        print("error: no packages in the input", file=sys.stderr)
        return 2

    cache, out, failed = {}, [], 0
    for pkg, ids in zip(pkgs, query_ids(pkgs)):
        entry = dict(pkg)
        if isinstance(ids, str):
            entry.update(status="error", vulns=[], error=ids)
        else:
            try:
                entry["vulns"] = [details(i, pkg, cache) for i in ids]
                entry["status"] = "vulnerable" if ids else "clean"
            except (urllib.error.URLError, TimeoutError, ValueError) as exc:
                entry.update(status="error", vulns=[], error=f"details failed: {exc}")
        failed += entry["status"] == "error"
        out.append(entry)

    json.dump(out, sys.stdout, indent=2)
    sys.stdout.write("\n")
    vulnerable = sum(e["status"] == "vulnerable" for e in out)
    print(f"{len(out)} package(s): {vulnerable} vulnerable, {failed} failed", file=sys.stderr)
    return 3 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
