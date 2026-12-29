const scheme = matchMedia('(prefers-color-scheme: dark)');
function reportScheme() {
  if (!chrome.runtime?.id) return;
  chrome.runtime.sendMessage({ dark: scheme.matches })
    .catch(error => console.warn('Chatterpreter could not report the colour scheme', error));
}
scheme.addEventListener('change', reportScheme);
reportScheme();
