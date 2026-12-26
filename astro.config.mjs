import { defineConfig } from 'astro/config';
import { readFileSync, existsSync } from 'node:fs';
import rehypeTerms from './src/lib/rehype-terms.mjs';
import rehypeMaps from './src/lib/rehype-maps.mjs';
import rehypeMemoirContents from './src/lib/rehype-memoir-contents.mjs';
import rehypeMemoirPhotos from './src/lib/rehype-chapter-photos.mjs';

// GitHub Pages serves a project site from /<repo-name>/. Set SITE_BASE to that
// path in the deploy workflow; local dev uses the root.
const base = process.env.SITE_BASE || '/';
const site = process.env.SITE_URL || 'https://example.github.io';

const termsFile = new URL('./src/data/terms.json', import.meta.url);
const terms = existsSync(termsFile) ? JSON.parse(readFileSync(termsFile, 'utf8')) : [];
const read = (file) => JSON.parse(readFileSync(new URL(`./src/data/${file}`, import.meta.url), 'utf8'));
const photos = read('memoir-photos.json');
const contents = read('memoir-contents.json');

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  markdown: {
    rehypePlugins: [
      [rehypeMemoirContents, { contents }],
      [rehypeTerms, { terms }],
      [rehypeMaps, { base }],
      [rehypeMemoirPhotos, { photos, base }],
    ],
  },
});
