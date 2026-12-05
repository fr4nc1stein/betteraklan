"""Read public TESDA result fields only. Never follow links from the HTML."""

import html
import json
import re
import subprocess
from pathlib import Path
from typing import NamedTuple
from urllib.parse import urlencode

DATA = Path(__file__).resolve().parents[1] / "src/data"
TOWNS = [
    m["name"] for m in json.loads((DATA / "tourism/municipalities.json").read_text())
]
REGISTRY = "https://tesda.gov.ph/Tvi/Result?"


class Listing(NamedTuple):
    name: str
    course: str
    town: str
    address: str
    phone: str


def download(number, school):
    params = {"SearchCourse": "", "SearchIns": school, "SearchLoc": "Aklan"}
    if number > 1:
        params = {
            "page": number,
            **({"insFilter": school} if school else {}),
            "locFilter": "Aklan",
        }
    return subprocess.check_output(
        [
            "curl",
            "--disable",
            "--fail",
            "--silent",
            "--show-error",
            "--max-time",
            "40",
            "--retry",
            "2",
            "--retry-delay",
            "3",
            "--max-filesize",
            "2000000",
            REGISTRY + urlencode(params),
        ]
    ).decode("utf-8")


def field(source, pattern):
    match = re.search(pattern, source)
    if not match:
        raise ValueError("TESDA result format changed")
    return " ".join(html.unescape(match[1]).split())


def valid_phone(phone):
    # Keep TESDA's punctuation and local numbers, but reject truncated components.
    for part in phone.split("/"):
        value = part.strip()
        if not re.fullmatch(r"(?:\+63[ -]?)?[0-9(][0-9() -]*", value):
            return False
        digits = re.sub(r"\D", "", value)
        minimum, maximum = (11, 12) if value.startswith("+63") else (7, 11)
        if not minimum <= len(digits) <= maximum:
            return False
    return True


def parse_page(page, number, total, school):
    current = int(field(page, r"Page (\d+) of \d+"))
    pages = int(field(page, r"Page \d+ of (\d+)"))
    count = int(field(page, r"Showing (\d+) results?"))
    cards = page.split('<div class="directory-list mb-3">')[1:]
    if (
        current != number
        or not current <= pages <= 100
        or (total and total != pages)
        or not 1 <= count <= 30
        or (number < pages and count != 30)
        or count != len(cards)
        or count != page.count("<h4>")
        or "</html>" not in page
    ):
        raise ValueError(f"Incomplete or inconsistent TESDA page {number}")
    for key, expected in [
        ("SearchIns", school),
        ("SearchLoc", "Aklan"),
        ("SearchCourse", ""),
    ]:
        if field(page, rf'id="{key}"[^>]*value="([^"]*)"') != expected:
            raise ValueError("Unexpected TESDA search filters")
    rows = []
    for card in cards:
        name = field(card, r"<h4>([^<]*)</h4>")
        course = field(card, r"<span>([^<]*)</span>\s*<br")
        address = field(card, r'fa-map-marker"></span>([^<]*)</p>')
        phone = field(card, r'fa-phone"></span>([^<]*)</p>')
        if not re.search(r"\baklan\b", address, re.IGNORECASE):
            if re.search(r"\bKalaklan\b.*\bZambales\b", address, re.IGNORECASE):
                continue
            raise ValueError("Unrecognized province in TESDA results")
        towns = [t for t in TOWNS if re.search(rf"\b{t}\b", address, re.IGNORECASE)]
        if len(towns) != 1 or not valid_phone(phone) or len(phone) > 500:
            raise ValueError("Check TESDA municipality and contact fields")
        row = Listing(name, course, towns[0], address, phone)
        # These fields appear in CSV cells. A leading formula marker is unsafe.
        # International numbers are separately validated and escaped at export.
        if any(
            not v or v[0] in "=+-@" or len(v) > 500 for v in (name, course, address)
        ):
            raise ValueError("Empty or unsafe TESDA field")
        rows.append(row)
    return pages, rows, count


def collect(fetch, school=""):
    pages, rows, raw = parse_page(fetch(1, school), 1, None, school)
    for number in range(2, pages + 1):
        _, more, count = parse_page(fetch(number, school), number, pages, school)
        rows.extend(more)
        raw += count
    if not rows:
        raise ValueError("No Aklan listings returned")
    return rows, {
        "pages": pages,
        "raw": raw,
        "excluded": raw - len(rows),
        "duplicates": len(rows) - len(set(rows)),
    }
