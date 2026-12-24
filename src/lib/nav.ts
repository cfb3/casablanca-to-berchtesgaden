// The site's five sections and the pages in each. The header, the second row of
// links and the home page's cards are all built from this list.

// Listed only when its page is part of the site.
const hasAnimations = Object.keys(import.meta.glob('../pages/animations/index.astro')).length > 0;

export interface NavPage {
  label: string;
  path: string;
  /** Other addresses that belong to this page. */
  also?: string[];
}
export interface NavSection {
  label: string;
  pages: NavPage[];
}

export const sections: NavSection[] = [
  {
    label: 'Memoir',
    pages: [
      { label: 'Read', path: 'memoir/' },
      { label: 'The Printed Book', path: 'archive/' },
    ],
  },
  {
    label: 'The War',
    pages: [
      { label: 'Follow Joe', path: 'route/', also: ['stops/'] },
      { label: 'Maps', path: 'maps/' },
      ...(hasAnimations ? [{ label: 'Animations', path: 'animations/', also: ['record/rodenbach/'] }] : []),
    ],
  },
  { label: 'Field Guide', pages: [{ label: 'Field Guide', path: 'field-guide/' }] },
  {
    label: 'Record',
    pages: [
      { label: 'The Record', path: 'record/' },
      { label: 'Medals', path: 'record/medals/' },
      { label: 'His .45', path: 'record/his-45/' },
    ],
  },
  {
    label: 'After the War',
    pages: [
      { label: 'His Life', path: 'after-the-war/' },
      { label: 'Family', path: 'after-the-war/family/' },
      { label: 'Remembering', path: 'remembering/' },
      { label: 'Obituary', path: 'obituary/' },
    ],
  },
];

// Finds the section and page an address belongs to. The longest match wins, so
// record/medals/ is Medals and not The Record.
export function locate(pathname: string) {
  const here = pathname.slice(import.meta.env.BASE_URL.replace(/\/$/, '').length + 1);
  let best: { section: NavSection; page: NavPage; length: number } | null = null;
  for (const section of sections) {
    for (const page of section.pages) {
      for (const path of [page.path, ...(page.also ?? [])]) {
        if (here.startsWith(path) && path.length > (best?.length ?? 0)) best = { section, page, length: path.length };
      }
    }
  }
  return best;
}
