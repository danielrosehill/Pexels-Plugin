---
name: organise-collections
description: Sort Pexels photos into collections: look at unsorted photos and assign each to fitting existing collections. "tidy my collections".
---

# Organise photos into collections

Looks at small copies of photos that are in no collection and files them where they belong.

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. Get `pexels.collections()`. Save it with today's date as the "before" record. Note duplicate titles.
3. Collect unsorted photos: `pexels.photos(page, {unsorted: true})`, page by page, newest first. Default to the
   newest 100 found unless the user gave a scope. `status` can narrow to `approved`, `rejected` or `pending`;
   leave it at `all`, since many contributors keep rejected photos in collections.
4. Make sheets of up to 16 small copies, labelled by ID:
   `${CLAUDE_PLUGIN_ROOT}/scripts/contact-sheet.sh sheet1.jpg <id>=<thumb> ...` (320 px, ImageMagick needed).
   View each sheet. Use tags and alt text as hints; what the picture shows decides.
5. Assign each photo to one to three existing collections where the fit is plain. For an unfamiliar title, look
   at a few of its photos first: `pexels.photos(1, {collection: id})`.
   - Unsure: leave it out and list it.
   - Three or more photos with no home: propose a new collection by name; create it only on a yes.
   - Never remove photos from collections or merge duplicates here. Point duplicates out.
6. `pexels.add(collectionId, [photoIds])`, one collection at a time. Keep a JSON list of what was added, so
   `pexels.remove` can undo it.
7. Report a table: collection, number added, photo IDs; then the unsure ones and any proposals.

## Provenance

Run live on a real account on 2026-12-27. Listing, unsorted filter, sheets and bulk add each run live. Full run on 100 unsorted photos: 80 ended up in collections, 20 left as unsure.
