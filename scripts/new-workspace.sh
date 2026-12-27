#!/usr/bin/env bash
# new-workspace.sh DIR : scaffold a Pexels workspace in DIR and record it as this plugin's workspace. Never overwrites.
set -euo pipefail
dir=$(realpath -m "$1"); here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
mkdir -p "$dir/exports" "$dir/changes"
put() { [ -e "$dir/$1" ] || cat > "$dir/$1"; }
put pexels-workspace.json <<< '{"kind": "pexels-workspace", "version": 1}'
put README.md <<'T'
# Pexels Workspace

Working files for managing a Pexels account with the `pexels` agent plugin
(https://github.com/danielrosehill/Pexels-Plugin). Keep this repository private.

| Path | Holds |
|---|---|
| `COLLECTIONS.md`, `collections.csv`, `collections.json` | Every collection at the last export (generated) |
| `photos.json` | Every photo: status, tags, collections (generated) |
| `exports/` | Dated full snapshots; what a deleted collection is rebuilt from |
| `changes/` | One JSON line per change to collections, by month |
| `preferences.md` | How the owner wants collections kept. Read before organising, merging or suggesting |
T
put preferences.md <<'T'
# Collection preferences

One rule per line. The agent adds a line when the owner states a lasting preference.
T
touch "$dir/exports/.gitkeep" "$dir/changes/.gitkeep"
data=$(CLAUDE_PLUGIN_DATA="${CLAUDE_PLUGIN_DATA:-}" bash "$here/overlay-paths.sh" dir); mkdir -p "$data"
python3 - "$data/config.json" "$dir" <<'P'
import json, pathlib, sys
p = pathlib.Path(sys.argv[1]); c = json.loads(p.read_text()) if p.exists() else {}
c["workspace"] = sys.argv[2]; p.write_text(json.dumps(c, indent=2) + "\n"); print(f"workspace: {sys.argv[2]}\nconfig: {p}")
P
