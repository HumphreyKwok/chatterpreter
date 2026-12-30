// Runs only in the popup. Neither a page event nor a catalogue entry can supply a URL.
(() => {
  const { packs, packFormat, preview } = globalThis.__chatTranslator;
  const { maxBytes, validateCatalogue, validatePack } = packFormat;
  const root = 'https://raw.githubusercontent.com/HumphreyKwok/chatterpreter/main/';
  const day = 24 * 60 * 60 * 1000;
  const local = chrome.storage.local;
  let entries = [];
  let downloads = [];
  let checked = 0;

  async function read(path, digest) {
    const response = await fetch(root + path, {
      credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    if (!response.ok || !response.body) throw Error('Glossary unavailable');
    const reader = response.body.getReader();
    const bytes = new Uint8Array(maxBytes);
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > maxBytes) {
        await reader.cancel();
        throw Error('Glossary too large');
      }
      bytes.set(value, size);
      size += value.length;
    }
    const data = bytes.subarray(0, size);
    if (digest) {
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
      const hex = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
      if (hex !== digest) throw Error('Glossary version mismatch');
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data));
  }

  async function load() {
    if (preview) return;
    const saved = await local.get(['catalogue', 'downloads', 'checked']);
    checked = saved.checked || 0;
    if (Array.isArray(saved.downloads)) downloads = saved.downloads;
    if (saved.catalogue) {
      try {
        entries = validateCatalogue(saved.catalogue);
      } catch { /* An incompatible cache is replaced on the next check. */ }
    }
  }

  function menu() {
    const all = new Map(packs.map(p => [p.id, p.name]));
    for (const { pack } of downloads) all.set(pack.id, pack.name);
    for (const { id, name } of entries) all.set(id, name);
    return Array.from(all, ([id, name]) => ({ id, name }));
  }

  async function refresh(force = false) {
    const now = Date.now();
    if (preview || (!force && checked <= now && now - checked < day)) return false;
    // Count a failed or interrupted attempt too. Manual refresh remains available.
    await local.set({ checked: now });
    checked = now;
    const catalogue = await read('catalogue.json');
    const next = validateCatalogue(catalogue);
    await local.set({ catalogue });
    entries = next;
    return true;
  }

  // Keep recently downloaded packs within 4 MiB, leaving space for settings and the catalogue.
  function remember(item) {
    const encoder = new TextEncoder();
    const next = [item, ...downloads.filter(d => d.pack.id !== item.pack.id)];
    let total = 0;
    return next.filter(d => {
      total += encoder.encode(JSON.stringify(d)).length + 1;
      return total <= 4 * maxBytes;
    });
  }

  async function select(id) {
    if (id === 'general') return {};
    const bundled = packs.find(p => p.id === id);
    const cached = downloads.find(d => d.pack.id === id);
    const entry = entries.find(p => p.id === id);
    if (entry && entry.sha256 === bundled?.sha256) return {};
    if (!entry || entry.sha256 === cached?.sha256) {
      if (cached) return { pack: cached.pack };
      if (bundled) return {};
      throw Error('Unknown glossary');
    }
    try {
      const value = await read('packs/' + entry.id + '.json', entry.sha256);
      const pack = validatePack(value, entry.id + '.json');
      if (pack.name !== entry.name) throw Error('Glossary name mismatch');
      return { pack, downloads: remember({ pack, sha256: entry.sha256 }) };
    } catch (error) {
      if (!cached && !bundled) throw error;
      return { pack: cached?.pack, stale: true };
    }
  }

  function saved(items) {
    downloads = items;
  }

  globalThis.__chatTranslator.catalogue = { load, menu, refresh, select, saved };
})();
