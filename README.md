# Pexels

Agent skills for running a Pexels contributor account. Pexels' public API is read-only, so these work
through your own signed-in browser tab.

| Skill | Does |
|---|---|
| `upload-photos` | Upload one photo or a batch, with tags, from local files, a Google Photos photo or an album |
| `create-collection` | New collection with description, privacy and first photos |
| `add-to-collection` | Add photos to a collection, or remove them |
| `edit-collection` | Rename, describe, make private or public, delete |
| `organise-collections` | Look at unsorted photos and file them into the collections they fit |
| `suggest-collections` | Spot recurring subjects with no collection yet, and create the ones you approve |
| `merge-duplicate-collections` | Find duplicate collections, merge their photos, delete the leftovers |
| `describe-collections` | Write descriptions for collections that have none |
| `create-workspace` | Private repo for exports, change history and your preferences |
| `export-collections` | Export every collection and photo record to the workspace |

## Needs

- Chrome signed in to Pexels, and a browser tool that can run page JavaScript and fill file inputs
  (for example Claude in Chrome).
- `curl` and ImageMagick for thumbnail sheets.
- Optional: the `google-photos` plugin, for downloading big albums.

## Your data

The workspace is a separate private repository of yours. The plugin only stores its path, in `config.json` in
its data folder (`scripts/overlay-paths.sh dir` prints where).

## Good to know

- Asking for an upload counts as confirming Pexels' upload terms for those photos: you made them, own the
  rights, and have the consent needed. The agent does not ask again.
- Pexels has no way to change tags after upload, so the upload skill writes them carefully first time.
- The client uses the website's own internal calls, which Pexels can change without notice. Check their
  terms for your own use. Details: [`references/client.md`](references/client.md).

## Install

```
/plugin install pexels --marketplace danielrosehill/Claude-Code-Plugins
```

MIT licence.
