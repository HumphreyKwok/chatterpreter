// Only preferences and the active glossary cross into chat. The catalogue and cache stay private.
(() => {
  const { normalize, load } = globalThis.__chatTranslator.settings;
  let current;
  let status = 'Connecting to chat…';

  function legacySettings() {
    try {
      const saved = JSON.parse(localStorage.getItem('chat-in-time-settings') || 'null');
      if (saved && typeof saved === 'object') return saved;
      if (localStorage.getItem('chat-translator-enabled') === 'yes') {
        return { enabled: true, target: 'zh-HK', topic: 'endfield' };
      }
    } catch { /* Site storage may be blocked or contain invalid JSON. */ }
    return null;
  }

  function publish() {
    if (!current) return;
    const { pack, ...preferences } = current;
    const detail = JSON.stringify(current.enabled ? current : preferences);
    document.dispatchEvent(new CustomEvent('chatterpreter:settings', { detail }));
  }

  // Either script world can start first at document_start.
  document.addEventListener('chatterpreter:ready', publish);
  document.addEventListener('chatterpreter:status', ({ detail }) => {
    if (typeof detail === 'string' && detail.length <= 140) status = detail;
  });
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id === chrome.runtime.id && message?.type === 'status') respond(status);
  });
  chrome.storage.local.onChanged.addListener(changes => {
    if (!changes.settings) return;
    current = normalize(changes.settings.newValue);
    publish();
  });
  load(legacySettings).then(settings => {
    if (current) return;
    current = settings;
    publish();
  }).catch(() => { status = 'Could not load settings. Refresh YouTube.'; });
})();
