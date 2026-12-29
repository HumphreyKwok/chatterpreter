# Chatterpreter privacy notice

Chatterpreter translates Japanese messages in YouTube live chats and chat replays. It runs in frames whose URLs match `https://www.youtube.com/live_chat*`.

## Chat messages

When translation is enabled, Chatterpreter reads typed messages from the chat and copies of chat responses that YouTube already downloads. It uses bundled glossaries and Chrome’s on-device translator. Chrome may contact its own servers to download language packs.

Chatterpreter keeps recent translations in memory while a chat is active. Turning translation off clears the queue and cache and restores the original messages. The extension does not store chat history on disk, operate a translation server, send messages to a remote service or include analytics or advertising.

## Preferences and permissions

- **storage** saves the switch, target language and glossary locally in the Chrome profile. If these are missing, an older version’s preferences may be imported from YouTube site storage. The extension does not sync preferences to a separate account.
- **offscreen** lets a local document detect the device colour scheme for the toolbar icon. The chat frame also reports a light or dark preference to the extension.
- The popup asks the current tab’s chat script for translation status and timing while it is open. It does not request browsing history, tab titles or URLs.

The translation code runs in YouTube’s page context. The chat page can observe the applied settings, status events and displayed translations. YouTube’s own data practices are separate.

## Removing data and contacting the project

Removing the extension clears its local extension settings. If you used an earlier version, legacy preferences may remain in YouTube site storage until you clear that site’s data.

For questions, [open a GitHub issue](https://github.com/HumphreyKwok/chatterpreter/issues). Issues are public. Omit private messages, usernames, account details and personal data.
