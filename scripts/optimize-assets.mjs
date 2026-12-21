// Converts the generated mascot art to lightweight WebP files and builds PWA icons.
import sharp from 'sharp';
import { readdir, unlink, stat } from 'node:fs/promises';
import path from 'node:path';

const mascotDir = 'public/mascots';
const files = (await readdir(mascotDir)).filter((f) => f.endsWith('.png'));

for (const file of files) {
  const name = path.basename(file, '.png');
  const input = path.join(mascotDir, file);
  const isHero = name === 'hero-squad';
  const output = path.join(mascotDir, `${name}.webp`);
  let pipeline = sharp(input).rotate();
  pipeline = isHero
    ? pipeline.resize({ width: 1100, withoutEnlargement: true })
    : pipeline.resize(640, 640, { fit: 'cover', position: 'centre' });
  await pipeline.webp({ quality: 84, effort: 5 }).toFile(output);
  await unlink(input);
  console.log(`${name}: ${(await stat(output)).size} bytes`);
}

const iconSvg = await sharp('public/favicon.svg', { density: 384 }).resize(512, 512).png();
await iconSvg.clone().toFile('public/icons/icon-512.png');
await iconSvg.clone().resize(192, 192).toFile('public/icons/icon-192.png');
await iconSvg.clone().resize(180, 180).toFile('public/apple-touch-icon.png');

// Maskable icon: content sits inside the safe 80% circle.
const maskable = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#6c4cf1"/>
  <g transform="translate(76 76) scale(0.70)">
    <circle cx="382" cy="126" r="62" fill="#c9f26b"/>
    <path d="M382 86l11 27 29 3-22 19 7 28-25-15-25 15 7-28-22-19 29-3z" fill="#1e2430"/>
    <path d="M106 192c54-22 105-17 150 14 45-31 96-36 150-14v186c-55-19-105-11-150 24-45-35-95-43-150-24V192z" fill="#fff8ed"/>
    <path d="M256 206v196" stroke="#1e2430" stroke-width="18" stroke-linecap="round"/>
    <path d="M146 250c34-8 63-4 88 10M146 300c34-8 63-4 88 10M278 260c25-14 54-18 88-10M278 310c25-14 54-18 88-10" stroke="#6c4cf1" stroke-width="16" stroke-linecap="round"/>
    <path d="M256 206l-22-54 42 16 18-48 22 60z" fill="#ffd34e" stroke="#1e2430" stroke-width="12" stroke-linejoin="round"/>
  </g>
</svg>`;
await sharp(Buffer.from(maskable)).png().toFile('public/icons/icon-maskable-512.png');
console.log('Icons built.');
