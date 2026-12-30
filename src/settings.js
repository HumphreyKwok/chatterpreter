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

  function normalize(value) {
    const bundled = globalThis.__chatTranslator.packs.find(pack => pack.id === value?.topic);
    const pack = value?.pack;
    const result = { enabled: value?.enabled === true, target: targetFor(value?.target), topic: bundled?.id ?? 'general' };
    if (pack && pack.id === value.topic && pack.id !== 'general' && Array.isArray(pack.terms)) {
      return { ...result, topic: pack.id, pack };
    }
    return result;
  }

  async function load(migrate) {
    const { settings } = await chrome.storage.local.get('settings');
    const previous = settings === undefined && migrate ? migrate() : null;
    // Never take a glossary from YouTube's legacy page storage.
    const result = normalize(settings ?? { enabled: previous?.enabled, target: previous?.target, topic: previous?.topic });
    if (previous) await save(result);
    return result;
  }

  const save = (value, downloads) => chrome.storage.local.set({
    settings: normalize(value), ...(downloads ? { downloads } : {}),
  });
  globalThis.__chatTranslator = { settings: { normalize, load, save } };
})();
