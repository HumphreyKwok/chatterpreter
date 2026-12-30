const test = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync, readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const { runInNewContext } = require('node:vm');
const sample = { id: 'sakura-miko', name: 'Sakura Miko', game: false, terms: [['みこち', null, null, null, 'Mikochi']] };
const entryFor = pack => ({ id: pack.id, name: pack.name, sha256: hash(JSON.stringify(pack)) });
const root = 'https://raw.githubusercontent.com/HumphreyKwok/chatterpreter/main/';

function client(storage, serve) {
  const calls = [];
  const context = {
    navigator: { language: 'en' }, crypto, TextDecoder, TextEncoder, AbortSignal,
    chrome: { storage: { local: {
      get: async () => structuredClone(storage),
      set: async data => Object.assign(storage, structuredClone(data)),
    } } },
    fetch: async (url, options) => {
      calls.push(url);
      assert.equal(options.credentials, 'omit');
      assert.equal(options.referrerPolicy, 'no-referrer');
      assert.equal(options.redirect, 'error');
      const result = await serve(url);
      return result instanceof Response ? result : Response.json(result);
    },
  };
  for (const file of ['settings', 'topics', 'pack-format', 'catalogue']) {
    runInNewContext(readFileSync(join(__dirname, '../src/' + file + '.js'), 'utf8'), context);
  }
  return { ...context.__chatTranslator, calls, context };
}

test('daily discovery fetches only metadata, selection is cached and refresh picks up new data', async () => {
  const storage = {};
  let pack = sample;
  const serve = url => url.endsWith('catalogue.json') ? { version: 1, packs: [entryFor(pack)] } : pack;
  const { catalogue, calls, settings } = client(storage, serve);
  await catalogue.load();
  await catalogue.refresh();
  assert.ok(catalogue.menu().some(p => p.name === 'Sakura Miko'));
  await catalogue.select('general');
  await catalogue.select('photography');
  assert.deepEqual(calls, [root + 'catalogue.json']);
  const choice = await catalogue.select(sample.id);
  assert.deepEqual(structuredClone(choice.pack), sample);
  await settings.save({ enabled: true, target: 'en', topic: sample.id, pack: choice.pack }, choice.downloads);
  assert.deepEqual(calls, [root + 'catalogue.json', root + 'packs/sakura-miko.json']);
  const reopened = client(storage, serve);
  await reopened.catalogue.load();
  await reopened.catalogue.refresh();
  assert.equal((await reopened.settings.load()).topic, sample.id);
  assert.equal((await reopened.catalogue.select(sample.id)).pack.name, sample.name);
  assert.deepEqual(reopened.calls, []);
  pack = { ...sample, terms: [['みこち', null, null, null, 'Miko']] };
  await reopened.catalogue.refresh(true);
  const changed = await reopened.catalogue.select(sample.id);
  assert.equal(changed.pack.terms[0][4], 'Miko');
  assert.deepEqual(reopened.calls, calls);
});

test('invalid, mismatched, oversized and unavailable downloads never replace good data', async () => {
  let body = sample;
  let entry = entryFor(sample);
  let offline = false;
  const storage = {};
  const { catalogue, settings, calls } = client(storage, url => {
    if (offline) throw Error('offline');
    return url.endsWith('catalogue.json') ? { version: 1, packs: [entry] } : body;
  });
  await catalogue.load();
  await catalogue.refresh();
  await assert.rejects(catalogue.select('../other'));
  assert.equal(calls.length, 1);
  for (const bad of [{ ...sample, name: 'wrong' }, new Response('x'.repeat(1048577)), new Response('', { status: 404 })]) {
    body = bad;
    await assert.rejects(catalogue.select(sample.id));
  }
  body = sample;
  const choice = await catalogue.select(sample.id);
  await settings.save({ enabled: true, target: 'en', topic: sample.id, pack: choice.pack }, choice.downloads);
  catalogue.saved(choice.downloads);
  body = { ...sample, terms: [['みこち', '<tag>', null]] };
  entry = entryFor(body);
  await catalogue.refresh(true);
  const previous = await catalogue.select(sample.id);
  assert.ok(previous.stale);
  assert.deepEqual(structuredClone(previous.pack), sample);
  entry = { ...entry, name: '' };
  await assert.rejects(catalogue.refresh(true));
  assert.equal(catalogue.menu().find(p => p.id === sample.id).name, sample.name);
  offline = true;
  await assert.rejects(catalogue.refresh(true));
  assert.deepEqual(structuredClone((await catalogue.select(sample.id)).pack), sample);
});

test('an unavailable server does not get a request every time the popup reopens', async () => {
  const storage = {};
  const offline = () => { throw Error('offline'); };
  const first = client(storage, offline);
  await first.catalogue.load();
  await assert.rejects(first.catalogue.refresh());
  const second = client(storage, offline);
  await second.catalogue.load();
  assert.equal(await second.catalogue.refresh(), false);
  assert.equal(second.calls.length, 0);
  await assert.rejects(second.catalogue.refresh(true));
  assert.equal(second.calls.length, 1);
});

test('the public catalogue covers every submitted JSON file with its own digest', () => {
  const dir = join(__dirname, '../packs');
  const entries = readdirSync(dir).filter(file => file.endsWith('.json')).sort().map(file => {
    const bytes = readFileSync(join(dir, file));
    const { id, name } = JSON.parse(bytes);
    return { id, name, sha256: hash(bytes) };
  });
  assert.deepEqual(require('../catalogue.json'), { version: 1, packs: entries });
});

test('the catalogue rejects bad IDs, extra instructions, duplicate names and incompatible data', async () => {
  const { validateCatalogue, validatePack } = await import('../scripts/packs.mjs');
  const entry = { id: 'sakura-miko', name: 'Sakura Miko', sha256: hash('data') };
  const check = (...packs) => validateCatalogue({ version: 1, packs });
  assert.deepEqual(check(entry), [entry]);
  for (const id of ['general', '../test', 'aa?b', ['test'], null]) {
    assert.throws(() => check({ ...entry, id }));
  }
  assert.throws(() => check({ ...entry, url: 'https://example.org' }));
  assert.throws(() => check({ ...entry, sha256: 'bad' }));
  assert.throws(() => check(entry, { ...entry, name: 'Other' }));
  assert.throws(() => check(entry, { ...entry, id: 'other', name: 'SAKURA MIKO' }));
  assert.throws(() => check({ ...entry, name: 'General' }));
  assert.throws(() => validateCatalogue({ version: 2, packs: [entry] }));
  const pack = { id: entry.id, name: entry.name, game: false, terms: [['みこち', null, null, null, 'Mikochi']] };
  assert.throws(() => validatePack({ ...pack, script: 'extra' }, 'sakura-miko.json'));
  assert.throws(() => validatePack({ ...pack, terms: [['みこち', '<b>', null]] }, 'sakura-miko.json'));
});
