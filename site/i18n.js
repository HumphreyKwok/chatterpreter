// Traditional Chinese is the static page. Only dynamic labels need defaults here.
const translations = {
  'zh-TW': {
    pause: '暫停聊天室', resume: '繼續播放聊天室',
    onlyOriginal: '全部顯示日文原文', onlyTranslated: '全部顯示譯文',
    split: '上方 {percent}% 顯示譯文',
  },
  'zh-Hans': {
    title: 'Chatterpreter — YouTube 日语聊天室实时翻译',
    description: 'Chatterpreter 是专为《明日方舟：终末地》设计的免费 Chrome 扩展程序，可以在你的电脑上实时翻译 YouTube 日语聊天消息。你也可以通过 GitHub 自行添加圈内梗的译法。',
    navigation: '主菜单', tryDemo: '翻译演示', glossaries: '词汇表', faq: '常见问题',
    pageLanguage: '网页语言', github: '在 GitHub 上查看 Chatterpreter',
    eyeline: 'YouTube 直播和回放',
    headline: '日语聊天室', highlight: '实时翻译',
    purpose: 'Chatterpreter 是一款 Chrome 扩展程序，能直接在聊天室里把日语消息翻成中文或英文。把鼠标移到译文上就能看到原文。',
    story: '作为《明日方舟：终末地》的日配玩家，想在新版本前瞻里听到熟悉的声音，就只能看日语直播。',
    focus: '这个扩展专为《终末地》设计，你也可以通过 GitHub 自行添加圈内梗的译法。',
    install: 'Chrome 安装说明',
    local: '翻译全程在你的电脑上完成，Chatterpreter 不会上传消息或译文。', desktop: '需要使用桌面版 Chrome。',
    room: '直播聊天翻译演示', chat: '聊天室', demo: '演示', unit: ' 条', perSecond: '/秒',
    speed: '消息速度', auto: '自动', peak: '快速', slow: '慢速',
    pause: '暂停聊天滚动', resume: '继续聊天滚动',
    topics: '聊天主题和词汇表', general: '日常', endfield: '终末地',
    messages: '示例消息', divider: '翻译分隔线',
    dragHint: '向上拖动查看日语原文，向下拖动查看译文',
    onlyOriginal: '只显示日语原文', onlyTranslated: '只显示译文',
    split: '上方 {percent}% 显示译文', translateTo: '翻译成',
    community: '社区词汇表',
    terms: '《终末地》玩家聊到抽卡时，「天井」指的是「保底」。有人发「チェンちゃん」，说的是「陈千语」。这些译法都收录在《终末地》的词汇表里。',
    reactions: '「草」这样的常用语会直接翻成「笑死了」。较长的句子则由 Chrome 翻译。',
    contribute: '想为喜欢的主播或游戏创建词汇表吗？指南以 Sakura Miko 为例，演示如何让 AI 助手整理粉丝常用的梗、试用译法并在 GitHub 投稿。',
    suggest: '在 GitHub 上建议译法', build: '词汇表编辑指南',
    previous: '上一个例子', next: '下一个例子',
    english: '英语', traditional: '繁体中文', hongKong: '香港', taiwan: '台湾', simplified: '简体中文',
    requirements: '需要什么浏览器？',
    browser: '需要桌面版 Chrome 138 或更高版本，并且能使用 Chrome 内置的翻译功能。第一次翻译时，Chrome 可能会提示你下载语言包。',
    guide: '如何用 ZIP 文件安装', how: '如何在 YouTube 上使用？',
    setup: '打开直播或回放，点击 Chrome 工具栏上的面具图标，选择语言和词汇表，然后开启',
    usage: '。关掉这个选项，聊天室就会恢复原文。',
    tryDivider: '黄线只在本页的演示里出现。暂停后，把黄线上下拖过同一条消息，就能对照原文和译文。',
    audio: '也能翻译主播说的话吗？',
    audioAnswer: '不能。Chatterpreter 只翻译聊天室里的日语消息，直播的声音和字幕都不会变。',
    privacy: 'Chatterpreter 会上传我的数据吗？',
    privacyAnswer: '消息和译文都保留在你的电脑上。从 1.0.2 版起，打开工具栏菜单会定期向 GitHub 查询词汇表目录。下载时，GitHub 会收到你的 IP 地址和词汇表文件名。Chrome 第一次翻译时可能需要下载语言包。',
    notice: '隐私声明', by: '开发者',
    independent: '本项目与 YouTube、Google、GRYPHLINE 和 Hypergryph 没有隶属关系。',
    artwork: '面具图案说明', top: '返回顶部',
  },
  en: {
    title: 'Chatterpreter — Real-time Japanese chat translation for YouTube',
    description: 'Chatterpreter is a free Chrome extension built for Arknights: Endfield. It translates Japanese YouTube chat on your computer. You can add translations for inside jokes on GitHub.',
    navigation: 'Main', tryDemo: 'Live demo', glossaries: 'Glossaries', faq: 'FAQ',
    pageLanguage: 'Page language', github: 'View Chatterpreter on GitHub',
    eyeline: 'YouTube live streams and replays',
    headline: 'Japanese chat', highlight: 'translation',
    purpose: 'Chatterpreter is a Chrome extension that translates Japanese messages into English or Chinese in real time, right in YouTube chat. Hover over a translation to read the original.',
    story: 'I play Arknights: Endfield with Japanese voices. The Japanese stream is the only way to hear the same cast during previews of the next update.',
    focus: 'I built Chatterpreter for Endfield. You can add translations for your own community’s inside jokes on GitHub.',
    install: 'Chrome install guide',
    local: 'Translation runs on your computer. Chatterpreter doesn’t upload chat messages or translations.', desktop: 'Requires desktop Chrome.',
    room: 'Live chat demo', chat: 'Live chat', demo: 'Demo', unit: ' msg', perSecond: '/s',
    speed: 'Chat speed', auto: 'Auto', peak: 'Peak', slow: 'Slow',
    pause: 'Pause chat', resume: 'Resume chat',
    topics: 'Sample chat and glossary', general: 'General', endfield: 'Endfield',
    messages: 'Example messages', divider: 'Translation divider',
    dragHint: 'Drag up for Japanese or down for translations',
    onlyOriginal: 'Japanese only', onlyTranslated: 'All translated',
    split: 'Top {percent}% translated', translateTo: 'Translate to',
    community: 'Community glossaries',
    terms: 'When Endfield players talk about pulls, 天井 means “pity”. When they type チェンちゃん, they mean Chen Qianyu. Both entries are in the Endfield glossary.',
    reactions: 'Chatterpreter translates common reactions like 草 as “lol”. Chrome handles longer sentences.',
    contribute: 'Want to create a glossary for a streamer or game? The guide uses Sakura Miko as an example. It includes a prompt to help a coding agent research fan jokes, prepare a preview and submit a pull request.',
    suggest: 'Suggest a translation on GitHub', build: 'Glossary editing guide',
    previous: 'Previous example', next: 'Next example',
    english: 'English', traditional: 'Traditional Chinese', hongKong: 'Hong Kong', taiwan: 'Taiwan', simplified: 'Simplified Chinese',
    requirements: 'Which browsers work?',
    browser: 'You’ll need desktop Chrome 138 or later with its built-in translator available. Chrome may ask you to download a language pack the first time you translate a chat.',
    guide: 'Install from the release ZIP', how: 'How does it work on YouTube?',
    setup: 'Open a live stream or replay. Click the mask in Chrome, choose a language and glossary, then turn on',
    usage: '. Turn it off to restore the original messages.',
    tryDivider: 'The yellow line only appears in the demo on this page. Pause the chat and drag the line across a message to compare it with the original.',
    audio: 'Does it translate what the streamer says?',
    audioAnswer: 'No. Chatterpreter only translates typed Japanese messages in chat. It leaves the audio and captions alone.',
    privacy: 'Does Chatterpreter upload my data?',
    privacyAnswer: 'Chat messages and translations stay on your computer. From version 1.0.2, opening the popup periodically checks GitHub for glossary updates. GitHub sees your IP address and which glossary you download. Chrome may need to download a language pack the first time you translate.',
    notice: 'Read the privacy notice', by: 'Made by',
    independent: 'Independent of YouTube, Google, GRYPHLINE and Hypergryph.',
    artwork: 'Mask artwork', top: 'Back to top',
  },
};

