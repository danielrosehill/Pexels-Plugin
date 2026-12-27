---
name: describe-collections
description: Write and save descriptions for Pexels collections that have none, based on what their photos show.
---

# Describe collections

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. `const todo = (await pexels.collections()).filter(c => !c.description)`. Default to all of them, in groups
   of 10.
3. For each, get `pexels.photos(1, {collection: id})` and view up to 12 thumbnails with
   `${CLAUDE_PLUGIN_ROOT}/scripts/contact-sheet.sh`, plus tags and alt text.
4. Write one or two plain sentences: what is shown, and where if the photos or title make it certain. No
   guesses about places, people or dates, no keyword lists, no sales talk. Match the tone and language of
   descriptions the user already wrote.
5. `await pexels.edit(id, {description})`. Never touch a collection that already has a description unless asked.
6. Check the returned value, and report a table of title and new description. The previous value was empty,
   so `{description: ""}` undoes it.

## Provenance

Run live on a real account on 2026-12-27. Finding undescribed collections, reading their photos and saving a description each run live; no bulk run yet.
