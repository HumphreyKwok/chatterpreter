// Connects the parts: reads chat data as YouTube downloads it, translates ahead of time,
// and shows each translation when its message appears.
(() => {
  const { messages, packs, createGlossary, createQueue, view } = globalThis.__chatTranslator;

  const CHAT_ENDPOINT = '/youtubei/v1/live_chat/get_live_chat';
  const BACKLOG_ON_START = 25;
  const SEEK_GAP_MS = 60_000;
  // Keep the output locale in settings and on each rendered line. Chrome accepts script-level targets.
  const engines = { en: 'en', 'zh-HK': 'zh-Hant', 'zh-TW': 'zh-Hant', 'zh-Hans': 'zh' };

  let settings;
  let appliedDetail;
  let state = 'off';
  let note = 'Translation is off';
  let translator = null;
  let downloadButton;
  let session = 0;
  let lastOffsetMs = null;

  const describeSpeed = ({ engineMs, lateMs, late }) => {
    if (engineMs === null || lateMs === null) return 'On · Translating on this device';
    const timing = lateMs < 1 ? 'On time' : `On · ${Math.round(lateMs)} ms late`;
    const waiting = late > 0 ? `, ${late} waiting` : '';
    return `${timing}, ${Math.round(engineMs)} ms per message${waiting}`;
  };

  const render = () => {
    const detail = state === 'on' ? describeSpeed(queue.stats()) : note;
    document.dispatchEvent(new CustomEvent('chatterpreter:status', { detail }));
  };

  const turnOff = (message) => {
    session += 1;
    state = 'off';
    note = message;
    downloadButton?.remove();
    downloadButton = null;
    queue.stop();
    translator?.destroy();
    translator = null;
    view.clearTranslations();
    render();
  };

  const queue = createQueue({
    onChange: render,
    onBroken: () => turnOff('Translation stopped. Turn it off and back on to retry.'),
  });

  const translateMessage = (messageElement, isTimed) => {
    if (state !== 'on') return;
    const textElement = messageElement.querySelector('#message');
    const key = textElement && messages.keyFromElement(textElement);
    if (!key) return;
    const laugh = messages.laughFromElement(textElement);
    queue.request(key, {
      isTimed,
      isAlive: () => textElement.isConnected && messageElement.contains(textElement),
      show: (translation) => view.showTranslation(messageElement, translation + laugh, settings.target),
    });
  };

  const explainStartError = (error) => {
    if (error.name === 'NotAllowedError') return 'Click “Download language pack” in chat.';
    if (error.name === 'NotSupportedError') return 'Chrome cannot translate this language pair here';
    return 'Could not start. Turn translation off and back on to retry.';
  };

  const turnOn = async () => {
    downloadButton?.remove();
    downloadButton = null;
    if (!('Translator' in globalThis)) {
      turnOff('This browser has no built-in translator (needs Chrome 138 or newer)');
      return;
    }
    state = 'starting';
    const startingSession = session;
    note = 'Preparing translator';
    render();
    try {
      const created = await Translator.create({
        sourceLanguage: 'ja',
        targetLanguage: engines[settings.target],
        monitor: (monitor) =>
          monitor.addEventListener('downloadprogress', (event) => {
            if (session !== startingSession) return;
            note = `Downloading language pack, ${Math.round(event.loaded * 100)}%`;
            render();
          }),
      });
      if (session !== startingSession) {
        created.destroy();
        return;
      }
      translator = created;
      state = 'on';
      const convert = createGlossary(settings.target, settings.topic, settings.pack);
      queue.start(key => convert(key, text => created.translate(text)));
      view
        .currentMessages()
        .slice(-BACKLOG_ON_START)
        .forEach((element) => translateMessage(element, false));
      render();
    } catch (error) {
      if (session !== startingSession) return;
      turnOff(explainStartError(error));
      // A toolbar click may not activate the YouTube frame for the first model download.
      if (error.name === 'NotAllowedError') {
        downloadButton = view.promptDownload(turnOn);
      } else {
        console.warn('[chat-translator] could not start:', error);
      }
    }
  };

  function applySettings({ detail }) {
    if (typeof detail !== 'string' || detail === appliedDetail || detail.length > 2 * 1024 * 1024) return;
    let next;
    try {
      next = JSON.parse(detail);
      if (typeof next?.enabled !== 'boolean' || typeof next.target !== 'string' ||
          !Object.hasOwn(engines, next.target) || typeof next.topic !== 'string') return;
      if (next.pack) {
        next.pack = globalThis.__chatTranslator.packFormat.validatePack(next.pack, next.topic + '.json');
      } else if (next.enabled && next.topic !== 'general' && !packs.some(p => p.id === next.topic)) return;
    } catch { return; }
    appliedDetail = detail;
    if (settings?.enabled) turnOff('Translation is off');
    settings = next;
    if (settings.enabled) turnOn();
    else render();
  }

  const handlePayload = (payload) => {
    const { keys, firstOffsetMs, lastOffsetMs: newLastOffsetMs } = messages.readPayload(payload);
    if (firstOffsetMs !== null && lastOffsetMs !== null) {
      const gapMs = firstOffsetMs - lastOffsetMs;
      if (gapMs < 0 || gapMs > SEEK_GAP_MS) queue.forgetPrefetched();
    }
    lastOffsetMs = newLastOffsetMs ?? lastOffsetMs;
    queue.prefetch(keys);
  };

  const isChatRequest = (input) => {
    try {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      return url.origin === location.origin &&
        (url.pathname === CHAT_ENDPOINT || url.pathname === CHAT_ENDPOINT + '_replay');
    } catch {
      return false;
    }
  };

  // The original promise is returned untouched, so chat keeps working if reading the copy fails.
  const nativeFetch = window.fetch;
  window.fetch = function fetchWithChatCopy(...args) {
    const request = nativeFetch.apply(this, args);
    if (state === 'on' && isChatRequest(args[0])) {
      const requestSession = session;
      request
        .then((response) => response.clone().json())
        .then((payload) => {
          if (session === requestSession) handlePayload(payload);
        })
        .catch((error) => console.warn('[chat-translator] could not read chat data:', error));
    }
    return request;
  };

  const boot = () => {
    view.watchMessages(element => translateMessage(element, true));
    document.addEventListener('chatterpreter:settings', applySettings);
    document.dispatchEvent(new Event('chatterpreter:ready'));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
