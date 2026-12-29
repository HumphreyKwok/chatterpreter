// Everything that touches the chat page: finding messages, showing translations, and requesting a language pack.
(() => {
  const MESSAGE_SELECTOR = [
    'yt-live-chat-text-message-renderer',
    'yt-live-chat-paid-message-renderer',
    'yt-live-chat-membership-item-renderer',
  ].join(',');
  const LINE_CLASS = 'chat-translator-line';
  const HIDDEN_CLASS = 'chat-translator-hidden';
  const PINNED_SLACK_PX = 40;

  const messagesIn = (node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    if (node.matches(MESSAGE_SELECTOR)) return [node];
    return [...node.querySelectorAll(MESSAGE_SELECTOR)];
  };

  const currentMessages = () => messagesIn(document.documentElement);

  // Watches the whole frame, because YouTube replaces the list when you switch
  // between "Top chat" and "Live chat".
  const watchMessages = (onMessage) => {
    const observer = new MutationObserver((mutations) => {
      mutations
        .flatMap((mutation) => [...mutation.addedNodes])
        .flatMap(messagesIn)
        .forEach(onMessage);
    });
    observer.observe(document, { childList: true, subtree: true });
  };

  // Translated text can make the list taller than YouTube expects, so correct its height
  // and stay at the newest message if the reader was already there.
  let isFitScheduled = false;
  const fitList = () => {
    if (isFitScheduled) return;
    isFitScheduled = true;
    requestAnimationFrame(() => {
      isFitScheduled = false;
      const list = document.querySelector('yt-live-chat-item-list-renderer');
      const scroller = list?.querySelector('#item-scroller');
      const offset = list?.querySelector('#item-offset');
      const items = list?.querySelector('#items');
      if (!scroller || !offset || !items) return;
      const distance = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      if (items.offsetHeight > offset.offsetHeight) offset.style.height = `${items.offsetHeight}px`;
      if (distance < PINNED_SLACK_PX) scroller.scrollTop = scroller.scrollHeight;
    });
  };

  const copyEmoji = (image) => {
    const copy = image.cloneNode();
    copy.removeAttribute('id');
    return copy;
  };

  // Shows the translation in place of the Japanese. Emoji move to the end of the message,
  // and hovering over it shows the original text.
  const showTranslation = (messageElement, translation, target) => {
    const original = messageElement.querySelector('#message');
    if (!original) return;
    const existing = messageElement.querySelector(`.${LINE_CLASS}`);
    const line = existing ?? document.createElement('span');
    line.className = LINE_CLASS;
    line.lang = target;
    line.title = original.textContent;
    line.replaceChildren(translation, ...[...original.querySelectorAll('img')].map(copyEmoji));
    if (!existing) original.after(line);
    original.classList.add(HIDDEN_CLASS);
    fitList();
  };

  const clearTranslations = () => {
    document.querySelectorAll(`.${LINE_CLASS}`).forEach((line) => line.remove());
    document
      .querySelectorAll(`.${HIDDEN_CLASS}`)
      .forEach((original) => original.classList.remove(HIDDEN_CLASS));
    fitList();
  };

  const promptDownload = onClick => {
    const button = document.createElement('button');
    button.id = 'chatterpreter-download';
    button.type = 'button';
    button.textContent = 'Download language pack';
    button.addEventListener('click', onClick, { once: true });
    document.body.append(button);
    return button;
  };

  globalThis.__chatTranslator = {
    ...globalThis.__chatTranslator,
    view: { currentMessages, watchMessages, showTranslation, clearTranslations, promptDownload },
  };
})();
