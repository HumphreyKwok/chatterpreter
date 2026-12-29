// Run with node --test (Node 22+). No network or dependencies required.
const test = require('node:test');
const assert = require('node:assert/strict');
for (const file of ['messages', 'packs', 'reactions', 'glossary', 'queue']) require('../src/' + file + '.js');
const { packs, messages, createGlossary, createQueue } = globalThis.__chatTranslator;
const translateMessage = createGlossary('zh-Hant', 'endfield');
const unexpected = (text) => assert.fail('Unexpected engine call for ' + text);
const convert = (raw, translate = unexpected) => translateMessage(messages.toKey(raw), translate);

test('every glossary spelling works without starting a translation job', async () => {
  for (const pack of packs) {
    for (const [target, column] of [['zh-Hant', 1], ['en', 2]]) {
      const localize = createGlossary(target, pack.id);
      for (const row of pack.terms) {
        if (!row[column]) continue;
        for (const spelling of row[0].split('|')) {
          assert.equal(await localize(messages.toKey(spelling), unexpected), row[column], spelling);
        }
      }
    }
  }
});

test('Hong Kong and Taiwan chat reactions, titles and game jargon', async () => {
  for (const [input, expected] of [
    ['これは草', '笑死'], ['まじかよ！？', '真係㗎！？'], ['やばい', '太扯了'],
    ['スーちゃんかわいい！', '祀好可愛！'], ['チェンかっこいい', '陳千語好型'],
    ['管理人さーん！', '管理員！'], ['管理人さん強いｗｗ', '管理員好勁'],
    ['ワルファリンキター', '華法琳嚟喇'], ['ゾアンで草', '莊方宜，笑死'],
    ['ｽｷﾝ', '造型'], ['復刻はよ！！', '快啲復刻啦！！'], ['絶対引くぞ', '今次一定要抽'],
    ['引くしかねぇ', '唔抽唔得'], ['課金じゃー！', '課金喇！'],
    ['ローグ！？', 'Roguelike！？'], ['あざーーーーす', '多謝晒'],
    ['は？', '吓？'], ['ペリカは？', '佩麗卡呢？'], ['きた👏🏽❗️🎉', '嚟喇👏🏽❗️🎉'],
    ['きたー！🇭🇰', '嚟喇！🇭🇰'], ['きたー🎉', '嚟喇🎉'],
  ]) assert.equal(await convert(input), expected, input);
  assert.match(await convert('ｷﾀ━━━━(ﾟ∀ﾟ)━━━━!!'), /嚟喇.*∀.*！！/u);
});

test('Chrome results use local terms before restoring names and can reorder markers', async () => {
  assert.equal(await convert('チェンとペリカを見て', async (value) => {
    assert.equal(value, 'ZQ1とZQ2を見て');
    return '看看 ZQ 2 和 ZQ1 的視頻';
  }), '看看佩麗卡和陳千語的影片');
  assert.equal(await convert('これはすごい', async () => '氪金後太給力了！'), '課金後超正！');
  await assert.rejects(convert('明日はどうかな', async () => '   '), /Empty translation/);
});

test('lost or duplicated markers fall back without leaking codes', async () => {
  for (const output of ['沒有名字', 'ZQ1 和 ZQ1']) {
    assert.equal(await convert('ペリカが好き', async (value) =>
      value.startsWith('ZQ') ? output : '很討人喜歡。'), '佩麗卡很討人喜歡');
  }
  for (const raw of ['スーパー', 'チェンジ', 'プロローグ', '雑草', 'オペラ']) {
    assert.equal(await convert(raw, async value => value), raw);
  }
});

test('live and replay data use the same key and preserve the last English w', () => {
  const item = {liveChatPaidMessageRenderer:{message:{runs:[{text:'ペリカ'}, {emoji:{}}, {text:'強いｗｗｗ'}]}}};
  const live = {addChatItemAction:{item}};
  const replay = {replayChatItemAction:{videoOffsetTimeMsec:'1234', actions:[live]}};
  const payload = {continuationContents:{liveChatContinuation:{actions:[live, replay]}}};
  assert.deepEqual(messages.readPayload(payload), {keys:['ペリカ 強い','ペリカ 強い'], firstOffsetMs:1234, lastOffsetMs:1234});
  assert.equal(messages.toKey('すごい New'), 'すごい New');
  assert.equal(messages.toKey('www'), null);
  assert.equal(messages.toKey('hello 🎉'), null);
});

const tick = () => new Promise(resolve => setImmediate(resolve));
const viewer = (show) => ({isTimed:true, isAlive:() => true, show});
const newQueue = () => createQueue({onChange:()=>{},onBroken:assert.fail});

test('repeated prefetched keys share work, with visible messages first', async () => {
  const calls = [], seen = [];
  const queue = newQueue();
  queue.start(async key => {calls.push(key); return key;});
  queue.prefetch([...Array(400).fill('first'), 'last']);
  queue.request('first', viewer(value => seen.push(value)));
  queue.request('middle', viewer(value => seen.push(value)));
  queue.request('new', viewer(value => seen.push(value)));
  await tick();
  queue.request('first', viewer(value => seen.push(value)));
  assert.deepEqual(calls, ['first', 'new', 'middle', 'last']);
  assert.deepEqual(seen, ['first', 'new', 'middle', 'first']);
});

test('a stopped or discarded job cannot take over a new request for the same key', async () => {
  for (const action of ['stop', 'forgetPrefetched']) {
    const queue = newQueue();
    const seen = [];
    let finish;
    queue.start(() => new Promise(resolve => {finish = resolve;}));
    queue.prefetch(['x']);
    queue[action]();
    queue.start(async () => 'new');
    queue.request('x', viewer(value => seen.push(value)));
    finish('old');
    await tick();
    assert.deepEqual(seen, ['new']);
  }
});
