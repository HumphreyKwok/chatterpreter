const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const manifest = require('../manifest.json');

const tick = () => new Promise(resolve => setImmediate(resolve));
const run = (file, env) => runInNewContext(readFileSync(require.resolve('../' + file), 'utf8'), env);

function setup() {
  const events = {};
  const icons = [];
  const documents = [];
  const event = name => ({ addListener: fn => { events[name] = fn; } });
  const runtime = {
    id: 'test',
    getURL: path => 'chrome-extension://test/' + path,
    onStartup: event('startup'),
    onInstalled: event('install'),
    onMessage: event('message'),
    getContexts: async () => documents,
  };
  const chrome = {
    runtime,
    action: { setIcon: async ({ path, tabId }) => { icons.push({ ...path, ...(tabId === undefined ? {} : { tabId }) }); } },
    offscreen: { createDocument: async options => { documents.push(options); } },
  };
  run(manifest.background.service_worker, { chrome, console });
  return { events, documents, icons, runtime };
}

test('install and browser startup share one colour preference watcher', async () => {
  const { events, documents } = setup();
  events.install();
  events.startup();
  await tick();
  events.startup();
  await tick();
  assert.equal(documents.length, 1);
  assert.deepEqual([...documents[0].reasons], ['MATCH_MEDIA']);
  assert.equal(documents[0].url, 'src/theme.html');
});

test('the toolbar follows the initial theme and subsequent changes without a chat tab', async () => {
  const { events, runtime, icons } = setup();
  const sender = { id: runtime.id, url: runtime.getURL('src/theme.html') };
  const preference = new EventTarget();
  preference.matches = true;
  const sent = [];
  runtime.sendMessage = async message => {
    sent.push(message);
    events.message(message, sender, () => {});
  };
  run('src/theme.js', {
    chrome: { runtime }, console,
    matchMedia: query => {
      assert.equal(query, '(prefers-color-scheme: dark)');
      return preference;
    },
  });
  await tick();
  for (const dark of [false, true]) {
    preference.matches = dark;
    preference.dispatchEvent(new Event('change'));
    await tick();
  }
  const light = { 16: '/icons/16.png', 32: '/icons/32.png', 48: '/icons/48.png' };
  const dark = { 16: '/icons/16-white.png', 32: '/icons/32-white.png', 48: '/icons/48-white.png' };
  assert.equal(manifest.action.default_icon[16], 'icons/16.png');
  assert.deepEqual(icons, [dark, light, dark]);
  events.message(sent[0], { ...sender, url: 'https://www.youtube.com/live_chat' }, () => {});
  events.message({ ...sent[0], dark: 'yes' }, sender, () => {});
  await tick();
  assert.equal(icons.length, 3);
});

test('a live chat or replay can override the device preference for its tab', async () => {
  const { events, runtime, icons } = setup();
  const sender = { id: runtime.id, tab: { id: 42 }, url: 'https://www.youtube.com/live_chat_replay?v=test' };
  const observer = manifest.content_scripts.find(entry => entry.world === 'ISOLATED');
  assert.deepEqual(observer?.matches, manifest.content_scripts[0].matches);
  assert.ok(observer.js.includes('src/theme.js'));
  events.message({ dark: false }, sender);
  events.message({ dark: true }, { id: runtime.id, url: runtime.getURL('src/theme.html') });
  events.message({ dark: false }, { ...sender, url: 'https://example.org/live_chat' });
  events.message({ dark: false }, { ...sender, id: 'another-extension' });
  await tick();
  assert.deepEqual(icons.map(i => [i.tabId, i[16]]), [
    [undefined, '/icons/16.png'], [42, '/icons/16.png'], [undefined, '/icons/16-white.png'],
  ]);
});
