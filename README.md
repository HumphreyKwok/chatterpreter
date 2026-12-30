<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/banner-dark.png">
  <img src="media/banner-light.png" width="100%" alt="Chatterpreter — YouTube 日文聊天室即時翻譯">
</picture>

**繁體中文** · [English](README.en.md)

# YouTube 日文聊天室即時翻譯

Chatterpreter 是一個免費的 Chrome 擴充功能，會直接在 YouTube 直播和回放的聊天室裡，把日文留言翻成中文或英文。把滑鼠移到譯文上就能看原文。

作為《明日方舟：終末地》的日配玩家，想在新版本前瞻聽到熟悉的聲音，就只能看日文直播。我寫 Chatterpreter，是因為我也想看懂日本玩家在聊什麼。

**翻譯全程在你的電腦上完成。** Chatterpreter 不會上傳留言或譯文，也不需要帳號或 API 金鑰。[隱私權聲明](PRIVACY.md)

[互動示範](https://chatterpreter.hinzik.dev/#demo) · [下載最新版 ZIP](https://github.com/HumphreyKwok/chatterpreter/releases/latest/download/chatterpreter.zip) · [安裝說明](#install-in-chrome) · [貢獻社群詞彙表](CONTRIBUTING.md) · [回報問題](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml)

<img src="media/chat-zh-TW.gif" width="672" alt="模擬《終末地》聊天室。日文留言向上捲動，越過黃線時，「管理人さん！」變成「管理員！」，「引くしかない」變成「非抽不可」。">

黃線只用來示範同一則留言翻譯前後的差別。實際使用時，譯文會直接取代原文，直播的聲音和字幕都不會變。

<a name="install-in-chrome"></a>

## 在 Chrome 安裝

需要電腦版 Chrome 138 或以上版本，並能使用 [Chrome 內建翻譯功能](https://developer.chrome.com/docs/ai/translator-api)。[Installation instructions in English](README.en.md#install-in-chrome)

1. [下載 `chatterpreter.zip`](https://github.com/HumphreyKwok/chatterpreter/releases/latest/download/chatterpreter.zip) 並解壓縮。把解壓縮後的資料夾放在固定位置，安裝後也要保留。
2. 在 Chrome 的網址列輸入 `chrome://extensions`，開啟右上角的「開發人員模式」。
3. 按「載入未封裝項目」（**Load unpacked**），選擇直接包含 `manifest.json` 的資料夾。macOS 可以按 **⌘⇧G** 輸入路徑。
4. 從 Chrome 的擴充功能選單將 Chatterpreter 釘選到工具列，重新整理已開啟的 YouTube 分頁。

更新時，將新版檔案放回同一個資料夾，在擴充功能頁面按 Chatterpreter 的重新載入按鈕，再重新整理 YouTube。如果裝過另一份，請先停用舊的，以免重複翻譯。

<a name="translate-chat"></a>

## 使用方式

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/popup-dark.png">
  <img src="media/popup-light.png" width="310" alt="Chrome 工具列選單，已選擇繁體中文（香港）和 Endfield 詞彙表">
</picture>

1. 點工具列上的面具圖示，在 **Translate to** 選擇繁體中文（台灣）、繁體中文（香港）、簡體中文或英文。
2. 看《終末地》直播時，在 **Glossary** 選 **Endfield**。一般直播可以選 **General**。
3. 開啟 **Translate Japanese chat**。首次使用時，如果聊天室出現 **Download language pack**，按一下讓 Chrome 下載語言套件。下載進度會顯示在工具列選單。

同一個 Chrome 使用者設定檔裡，已開啟和之後開啟的 YouTube 聊天室都會套用這些設定。翻譯完成前會先顯示日文，關閉翻譯後會還原所有留言。YouTube 的表情圖片會顯示在留言末尾。

## 《終末地》詞彙表與內梗

Chatterpreter 專為《終末地》設計。玩家說「天井」是在聊抽卡的保底，叫「チェンちゃん」則是在說陳千語。這些譯法都收錄在 [Endfield 詞彙表](packs/endfield.json) 裡。

| 日文原文 | 繁體中文（台灣） | 繁體中文（香港） | 簡體中文 | English |
| --- | --- | --- | --- | --- |
| 管理人さん！ | 管理員！ | 管理員！ | 管理员！ | Endministrator! |
| チェンちゃん！ | 陳千語！ | 陳千語！ | 陈千语！ | Chen Qianyu! |
| 引くしかない | 非抽不可 | 唔抽唔得 | 非抽不可 | Gotta pull |
| 天井！？ | 保底！？ | 保底！？ | 保底！？ | pity!? |
| まじかよ！？ | 真的假的！？ | 真係㗎！？ | 真的吗！？ | Seriously!? |

台灣和香港選項共用 Chrome 的繁體中文模型，分別套用當地的用語和常見回應。較長的句子可能會得到相同譯文。簡體中文使用獨立模型。舊版選擇「繁體中文」的使用者，更新後會保留香港用語。

你可以[在 GitHub 建議譯法](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml)，寫下日文原文、你們平常怎麼說，以及什麼時候會用到。

想在 **Glossary** 選單加入你喜歡的實況主或遊戲嗎？[複製這段以 Sakura Miko 為例的提示詞](CONTRIBUTING.md#agent-zh-tw)，讓 AI 助手整理粉絲常用的內梗、製作試用版，等你確認後再投稿。也可以[自己編輯詞彙表](CONTRIBUTING.md#manual-zh-tw)。

**從 1.0.2 版起**，開啟工具列選單時，擴充功能每天最多會自動向 GitHub 查詢一次詞彙表清單。也可以按 **Refresh glossaries** 手動更新。選取詞彙表才會下載，更新失敗時會沿用本機版本。Endfield 和 Photography 已內建。舊版使用者需要先更新一次擴充功能。

## 翻譯速度與限制

- 開啟翻譯時會先處理最近 25 則留言。畫面上的留言優先，相同內容可以共用譯文。回放時，Chatterpreter 會利用 YouTube 已經下載的留言預先翻譯，不會額外向 YouTube 索取留言。
- 工具列顯示最近的等待時間中位數。**On time** 表示從留言出現到顯示譯文的等待時間中位數低於 1 毫秒。聊天室很活躍或跳轉回放進度時，翻譯可能暫時跟不上。
- 只翻譯文字留言。較長的句子由 Chrome 處理，人名和笑話有時會翻錯。中日文有共用的漢字，部分中文留言也可能被判定為日文。YouTube 更改聊天室版面也可能影響功能。

## 權限與開發

擴充功能只在 YouTube 直播和回放的聊天室框架內處理留言。`storage` 用來儲存翻譯開關、語言及詞彙表，`offscreen` 用來讓工具列圖示配合裝置的深淺色模式。下載詞彙表時，GitHub 會收到你的 IP 位址和詞彙表檔名。Chrome 自訂主題可能讓顯示的顏色有所不同。

開發時可以直接載入這個儲存庫。使用 Node.js 22 或以上版本，不需要安裝 npm 套件。

```sh
node scripts/packs.mjs --check
node --test
node scripts/package.mjs
```

最後一行使用系統的 `zip` 產生 `dist/chatterpreter.zip`。如需從 SVG 重新產生圖示，安裝 `rsvg-convert` 後執行 `node scripts/icons.mjs`。

## 授權與圖像

程式碼採用 [MIT 授權](LICENSE)。面具是《明日方舟：終末地》的非官方同人創作，授權範圍不包含該圖像。詳見[圖像使用說明](ARTWORK.md)。本專案與 YouTube、Google、GRYPHLINE 及 Hypergryph 並無隸屬關係。
