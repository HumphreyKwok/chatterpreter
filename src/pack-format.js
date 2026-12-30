// Shared by the build, extension popup and YouTube page. All downloaded terms are literal text.
(() => {
  const clean = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max &&
    s === s.trim() && !/[<>\p{Cc}\p{Cf}]/u.test(s);

  const validId = id => typeof id === 'string' && /^[a-z][a-z0-9-]{1,31}$/.test(id) && id !== 'general';
  const validName = name => clean(name, 24) && name.toLowerCase() !== 'general';
  const maxBytes = 1024 * 1024;

  function validateCatalogue(value) {
    if (value?.version !== 1 || Object.keys(value).sort().join() !== 'packs,version' ||
        !Array.isArray(value.packs) || value.packs.length > 3000) throw Error('Unsupported glossary catalogue');
    const ids = new Set();
    const names = new Set();
    for (const entry of value.packs) {
      if (!validId(entry?.id) || !validName(entry.name) || Object.keys(entry).sort().join() !== 'id,name,sha256' ||
          typeof entry.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.sha256) ||
          ids.has(entry.id) || names.has(entry.name.toLowerCase())) throw Error('Invalid or duplicate glossary');
      ids.add(entry.id);
      names.add(entry.name.toLowerCase());
    }
    return value.packs;
  }

  function validatePack(pack, file) {
    const fail = detail => { throw new Error(file + ' — ' + detail); };
    if (!pack || typeof pack !== 'object' || !validId(pack.id) || pack.id + '.json' !== file) fail('check the file name and id');
    if (!validName(pack.name) || typeof pack.game !== 'boolean' ||
        Object.keys(pack).sort().join() !== 'game,id,name,terms') fail('expected id, name, game and terms');
    if (!Array.isArray(pack.terms) || !pack.terms.length || pack.terms.length > 1500) fail('use 1 to 1500 terms');
    const seen = new Set();
    for (const [i, row] of pack.terms.entries()) {
      if (!Array.isArray(row) || ![3, 5].includes(row.length) || !clean(row[0], 160) ||
          !row.slice(1).some(Boolean) || !row.slice(1).every(v => v === null || clean(v, 100))) {
        fail('invalid term at row ' + (i + 1));
      }
      for (const spelling of row[0].split('|')) {
        const key = spelling.normalize('NFKC');
        if (!clean(key, 50) || !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(key)) fail('invalid Japanese term at row ' + (i + 1));
        if (seen.has(key)) fail('duplicate spelling ' + key);
        seen.add(key);
        if (seen.size > 5000) fail('too many spellings');
      }
    }
    // v1.0.0 rows shared one Traditional translation. Let Chrome handle missing Simplified entries.
    const terms = pack.terms.map(row => row.length === 3 ? [row[0], row[1], row[1], null, row[2]] : row);
    return { ...pack, terms };
  }

  globalThis.__chatTranslator ??= {};
  globalThis.__chatTranslator.packFormat = { maxBytes, validateCatalogue, validatePack };
})();
