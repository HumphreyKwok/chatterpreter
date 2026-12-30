# Chatterpreter 隱私權聲明

**繁體中文** · [English](#english)

Chatterpreter 在你的電腦上翻譯 YouTube 直播和回放聊天室裡的日文留言。擴充功能只會在網址符合 `https://www.youtube.com/live_chat*` 的聊天室框架中執行翻譯。

## 聊天室資料

開啟翻譯後，Chatterpreter 會讀取畫面上的文字留言，以及 YouTube 已下載的聊天室回應副本，使用本機詞彙表和 Chrome 的本機翻譯功能處理。Chrome 可能會連線到自己的伺服器下載語言套件。

Chatterpreter 不會上傳留言或譯文，不會把聊天記錄寫入硬碟，也沒有翻譯伺服器、使用分析或廣告。聊天室開啟期間，最近的譯文會暫存在記憶體。關閉翻譯時，擴充功能會清空待處理的留言和譯文快取，並還原原文。

翻譯程式在 YouTube 網頁內執行。聊天室網頁可以讀取套用的設定、啟用中的詞彙表內容、狀態事件及畫面上的譯文。YouTube 如何處理資料，適用其自身的隱私權政策。

## 社群詞彙表

從 1.0.2 版起，開啟工具列選單時，擴充功能每 24 小時最多會自動向 GitHub 查詢一次公開詞彙表清單。按 **Refresh glossaries** 可手動查詢。選取的詞彙表尚未下載或有新版時，擴充功能會下載該份 JSON 檔。只開啟 YouTube 聊天室不會觸發查詢。

GitHub（`raw.githubusercontent.com`）會收到你的 IP 位址和請求路徑，因此可得知你下載了哪份詞彙表。請求不會包含 Cookie、留言、譯文、影片網址、影片 ID 或翻譯語言。擴充功能會將清單、最近檢查時間和已下載的詞彙表儲存在本機，解除安裝時一併移除。

## 設定與權限

- `storage` 將翻譯開關、目標語言和詞彙表儲存在本機的 Chrome 使用者設定檔。若尚未儲存，可能會從 YouTube 網站的本機儲存空間匯入舊版設定。Chatterpreter 不會將這些設定同步到其他帳號。
- `offscreen` 讓擴充功能透過本機的背景文件讀取裝置的深淺色模式，以調整工具列圖示。聊天室框架也會回報頁面使用的色彩模式。
- 開啟工具列選單時，選單會向目前分頁的聊天室程式查詢翻譯狀態和耗時。它不會要求讀取瀏覽記錄、分頁標題或網址。

## 移除資料及聯絡方式

解除安裝 Chatterpreter 會移除擴充功能在本機儲存的設定。舊版曾儲存在 YouTube 網站的設定，可能要清除該網站的資料才會移除。

如有疑問，請[在 GitHub 提出問題](https://github.com/HumphreyKwok/chatterpreter/issues)。Issue 會公開顯示，請勿附上私人訊息、使用者名稱、帳號或個人資料。

---

<a name="english"></a>

# Chatterpreter privacy notice

Chatterpreter translates Japanese messages in YouTube live chats and chat replays. It runs in frames whose URLs match `https://www.youtube.com/live_chat*`.

## Chat messages

When translation is enabled, Chatterpreter reads typed messages from the chat and copies of chat responses that YouTube already downloads. It uses local glossaries and Chrome’s on-device translator. Chrome may contact its own servers to download language packs.

Chatterpreter keeps recent translations in memory while a chat is active. Turning translation off clears the queue and translation cache and restores the original messages. The extension does not store chat history on disk, operate a translation server, send messages to a remote service or include analytics or advertising.

## Community glossaries

From version 1.0.2, opening the popup automatically checks the public GitHub catalogue at most once every 24 hours. **Refresh glossaries** checks on demand. The extension requests a glossary file only when the selected copy is missing or outdated. Opening a YouTube chat alone makes no glossary requests.

GitHub (`raw.githubusercontent.com`) receives your IP address and the requested path, which identifies the glossary you download. Requests omit cookies, chat messages, translations, video URLs, video IDs and your translation language. The catalogue, last check time and downloaded JSON data are stored locally and removed with the extension.

## Preferences and permissions

- **storage** saves the switch, target language and glossary locally in the Chrome profile. If these are missing, an older version’s preferences may be imported from YouTube site storage. The extension does not sync preferences to a separate account.
- **offscreen** lets a local document detect the device colour scheme for the toolbar icon. The chat frame also reports a light or dark preference to the extension.
- The popup asks the current tab’s chat script for translation status and timing while it is open. It does not request browsing history, tab titles or URLs.

The translation code runs in YouTube’s page context. The chat page can observe the applied settings, active glossary contents, status events and displayed translations. YouTube’s own data practices are separate.

## Removing data and contacting the project

Removing the extension clears its local extension settings. If you used an earlier version, legacy preferences may remain in YouTube site storage until you clear that site’s data.

For questions, [open a GitHub issue](https://github.com/HumphreyKwok/chatterpreter/issues). Issues are public. Omit private messages, usernames, account details and personal data.
