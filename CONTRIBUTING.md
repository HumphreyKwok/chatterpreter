# 新增或修改翻譯

**繁體中文** · [English](#english)

想補一個角色暱稱或社群內梗，可以直接[在 GitHub 提交建議](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml)。附上日文原文、建議譯法和使用情境就可以了。只知道其中一種語言的譯法也沒關係。請用繁體中文或英文填寫，勿貼上私人對話或使用者名稱。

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

在 `packs/` 建立 JSON 檔。例如 `packs/astronomy.json` 的內容可以是以下範例。

```json
{
  "id": "astronomy",
  "name": "Astronomy",
  "game": false,
  "terms": [
    ["天体望遠鏡|望遠鏡", "望遠鏡", "望遠鏡", "望远镜", "telescope"],
    ["流星群", "流星雨", "流星雨", "流星雨", "meteor shower"]
  ]
}
```

- `id` 必須和不含副檔名的檔名相同。長度為 2 至 32 個字元，以小寫英文字母開頭，後面可用小寫英文字母、數字和連字號。`general` 是保留名稱。
- `name` 是選單裡的名稱，最多 24 個字元，不能與其他詞彙表重複。
- `game` 設成 `true` 時，會一併套用抽卡等遊戲用語。每份詞彙表可收錄 1 至 1,500 列。

## 檢查和提交

在儲存庫根目錄使用 Node.js 22 或以上版本執行以下指令。

```sh
node scripts/packs.mjs
node scripts/packs.mjs --check
node --test
```

第一行會重新產生選單和詞彙資料。提交 Pull Request 時，請一併提交修改的 JSON 檔、`src/packs.js` 和 `src/topics.js`。

在 Chrome 載入這個資料夾，重新整理 YouTube，選擇剛才修改的詞彙表。試試單獨出現的詞，以及包含這個詞的句子。切回 **General**，確認專用譯法不再套用。請在 Pull Request 說明你測試過哪些情況。

## 其他問題

[回報問題](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml)時，請提供 Chrome 和擴充功能的版本、直播或回放模式、語言、詞彙表及重現步驟。請移除帳號、私人連結及個人資料。修改程式碼時，請盡量補上對應測試。

程式碼和詞彙資料以 [MIT 授權](LICENSE) 提交，面具圖像另見[圖像使用說明](ARTWORK.md)。

---

<a name="english"></a>

# Contributing to Chatterpreter

[Suggest a translation](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml) or open a pull request. One Japanese phrase, your translation and a short explanation of when you use it are enough. You can write in Traditional Chinese or English.

## Edit an Endfield term

Fork the repository and edit [`packs/endfield.json`](packs/endfield.json). To change an existing entry, edit its row. To add a term, insert a new row in `terms`, using a comma between rows. For example, the file already contains this entry for the gacha term 天井.

```json
["天井", "保底", "保底", "保底", "pity"]
```

The column order and the checks below apply to existing and new glossaries.

## Add a glossary

1. Create a JSON file in `packs/` in your fork.
2. For `astronomy.json`, the ID is `astronomy`. Use 2–32 lowercase letters, digits or hyphens, starting with a letter. The ID `general` is reserved.
3. Use this example for `packs/astronomy.json`.

```json
{
  "id": "astronomy",
  "name": "Astronomy",
  "game": false,
  "terms": [
    ["天体望遠鏡|望遠鏡", "望遠鏡", "望遠鏡", "望远镜", "telescope"],
    ["流星群", "流星雨", "流星雨", "流星雨", "meteor shower"]
  ]
}
```

Each row contains **Japanese, Traditional Chinese (Hong Kong), Traditional Chinese (Taiwan), Simplified Chinese and English**, in that order. Separate Japanese aliases with `|`. Use `null` for a missing translation. Legacy three-column rows still supply both Traditional options and English. Chrome handles missing Simplified translations.

Each spelling can occur only once per pack. The display name must be unique and at most 24 characters long. Set `game` to `true` to include gaming reactions such as gacha slang.

Choose a precise term over a short ambiguous nickname. Keep Hong Kong and Taiwan vocabulary distinct where they differ. Use Cantonese reactions for Hong Kong, Taiwanese expressions for Taiwan and neutral wording for Simplified Chinese. Avoid mainland internet slang. Use your own examples and cite public references for specialised names. Do not submit private chat logs or copied artwork.

## Check the change

With Node.js 22 or newer, run these commands from the repository root.

```sh
node scripts/packs.mjs
node scripts/packs.mjs --check
node --test
```

The first command builds the translation data and menu list. Include the JSON and the two generated files, `src/packs.js` and `src/topics.js`, in your pull request. Tests exercise every spelling for each supplied translation.

Load the repository as an unpacked extension, refresh YouTube, and choose your glossary from the toolbar. Check a standalone term and a sentence containing it. Switch the glossary back to **General** and verify that the special term stops applying. Mention what you tested in your pull request.

## Other changes

For a [bug report](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=bug.yml), include your Chrome and extension versions, live or replay mode, target language, glossary and a short reproducible example. Remove usernames and other identifying details. For code changes, include a test for the behaviour you changed where practical.

Contributions to the software and glossary data are made under the [MIT licence](LICENSE). The [fan artwork](ARTWORK.md#english) is separate.