function pageLanguage(value) {
  return Object.hasOwn(translations, value) ? value : 'zh-TW';
}

function setupPageLanguage() {
  const picker = document.querySelector('.locales');
  const buttons = picker.querySelectorAll('button');
  const guides = Array.from(document.querySelectorAll('a[data-en-href]'), link => ({
    link, original: link.href, english: new URL(link.dataset.enHref, link.href).href,
  }));
  const defaults = { ...translations['zh-TW'] };
  const bindings = [];
  // Bind only text nodes and named attributes. Links, icons and controls stay in place.
  const attributes = { 'data-i18n': null, 'data-label': 'aria-label', 'data-tip': 'title', 'data-meta': 'content' };
  for (const [marker, attribute] of Object.entries(attributes)) {
    for (const element of document.querySelectorAll('[' + marker + ']')) {
      const key = element.getAttribute(marker);
      defaults[key] = attribute ? element.getAttribute(attribute) : element.textContent;
      bindings.push({ element, attribute, key });
    }
  }

  function apply(lang) {
    document.documentElement.lang = lang;
    const copy = lang === 'zh-TW' ? defaults : translations[lang];
    for (const { element, attribute, key } of bindings) {
      if (attribute) element.setAttribute(attribute, copy[key]);
      else element.textContent = copy[key];
    }
    for (const { link, original, english } of guides) link.href = lang === 'en' ? english : original;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.lang === lang));
    document.dispatchEvent(new Event('pagelanguagechange'));
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const lang = pageLanguage(button.lang);
      apply(lang);
      // Keep shared links in the chosen language without storing a visitor profile.
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        if (lang === 'zh-TW') url.searchParams.delete('lang');
        else url.searchParams.set('lang', lang);
        history.replaceState(history.state, '', url);
      }
    });
  }
  apply(pageLanguage(new URL(location.href).searchParams.get('lang')));
  picker.hidden = false;
}

if (typeof document !== 'undefined') setupPageLanguage();
