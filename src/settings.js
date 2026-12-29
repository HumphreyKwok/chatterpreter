// Shared by the extension popup and the isolated chat script.
(() => {
  function targetFor(saved) {
    if (saved === 'zh-Hant') return 'zh-HK'; // v1.0.0 used Cantonese reactions.
    if (['en', 'zh-HK', 'zh-TW', 'zh-Hans'].includes(saved)) return saved;
    const locale = new Intl.Locale(navigator.language);
    if (locale.language !== 'zh') return 'en';
    if (locale.script === 'Hans' || (!locale.script && ['CN', 'SG', 'MY'].includes(locale.region))) {
      return 'zh-Hans';
    }
    return locale.region === 'TW' ? 'zh-TW' : 'zh-HK';
  }

  const normalize = value => ({
    enabled: value?.enabled === true,
    target: targetFor(value?.target),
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
