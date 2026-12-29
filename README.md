<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/banner-dark.png">
  <img src="media/banner-light.png" width="100%" alt="Chatterpreter — Live chat translator">
</picture>

**Chatterpreter** translates Japanese YouTube live chat and replays into **English**, **繁體中文（香港）**, **繁體中文（台灣）** or **簡體中文**. Translation runs on your device without an account or API key.

[Download the latest ZIP](https://github.com/HumphreyKwok/chatterpreter/releases/latest/download/chatterpreter.zip) · [Request a glossary](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml) · [Report a bug](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml)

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

Click the mask in the Chrome toolbar. Choose a language and glossary, then turn on **Translate Japanese chat**. Use **General** for everyday chat, **Endfield** for game terms or **Photography** for camera vocabulary. These choices apply to all open and future YouTube chats in this Chrome profile.

The first time you use a language, Chrome may need to download a language pack. If prompted, click **Download language pack** in the chat. The menu shows progress and timing for the active tab.

Messages stay in Japanese until their translations are ready. Hover over a translation to read the original. YouTube emoji images appear at the end of the line. Turn the switch off to restore the original messages.

### One chat, four ways to read it

| Japanese | 繁體中文（香港） | 繁體中文（台灣） | 簡體中文 | English |
|---|---|---|---|---|
| まじかよ！？ | 真係㗎！？ | 真的假的！？ | 真的吗！？ | Seriously!? |
| ありがとう | 多謝晒 | 謝謝啦 | 谢谢 | Thanks |
| やばい | 好誇張 | 太扯了 | 太夸张了 | No way |
| 管理人さん！ | 管理員！ | 管理員！ | 管理员！ | Endministrator! |
| 一眼レフ | 單反相機 | 單眼相機 | 单反相机 | SLR camera |

The last two examples use the **Endfield** and **Photography** glossaries respectively. Both Traditional options use Chrome’s Traditional Chinese model. Chatterpreter applies separate glossary terms, chat reactions and wording adjustments for each region. Longer translations may share the same wording. Simplified Chinese uses a separate model and neutral chat vocabulary.

If you previously chose **繁體中文**, the extension keeps the Hong Kong reactions after updating.

## Add a game or hobby

[Open an issue](https://github.com/HumphreyKwok/chatterpreter/issues/new/choose) with Japanese terms and the wording your community uses. To contribute a pack yourself, follow the [glossary guide](CONTRIBUTING.md). You can add one with a single JSON file and regenerate the menus. No extension coding is needed.

## Privacy and permissions

Chat text stays on your device. Chatterpreter runs in YouTube live chat and replay frames. It uses `storage` for your three preferences and `offscreen` to follow the device colour scheme. Read the [privacy notice](PRIVACY.md).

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

The software is available under the [MIT licence](LICENSE). The mask is unofficial *Arknights: Endfield* fan art and is excluded from the software licence. See the [artwork notice](ARTWORK.md). Chatterpreter is an independent project with no affiliation with YouTube, Google, GRYPHLINE or Hypergryph.
