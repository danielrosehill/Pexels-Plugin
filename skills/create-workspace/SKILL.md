---
name: create-workspace
description: Create a private Pexels workspace repo for collection exports, change history and preferences, and link the plugin to it.
---

# Create a Pexels workspace

A private repository the other skills read from and write to.

1. Already linked? `config.json` in the data folder has `workspace` (see "Data storage"). If that folder
   exists, use it and stop.
2. Pick the folder: where the user keeps repositories, named `Pexels-Workspace` unless they say otherwise. If
   they already have one on another machine, clone it there first; the next step only adds what is missing.
3. `bash "${CLAUDE_PLUGIN_ROOT}/scripts/new-workspace.sh" <folder>`
4. If it has no remote: `git init -b main`, commit, then
   `gh repo create <owner>/Pexels-Workspace --private --source=. --push`. Check with
   `gh repo view --json visibility` that it is private.
5. Run `export-collections` for the first snapshot.

## Data storage

The workspace path is kept in `config.json` in the plugin's data folder, which
`bash "${CLAUDE_PLUGIN_ROOT}/scripts/overlay-paths.sh" dir` prints. Everything else lives in the workspace.
