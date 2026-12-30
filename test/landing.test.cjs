const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

for (const file of ['messages', 'packs', 'reactions', 'glossary']) require('../src/' + file + '.js');
const { messages, createGlossary } = globalThis.__chatTranslator;

const demo = readFileSync(require.resolve('../site/demo.js'), 'utf8');
const frame = runInNewContext(demo + '\nchatFrame');

test('all page languages cover visible text, metadata and control labels', () => {
  const html = readFileSync(require.resolve('../site/index.html'), 'utf8');
  const source = readFileSync(require.resolve('../site/i18n.js'), 'utf8');
  const { translations, pageLanguage } = runInNewContext(source + '\n({ translations, pageLanguage })');
  const fields = [...html.matchAll(/data-(?:i18n|label|tip|meta)="([^"]+)"/g)].map(match => match[1]);
  assert.equal(pageLanguage(null), 'zh-TW');
  assert.equal(pageLanguage('invalid'), 'zh-TW');
  for (const locale of ['zh-TW', 'zh-Hans', 'en']) {
    assert.equal(pageLanguage(locale), locale);
    const keys = ['pause', 'resume', 'onlyOriginal', 'onlyTranslated', 'split'];
    if (locale !== 'zh-TW') keys.push(...fields);
    for (const key of keys) assert.ok(translations[locale][key]?.trim(), locale + ' missing ' + key);
  }
});

test('automatic chat caps bursts at five messages per second without building a backlog', () => {
  const rows = ms => frame(ms, 'auto').rows;
  assert.equal(rows(1000), 4);
  for (let ms = 0; ms < 24000; ms += 1000) {
    assert.ok(rows(ms + 1000) - rows(ms) <= 5);
  }
  assert.equal(rows(11000) - rows(10000), 5);
  assert.equal(rows(24000), 97);
  assert.equal(rows(24250), 98);
});

test('slow and peak playback stay on pace even if frames are missed', () => {
  assert.equal(frame(2599, 'slow').rows, 2);
  assert.equal(frame(2599, 'peak').rows, 12);
  assert.equal(frame(3000, 'peak').rows, 15);
  assert.equal(frame(5000, 'peak').rows, 25);
});

test('fast slides finish within one row and slow chat holds still for reading', () => {
  const half = frame(10137.5, 'auto');
  assert.equal(half.rate, 5);
  assert.equal(half.offset, .5);
  assert.equal(frame(11000, 'auto').offset, 0);
  assert.equal(frame(10500, 'slow').offset, 0);
});

test('the same message switches language as its centre crosses the divider', () => {
  const language = runInNewContext(demo + '\nmessageLanguage');
  // Row index 4 starts immediately below the midpoint of an eight-row room.
  const row = offset => language(4, offset, 4, 8, 'zh-TW');
  assert.equal(row(0), 'ja');
  assert.equal(row(.49), 'ja');
  assert.equal(row(.51), 'zh-TW');
  assert.equal(language(3, 0, 4, 8, 'zh-TW'), 'zh-TW');
  assert.equal(language(3, 0, 2, 8, 'en'), 'ja');
  assert.equal(language(3, 0, 6, 8, 'en'), 'en');
});

test('dragging to either edge includes partially visible incoming and outgoing messages', () => {
  const language = runInNewContext(demo + '\nmessageLanguage');
  for (const row of [0, 4, 8]) {
    assert.equal(language(row, .9, 0, 8, 'zh-HK'), 'ja');
    assert.equal(language(row, .1, 8, 8, 'zh-HK'), 'zh-HK');
  }
});

test('offline chat samples match the extension in every demo language', async () => {
  const source = readFileSync(require.resolve('../site/samples.js'), 'utf8');
  const rooms = runInNewContext(source + '\nchatSamples');
  const html = readFileSync(require.resolve('../site/index.html'), 'utf8');
  const tabs = [...html.matchAll(/name="channel" value="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(tabs.sort(), ['endfield', 'general']);
  assert.deepEqual(Object.keys(rooms).sort(), tabs);
  for (const topic of tabs) {
    assert.ok(rooms[topic].length > 8, topic + ' needs more than a screenful of messages');
    for (const target of ['en', 'zh-HK', 'zh-TW', 'zh-Hans']) {
      const translate = createGlossary(target, topic);
      for (const sample of rooms[topic]) {
        const key = messages.toKey(sample.ja);
        const expected = await translate(key, () => assert.fail('Sample needs a language pack: ' + key));
        assert.equal(sample[target], expected, [topic, target, key].join(' '));
      }
    }
  }
});
