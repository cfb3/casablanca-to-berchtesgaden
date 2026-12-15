// Copies the transcribed memoir from the repo root into the site's content
// folder. Run from site/: `npm run import-content`. The output is committed,
// because the public site repo will not have the root transcription files.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const out = join(here, '..', 'src', 'content', 'memoir');
mkdirSync(out, { recursive: true });

// Printed page markers become anchors the reader can link to and observe.
const pageMarker = (n) =>
  `<span class="pg" id="p-${n}" data-page="${n}" aria-label="Page ${n}">p.&nbsp;${n}</span>`;

// Third-party images that are not cleared for the web. Their placeholders
// become credit notes instead of figures.
const thirdParty = [/Marlene Dietrich/i, /^3rd Infantry Division shoulder patch$/i, /Amphibious Landings/i, /cartoon/i, /^Map from/i];

function convert(md) {
  let body = md
    // A marker glued to a word ("canteen<!-- p. 33 -->") still needs a space.
    .replace(/<!-- p\. (\d+) -->/g, (_, n) => pageMarker(n))
    .replace(/^\*\[Photo: (.+?)\]\*$/gm, (_, caption) => {
      const omitted = thirdParty.some((re) => re.test(caption));
      const cls = omitted ? 'photo-note photo-note--omitted' : 'photo-note';
      const label = omitted ? 'Image in the printed book, not reproduced here' : 'Photograph in the printed book';
      return `<p class="${cls}"><span class="photo-note__label">${label}</span> ${caption}</p>`;
    });
  return body.trim() + '\n';
}

// Each map in src/data/maps/<id>.json is placed after the paragraph that
// contains its `after` text.
const mapsDir = join(here, '..', 'src', 'data', 'maps');
const maps = readdirSync(mapsDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(mapsDir, f), 'utf8')));

function chapter(file, num, slug) {
  const raw = readFileSync(join(root, file), 'utf8');
  const titleMatch = raw.match(/^# (Chapter [A-Za-z]+): (.+)$/m);
  const [, label, title] = titleMatch;
  const firstPage = Number(raw.match(/<!-- p\. (\d+) -->/)[1]);
  let body = raw.replace(/^<!-- p\. \d+ -->\s*/, '').replace(/^# .+$/m, '');
  if (num === 3) {
    // Replace Louis Harlan's italic gap section (printed pp. 49–51) with the
    // site's own summary, until his family gives permission to reprint it.
    const start = body.indexOf('*The author left a seven-month gap');
    const endMarker = 'picked up the thread of his narrative again.*';
    const end = body.indexOf(endMarker) + endMarker.length;
    if (start < 0 || end < endMarker.length) throw new Error('Harlan section not found');
    const summary = readFileSync(join(here, 'harlan-summary.md'), 'utf8');
    body = body.slice(0, start) + summary + body.slice(end);
  }
  // Maps go after the paragraph they illustrate. rehype-maps.mjs swaps each
  // placeholder for the map in src/data/maps/.
  for (const m of maps.filter((m) => m.chapter === num)) {
    const at = body.indexOf(m.after);
    if (at < 0) throw new Error(`Map anchor not found: ${m.after}`);
    const end = body.indexOf('\n\n', at);
    const placeholder = `\n\n<div data-map="${m.id}"></div>`;
    body = end < 0 ? body + placeholder : body.slice(0, end) + placeholder + body.slice(end);
  }
  const front = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `label: ${JSON.stringify(label)}`,
    `number: ${num}`,
    `firstPage: ${firstPage}`,
    '---',
    '',
  ].join('\n');
  writeFileSync(join(out, `${slug}.md`), front + convert(body));
  console.log(`wrote ${slug}.md`);
}

function preface() {
  const raw = readFileSync(join(root, 'memior-01-cover-toc.md'), 'utf8');
  const start = raw.indexOf("## Editor's Preface");
  let body = raw.slice(start).replace("## Editor's Preface", '');
  body = body.replace(/<!-- pdf p\. (\d+) -->/g, '');
  const front = ['---', 'title: "Editor\'s Preface"', 'label: "Preface"', 'number: 0', 'firstPage: 1', '---', ''].join('\n');
  writeFileSync(join(out, 'preface.md'), front + convert(body));
  console.log('wrote preface.md');
}

// Other writings about Joe, cleared for the site by their authors.
const writings = join(here, '..', 'src', 'content', 'writings');
mkdirSync(writings, { recursive: true });

function obituary() {
  const raw = readFileSync(join(root, 'memior-05-appendix.md'), 'utf8');
  const start = raw.indexOf('Colonel Joseph Edgar Martin');
  const end = raw.indexOf('\\*Obituary');
  const body = raw.slice(start, end).replace(/<!-- p\. \d+ -->/g, '').trim();
  const front = ['---', 'title: "Martin"', 'source: "Obituary, Richmond Times-Dispatch, 25 February 2003. Written by Charles F. Bryan, Jr."', '---', ''].join('\n');
  writeFileSync(join(writings, 'obituary.md'), front + body + '\n');
  console.log('wrote obituary.md');
}

function essay() {
  const raw = readFileSync(join(root, 'sources', 'imperfect-past', 'remembering-my-three-fathers.md'), 'utf8');
  const start = raw.indexOf('# REMEMBERING MY THREE FATHERS');
  const end = raw.indexOf('## Notes for the memoir project');
  let body = raw.slice(start, end).replace('# REMEMBERING MY THREE FATHERS', '');
  // The three photos become real figures; the essay's own captions stay.
  const figures = [
    [/^\*\[Photo: Charles F\. Bryan, Jr\. as a boy.*?Caption: "(.+?)"\]\*$/m, 'images/essay/bryan-1958.jpg', 'Charles F. Bryan, Jr. as a boy, standing beside his grandfather in front of a house'],
    [/^\*\[Photo: a soldier in a helmet.*?Caption: "(.+?)"\]\*$/m, 'images/photos/joe-martin-italy-1943-44.jpg', 'Joe Martin in a helmet and field jacket, standing in a winter field in Italy'],
  ];
  for (const [re, src, alt] of figures) {
    body = body.replace(re, (_, cap) => `<figure class="photo essay-fig"><img src="{{BASE}}${src}" alt="${alt}" loading="lazy" /><figcaption>${cap}</figcaption></figure>`);
  }
  body = body.replace(/<!-- p\. (\d+) -->/g, '').replace(/\n-{3,}\n/g, '\n').trim();
  const front = ['---', 'title: "Remembering My Three Fathers"', 'source: "Charles F. Bryan, Jr., Richmond Times-Dispatch, 19 June 2016. Reprinted in Imperfect Past, Volume II: More History in a New Light. Republished here with the author\'s permission."', '---', ''].join('\n');
  writeFileSync(join(writings, 'essay.md'), front + body + '\n');
  console.log('wrote essay.md');
}

obituary();
essay();
preface();
chapter('memior-02-chapter01.md', 1, 'chapter-1');
chapter('memior-03-chapter02.md', 2, 'chapter-2');
chapter('memior-04-chapter03.md', 3, 'chapter-3');
