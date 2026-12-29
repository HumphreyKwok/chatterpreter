// Local development only. The 128 px icon has a 16 px margin on each side.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const source = readFileSync(new URL('../icons/mark.svg', import.meta.url), 'utf8');
// Rasterise once at high resolution. Mirror the left half to keep antialiasing symmetric.
const rasterise = input => execFileSync('rsvg-convert', ['--width', '768'], { input }).toString('base64');
const black = rasterise(source);
const white = rasterise(source.replace('fill="#000000"', 'fill="#ffffff"'));
if (black === white) throw new Error('Expected the black silhouette in icons/mark.svg');

function render(master, size, suffix) {
  const inset = size === 128 ? 16 : 0;
  const side = size - 2 * inset;
  const frame = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
      width="${size}" height="${size}">
    <clipPath id="left"><rect width="${size / 2}" height="${size}"/></clipPath>
    <g id="half" clip-path="url(#left)">
      <image x="${inset}" y="${inset}" width="${side}" height="${side}" xlink:href="data:image/png;base64,${master}"/>
    </g>
    <use xlink:href="#half" transform="translate(${size} 0) scale(-1 1)"/>
  </svg>`;
  const png = execFileSync('rsvg-convert', [], { input: frame });
  writeFileSync(new URL('../icons/' + size + suffix + '.png', import.meta.url), png);
}

for (const size of [16, 32, 48, 128]) {
  render(black, size, '');
  if (size !== 128) render(white, size, '-white');
}
