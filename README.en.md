<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/banner-dark.png">
  <img src="media/banner-light.png" width="100%" alt="Chatterpreter — Live chat translator">
</picture>

[繁體中文](README.md) · **English**

# Japanese live chat translation for YouTube

Chatterpreter is a free Chrome extension that translates Japanese messages into Chinese or English in YouTube live chat and replays. Hover over a translation to read the original.

I play *Arknights: Endfield* with Japanese voices. To hear the same cast during previews of the next update, I have to watch the Japanese stream. I wrote Chatterpreter so I could follow what the other players were saying in chat.

**Translation runs on your computer.** Chatterpreter doesn’t upload chat messages or translations. You don’t need an account or an API key. [Privacy notice](PRIVACY.md#english)

[Interactive demo](https://chatterpreter.hinzik.dev/?lang=en#demo) · [Download the latest ZIP](https://github.com/HumphreyKwok/chatterpreter/releases/latest/download/chatterpreter.zip) · [Install in Chrome](#install-in-chrome) · [Contribute a glossary](CONTRIBUTING.md#english) · [Report a bug](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml)

<img src="media/chat-en.gif" width="672" alt="Simulated Endfield chat. As messages scroll up past the yellow line, 管理人さん！ becomes Endministrator! and 引くしかない becomes Gotta pull.">

The yellow line is only in this demo so you can compare each message with its translation. On YouTube, the translation replaces the message in place. Audio and captions stay the same.

## Install in Chrome

Use desktop Chrome 138 or newer with the [built-in translator](https://developer.chrome.com/docs/ai/translator-api) available.

1. Download **chatterpreter.zip** from [Releases](https://github.com/HumphreyKwok/chatterpreter/releases/latest), unzip it and keep the extracted folder somewhere permanent.
2. Open `chrome://extensions`, enable **Developer mode** and click **Load unpacked**. Choose the folder that directly contains `manifest.json`. On macOS you can press **⌘⇧G** in the picker to enter the folder path.
3. Pin **Chatterpreter** from Chrome’s Extensions menu. Refresh any YouTube tabs that were already open.

To update an unpacked install, replace the files in the same folder, click **Reload** on the extension card and refresh YouTube. Disable any previous copy to avoid translating twice.

## Translate chat

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/popup-dark.png">
  <img src="media/popup-light.png" width="310" alt="Chatterpreter with Hong Kong Traditional Chinese and the Endfield glossary selected">
</picture>

Click the mask in the Chrome toolbar. Under **Translate to**, choose English, Traditional Chinese (Taiwan or Hong Kong) or Simplified Chinese. For Endfield streams, choose **Endfield** under **Glossary**. Use **General** for everyday chat. Turn on **Translate Japanese chat**. These choices apply to all open and future YouTube chats in this Chrome profile.

The first time you use a language, Chrome may need to download a language pack. If prompted, click **Download language pack** in the chat. The menu shows progress and timing for the active tab.

Messages stay in Japanese until their translations are ready. Hover over a translation to read the original. YouTube emoji images appear at the end of the line. Turn the switch off to restore the original messages.

## Endfield glossary and community translations

I built Chatterpreter for *Endfield*. When players talk about pulls, 天井 means “pity”. When they type チェンちゃん, they mean Chen Qianyu. Both are in the [Endfield glossary](packs/endfield.json).

| Japanese | 繁體中文（台灣） | 繁體中文（香港） | 簡體中文 | English |
| --- | --- | --- | --- | --- |
| 管理人さん！ | 管理員！ | 管理員！ | 管理员！ | Endministrator! |
| チェンちゃん！ | 陳千語！ | 陳千語！ | 陈千语！ | Chen Qianyu! |
| 引くしかない | 非抽不可 | 唔抽唔得 | 非抽不可 | Gotta pull |
| 天井！？ | 保底！？ | 保底！？ | 保底！？ | pity!? |
| まじかよ！？ | 真的假的！？ | 真係㗎！？ | 真的吗！？ | Seriously!? |

Both Traditional options use Chrome’s Traditional Chinese model. Chatterpreter applies separate terms and chat reactions for each region. Longer translations may share the same wording. Simplified Chinese uses a separate model. If you previously chose **繁體中文**, the extension keeps the Hong Kong reactions after updating.

[Suggest a translation on GitHub](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml) with the Japanese phrase, what you’d call it and when you’d use it.

Want your favourite streamer or game to have its own entry in **Glossary**? [Copy the Sakura Miko prompt](CONTRIBUTING.md#agent-en). Your agent can research the community’s inside jokes, prepare a local preview and submit the glossary for review once you approve it. You can also [edit by hand](CONTRIBUTING.md#add-a-glossary).

**From version 1.0.2**, opening the popup checks GitHub for new glossaries at most once a day. Click **Refresh glossaries** to check sooner. Choose a glossary to download it. The latest working copy stays on your device, so a failed update won’t interrupt translation. Endfield and Photography are bundled. Earlier versions need a one-time extension update.

## Privacy and permissions

Chat text stays on your device. Chatterpreter runs in YouTube live chat and replay frames. It uses `storage` for preferences and downloaded glossaries and `offscreen` to follow the device colour scheme. GitHub sees your IP address and the glossary file you request. Read the [privacy notice](PRIVACY.md#english).

The toolbar mask turns white in dark mode and black in light mode. If Chrome overrides your device preference, the colour may follow the device until you open a chat. Custom themes can differ from the reported colour scheme.

## Speed and limitations

YouTube downloads some replay messages ahead of playback. The extension reads a copy of those responses and pre-translates messages without making additional chat requests. Messages already on screen take priority. Repeated text shares a translation. The last 25 messages are considered when translation starts.

The toolbar menu shows recent median timings. **On time** means the median wait after a message appeared was below one millisecond. A fast live chat or a jump through the replay can cause a temporary backlog.

Only typed chat is translated. Chrome handles longer sentences, so wording can vary by region, and some names, jokes and grammar will be wrong. Japanese and Chinese share many characters, so some Chinese messages can also be picked up. The extension depends on YouTube’s current chat layout.

## Development

Load this repository directly as an unpacked extension. For local checks use Node.js 22 or newer. No npm install is needed.

```sh
node scripts/packs.mjs --check
node --test
node scripts/package.mjs
```

The last command uses the system `zip` utility to build `dist/chatterpreter.zip`. To rebuild the PNGs from the SVG, use `node scripts/icons.mjs` with `rsvg-convert` installed.

## Licence and artwork

The software is available under the [MIT licence](LICENSE). The mask is unofficial *Arknights: Endfield* fan art and is excluded from the software licence. See the [artwork notice](ARTWORK.md#english). Chatterpreter is an independent project with no affiliation with YouTube, Google, GRYPHLINE or Hypergryph.
