const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const tick = () => new Promise(resolve => setImmediate(resolve));
const run = (file, env) => runInNewContext(readFileSync(require.resolve('../src/' + file), 'utf8'), env);

test('turning the popup switch off wins over a pending status reply and a failed change rolls back', async () => {
  const fields = new EventTarget();
  const enabled = {}, target = {}, topic = { add() {} };
  const status = { parentElement: { toggleAttribute() {} } };
  const inputs = { fieldset: fields, '#enabled': enabled, '#topic': topic, '#target': target, '#status': status };
  const saved = [];
  let answer;
  let reject = false;
  const settings = {
    load: async () => ({ enabled: false, topic: 'general', target: 'en' }),
    save: async value => {
      if (reject) throw Error('cannot save');
      saved.push(structuredClone(value));
    },
  };
  run('popup.js', {
    document: { querySelector: id => inputs[id] },
    __chatTranslator: { packs: [], settings },
    chrome: { tabs: {
      query: async () => [{ id: 42 }],
      sendMessage: () => new Promise(resolve => { answer = resolve; }),
    } },
    clearTimeout, setTimeout: () => assert.fail('polling after deactivation'),
  });
  await tick();
  assert.equal(enabled.checked, false);
  enabled.checked = true;
  fields.dispatchEvent(new Event('change'));
  await tick();
  enabled.checked = false;
  fields.dispatchEvent(new Event('change'));
  await tick();
  answer('On time');
  await tick();
  assert.deepEqual(saved.map(item => item.enabled), [true, false]);
  assert.equal(status.textContent, 'Translation is off');
  reject = true;
  target.value = 'zh-TW';
  fields.dispatchEvent(new Event('change'));
  await tick();
  assert.equal(target.value, 'en');
  assert.match(status.textContent, /Could not save/);
});

test('a tab with no connected chat script gets refresh guidance after an update', async () => {
  const status = { parentElement: { toggleAttribute() {} } };
  const fields = new EventTarget();
  const inputs = { fieldset: fields, '#enabled': {}, '#topic': {}, '#target': {}, '#status': status };
  run('popup.js', {
    document: { querySelector: id => inputs[id] },
    __chatTranslator: { packs: [], settings: {
      load: async () => ({ enabled: true, topic: 'general', target: 'zh-Hans' }),
    } },
    chrome: { tabs: {
      query: async () => [{ id: 42 }],
      sendMessage: async () => { throw Error('Receiving end does not exist'); },
    } },
    clearTimeout, setTimeout: () => {},
  });
  await tick();
  assert.match(status.textContent, /refresh YouTube/i);
});

function translator(create) {
  const document = new EventTarget();
  const events = [];
  const calls = [];
  const view = {
    watchMessages() {},
    currentMessages: () => [],
    clearTranslations: () => calls.push('clear'),
    promptDownload: click => {
      calls.push(click);
      return { remove: () => calls.push('remove') };
    },
  };
  const context = {
    document, window: {}, Event, CustomEvent, console, Translator: { create },
    __chatTranslator: { view, packs: [], createGlossary: () => () => {} },
  };
  run('queue.js', context);
  document.addEventListener('chatterpreter:status', event => events.push(event.detail));
  run('main.js', context);
  const send = (enabled, target = 'en') => document.dispatchEvent(new CustomEvent('chatterpreter:settings', {
    detail: JSON.stringify({ enabled, target, topic: 'general' }),
  }));
  return { send, calls, events };
}

test('changing language while starting destroys the stale translator and restores originals on stop', async () => {
  const pending = [];
  const destroyed = [];
  const { send, calls, events } = translator(({ targetLanguage }) =>
    new Promise(resolve => pending.push(() => resolve({ destroy: () => destroyed.push(targetLanguage) }))));
  send(true);
  send(true);
  send(true, 'invalid');
  send(true, 'zh-HK');
  assert.equal(pending.length, 2);
  pending[1]();
  await tick();
  pending[0]();
  await tick();
  assert.deepEqual(destroyed, ['en']);
  assert.match(events.at(-1), /^On/);
  send(false, 'zh-HK');
  assert.deepEqual(destroyed, ['en', 'zh-Hant']);
  assert.deepEqual(calls, ['clear', 'clear']);
  assert.equal(events.at(-1), 'Translation is off');
});

test('both Traditional options restart with the Traditional engine and Simplified uses zh', async () => {
  const engines = [];
  const { send } = translator(async ({ targetLanguage }) => {
    engines.push(targetLanguage);
    return { destroy() {} };
  });
  for (const target of ['zh-HK', 'zh-TW', 'zh-Hans', 'en']) {
    send(true, target);
    await tick();
  }
  assert.deepEqual(engines, ['zh-Hant', 'zh-Hant', 'zh', 'en']);
});

test('only a blocked first download prompts in chat and the prompt goes away on activation', async () => {
  let blocked = true;
  const { send, calls, events } = translator(async () => {
    if (blocked) throw new DOMException('Requires a gesture', 'NotAllowedError');
    return { destroy() {} };
  });
  send(true);
  await tick();
  assert.match(events.at(-1), /Download language pack/);
  const click = calls.at(-1);
  blocked = false;
  await click();
  assert.equal(calls.at(-1), 'remove');
  assert.match(events.at(-1), /^On/);
});
