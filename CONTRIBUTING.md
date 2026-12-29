# Contributing to Chatterpreter

Know what people call a character, move or piece of equipment in your community? [Suggest a glossary](https://github.com/HumphreyKwok/chatterpreter/issues/new?template=glossary.yml) or open a pull request. A few terms and a short explanation of when people use them are enough to get started.

## Add a game or hobby

1. Fork the repository. Create a file in `packs/` or edit an existing one. [Photography](packs/photography.json) is a small working example.
2. Give the file a unique lowercase ID such as `astronomy.json`. The ID inside the file must match the filename without the extension. Use 2–32 letters, digits or hyphens, starting with a letter. The ID `general` is reserved.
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

Contributions to the software and glossary data are made under the [MIT licence](LICENSE). The [fan artwork](ARTWORK.md) is separate.
