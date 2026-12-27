---
name: suggest-collections
description: Suggest new Pexels collections by spotting recurring subjects in photos not yet grouped together, then create the approved ones.
---

# Suggest new collections

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. Get `pexels.collections()`, so nothing already covered is suggested.
3. Gather photos: the newest 100 with `pexels.photos(page, {unsorted: true})` by default. For recurring subjects
   hidden inside broad collections, drop `unsorted` and include sorted photos too.
4. View labelled sheets of up to 16 (`${CLAUDE_PLUGIN_ROOT}/scripts/contact-sheet.sh sheet.jpg <id>=<thumb> ...`).
   Note a specific subject for each photo: "calipers", not "tools".
5. Group by subject. Suggest a collection when at least three photos share it and no existing collection
   covers it. If one nearly does, suggest adding to that one, or renaming it.
6. Show a table: suggested title in the user's own title style, photo count, IDs, and near-miss existing
   collections. Wait for the user's picks.
7. For each pick: `const c = await pexels.create("Title")`, `pexels.edit(c.id, {description})`,
   `pexels.add(c.id, [ids])`. Then search older photos for more that fit, by tags and alt text first.
8. Report each collection's count and link.

`organise-collections` files photos into collections that exist; this skill finds the ones that are missing.

## Provenance

2026-12-27: steps 1 to 5 run live on 100 unsorted photos. The create, edit and add calls are the ones
confirmed in `create-collection`.
