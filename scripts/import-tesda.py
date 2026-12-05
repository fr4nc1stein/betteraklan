"""Convert saved, consecutively numbered TESDA Aklan result pages to JSON."""
import html
import json
import re
import sys
from pathlib import Path

data = Path(__file__).resolve().parents[1] / 'src/data'
towns = [m['name'] for m in json.loads((data / 'tourism/municipalities.json').read_text())]
folder = Path(sys.argv[1])


def field(card, pattern):
    value = re.search(pattern, card, re.S)
    if not value:
        raise ValueError(f'Unexpected registry format for {pattern}')
    return ' '.join(html.unescape(value[1]).split())


def read_page(number, total=None):
    page = (folder / f'{number}.html').read_text(encoding='utf-8')
    current, pages = map(int, re.search(r'Page (\d+) of (\d+)', page).groups())
    cards = page.split('<div class="directory-list mb-3">')[1:]
    if (current != number or pages != (total or pages) or not cards
            or len(cards) != page.count('<h4>') or (current < pages and len(cards) != 30)
            or 'locFilter=Aklan' not in page):
        raise ValueError(f'Check registry pagination on page {number}')
    for card in cards:
        name = field(card, r'<h4>(.*?)</h4>')
        course = field(card, r'<span>(.*?)</span>')
        address = field(card, r'fa-map-marker"></span>(.*?)</p>')
        phone = field(card, r'fa-phone"></span>(.*?)</p>')
        if not re.search(r'\baklan\b', address, re.I):
            print('Outside province:', name, course, address, file=sys.stderr)
            continue
        matches = [t for t in towns if re.search(rf'\b{t}\b', address, re.I)]
        if len(matches) != 1 or not name or not course:
            raise ValueError((name, course, address, matches))
        key = (name, matches[0], address, phone)
        courses = groups.setdefault(key, [])
        if course in courses:
            print('Repeated listing:', name, course, address, file=sys.stderr)
        else:
            courses.append(course)
    return pages


groups = {}
count = read_page(1)
for number in range(2, count + 1):
    read_page(number, count)
providers = {}
for (name, town, address, phone), courses in groups.items():
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    entry = providers.setdefault(name, dict(name=name, slug=slug, listings=[]))
    entry['listings'].append(dict(town=town, address=address, phone=phone, courses=sorted(courses)))
print(json.dumps(list(providers.values()), ensure_ascii=False, indent=2))
