---
name: edit-collection
description: Rename a Pexels collection, change its description, make it private or public, or delete it.
---

# Edit a collection

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. Find it by title in `pexels.collections()`.
3. `await pexels.edit(id, {title, description, private})` with only the fields that change. It returns the saved
   values: check those, not the web page, which can show the old version for a while. A new title changes
   the slug; the old link still opened when checked.
4. **Delete** only when asked, and confirm the title and photo count first: it cannot be undone. Use the
   page: `path` → pencil icon → "Delete". The photos stay on the account.

## Provenance

Run live on a real account on 2026-12-27. Rename, description and privacy confirmed by reading back. Delete button seen, not pressed.
