// Swaps each <div data-map="id"> placeholder in the memoir for the map's SVG,
// inlined so its labels use the site's fonts, with a caption and sources.
// Each map is src/data/maps/<id>.svg plus <id>.json (chapter, anchor, caption,
// sources). The maps are built by tools/maps/ in the private repo.
import { readFileSync } from 'node:fs';

const dataDir = new URL('../data/maps/', import.meta.url);

function visit(node, fn) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => fn(child) ?? [child]);
  for (const child of node.children) visit(child, fn);
}

export default function rehypeMaps({ base = '/' } = {}) {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return (tree) => {
    visit(tree, (node) => {
      // Astro passes HTML written in Markdown through as raw nodes.
      const id =
        node.type === 'raw'
          ? node.value.match(/^\s*<div data-map="([a-z-]+)"><\/div>\s*$/)?.[1]
          : node.type === 'element' && node.tagName === 'div'
            ? node.properties?.dataMap
            : null;
      if (!id) return null;
      const map = JSON.parse(readFileSync(new URL(`${id}.json`, dataDir), 'utf8'));
      const svg = readFileSync(new URL(`${id}.svg`, dataDir), 'utf8').replaceAll('__BASE__', prefix);
      return [
        {
          type: 'raw',
          value:
            `<figure class="mmap-fig" id="map-${id}">` +
            `<a class="mmap-fig__link" href="${prefix}maps/${id}/" aria-label="Open the map page: ${map.title}">${svg}</a>` +
            `<figcaption>${map.caption} ` +
            `<a class="mmap-fig__open" href="${prefix}maps/${id}/">Open the map page</a>` +
            `<span class="mmap-fig__src">${map.sources}</span></figcaption></figure>`,
        },
      ];
    });
  };
}
