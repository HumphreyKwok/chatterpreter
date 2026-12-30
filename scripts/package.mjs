// Only ship the named extension files, public notices and toolbar assets.
import { execFileSync } from 'node:child_process';
import { copyFileSync, lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildScripts } from './packs.mjs';

const root = new URL('../', import.meta.url);
const cwd = fileURLToPath(root);
const files = [
  'manifest.json', 'LICENSE', 'ARTWORK.md', 'PRIVACY.md',
  'icons/16.png', 'icons/32.png', 'icons/48.png', 'icons/128.png',
  'icons/16-white.png', 'icons/32-white.png', 'icons/48-white.png',
  'media/wordmark.svg', 'media/wordmark-dark.svg',
  'src/popup.html', 'src/popup.css', 'src/popup.js', 'src/settings.js', 'src/topics.js',
  'src/pack-format.js', 'src/catalogue.js',
  'src/toolbar.js', 'src/theme.html', 'src/theme.js', 'src/bridge.js',
  'src/messages.js', 'src/packs.js', 'src/reactions.js', 'src/glossary.js',
  'src/queue.js', 'src/main.js', 'src/view.js', 'src/styles.css',
];

execFileSync(process.execPath, ['scripts/packs.mjs', '--check'], { cwd, stdio: 'inherit' });
for (const file of files) {
  if (!lstatSync(new URL(file, root)).isFile()) throw Error('Expected a regular file at ' + file);
}
// Contributors can try their unpublished data without changing the release bundle.
if (process.argv.includes('--preview')) {
  const preview = new URL('dist/preview/', root);
  const scripts = buildScripts(true);
  for (const file of files) {
    const target = new URL(file, preview);
    mkdirSync(new URL('.', target), { recursive: true });
    if (scripts[file]) writeFileSync(target, scripts[file]);
    else copyFileSync(new URL(file, root), target);
  }
  process.exit(0);
}

// Write a fresh archive so a previous build cannot contribute stale entries.
const zip = execFileSync('zip', ['-qX', '-', ...files], { cwd, maxBuffer: 10 * 1024 * 1024 });
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/chatterpreter.zip', root), zip);
