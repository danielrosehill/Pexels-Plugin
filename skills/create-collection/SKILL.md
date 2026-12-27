---
name: create-collection
description: Create a new Pexels collection, with a description and privacy setting, and optionally put photos in it.
---

# Create a collection

1. Load the client first: follow "Start" in `${CLAUDE_PLUGIN_ROOT}/references/client.md`.
2. `pexels.collections()`: if a collection with that title or an obvious near-duplicate exists, use it and
   say so. Pexels allows duplicate titles.
3. `const c = await pexels.create("Title")`. New collections are public.
4. `await pexels.edit(c.id, {description: "...", private: false})`. Write a one or two sentence description
   if the user gave none. Set `private: true` only if asked.
5. `await pexels.add(c.id, [photoIds])` if there are photos.
6. Report the title, count and `https://www.pexels.com` + `path` from `pexels.collection(c.id)`.

## Provenance

Run live on a real account on 2026-12-27. Create, edit and add all confirmed by reading the collection back.
