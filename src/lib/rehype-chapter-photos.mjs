// Adds family photos to the memoir's chapters. They are listed in
// src/data/memoir-photos.json and not in the chapter files, which
// scripts/import-content.mjs regenerates. Each one names its place by the text
// that a paragraph starts with (`before`: beside it, `after`: below it), or by
// the note it takes the place of (`replaces`, for photos in the printed book).
// The list comes in as an option so that Astro renders the chapters again when
// it changes.
//
// A photo beside a paragraph takes over that paragraph's id. On phones the photo
// sits above the paragraph, and a jump to the paragraph would skip past it.
const text = (node) =>
  node.type === 'text' || node.type === 'raw' ? node.value : (node.children ?? []).map(text).join('');

export default function rehypeMemoirPhotos({ photos = [], base = '/' } = {}) {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  const figure = (p, id) => {
    const src = `${prefix}images/photos/${p.file}`;
    return {
      type: 'raw',
      value:
        `<figure${id ? ` id="${id}"` : ''} class="${p.before ? 'side-photo' : 'full-photo'}">` +
        `<a href="${src}"><img src="${src}" width="${p.width}" height="${p.height}" loading="lazy" alt="${p.alt}" /></a>` +
        `<figcaption>${p.caption} <span class="photo-credit">${p.credit ?? 'Family photo, not in the printed book'}</span></figcaption></figure>`,
    };
  };
  return (tree) => {
    tree.children = tree.children.flatMap((node) => {
      const t = text(node);
      if (t.includes('class="photo-note"')) {
        const p = photos.find((x) => x.replaces && t.includes(x.replaces));
        return p ? [figure(p, null)] : [node];
      }
      if (node.tagName !== 'p') return [node];
      const before = photos.filter((x) => x.before && t.startsWith(x.before)).map((p, i) => figure(p, i === 0 ? node.properties?.id : null));
      if (before.length) delete node.properties?.id;
      const after = photos.filter((x) => x.after && t.startsWith(x.after)).map((p) => figure(p, null));
      return [...before, node, ...after];
    });
  };
}
