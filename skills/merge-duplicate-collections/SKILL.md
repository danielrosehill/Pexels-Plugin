---
name: merge-duplicate-collections
description: Find duplicate or overlapping Pexels collections, merge their photos into one, and delete the leftovers. "clean up my collections".
---

# Merge duplicate collections

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. `pexels.collections()`. Group titles that match exactly, or differ only by spelling, plural, "the", word
   order or language variant ("Organisation" / "Organization", "Panoramas" / "Panoramics").
3. For each group, read `pexels.contents(id)` for every member and count shared photo IDs. Same title with no
   shared photos is still a duplicate; a narrow topic inside a broad one ("Jerusalem at night" in
   "Jerusalem") is not. For same-title pairs with nothing in common, look at a few thumbnails of each.
4. Pick the keeper: the one with more photos. Carry over a description only the other one has.
5. Show the list (keep, merge in, count, title after) and get one yes for the whole list. It ends in
   deletions, which cannot be undone.
6. With a workspace, run `export-collections` first unless today's export already has them. Per pair: `await pexels.merge(fromId, keepId)`. Continue only if `failed` and `missing` are both empty. Set
   the title and description with `pexels.edit(keepId, {...})`.
7. `await pexels.deleteCollection(fromId, "Exact title")`. The photos stay on the account and in the keeper.
   The old collection's link stops working.
8. Report each merge with its final count. Save the source IDs and their photo IDs in the report, so a
   merged-away collection can be rebuilt.

Collections can change while this runs, if the user is also in the phone app. Re-read a pair just before
merging it.

## Provenance

2026-12-27: full procedure run live. 15 merges, all verified with nothing missing, then 14 merged-away
collections deleted. A small merge takes about 5 seconds, a 35-photo one about 30, so run several as a
background job in the page and poll it.
