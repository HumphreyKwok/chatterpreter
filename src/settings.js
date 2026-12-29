// Shared by the extension popup and the isolated chat script.
(() => {
  const normalize = value => ({
    enabled: value?.enabled === true,
    target: ['en', 'zh-Hant'].includes(value?.target)
      ? value.target : navigator.language.startsWith('zh') ? 'zh-Hant' : 'en',
    topic: globalThis.__chatTranslator.packs.find(pack => pack.id === value?.topic)?.id ?? 'general',
  });

  async function load(migrate) {
    const { settings } = await chrome.storage.local.get('settings');
    const previous = settings === undefined && migrate ? migrate() : null;
    const result = normalize(settings ?? previous);
    if (previous) await save(result);
    return result;
  }

  const save = value => chrome.storage.local.set({ settings: normalize(value) });
  globalThis.__chatTranslator = { settings: { normalize, load, save } };
})();
