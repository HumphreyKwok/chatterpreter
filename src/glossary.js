// Compile the selected topic once. Unmatched sentences go to Chrome's local translator.
(() => {
  const { messages, packs, reactions } = globalThis.__chatTranslator;
  const shortKana = /^[ァ-ヺー]{1,3}$/u;
  const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const laughEnding = /^(.+?)で?(?<![雑煙七薬牧水海])草$/u;
  const splitEnding = text => text.match(/^(.*?)((?:[!?\s\uFE0F]|\p{RGI_Emoji})*)$/sv).slice(1);

  function compileTerms(terms, column) {
    const entries = new Map();
    for (const row of terms) {
      if (!row[column]) continue;
      for (const alias of row[0].split('|')) entries.set(alias.normalize('NFKC'), row[column]);
    }
    if (!entries.size) return text => [{ text }];
    // Match longer spellings first. A short name like スー must not match スーパー.
    const source = [...entries.keys()].sort((a, b) => b.length - a.length)
      .map(term => shortKana.test(term) ? '(?<![ァ-ヺー])' + escape(term) + '(?!ー*[ァ-ヺ])' : escape(term))
      .join('|');
    const pattern = new RegExp('(' + source + ')ー*(?:さー*ん|くん|君|ちゃん|さま|様)?', 'gu');
    return text => {
      const pieces = [];
      let start = 0;
      for (const match of text.matchAll(pattern)) {
        if (match.index > start) pieces.push({ text: text.slice(start, match.index) });
        pieces.push({ term: entries.get(match[1]) });
        start = match.index + match[0].length;
      }
      if (start < text.length) pieces.push({ text: text.slice(start) });
      return pieces;
    };
  }

  // Let the engine reorder terms in a sentence. Fall back to smaller pieces if
  // it drops or duplicates a marker, or if the message already contains one.
  async function markedTranslation(pieces, translate, english) {
    if (pieces.some(p => p.text && /ZQ\s*\d/i.test(p.text))) return null;
    const names = [];
    const marked = pieces.map(p => p.term ? 'ZQ' + names.push(p.term) : p.text).join('');
    const translated = await translate(marked);
    const markers = [...translated.matchAll(/ZQ\s*(\d+)/giu)].map(m => Number(m[1]));
    if (markers.length !== names.length || new Set(markers).size !== names.length ||
        markers.some(i => !names[i - 1])) return null;
    const pattern = english ? /ZQ\s*(\d+)/giu : /\s*ZQ\s*(\d+)\s*/giu;
    return translated.replace(pattern, (_, i) => names[Number(i) - 1]);
  }

  function createGlossary(target, topic, selected) {
    const pack = selected?.id === topic ? selected : packs.find(p => p.id === topic);
    const english = target === 'en';
    const column = { 'zh-HK': 1, 'zh-TW': 2, 'zh-Hans': 3, en: 4 }[target];
    const split = compileTerms(pack?.terms ?? [], column);
    const reactionsForTopic = pack?.game ? reactions.common.concat(reactions.gaming) : reactions.common;
    const punctuation = text => english ? text : text.replace(/!/g, '！').replace(/\?/g, '？');

    function reaction(text, fragment = false) {
      const [body, ending] = splitEnding(text.trim());
      if (fragment && body === 'は') {
        return !english && ending.includes('?') ? '呢' + punctuation(ending) : null;
      }
      if (fragment && body === 'へ') return null;
      const face = body.match(/^(?:きた|キタ|来た)([━―ー]*\([^)]*∀[^)]*\)[━―ー]*)$/u);
      if (face) return reaction('きた') + (english ? ' ' : '') + face[1] + punctuation(ending);
      const found = reactionsForTopic.find(([pattern]) => pattern.test(body));
      return found ? found[column] + punctuation(ending) : null;
    }

    async function convert(key, translate) {
      const slang = reaction(key);
      if (slang) return slang;
      const [body, ending] = splitEnding(key);
      const laugh = body.match(laughEnding);
      if (laugh) return await convert(laugh[1], translate) + (english ? ' lol' : '，笑死') + punctuation(ending);

      const pieces = split(key);
      if (!pieces.some(p => p.term)) return translate(key);
      const local = pieces.map(p => p.term ?? (messages.hasJapanese(p.text) ? reaction(p.text, true) : punctuation(p.text)));
      if (local.includes(null)) {
        const result = await markedTranslation(pieces, translate, english);
        if (result) return result;
        for (const [index, value] of local.entries()) {
          if (value === null) local[index] = (await translate(pieces[index].text)).replace(/。$/u, '');
        }
      }
      return english ? local.join(' ').replace(/\s+([!?.,])/gu, '$1').replace(/ +/g, ' ').trim() : local.join('');
    }

    return (key, engine) => convert(key, async text => {
      const result = (await engine(text)).trim();
      if (!result) throw new Error('Empty translation');
      return english ? result : reactions.regional.reduce((value, row) => value.replace(row[0], row[column]), result);
    });
  }
  globalThis.__chatTranslator.createGlossary = createGlossary;
})();
