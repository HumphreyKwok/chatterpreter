// Chrome's service worker has no window.matchMedia. One local document watches it.
const themePage = 'src/theme.html';
const themeURL = chrome.runtime.getURL(themePage);
let starting;

async function ensureWatcher() {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [themeURL],
  });
  if (contexts.length) return;
  await chrome.offscreen.createDocument({
    url: themePage,
    reasons: ['MATCH_MEDIA'],
    justification: 'Keep the toolbar icon visible when Chrome switches between dark and light modes.',
  });
}

function startWatcher() {
  starting ??= ensureWatcher()
    .catch(error => console.warn('Chatterpreter could not watch the colour scheme', error))
    .finally(() => { starting = undefined; });
}

chrome.runtime.onInstalled.addListener(startWatcher);
chrome.runtime.onStartup.addListener(startWatcher);

// Serialize changes so a slow icon load cannot undo a newer theme selection.
let updating = Promise.resolve();
chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.id !== chrome.runtime.id || typeof message?.dark !== 'boolean') return;
  const inChat = sender.url?.startsWith('https://www.youtube.com/live_chat') && sender.tab?.id >= 0;
  if (sender.url !== themeURL && !inChat) return;
  const suffix = message.dark ? '-white.png' : '.png';
  // setIcon resolves relative paths against this worker's /src/ directory.
  const path = Object.fromEntries([16, 32, 48].map(size => [size, '/icons/' + size + suffix]));
  updating = updating.then(async () => {
    await chrome.action.setIcon({ path });
    // A browser window can override the system scheme seen by the offscreen document.
    if (inChat) await chrome.action.setIcon({ path, tabId: sender.tab.id });
  }).catch(error => console.warn('Chatterpreter could not set the toolbar icon', error));
});
