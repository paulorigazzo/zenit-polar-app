// The PWA icons are derived from the one source logo at build time, so the
// repository carries no generated binaries. Runs automatically before
// `npm run dev` and `npm run build` (see predev/prebuild in package.json).
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const logo = `${publicDir}zenit-polar-logo.png`;
const theme = '#020617';

// Plain resizes of the logo.
await sharp(logo).resize(192, 192).png().toFile(`${publicDir}icon-192.png`);
await sharp(logo)
  .resize(180, 180)
  .png()
  .toFile(`${publicDir}apple-touch-icon.png`);

// Maskable: the artwork at 76% on the theme background, so a circular or
// rounded crop never cuts the ZP.
for (const size of [192, 512]) {
  const art = Math.round(size * 0.76);
  const offset = Math.round((size - art) / 2);
  const resized = await sharp(logo).resize(art, art).png().toBuffer();
  await sharp({
    create: { width: size, height: size, channels: 3, background: theme },
  })
    .composite([{ input: resized, left: offset, top: offset }])
    .flatten({ background: theme })
    .png()
    .toFile(`${publicDir}icon-maskable-${size}.png`);
}
