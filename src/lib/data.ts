// The data files are bundled at build time. A file that does not exist yet
// loads as empty, so the site still builds while it is being written.
const files = import.meta.glob('../data/*.json', { eager: true, import: 'default' });
function load<T>(name: string, fallback: T): T {
  return (files[`../data/${name}`] as T | undefined) ?? fallback;
}

export interface Term {
  id: string;
  term: string;
  aliases: string[];
  category: string;
  definition: string;
  quote?: string | null;
  quotePage?: number | null;
  quoteChapter?: number | null;
  matchCase?: boolean;
  /** Weapons only: which part of the weapons section it belongs to. */
  group?: string;
  /** Weights and rounds, shown as one line under the name. */
  facts?: string;
  /** A page of the site that says more. */
  link?: { href: string; label: string };
  image?: { file: string; alt: string; credit: string; source: string; license: string } | null;
}

export interface Stop {
  id: string;
  name: string;
  place: string;
  lat: number;
  lon: number;
  dateStart?: string;
  dateEnd?: string;
  dateLabel: string;
  campaign: string;
  rank: string;
  role: string;
  arrival: 'sea' | 'land' | 'air';
  chapter?: number | null;
  pages?: number[];
  summary: string;
  quote?: string | null;
  quotePage?: number | null;
  source: 'memoir' | 'record' | 'both';
}

export interface PageLocation {
  date: string;
  place: string;
  rank: string;
  role: string;
  stop: string | null;
}

// Notes from family on the home page. Add one by adding an entry to notes.json.
export interface Note {
  id: string;
  from: string;
  relation: string;
  paragraphs: string[];
  source?: string;
  link?: string;
  placeholder?: boolean;
  photos?: { src: string; alt: string; caption?: string }[];
}

export const notes = load<Note[]>('notes.json', []);
export const terms = load<Term[]>('terms.json', []);
export const stops = load<Stop[]>('stops.json', []);
export const locationByPage = load<Record<string, PageLocation>>('location-by-page.json', {});

export const termCategories = [
  'Food',
  'Gear & Uniform',
  'Weapons',
  'Vehicles, Boats & Planes',
  'Units & Ranks',
  'Army Life & Slang',
  'Places & Operations',
  'Medals & Paperwork',
];

// The Weapons section is long enough to need parts of its own.
export const weaponGroups = [
  { key: 'joe', name: "Joe's own" },
  { key: 'american', name: 'What the Americans carried and fired' },
  { key: 'german', name: 'What the Germans fired back' },
  { key: 'explosives', name: 'Mines and explosives' },
];

// The memoir page a chapter number lives at.
export function chapterSlug(n: number | null | undefined) {
  return n ? `chapter-${n}` : 'preface';
}
