(() => {
  const { packs, settings } = globalThis.__chatTranslator;
  const fields = document.querySelector('fieldset');
  const enabled = document.querySelector('#enabled');
  const target = document.querySelector('#target');
  const topic = document.querySelector('#topic');
  const status = document.querySelector('#status');
  for (const pack of packs) topic.add(new Option(pack.name, pack.id));

  function show(text, live = false) {
    if (status.textContent !== text) status.textContent = text;
    status.parentElement.toggleAttribute('data-live', live);
  }

  function display(value) {
    enabled.checked = value.enabled;
    target.value = value.target;
    topic.value = value.topic;
  }

  // Only ask the active tab while this popup is visible. No tab URLs or titles are read.
  let revision = 0;
  let timer;
  async function refresh() {
    clearTimeout(timer);
    const request = ++revision;
    if (!enabled.checked) return show('Translation is off');
    let reply;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id >= 0) reply = await chrome.tabs.sendMessage(tab.id, { type: 'status' });
    } catch { /* Tabs without a YouTube chat have no receiver. */ }
    if (request !== revision) return;
    if (typeof reply === 'string' && reply) show(reply, reply.startsWith('On'));
    else show('No chat detected. If chat is open, refresh YouTube.');
    timer = setTimeout(refresh, 1000);
  }

  async function init() {
    let lastSaved = await settings.load();
    display(lastSaved);
    fields.addEventListener('change', async () => {
      const next = { enabled: enabled.checked, target: target.value, topic: topic.value };
      const change = ++revision;
      clearTimeout(timer);
      try {
        await settings.save(next);
        lastSaved = next;
        if (change === revision) refresh();
      } catch {
        if (change !== revision) return;
        display(lastSaved);
        show('Could not save settings. Try again.');
      }
    });
    fields.disabled = false;
    refresh();
  }

  init().catch(() => show('Could not load settings. Reopen the menu.'));
})();
