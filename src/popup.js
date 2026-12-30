(() => {
  const { catalogue, settings, preview } = globalThis.__chatTranslator;
  const fields = document.querySelector('fieldset');
  const enabled = document.querySelector('#enabled');
  const target = document.querySelector('#target');
  const topic = document.querySelector('#topic');
  const status = document.querySelector('#status');
  const check = document.querySelector('#check');
  const update = document.querySelector('#update');
  let lastSaved;
  let choice = 0;

  function notice(text, error = false) {
    update.textContent = text;
    update.toggleAttribute('data-error', error);
  }

  function fillMenu(selected) {
    topic.options.length = 1; // Keep General.
    for (const pack of catalogue.menu()) topic.add(new Option(pack.name, pack.id));
    topic.value = selected;
  }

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

  async function applyChoice(recheck = false) {
    const change = ++choice;
    const id = topic.value;
    let result = { pack: lastSaved.pack };
    if (id !== lastSaved.topic || recheck) {
      notice('Loading…');
      try {
        result = await catalogue.select(id);
      } catch {
        if (change !== choice) return;
        display(lastSaved);
        notice('Could not download glossary. Select it again to retry.', true);
        return;
      }
    }
    if (change !== choice) return;
    notice(result.stale ? 'Update failed. Using the saved glossary.' : recheck ? 'Up to date' : '', result.stale);
    const next = { enabled: enabled.checked, target: target.value, topic: id };
    if (result.pack) next.pack = result.pack;
    if (recheck && !result.downloads && Boolean(next.pack) === Boolean(lastSaved.pack)) return;
    ++revision;
    clearTimeout(timer);
    try {
      await settings.save(next, result.downloads);
      if (result.downloads) catalogue.saved(result.downloads);
      lastSaved = next;
      if (change === choice) refresh();
    } catch {
      if (change !== choice) return;
      display(lastSaved);
      show('Could not save settings. Try again.');
    }
  }

  async function checkForUpdates(force) {
    const start = choice;
    check.disabled = true;
    if (force) notice('Checking…');
    try {
      if (!await catalogue.refresh(force)) return;
      fillMenu(topic.value);
      if (start === choice && topic.value === lastSaved.topic) await applyChoice(true);
    } catch {
      if (start === choice) notice('Could not refresh. Try again later.', true);
    } finally {
      check.disabled = false;
    }
  }

  async function init() {
    await catalogue.load();
    lastSaved = await settings.load();
    fillMenu(lastSaved.topic);
    display(lastSaved);
    fields.addEventListener('change', event => {
      // Turning off must not wait for a pending glossary download.
      if (event.target === enabled && !enabled.checked) topic.value = lastSaved.topic;
      applyChoice();
    });
    fields.disabled = false;
    refresh();
    if (preview) {
      document.querySelector('.community').textContent = 'Local preview · Downloads disabled';
      return;
    }
    check.addEventListener('click', () => checkForUpdates(true));
    checkForUpdates(false);
  }

  init().catch(() => show('Could not load settings. Reopen the menu.'));
})();
