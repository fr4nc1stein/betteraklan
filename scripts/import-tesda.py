"""Convert saved, consecutively numbered TESDA pages without modifying the site."""

import json
import sys
from pathlib import Path

from refresh_tesda import pack
from tesda_registry import collect

folder = Path(sys.argv[1])
rows, stats = collect(
    lambda number, _: (folder / f"{number}.html").read_text(encoding="utf-8")
)
print(stats, file=sys.stderr)
print(json.dumps(pack(rows), ensure_ascii=False, indent=2))
