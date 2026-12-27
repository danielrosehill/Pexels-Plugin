---
name: export-collections
description: Export all Pexels collections and photos to the workspace as JSON, CSV and a readable list; a backup before any clean-up.
---

# Export collections

1. Find the workspace: `workspace` in `config.json` in the folder printed by
   `bash "${CLAUDE_PLUGIN_ROOT}/scripts/overlay-paths.sh" dir`. None: run `create-workspace` first.
2. Load the client: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
3. `pexels.exportAll()`, then poll `pexels.exportJob` (`stage`, `at`, `done`, `error`). About 2,800 photos
   and 130 collections is roughly 250 calls, a few minutes. Do not return `data` through the tool; it is too big.
4. `pexels.saveExport()` puts `pexels-export.json` in Chrome's download folder (for its location, see
   `upload-photos` step 1).
5. `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/workspace-import.py" <file> <workspace>`. It refuses an empty
   export and prints a summary. Then remove the downloaded file.
6. Commit and push the workspace, and report the summary.

Run this before merging or deleting. To rebuild a deleted collection, take its `title`, `description` and
`items` from a snapshot and use `create-collection`; it gets a new link.
