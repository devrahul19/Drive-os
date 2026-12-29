// Generates every PWA icon from one SVG. Run with: npm run icons
// Requires no native tooling (uses the `sharp` dev dependency).
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
await mkdir(out, { recursive: true });

// `pad` shrinks the glyph so maskable icons keep it inside the safe zone.
const svg = (pad = 0) => `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b1b20"/><stop offset="1" stop-color="#050507"/>
    </linearGradient>
    <linearGradient id="arrow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4cc2ff"/><stop offset="1" stop-color="#0a64ff"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(512 512) scale(${1 - pad}) translate(-512 -512)">
    <circle cx="512" cy="512" r="330" fill="none" stroke="#2c2c31" stroke-width="44"/>
    <path d="M512 232 L742 760 L512 650 L282 760 Z" fill="url(#arrow)" stroke="url(#arrow)" stroke-width="40" stroke-linejoin="round"/>
  </g>
</svg>`;

const jobs = [
  ['icon-192.png', 192, 0],
  ['icon-512.png', 512, 0],
  ['icon-maskable-512.png', 512, 0.18],
  ['apple-touch-icon.png', 180, 0],
];
for (const [name, size, pad] of jobs) {
  await sharp(Buffer.from(svg(pad))).resize(size, size).png().toFile(join(out, name));
  console.log('wrote', name);
}
await writeFile(join(out, 'icon.svg'), svg(0));

// ---- Source art for native icons/splash (consumed by `npm run assets` -> @capacitor/assets) ----
const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
await mkdir(assets, { recursive: true });
const glyphOnly = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs><linearGradient id="arrow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4cc2ff"/><stop offset="1" stop-color="#0a64ff"/></linearGradient></defs>
  <g transform="translate(512 512) scale(0.62) translate(-512 -512)">
    <circle cx="512" cy="512" r="330" fill="none" stroke="#2c2c31" stroke-width="44"/>
    <path d="M512 232 L742 760 L512 650 L282 760 Z" fill="url(#arrow)" stroke="url(#arrow)" stroke-width="40" stroke-linejoin="round"/>
  </g>
</svg>`;
const flat = (hex, size) => sharp({ create: { width: size, height: size, channels: 4, background: hex } }).png();
await sharp(Buffer.from(svg(0))).resize(1024, 1024).png().toFile(join(assets, 'icon-only.png'));
await sharp(Buffer.from(glyphOnly)).png().toFile(join(assets, 'icon-foreground.png'));
await flat('#0b0b10', 1024).toFile(join(assets, 'icon-background.png'));
// Plain black splash: the in-app boot animation takes over seamlessly.
await flat('#000000', 2732).toFile(join(assets, 'splash.png'));
await flat('#000000', 2732).toFile(join(assets, 'splash-dark.png'));
console.log('wrote native source assets');
console.log('wrote icon.svg');
