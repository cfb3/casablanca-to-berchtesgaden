// Renders a thumbnail of each memoir map for the Maps index. Run from site/
// after a map changes: `node scripts/map-thumbs.mjs`. The output is committed.
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const data = join(here, '..', 'src', 'data', 'maps');
const pub = join(here, '..', 'public', 'images', 'memoir', 'maps');
const out = join(pub, 'thumbs');
mkdirSync(out, { recursive: true });

for (const f of readdirSync(data).filter((f) => f.endsWith('.json'))) {
  const id = f.replace(/\.json$/, '');
  const terrain = await sharp(join(pub, `${id}-terrain.webp`)).png().toBuffer();
  const svg = readFileSync(join(data, `${id}.svg`), 'utf8').replace(
    `__BASE__images/memoir/maps/${id}-terrain.webp`,
    `data:image/png;base64,${terrain.toString('base64')}`,
  );
  await sharp(Buffer.from(svg), { density: 72 })
    .resize({ width: 720 })
    .webp({ quality: 78 })
    .toFile(join(out, `${id}.webp`));
  console.log('thumb', id);
}
