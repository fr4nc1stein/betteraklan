"""Prepare a reviewable update only after two consistent registry reads."""

import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from zoneinfo import ZoneInfo

from tesda_registry import DATA, Listing, collect, download


def unpack(providers):
    return {
        Listing(p["name"], course, group["town"], group["address"], group["phone"])
        for p in providers
        for group in p["listings"]
        for course in group["courses"]
    }


def pack(rows):
    groups = defaultdict(set)
    for name, course, town, address, phone in rows:
        groups[name, town, address, phone].add(course)
    providers = {}
    for (name, town, address, phone), courses in sorted(
        groups.items(), key=lambda item: (item[0][0].casefold(), item[0])
    ):
        slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
        provider = providers.setdefault(
            slug, {"name": name, "slug": slug, "listings": []}
        )
        if not slug or provider["name"] != name:
            raise ValueError("Invalid or conflicting provider slug")
        provider["listings"].append(
            {
                "town": town,
                "address": address,
                "phone": phone,
                "courses": sorted(courses),
            }
        )
    return list(providers.values())


def changes(before, after):
    # Compare by provider and course so a phone correction isn't reported as a closure.
    old = {(r.name, r.course) for r in before}
    new = {(r.name, r.course) for r in after}
    edited = {(r.name, r.course) for r in before ^ after} & old & new
    return (
        f"{len(new - old)} added, {len(edited)} with changed contacts or addresses, "
        f"{len(old - new)} removed (verify removals before merging)."
    )


def refresh(folder, fetch=download):
    path = folder / "providers.json"
    previous = unpack(json.loads(path.read_text()))
    rows, stats = collect(fetch)
    repeat, counts = collect(fetch)
    if Counter(rows) != Counter(repeat) or stats != counts:
        raise ValueError("Registry changed between reads")
    current = set(rows)
    if current == previous:
        return f"No listing changes across {stats['pages']} pages and {len(current)} listings."

    providers = pack(rows)
    if len(current) < len(previous) * 0.9:
        raise ValueError("More than 10% of listings missing. Reconcile manually.")
    # Exact-name searches also return similarly named schools. Compare only that school.
    for name in sorted({r.name for r in previous ^ current}):
        expected = {r for r in current if r.name == name}
        if expected:
            matches, _ = collect(fetch, name)
            if {r for r in matches if r.name == name} != expected:
                raise ValueError("TESDA school and province results disagree")

    snapshot = {
        "checked": datetime.now(ZoneInfo("Asia/Manila")).date().isoformat(),
        **stats,
    }
    for file, data in [(path, providers), (folder / "snapshot.json", snapshot)]:
        file.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    return (
        f"{len(current)} listings under {len(providers)} provider names. "
        + changes(previous, current)
        + f" Excluded {stats['excluded']} outside Aklan and {stats['duplicates']} repeated rows."
    )


if __name__ == "__main__":
    print(refresh(DATA / "tesda"))
