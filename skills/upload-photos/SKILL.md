---
name: upload-photos
description: Upload photos to Pexels, one or a batch, from local files, a Google Photos photo or a whole album, with tags. "share to Pexels".
---

# Upload photos to Pexels

## Inputs

Local files or a folder, or a Google Photos photo or album. Optional: tags, a target collection.

## Permission

Asking for an upload is the go-ahead. By using this skill the user confirms what Pexels asks of every
uploader: they created the photos, own the rights, and have consent from people and property owners
shown. Do not ask again. Upload only what the user pointed at.

## Steps

1. **Get the files into one staging folder.**
   - Local: copy them there. JPEG or PNG; convert HEIC to JPEG first.
   - Google Photos, a few photos: open the album in the signed-in Chrome, open each photo's page and
     press `Shift+D`. The original lands in Chrome's download folder. That may not be `~/Downloads`;
     read `download.default_directory` in the Chrome profile's `Preferences`.
   - Google Photos, a big album: use the `google-photos` plugin's `browser-actions` (Download all),
     then unzip into the staging folder.
   - Count the files against the album. An album page can list more items than its cover said a
     minute earlier, if photos are still syncing.
2. **Look at every photo** (small copies are enough:
   `${CLAUDE_PLUGIN_ROOT}/scripts/contact-sheet.sh sheet.jpg name=file.jpg ...`) and write 5 to 15 tags
   each: subject, setting, material, use. Tags cannot be changed later. The limit is 30.
3. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
4. `pexels.picker()` adds a file input labelled "Pexels agent files". Find it and fill it with the
   browser's file upload tool. Keep each batch under that tool's size limit (10 MB for claude-in-chrome);
   repeat steps 4 to 6 per batch.
   claude-in-chrome refuses a file with `~` in its name (phone edits like `IMG123~2.jpg`) with a misleading "not allowed
   to read" error (seen 2026-12-31): copy it to a plain name first.
5. `pexels.upload({"a.jpg": {tags: ["pegboard", "workshop"]}, ...})`, keyed by file name. It returns at
   once and works in the background.
6. Poll `pexels.job` until `done`. Every item should be `submitted` with an `id`. Retry only `failed`
   ones; re-sending a submitted file makes a duplicate.
7. If a collection was named, `pexels.add(collectionId, ids)`.
8. Check with `pexels.photos(1)` that the new IDs are listed, and report ID, status and
   `https://www.pexels.com/photo/<id>/`. If any are already `rejected`, say so.

## Limits

- 50 uploads per day per account; `/upload/` shows how many are left.
- Location and challenge entry are not covered by the client. Set them by hand in the `/upload/` form.
- Large videos are untested.

## Provenance

Run live on a real account on 2026-12-27. Batch of two JPEGs through the client; one through the page form; Google Photos by Shift+D. Untested: videos, PNG, Download all.
