// Wraps the first use of each Field Guide term in a chapter in a button that
// opens its card. Only the first use per chapter is marked, so the text stays
// readable rather than becoming a page of underlines.

const SKIP_TAGS = new Set(['a', 'button', 'h1', 'h2', 'h3', 'h4', 'code', 'pre', 'blockquote']);
const SKIP_CLASSES = ['pg', 'photo-note', 'editor-gap'];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasSkipClass(node) {
  const cls = node.properties?.className;
  if (!cls) return false;
  const list = Array.isArray(cls) ? cls : String(cls).split(/\s+/);
  return list.some((c) => SKIP_CLASSES.some((s) => c === s || c.startsWith(`${s}__`)));
}

export default function rehypeTerms({ terms = [] } = {}) {
  // Longest aliases first so "C-Rations" wins over "C-Ration".
  const entries = [];
  for (const t of terms) {
    for (const alias of t.aliases ?? [t.term]) {
      entries.push({ id: t.id, alias, matchCase: Boolean(t.matchCase) });
    }
  }
  entries.sort((a, b) => b.alias.length - a.alias.length);
  if (!entries.length) return () => {};

  const pattern = entries.map((e) => escapeRegExp(e.alias)).join('|');
  // Letters or digits on either side mean the alias is part of a larger word.
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${pattern})(?![\\p{L}\\p{N}])`, 'giu');
  const lookup = (text) =>
    entries.find((e) => (e.matchCase ? e.alias === text : e.alias.toLowerCase() === text.toLowerCase()));

  return (tree, file) => {
    // Only the memoir's own text gets term buttons.
    const path = String(file?.path ?? file?.history?.[0] ?? '');
    if (!path.includes('/content/memoir/')) return;
    const seen = new Set();

    function splitText(value) {
      const out = [];
      let last = 0;
      for (const m of value.matchAll(re)) {
        const entry = lookup(m[0]);
        if (!entry || seen.has(entry.id)) continue;
        seen.add(entry.id);
        if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
        out.push({
          type: 'element',
          tagName: 'button',
          properties: { type: 'button', className: ['term'], dataTerm: entry.id, ariaHaspopup: 'dialog' },
          children: [{ type: 'text', value: m[0] }],
        });
        last = m.index + m[0].length;
      }
      if (!out.length) return null;
      if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
      return out;
    }

    function walk(node) {
      if (!node.children) return;
      const next = [];
      for (const child of node.children) {
        if (child.type === 'text') {
          const parts = splitText(child.value);
          if (parts) next.push(...parts);
          else next.push(child);
        } else {
          if (child.type === 'element' && !SKIP_TAGS.has(child.tagName) && !hasSkipClass(child)) walk(child);
          next.push(child);
        }
      }
      node.children = next;
    }

    walk(tree);
  };
}
