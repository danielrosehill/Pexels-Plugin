# The in-page client

Every skill here uses `scripts/pexels-client.js`. Pexels' public API is read-only (search and
fetch), so the client calls the endpoints the website itself uses, from inside a signed-in
www.pexels.com tab. The browser attaches the session; no cookie or token is read out, saved or printed.

## Start (every skill)

1. Use a browser tool that can run page JavaScript in the user's signed-in Chrome (for example
   claude-in-chrome). Open a tab at `https://www.pexels.com/license/` (a light page with the header).
2. Signed in? The header has the user's avatar and no "Join" button. If signed out, open
   `https://www.pexels.com/login/`, ask the user to sign in, and wait. Never type credentials.
3. Read `${CLAUDE_PLUGIN_ROOT}/scripts/pexels-client.js` and run its whole text with the browser's
   JavaScript tool. It returns `loaded` (or `ready`). Uploading the file and calling `eval` does not
   work: the page's content security policy forbids it.
4. Run `await pexels.init()`. It opens the Upload page by soft navigation, so the site makes an API
   call the client can copy headers from, then returns the collection count. A full page load
   removes the client: repeat steps 3 and 4.

At the end, close the tab you opened.

## Calls

| Call | Does |
|---|---|
| `pexels.collections()` | All of the user's collections: id, title, description, private, count, path |
| `pexels.collection(id)` | One collection |
| `pexels.create(title)` | New collection, always public at first |
| `pexels.edit(id, {title, description, private})` | Change any of the three; the rest are kept |
| `pexels.add(id, [photoIds])`, `pexels.remove(id, [photoIds])` | Per-photo `ok` or `error` |
| `pexels.membership(photoId)` | IDs of the user's collections holding that photo |
| `pexels.photos(page, {status, unsorted, collection})` | 24 per page, newest first: id, status, tags, alt, collections, thumb |
| `pexels.contents(id)` | Every item in a collection |
| `pexels.merge(fromId, toId)` | Copy missing items across and check them; the source is left alone |
| `pexels.deleteCollection(id, "Exact title")` | Permanent; refuses if the title differs |
| `pexels.exportAll()`, `pexels.exportJob`, `pexels.saveExport()` | Full export; see `export-collections` |
| `pexels.picker()`, `pexels.upload(meta)`, `pexels.job` | Upload; see `upload-photos` |

Page JavaScript output is often cut at about 1,000 characters per string: return arrays of short
fields, not one long string, and avoid returning URLs with query strings.

## Workspace

If the user has a workspace (`workspace` in `config.json` in the folder that
`bash "${CLAUDE_PLUGIN_ROOT}/scripts/overlay-paths.sh" dir` prints), then:

- Read its `preferences.md` before organising, merging, suggesting or describing. Add a line when the user
  states a lasting preference.
- Use `collections.json` and `photos.json` to look things up without calling Pexels, if the export is recent
  enough for the job. Re-read live before changing anything.
- After changing collections, append one JSON line per change to `changes/<YYYY-MM>.jsonl` (`at`, `action`,
  `collection` id and title, `photos` ids, `before` for edits), then commit and push.
- Deleting collections needs an export from the same day that contains them.

Without one, everything still works; offer `create-workspace` before a big clean-up.

## Facts (observed 2026-12-27)

- IDs: a collection ID is the last part of its URL slug (`/collections/retail-display-whmxhrt/` is
  `whmxhrt`). A photo ID is the number in `/photo/<id>/`.
- After an edit, the collection's web page can keep showing the old title and privacy on reload. It
  is a cached page. Trust `pexels.collection(id)`.
- Photo status: `new`, then `approved` or `rejected` (`pre_approved` also seen). Review can finish in
  minutes. A `rejected` photo is still public: signed-out visitors see it in the contributor's gallery and
  at its own page, and it can sit in collections. Its page is marked `noindex` (approved ones are not), so
  search engines skip it. Assumed, not tested: it is also left out of Pexels' own search. The site shows
  no "rejected" label in the gallery, so explain this when reporting the status.
- **Tags, title and location cannot be changed after upload.** No write call in the site's code does
  it, and the site has no such screen ("Edit" opens Canva). Changing tags means deleting and
  uploading again, which loses views and downloads.
- Keep the pace built into the client. Run calls one after another.

## When it breaks

Errors name the call and status. On `CHANGED`, 401 or 404, stop, say which call failed, and do the
step in the page UI if the user wants it done now: bookmark icon on a photo page (Save to
Collection), pencil icon on a collection page (Edit Collection), `/upload/`.
