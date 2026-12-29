// Turns chat data and chat elements into the plain text used as the translation key.
// The same message must give the same key from both sources, or prefetching is useless.
(() => {
  const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
  const LONG_REPEAT = /(.)\1{3,}/gu;
  const TRAILING_LAUGH = /(?<![A-Za-z])[\sw]+$/iu;

  const RENDERERS = [
    'liveChatTextMessageRenderer',
    'liveChatPaidMessageRenderer',
    'liveChatMembershipItemRenderer',
  ];

  const hasJapanese = (text) => JAPANESE.test(text);

  // Shortening long repeats and trailing laughs makes more messages share one translation.
  // NFKC turns half-width kana and full-width letters into their normal forms.
  const toKey = (rawText) => {
    const key = rawText
      .normalize('NFKC')
      .replace(/\s+/gu, ' ')
      .replace(TRAILING_LAUGH, '')
      .replace(LONG_REPEAT, '$1$1$1')
      .trim();
    return hasJapanese(key) ? key : null;
  };

  const keyFromRuns = (runs) =>
    toKey(runs.map((run) => (typeof run.text === 'string' ? run.text : ' ')).join(''));

  const textOf = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.data;
    if (node.nodeName === 'IMG') return ' ';
    return [...node.childNodes].map(textOf).join('');
  };

  const keyFromElement = (messageElement) => toKey(textOf(messageElement));

  // The "www" that toKey removed, at most three letters long.
  const laughFromElement = (messageElement) => {
    const laugh = textOf(messageElement).normalize('NFKC').match(TRAILING_LAUGH)?.[0] ?? '';
    return laugh.replace(/\s/gu, '').toLowerCase().slice(0, 3);
  };

  // Replay chat wraps each message with its time in the video. Live chat does not.
  const readPayload = (payload) => {
    const actions = payload?.continuationContents?.liveChatContinuation?.actions ?? [];
    const entries = actions.flatMap((action) => {
      const replay = action.replayChatItemAction;
      const offsetMs = replay ? Number(replay.videoOffsetTimeMsec) : null;
      return (replay?.actions ?? [action]).map((inner) => ({
        offsetMs,
        item: inner.addChatItemAction?.item,
      }));
    });
    const offsets = entries.map((entry) => entry.offsetMs).filter(Number.isFinite);
    const keys = entries
      .map(({ item }) => RENDERERS.map((name) => item?.[name]?.message?.runs).find(Boolean))
      .filter(Boolean)
      .map(keyFromRuns)
      .filter(Boolean);
    return { keys, firstOffsetMs: offsets[0] ?? null, lastOffsetMs: offsets.at(-1) ?? null };
  };

  globalThis.__chatTranslator = {
    ...globalThis.__chatTranslator,
    messages: { hasJapanese, toKey, keyFromElement, laughFromElement, readPayload },
  };
})();
