// The memoir's maps, for the Maps index and map pages. Each map is
// src/data/maps/<id>.json (title, dates, caption, anchor…) plus <id>.svg.
// The same files feed rehype-maps.mjs, which places each map in the chapter.

interface MapSpec {
  id: string;
  order: number;
  campaign: string;
  title: string;
  dates: string;
  summary: string;
  chapter: number;
  after: string;
  caption: string;
  sources: string;
}

export interface MemoirMap extends MapSpec {
  svg: string;
  page: number;
  passage: string;
}

const specs = import.meta.glob<MapSpec>('../data/maps/*.json', { eager: true, import: 'default' });
const svgs = import.meta.glob<string>('../data/maps/*.svg', { eager: true, query: '?raw', import: 'default' });
const chapters = import.meta.glob<string>('../content/memoir/chapter-*.md', { eager: true, query: '?raw', import: 'default' });

export const CAMPAIGNS = ['North Africa', 'Sicily', 'Italy', 'Southern France', 'Germany and Austria'];

// The paragraph the map follows, as plain text, and the printed page it starts on.
function passageFor(chapter: number, after: string) {
  const raw = chapters[`../content/memoir/chapter-${chapter}.md`];
  const at = raw.indexOf(after);
  if (at < 0) throw new Error(`Map anchor not found in chapter ${chapter}: ${after}`);
  const start = raw.lastIndexOf('\n\n', at) + 2;
  const end = raw.indexOf('\n\n', at);
  const pages = [...raw.slice(0, start).matchAll(/data-page="(\d+)"/g)];
  const page = pages.length ? Number(pages.at(-1)![1]) : Number(raw.match(/^firstPage: (\d+)$/m)![1]);
  const text = raw
    .slice(start, end < 0 ? undefined : end)
    .replace(/<span class="pg"[^>]*>.*?<\/span>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { page, passage: text };
}

export function withBase(svg: string, base: string) {
  return svg.replaceAll('__BASE__', base.endsWith('/') ? base : `${base}/`);
}

export const maps: MemoirMap[] = Object.values(specs)
  .map((spec) => ({
    ...spec,
    svg: svgs[`../data/maps/${spec.id}.svg`],
    ...passageFor(spec.chapter, spec.after),
  }))
  .sort((a, b) => a.order - b.order);
