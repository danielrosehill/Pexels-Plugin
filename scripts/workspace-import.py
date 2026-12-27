#!/usr/bin/env python3
"""workspace-import.py EXPORT.json WORKSPACE : file a pexels export into the workspace repo.

Writes exports/<date-time>.json (snapshot), and refreshes collections.json, collections.csv, photos.json
and COLLECTIONS.md (always the latest state). Prints a JSON summary."""
import csv, json, sys
from pathlib import Path

src, ws = Path(sys.argv[1]), Path(sys.argv[2])
if not (ws / "pexels-workspace.json").exists():
    sys.exit(f"{ws} is not a Pexels workspace (no pexels-workspace.json)")
data = json.loads(src.read_text())
cols, photos = data["collections"], data["photos"]
if not cols or not photos:
    sys.exit("export is empty: nothing written")
stamp = data["exported_at"][:16].replace(":", "")
(ws / "exports").mkdir(exist_ok=True)
(ws / "exports" / f"{stamp}.json").write_text(json.dumps(data, ensure_ascii=False))
cols = sorted(cols, key=lambda c: c["title"].strip().lower())
dump = lambda name, v: (ws / name).write_text(json.dumps(v, ensure_ascii=False, indent=1) + "\n")
dump("collections.json", {"exported_at": data["exported_at"], "collections": cols})
dump("photos.json", {"exported_at": data["exported_at"], "photos": photos})
with (ws / "collections.csv").open("w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["id", "title", "photos", "private", "description", "url"])
    for c in cols:
        w.writerow([c["id"], c["title"], c["count"], c["private"], c["description"] or "", "https://www.pexels.com" + c["path"]])
esc = lambda s: (s or "").replace("|", "\\|").replace("\n", " ")
rows = [f"| [{esc(c['title'])}](https://www.pexels.com{c['path']}) | {c['count']} | {'private' if c['private'] else ''} | {esc(c['description'])} |" for c in cols]
(ws / "COLLECTIONS.md").write_text(f"# Collections\n\nGenerated from the export of {data['exported_at'][:16].replace('T', ' ')} UTC. Do not edit.\n\n| Title | Photos | | Description |\n|---|---|---|---|\n" + "\n".join(rows) + "\n")
print(json.dumps({"collections": len(cols), "without_description": sum(not c["description"] for c in cols),
                  "photos": len(photos), "unsorted": sum(not p["collections"] for p in photos),
                  "count_mismatch": [c["title"] for c in cols if len(c["items"]) != c["count"]],
                  "snapshot": f"exports/{stamp}.json"}, ensure_ascii=False))
