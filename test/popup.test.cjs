const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const manifest = require('../manifest.json');
const read = file => readFileSync(require.resolve('../' + file), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));

test('the action opens the popup without requesting access to other sites or tab details', () => {
  assert.equal(manifest.action.default_popup, 'src/popup.html');
  assert.match(read(manifest.action.default_popup), /role="switch"/);
  assert.deepEqual(manifest.permissions.toSorted(), ['offscreen', 'storage']);
  assert.equal(manifest.host_permissions, undefined);
  // Chromium can deduplicate the same script path across the two execution worlds.
  const scripts = manifest.content_scripts.flatMap(entry => entry.js);
  assert.equal(new Set(scripts).size, scripts.length);
  for (const script of manifest.content_scripts) {
    assert.deepEqual(script.matches, ['https://www.youtube.com/live_chat*']);
    assert.equal(script.all_frames, true);
  }
});

function chat({ saved, legacy = {}, language = 'en-US' } = {}) {
  const document = new EventTarget();
  const updates = [];
  const writes = [];
  const local = {
    get: async () => ({ settings: saved }),
    set: async value => { writes.push(structuredClone(value)); },
    onChanged: { addListener(fn) { local.change = fn; } },
  };
  const runtime = { id: 'test', onMessage: { addListener(fn) { runtime.listen = fn; } } };
  const context = {
    document, CustomEvent, navigator: { language }, console,
    localStorage: { getItem: name => legacy[name] },
    chrome: { storage: { local }, runtime },
  };
  document.addEventListener('chatterpreter:settings', e => updates.push(JSON.parse(e.detail)));
  const isolated = manifest.content_scripts.find(s => s.world === 'ISOLATED');
  for (const file of isolated.js.filter(path => path !== 'src/theme.js')) {
    runInNewContext(read(file), context);
  }
  return { document, updates, writes, local, runtime };
}

test('a new chat starts off and accepts language and glossary changes from the popup', async () => {
  const { updates, local, document } = chat({ language: 'zh-HK' });
  await tick();
  assert.deepEqual(updates, [{ enabled: false, target: 'zh-HK', topic: 'general' }]);
  const next = { enabled: true, target: 'en', topic: 'photography' };
  local.change({ settings: { newValue: next } });
  assert.deepEqual(updates.at(-1), next);
  document.dispatchEvent(new Event('chatterpreter:ready'));
  assert.deepEqual(updates.at(-1), next);
  local.change({ settings: { newValue: { enabled: 'yes', target: 42, topic: 'missing' } } });
  assert.deepEqual(updates.at(-1), updates[0]);
});

test('only the active download crosses into chat and page storage cannot supply one', async () => {
  const pack = { id: 'sakura-miko', name: 'Sakura Miko', game: false, terms: [['みこち', null, null, null, 'Mikochi']] };
  const saved = { enabled: true, target: 'en', topic: pack.id, pack };
  const { updates, local } = chat({ saved: { ...saved, unrelated: 'unused' } });
  const legacy = chat({ legacy: { 'chat-in-time-settings': JSON.stringify(saved) } });
  await tick();
  assert.deepEqual(updates[0], saved);
  assert.deepEqual(legacy.updates[0], { enabled: true, target: 'en', topic: 'general' });
  local.change({ settings: { newValue: { ...saved, enabled: false } } });
  assert.equal(updates.at(-1).pack, undefined);
});

test('only known fields migrate from previous builds and existing extension preferences win', async () => {
  const legacy = { 'chat-translator-enabled': 'yes' };
  const old = chat({ legacy });
  const settings = { enabled: true, target: 'zh-HK', topic: 'endfield' };
  const recent = chat({ legacy: { 'chat-in-time-settings': JSON.stringify({ ...settings, target: 'zh-Hant', extra: 'private' }) } });
  const saved = { enabled: false, target: 'en', topic: 'general' };
  const existing = chat({ saved, legacy });
  const invalid = chat({ legacy: { 'chat-in-time-settings': '{' } });
  await tick();
  for (const migrated of [old, recent]) {
    assert.deepEqual(migrated.writes, [{ settings }]);
    assert.deepEqual(migrated.updates.at(-1), settings);
  }
  assert.deepEqual(existing.writes, []);
  assert.deepEqual(existing.updates, [saved]);
  assert.deepEqual(invalid.updates, [saved]);
});

test('the menu and locale defaults distinguish the three Chinese options and preserve a saved choice', async () => {
  const html = read(manifest.action.default_popup);
  for (const [target, label] of [
    ['zh-HK', '繁體中文（香港）'], ['zh-TW', '繁體中文（台灣）'], ['zh-Hans', '簡體中文'], ['en', 'English'],
  ]) {
    assert.ok(html.includes('value="' + target + '"') && html.includes('>' + label + '</option>'));
    const saved = { enabled: true, target, topic: 'photography' };
    const { updates } = chat({ language: 'zh-CN', saved });
    await tick();
    assert.deepEqual(updates.at(-1), saved);
  }
  for (const [language, expected] of [
    ['zh-Hant-TW', 'zh-TW'], ['zh-TW', 'zh-TW'], ['zh-MO', 'zh-HK'], ['zh-Hant', 'zh-HK'],
    ['zh-Hans', 'zh-Hans'], ['zh-CN', 'zh-Hans'], ['zh-SG', 'zh-Hans'], ['ja', 'en'],
  ]) {
    const { updates } = chat({ language });
    await tick();
    assert.equal(updates.at(-1).target, expected);
  }
  const v1 = chat({ language: 'zh-TW', saved: { enabled: true, target: 'zh-Hant', topic: 'endfield' } });
  await tick();
  assert.deepEqual(v1.updates.at(-1), { enabled: true, target: 'zh-HK', topic: 'endfield' });
});

test('page events cannot write preferences and status stays in the extension', async () => {
  const { document, runtime, writes } = chat();
  await tick();
  document.dispatchEvent(new CustomEvent('chatterpreter:settings', { detail: '{"enabled":true}' }));
  document.dispatchEvent(new CustomEvent('chatterpreter:status', { detail: 'On time' }));
  const replies = [];
  for (const id of ['another', 'test']) {
    runtime.listen({ type: 'status' }, { id }, value => replies.push(value));
  }
  assert.deepEqual(replies, ['On time']);
  assert.deepEqual(writes, []);
});
