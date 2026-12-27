// In-page Pexels client. Run in a signed-in www.pexels.com tab; the browser supplies the session.
// It learns the site's request headers from a call the page makes itself; nothing is hardcoded or returned.
(() => {
  if (window.pexels) return 'ready';
  const nativeFetch = window.fetch, sleep = ms => new Promise(r => setTimeout(r, ms));
  let headers = null;
  window.fetch = function (i, o) {
    const u = (i && i.url) || String(i);
    if (/\/api\/v\d/.test(u)) {
      const h = {};
      new Headers((o && o.headers) || (i instanceof Request ? i.headers : {})).forEach((v, k) => { if (v) h[k] = v; });
      if (h['pexels-client-id']) headers = h;
    }
    return nativeFetch.apply(this, arguments);
  };
  const call = async (method, path, body) => {
    if (!headers) throw new Error('call pexels.init() first');
    const r = await nativeFetch('/en-us/api' + path, { method, headers, credentials: 'include', body: body && JSON.stringify(body) });
    const t = await r.text();
    let j = null; try { j = JSON.parse(t); } catch (e) {}
    if (!r.ok) throw new Error(`${method} ${path.split('?')[0]}: ${r.status} ${(j && j.error_messages || []).join('; ')}`);
    return j;
  };
  const slim = c => { const a = c.attributes; return { id: c.id, title: a.title, description: a.description, private: a.private, count: a.collection_media_count, path: `/collections/${a.slug}/` }; };
  const members = (method, id, ids) => (async () => {
    const out = [];
    for (const p of ids) {
      try { await call(method, `/v2/collections/${id}/photos?photo_id=${p}`); out.push({ id: p, ok: true }); }
      catch (e) { out.push({ id: p, ok: false, error: e.message }); }
      await sleep(300);
    }
    return out;
  })();
  const pexels = window.pexels = {
    job: null,
    async init() {
      for (let n = 0; n < 40 && !headers; n++) {
        if (n === 0) document.querySelector('a[href="/upload/"]')?.click(); // soft navigation: makes the page call its API
        await sleep(250);
      }
      if (!headers) throw new Error('CHANGED: no API call seen after opening Upload');
      return (await call('GET', '/v2/me/collections?page=1')).pagination;
    },
    async collections() {
      const out = []; let page = 1, total = 1;
      do { const j = await call('GET', `/v2/me/collections?page=${page}`); out.push(...j.data.map(slim)); total = j.pagination.total_pages; await sleep(200); } while (++page <= total);
      return out;
    },
    async collection(id) { return slim((await call('GET', `/v2/collections/${id}`)).data); },
    async create(title) { return slim((await call('POST', `/v2/collections?title=${encodeURIComponent(title)}`)).data); },
    async edit(id, changes) { // title, description, private; unspecified fields keep their value
      const c = await pexels.collection(id);
      await call('PATCH', `/v2/collections/${id}`, { title: c.title, description: c.description, private: c.private, ...changes });
      return pexels.collection(id);
    },
    async membership(photoId) { return (await call('GET', `/v2/me/collections/medium/${photoId}`)).data; },
    add: (id, photoIds) => members('POST', id, photoIds),
    remove: (id, photoIds) => members('DELETE', id, photoIds),
    // status: 'all' | 'approved' | 'rejected' | 'pending'. One page of up to 24 of the user's own items, newest first.
    async photos(page = 1, { status = 'all', unsorted = false, collection = null } = {}) {
      const f = status === 'approved' || status === 'rejected' ? `&${status}=true` : '';
      const path = collection ? `/v3/collections/${collection}/media?page=${page}&per_page=24` : `/v3/me/media?page=${page}&per_page=24${f}`;
      const j = await call('GET', path);
      const items = j.data.map(d => ({ type: d.type, ...d.attributes }))
        .filter(x => !(unsorted && (x.collection_ids || []).length) && !(status === 'pending' && ['approved', 'rejected'].includes(x.status)))
        .map(x => ({ id: Number(x.id), type: x.type, status: x.status, tags: (x.tags || []).map(t => t.name || t), alt: x.alt || x.title || null, collections: x.collection_ids || [], thumb: ((x.image && x.image.small) || (x.video && x.video.thumbnail && (x.video.thumbnail.small || x.video.thumbnail)) || '').toString().split('?')[0] }));
      return { page, pages: j.pagination && j.pagination.total_pages, total: j.pagination && j.pagination.total_results, items };
    },
    async contents(id) { // every item in a collection
      const out = []; let page = 1, pages = 1;
      do { const r = await pexels.photos(page, { collection: id }); out.push(...r.items); pages = r.pages || 1; await sleep(200); } while (++page <= pages);
      return out;
    },
    async merge(fromId, toId) { // copies what is missing into toId; fromId is left untouched
      const have = new Set((await pexels.contents(toId)).map(x => x.id)), from = (await pexels.contents(fromId)).map(x => x.id);
      const added = await members('POST', toId, from.filter(i => !have.has(i)));
      const now = new Set((await pexels.contents(toId)).map(x => x.id));
      return { source: from.length, added: added.filter(x => x.ok).map(x => x.id), failed: added.filter(x => !x.ok), missing: from.filter(i => !now.has(i)) };
    },
    exportAll() { // collections, all own items and membership; runs in background, poll pexels.exportJob, then saveExport()
      const X = pexels.exportJob = { done: false, stage: 'collections', error: null, data: null };
      (async () => {
        const collections = await pexels.collections(), photos = []; let page = 1, pages = 1;
        X.stage = 'photos';
        do { const r = await pexels.photos(page); photos.push(...r.items); pages = r.pages; X.at = `${page}/${pages}`; await sleep(200); } while (++page <= pages);
        X.stage = 'membership'; const by = {};
        for (const x of photos) for (const c of x.collections) (by[c] = by[c] || new Set()).add(x.id);
        for (const c of collections) { // re-read only where the count disagrees (other people's photos, changes mid-run)
          c.items = [...(by[c.id] || [])];
          if (c.items.length !== c.count) c.items = (await pexels.contents(c.id)).map(x => x.id);
        }
        X.data = { exported_at: new Date().toISOString(), collections, photos }; X.stage = 'finished';
      })().catch(e => { X.error = e.message; }).finally(() => { X.done = true; });
      return 'started';
    },
    saveExport(name = 'pexels-export.json') { // saves to Chrome's download folder
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(pexels.exportJob.data)], { type: 'application/json' }));
      a.download = name; document.body.append(a); a.click(); a.remove(); return name;
    },
    async deleteCollection(id, title) { // cannot be undone; the exact current title must be passed
      const c = await pexels.collection(id);
      if (c.title !== title) throw new Error(`title is "${c.title}", not "${title}": nothing deleted`);
      await call('DELETE', `/v2/collections/${id}`); return { deleted: c };
    },
    picker() { // file input the agent fills with its upload tool
      document.getElementById('pexels-agent-files')?.remove();
      const i = Object.assign(document.createElement('input'), { type: 'file', multiple: true, id: 'pexels-agent-files' });
      i.setAttribute('aria-label', 'Pexels agent files'); i.style.cssText = 'position:fixed;top:0;left:0;z-index:99999';
      document.body.append(i); return 'ready';
    },
    upload(meta = {}) { // meta: {"file.jpg": {tags: [...]}}; runs in background, poll pexels.job
      const files = [...document.getElementById('pexels-agent-files').files];
      const job = pexels.job = { done: false, total: files.length, items: [], error: null };
      (async () => {
        const media = [];
        for (const f of files) {
          const item = { file: f.name, status: 'uploading' }; job.items.push(item);
          try {
            const bmp = await createImageBitmap(f);
            const [slot] = await call('POST', '/v2/uploads/url', { file_types: [f.type.split('/')[1]] });
            const form = new FormData();
            Object.entries(slot.fields).forEach(([k, v]) => form.append(k, v)); form.append('file', f);
            const r = await nativeFetch(slot.upload_url, { method: 'POST', body: form });
            if (!r.ok) throw new Error(`storage ${r.status}`);
            item.id = slot.medium_id; item.status = 'uploaded';
            media.push({ id: slot.medium_id, tags: (meta[f.name] || {}).tags || [], width: bmp.width, height: bmp.height });
          } catch (e) { item.status = 'failed'; item.error = e.message; }
          await sleep(500);
        }
        if (media.length) { await call('POST', '/v3/uploads/success', { media }); job.items.forEach(i => { if (i.status === 'uploaded') i.status = 'submitted'; }); }
      })().catch(e => { job.error = e.message; }).finally(() => { job.done = true; });
      return `started ${files.length}`;
    },
  };
  return 'loaded';
})();
