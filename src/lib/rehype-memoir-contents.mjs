// Gives the paragraphs named in src/data/memoir-contents.json an id, so the
// "In this chapter" list can link to them. The labels are the site's and never
// appear in Joe's text. `before` is how the paragraph starts. The list comes in
// as an option so that Astro renders the chapters again when it changes.
// The "linked-from-medals" entries only get an id, for the Medals page to link to.
const text = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(text).join(''));

export default function rehypeMemoirContents({ contents = {} } = {}) {
  const entries = Object.values(contents).flat().filter((e) => e.before);
  return (tree) => {
    for (const node of tree.children) {
      if (node.tagName !== 'p') continue;
      const entry = entries.find((e) => text(node).startsWith(e.before));
      if (entry) node.properties = { ...node.properties, id: entry.id };
    }
  };
}
