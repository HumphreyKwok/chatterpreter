# 貢獻社群詞彙表

**繁體中文** · [English](#english)

想讓其他觀眾在 **Glossary** 選單選到你喜歡的實況主或遊戲嗎？你可以請 AI 助手從頭整理一整份詞彙表。只想補一個詞，也可以直接[在 GitHub 提交建議](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml)，附上日文原文、建議譯法和使用情境。

<a name="agent-zh-tw"></a>

## 請 AI 助手建立詞彙表並投稿

假設你是 hololive 的粉絲，想讓台灣觀眾看懂さくらみこ直播裡的「み俺誇」。先 [Fork Chatterpreter](https://github.com/HumphreyKwok/chatterpreter/fork)，用程式開發助手開啟你的副本，貼上以下提示詞。換成其他社群時，只要改第一段。你不必先整理好詞表，也不用自己改 JSON。

```text
我是 hololive 的粉絲，想在 Chatterpreter 的 Glossary 選單新增「Sakura Miko」，
讓台灣觀眾看懂さくらみこ直播的日文留言。請從「み俺誇」這類粉絲內梗開始，
也整理暱稱、開場和收台招呼，幫我把整份台灣繁中詞彙表投稿到 GitHub。

請先讀 CONTRIBUTING.md，確認是否已有這個社群的詞彙表。從官方介紹和公開
直播找用例，列出日文、建議譯法、使用情境和來源連結，讓我核對。
我可以補充粉絲常用的說法。查不到的先問我，別猜，也不要引用觀眾的帳號或留言。

我確認後，請在新分支建立或補充這份詞彙表，檢查別名和既有翻譯規則，
保留其他地區的譯文。照指南產生目錄、執行測試，並準備 Chrome 試用版。
給我幾則自擬留言的翻譯對照、測試結果和 Pull Request 草稿。
等我確認要公開投稿後，再推送到我的 Fork，向原專案的 main 提交 Pull Request，
並把連結給我。若無法操作 GitHub，請告訴我在網頁上要怎麼做。
```

只想修正現有詞彙表時，第一段可以改成「請在《終末地》詞彙表補上『工場ガチ勢』的台灣繁中譯法『工廠狂人』，形容花很多時間調整生產線的玩家。」

[試用和投稿](#checks-zh-tw) · [手動編輯](#manual-zh-tw)

<a name="manual-zh-tw"></a>

## 修改《終末地》詞彙表

先在 GitHub 上 Fork 這個儲存庫，再編輯 [`packs/endfield.json`](packs/endfield.json)。如果原文已經收錄，直接改那一列。要加新詞，就在 `terms` 陣列裡新增一列，各列之間用逗號隔開。以下是檔案裡現有的例子。

```json
["天井", "保底", "保底", "保底", "pity"]
```

五個欄位依序是**日文原文、繁體中文（香港）、繁體中文（台灣）、簡體中文、英文**。

- 同一個詞有幾種日文寫法時，用 `|` 分隔，例如 `レーヴァテイン|レヴァテイン`。每個日文寫法在同一份詞彙表中只能出現一次。盡量避免太短、容易誤判的暱稱。
- 暫時沒有譯文的欄位填 `null`，每列至少要有一個譯文。舊版三欄格式的繁中譯文會同時用於香港和台灣。缺少簡中譯文時由 Chrome 翻譯。
- 聊天室的回應可以用香港粵語或台灣慣用語，簡體中文採用中性用詞。專有名詞請附公開來源。範例請自行撰寫，勿提交私人紀錄或他人的圖像。

## 建立其他社群的詞彙表

例如，在 `packs/sakura-miko.json` 建立以下詞彙表。日文用法可參考 [hololive 官方介紹](https://hololive.hololivepro.com/talents/sakuramiko/)。以下是示範譯法，未收錄在擴充功能中。

```json
{
  "id": "sakura-miko",
  "name": "Sakura Miko",
  "game": false,
  "terms": [
    ["さくらみこ", null, "櫻巫女", null, "Sakura Miko"],
    ["みこち", null, "Mikochi", null, "Mikochi"],
    ["にゃっはろ", null, "喵哈囉", null, "Nya-hello"],
    ["おつみこ", null, "Miko 辛苦了", null, "Otsu-Miko"],
    ["み俺誇", null, "Miko，我以妳為榮", null, "Proud of you, Miko"]
  ]
}
```

- `id` 必須和不含副檔名的檔名相同。長度為 2 至 32 個字元，以小寫英文字母開頭，後面可用小寫英文字母、數字和連字號。`general` 是保留名稱。
- `name` 是選單裡的名稱，最多 24 個字元，不能與其他詞彙表重複。
- `game` 設成 `true` 時，會一併套用抽卡等遊戲用語。每份詞彙表可收錄 1 至 1,500 列，含別名最多 5,000 種日文寫法，檔案上限為 1 MiB。

<a name="checks-zh-tw"></a>

## 檢查和提交

在儲存庫根目錄使用 Node.js 22 或以上版本執行以下指令。

```sh
node scripts/packs.mjs
node scripts/packs.mjs --check
node --test
node scripts/package.mjs --preview
```

1. 在 `chrome://extensions` 暫停原本的 Chatterpreter，開啟開發人員模式，載入未封裝的 `dist/preview`。這份試用版只用本機詞彙表。重新整理 YouTube，選擇 **Sakura Miko**，試試「み俺誇！」和含有暱稱的句子。切回 **General**，確認專用譯法已停用。
2. 將 `packs/sakura-miko.json` 和自動產生的 `catalogue.json` 提交到你 Fork 的分支。修改內建詞彙表時，也要一併提交腳本更新的 `src/packs.js` 和 `src/topics.js`。請勿提交 `dist/`。
3. 在 GitHub 選 **Compare & pull request**，目標選 `HumphreyKwok/chatterpreter` 的 `main`。附上來源、自擬例句及測試結果，列明尚未測試的部分，再按 **Create pull request**。
4. 維護者審核並合併後，使用 1.0.2 或以上版本的觀眾可按 **Refresh glossaries** 更新清單，再選取詞彙表下載。GitHub 的快取可能需要幾分鐘才更新。單純新增或修改詞條無須發行新版擴充功能。

## 其他問題

[回報問題](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml)時，請提供 Chrome 和擴充功能的版本、直播或回放模式、語言、詞彙表及重現步驟。請移除帳號、私人連結及個人資料。修改程式碼時，請盡量補上對應測試。

程式碼和詞彙資料以 [MIT 授權](LICENSE) 提交，面具圖像另見[圖像使用說明](ARTWORK.md)。

---

<a name="english"></a>

# Contribute a community glossary

You can give a streamer, game or fandom its own entry in the **Glossary** menu. For a single correction, [open an issue](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml) with the Japanese phrase, your translation and when you’d use it. Traditional Chinese and English are both welcome.

<a name="agent-en"></a>

## Create and submit a glossary with a coding agent

Suppose you watch Sakura Miko and want other fans to understand why chat fills with み俺誇. [Fork Chatterpreter](https://github.com/HumphreyKwok/chatterpreter/fork), open your copy in a coding agent and paste this prompt. For a different community, change just the first paragraph. You can start without a word list or any knowledge of JSON.

```text
I’m a hololive fan. I want viewers to be able to pick Sakura Miko in Chatterpreter’s
Glossary menu and follow さくらみこ’s Japanese chat in English. Start with fan jokes
like み俺誇, then look for nicknames, greetings and sign-offs. Help me contribute
the whole glossary on GitHub.

Read CONTRIBUTING.md and check whether this community already has a glossary.
Use official profiles and public streams to draft a table of Japanese phrases,
suggested translations, when fans use them and links to the sources. Let me review
the wording. Ask about anything you can’t verify. Leave out usernames and chat logs.

Once I confirm the list, create or extend the glossary on a new branch. Check
aliases and existing reactions, and preserve other translations. Follow the guide
to generate the catalogue, run the tests and prepare a local Chrome preview.
Show me original examples with their translations, the test results and a draft PR.
Once I approve public submission, push the branch to my fork, open a pull request
against the original project’s main branch and give me the link. If you can’t
access GitHub, walk me through the web steps.
```

For a small edit, replace the first paragraph with something like “Add 工場ガチ勢 to Endfield as ‘factory fanatic’ in English. We use it for players who spend hours tuning production lines.”

[Preview and submit](#check-the-change) · [Edit by hand](#edit-an-endfield-term)

## Edit an Endfield term

Fork the repository and edit [`packs/endfield.json`](packs/endfield.json). To change an existing entry, edit its row. To add a term, insert a new row in `terms`, using a comma between rows. For example, the file already contains this entry for the gacha term 天井.

```json
["天井", "保底", "保底", "保底", "pity"]
```

The column order and the checks below apply to existing and new glossaries.

## Add a glossary

Create `packs/sakura-miko.json` for this example. The filename must match the ID. Use 2–32 lowercase letters, digits or hyphens, starting with a letter. The ID `general` is reserved.

These illustrative translations draw on [hololive’s Japanese profile](https://hololive.hololivepro.com/talents/sakuramiko/) and [English profile](https://hololive.hololivepro.com/en/talents/sakuramiko/). Sakura Miko is an example here, not a bundled glossary.

```json
{
  "id": "sakura-miko",
  "name": "Sakura Miko",
  "game": false,
  "terms": [
    ["さくらみこ", null, "櫻巫女", null, "Sakura Miko"],
    ["みこち", null, "Mikochi", null, "Mikochi"],
    ["にゃっはろ", null, "喵哈囉", null, "Nya-hello"],
    ["おつみこ", null, "Miko 辛苦了", null, "Otsu-Miko"],
    ["み俺誇", null, "Miko，我以妳為榮", null, "Proud of you, Miko"]
  ]
}
```

Each row contains **Japanese, Traditional Chinese (Hong Kong), Traditional Chinese (Taiwan), Simplified Chinese and English**, in that order. Separate Japanese aliases with `|`. Use `null` for a missing translation. Legacy three-column rows still supply both Traditional options and English. Chrome handles missing Simplified translations.

Each spelling can occur only once per pack. Use 1–1,500 rows with at least one translation per row, up to 5,000 spellings including aliases and 1 MiB per file. The display name must be unique and at most 24 characters long. Set `game` to `true` to include gaming reactions such as gacha slang.

Choose a precise term over a short ambiguous nickname. Keep Hong Kong and Taiwan vocabulary distinct where they differ. Use Cantonese reactions for Hong Kong, Taiwanese expressions for Taiwan and neutral wording for Simplified Chinese. Avoid mainland internet slang. Use your own examples and cite public references for specialised names. Do not submit private chat logs or copied artwork.

## Check the change

With Node.js 22 or newer, run these commands from the repository root.

```sh
node scripts/packs.mjs
node scripts/packs.mjs --check
node --test
node scripts/package.mjs --preview
```

1. Temporarily disable your regular copy in `chrome://extensions`. In Developer mode, use **Load unpacked** to load `dist/preview`. This copy only uses local glossaries. Refresh YouTube, choose **Sakura Miko**, and check “み俺誇!” and a sentence containing a nickname. Switch back to **General** and check that the fan translations stop applying.
2. Commit `packs/sakura-miko.json` and the generated `catalogue.json` to your fork’s branch. For bundled glossary edits, include any changes the script makes to `src/packs.js` and `src/topics.js`. Leave out `dist/`.
3. Push your branch and choose **Compare & pull request** on GitHub. Target `main` in `HumphreyKwok/chatterpreter`. Include sources, made-up chat examples, test results and anything you couldn’t check. Click **Create pull request**.
4. Once a maintainer reviews and merges the PR, viewers with 1.0.2 or later can click **Refresh glossaries** and select the new entry to download it. GitHub’s cache may take a few minutes to update. Glossary changes need no extension release.

## Other changes

For a [bug report](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml), include your Chrome and extension versions, live or replay mode, target language, glossary and a short reproducible example. Remove usernames and other identifying details. For code changes, include a test for the behaviour you changed where practical.

Contributions to the software and glossary data are made under the [MIT licence](LICENSE). The [fan artwork](ARTWORK.md#english) is separate.
