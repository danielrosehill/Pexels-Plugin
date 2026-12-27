---
name: add-to-collection
description: Add photos to a Pexels collection, or remove them, by photo ID, URL, recent uploads or description.
---

# Add photos to a collection, or remove them

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. Find the collection by title in `pexels.collections()`. If two match (duplicate titles are allowed), pick
   by count and description, and say which.
3. Find the photos: the number in a photo URL, "my last N uploads" from `pexels.photos(1)`, or for a
   description, page through `pexels.photos(n)` and match tags and alt text, then look at thumbnails with
   `${CLAUDE_PLUGIN_ROOT}/scripts/contact-sheet.sh`.
4. `pexels.add(id, [photoIds])` or `pexels.remove(id, [photoIds])`. Removing leaves the photo itself alone.
5. Check every result is `ok` and the count in `pexels.collection(id)` moved as expected.

## Provenance

Run live on a real account on 2026-12-27. Add and remove confirmed by count.
