// The detail a 1940s campaign map would carry, drawn only under the magnifying
// glass so the full map stays bare: theatre and sea names, cities, the landings
// with their operation names and dates, and the German lines Joe faced in Italy.
// Line positions are schematic, traced from period maps at this map's scale.
import { geoPath } from 'd3-geo';
import { projection, MAP_W, MAP_H } from './map';
import rivers from '../data/map-rivers.json';

const path = geoPath(projection);
const at = (lon: number, lat: number) => {
  const [x, y] = projection([lon, lat]) ?? [0, 0];
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
};

// Names as they were in 1943–45.
const regions = [
  { name: 'FRENCH MOROCCO', lon: -5.6, lat: 32.9 },
  { name: 'ALGERIA', lon: 2.8, lat: 34.2 },
  { name: 'TUNISIA', lon: 9.3, lat: 34.6 },
  { name: 'SPAIN', lon: -3.6, lat: 40.2 },
  { name: 'FRANCE', lon: 2.4, lat: 46.6 },
  { name: 'ITALY', lon: 12.6, lat: 43.2 },
  { name: 'SICILY', lon: 14.2, lat: 37.55 },
  { name: 'SWITZERLAND', lon: 8.2, lat: 46.75 },
  { name: 'GERMANY', lon: 10.6, lat: 50.6 },
  { name: 'AUSTRIA', lon: 14.4, lat: 47.3 },
  { name: 'CORSICA', lon: 9.05, lat: 42.15 },
  { name: 'SARDINIA', lon: 9.0, lat: 40.0 },
];
const seas = [
  { name: 'ATLANTIC OCEAN', lon: -8.2, lat: 38.2 },
  { name: 'MEDITERRANEAN SEA', lon: 4.2, lat: 37.6 },
  { name: 'TYRRHENIAN SEA', lon: 12.0, lat: 39.6 },
  { name: 'ADRIATIC SEA', lon: 15.6, lat: 42.6 },
];
const cities = [
  { name: 'Casablanca', lon: -7.59, lat: 33.57 },
  { name: 'Oran', lon: -0.63, lat: 35.7 },
  { name: 'Algiers', lon: 3.06, lat: 36.75 },
  { name: 'Tunis', lon: 10.18, lat: 36.8 },
  { name: 'Bizerte', lon: 9.87, lat: 37.27 },
  { name: 'Palermo', lon: 13.36, lat: 38.12 },
  { name: 'Messina', lon: 15.55, lat: 38.19 },
  { name: 'Naples', lon: 14.27, lat: 40.85 },
  { name: 'Cassino', lon: 13.83, lat: 41.49 },
  { name: 'Rome', lon: 12.5, lat: 41.9 },
  { name: 'Marseille', lon: 5.37, lat: 43.3 },
  { name: 'Lyon', lon: 4.84, lat: 45.76 },
  { name: 'Besançon', lon: 6.02, lat: 47.24 },
  { name: 'Strasbourg', lon: 7.75, lat: 48.58 },
  { name: 'Colmar', lon: 7.36, lat: 48.08 },
  { name: 'Mannheim', lon: 8.47, lat: 49.49 },
  { name: 'Frankfurt', lon: 8.68, lat: 50.11 },
  { name: 'Nuremberg', lon: 11.08, lat: 49.45 },
  { name: 'Augsburg', lon: 10.9, lat: 48.37 },
  { name: 'Munich', lon: 11.58, lat: 48.14 },
  { name: 'Salzburg', lon: 13.04, lat: 47.8 },
];

// The landings Joe made or followed, with the Allied code name and D-Day.
const landings = [
  { op: 'TORCH', date: '8 NOV 42', lon: -7.59, lat: 33.57, dx: -12, dy: 16, anchor: 'end' },
  { op: 'HUSKY', date: '10 JUL 43', lon: 13.94, lat: 37.1, dx: 0, dy: 18, anchor: 'middle' },
  { op: 'AVALANCHE', date: '9 SEP 43', lon: 15.0, lat: 40.42, dx: -10, dy: 16, anchor: 'end' },
  { op: 'SHINGLE', date: '22 JAN 44', lon: 12.62, lat: 41.45, dx: -10, dy: 14, anchor: 'end' },
  { op: 'DRAGOON', date: '15 AUG 44', lon: 6.53, lat: 43.17, dx: 0, dy: 18, anchor: 'middle' },
];

const r1 = (n: number) => Math.round(n * 10) / 10;

// German defensive lines and the Anzio beachhead perimeter, schematic. Only the
// lines in front of Joe on the current stop's dates are drawn, so the glass shows
// the line he faced and not every line at once. Each is traced
// through the towns, rivers and ridges each line is recorded as running along.
// Enemy lines carry teeth on the German side (side 1 is to the left of the line's
// direction, -1 to the right). The label sits at fraction `at` along the line.
type Line = {
  name: string;
  // The days the line mattered: it shows in the glass only at stops in this window.
  from: string;
  to: string;
  date?: string;
  kind: 'enemy' | 'friendly';
  coords: number[][];
  side?: 1 | -1;
  at?: number;
  label?: { lon: number; lat: number; rotate: number };
};
const lines: Line[] = [
  {
    name: 'VOLTURNO LINE',
    from: '1943-10-12',
    to: '1943-10-19',
    date: 'OCT 43',
    kind: 'enemy',
    coords: [[13.93, 41.02], [14.21, 41.11], [14.33, 41.2], [14.48, 41.33], [14.66, 41.53], [14.83, 41.75], [14.99, 42.0]],
    side: 1,
    at: 0.86,
  },
  {
    name: 'BARBARA LINE',
    from: '1943-10-25',
    to: '1943-11-05',
    date: 'NOV 43',
    kind: 'enemy',
    coords: [[13.88, 41.13], [14.06, 41.26], [14.08, 41.39], [14.25, 41.6], [14.45, 41.8], [14.73, 42.05]],
    side: 1,
    at: 0.93,
  },
  {
    name: 'WINTER LINE',
    from: '1943-11-05',
    to: '1944-01-15',
    date: 'DEC 43',
    kind: 'enemy',
    coords: [[13.75, 41.23], [13.93, 41.36], [13.86, 41.5], [14.05, 41.72], [14.28, 41.9], [14.38, 42.12], [14.42, 42.33]],
    side: 1,
    at: 0.55,
  },
  {
    name: 'GUSTAV LINE',
    from: '1944-01-15',
    to: '1944-05-18',
    date: 'JAN–MAY 44',
    kind: 'enemy',
    coords: [[13.76, 41.23], [13.8, 41.33], [13.83, 41.49], [13.88, 41.6], [14.03, 41.73], [14.16, 41.95], [14.4, 42.35]],
    side: 1,
    at: 0.22,
  },
  {
    name: 'HITLER LINE',
    from: '1944-05-18',
    to: '1944-05-25',
    date: 'MAY 44',
    kind: 'enemy',
    coords: [[13.25, 41.29], [13.42, 41.37], [13.67, 41.46], [13.7, 41.49], [13.76, 41.52]],
    side: 1,
    at: 0.45,
  },
  {
    name: 'CAESAR LINE',
    from: '1944-05-25',
    to: '1944-06-04',
    date: 'MAY–JUN 44',
    kind: 'enemy',
    coords: [[12.45, 41.66], [12.62, 41.66], [12.78, 41.69], [12.92, 41.78], [13.1, 41.85], [13.42, 42.03], [13.85, 42.2], [14.2, 42.46]],
    side: 1,
    at: 0.5,
  },
  {
    name: 'GOTHIC LINE',
    from: '1944-08-25',
    to: '1944-12-31',
    date: 'AUG 44',
    kind: 'enemy',
    coords: [[10.1, 44.0], [10.5, 44.1], [11.0, 44.1], [11.4, 44.08], [11.8, 43.98], [12.3, 43.9], [12.91, 43.91]],
    side: 1,
    at: 0.5,
  },
  {
    name: 'SIEGFRIED LINE',
    from: '1944-09-15',
    to: '1945-03-31',
    date: 'WEST WALL',
    kind: 'enemy',
    coords: [[7.62, 47.59], [7.57, 48.0], [7.79, 48.55], [8.13, 48.98], [7.8, 49.05], [7.3, 49.12], [6.73, 49.16], [6.37, 49.46], [6.1, 49.8], [6.13, 50.13], [6.25, 50.45]],
    side: -1,
    at: 0.62,
  },
  {
    name: 'COLMAR POCKET',
    from: '1944-12-15',
    to: '1945-02-09',
    date: 'JAN–FEB 45',
    kind: 'enemy',
    coords: [[7.7, 48.32], [7.45, 48.24], [7.26, 48.14], [7.13, 48.04], [7.1, 47.81], [7.33, 47.78], [7.54, 47.81]],
    side: 1,
    at: 0.38,
  },
  {
    name: 'ANZIO BEACHHEAD',
    from: '1944-01-22',
    to: '1944-05-25',
    date: 'JAN–MAY 44',
    kind: 'friendly',
    coords: [[12.5, 41.5], [12.57, 41.57], [12.68, 41.6], [12.8, 41.56], [12.86, 41.46], [12.88, 41.38]],
    label: { lon: 13.0, lat: 41.72, rotate: 0 },
  },
];

// Rivers in Joe's story, from Natural Earth (public domain), labelled with the
// English names American maps used. Each label sits along the middle of the
// river's longest stretch on the map, turned to follow it.
function buildRivers() {
  return rivers.map((r) => {
    const d = path({ type: 'MultiLineString', coordinates: r.lines } as any) ?? '';
    const xy = r.lines
      .map((l) => l.map(([lon, lat]) => projection([lon, lat]) ?? [0, 0]))
      .filter((l) => l.every(([x, y]) => x > 20 && x < MAP_W - 20 && y > 20 && y < MAP_H - 20) || l.length > 2);
    const longest = xy.sort((a, b) => b.length - a.length)[0] ?? [[0, 0], [0, 0]];
    const i = Math.max(1, Math.floor(longest.length / 2));
    const [x1, y1] = longest[i - 1];
    const [x2, y2] = longest[Math.min(longest.length - 1, i + 2)];
    let angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    if (angle > 90) angle -= 180;
    if (angle < -90) angle += 180;
    return { name: r.name, d, x: Math.round(x1 * 10) / 10, y: Math.round(y1 * 10) / 10, angle: Math.round(angle) };
  });
}

export function buildDetail() {
  // A 100-mile scale bar, measured along 42°N, near the middle of the map.
  const a = at(12, 42);
  const b = at(12 + 100 / 51.5, 42); // one degree of longitude at 42°N is about 51.5 miles
  const mile100 = Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 10) / 10;
  return {
    rivers: buildRivers(),
    regions: regions.map((r) => ({ ...r, ...at(r.lon, r.lat) })),
    seas: seas.map((r) => ({ ...r, ...at(r.lon, r.lat) })),
    cities: cities.map((c) => ({ ...c, ...at(c.lon, c.lat) })),
    landings: landings.map((l) => ({ ...l, ...at(l.lon, l.lat) })),
    lines: lines.map((l) => {
      const pts = l.coords.map(([lon, lat]) => projection([lon, lat]) ?? [0, 0]);
      // Walk the line to find the label's spot and direction, and the teeth.
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
      const total = seg.reduce((a, b) => a + b, 0);
      const pointAt = (d: number) => {
        let i = 0;
        while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const t = seg[i] ? Math.min(1, d / seg[i]) : 0;
        return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, dx: (x1 - x0) / (seg[i] || 1), dy: (y1 - y0) / (seg[i] || 1) };
      };
      let teeth = '';
      if (l.kind === 'enemy') {
        const side = l.side ?? 1;
        for (let d = 1.5; d < total - 1; d += 3.5) {
          const p = pointAt(d);
          // The left-hand normal of the direction (dx, dy) is (dy, -dx).
          const nx = p.dy * side;
          const ny = -p.dx * side;
          teeth += `M${r1(p.x)} ${r1(p.y)}L${r1(p.x + nx * 1.7)} ${r1(p.y + ny * 1.7)}`;
        }
      }
      let lx: number;
      let ly: number;
      let rotate: number;
      if (l.label) {
        const p = at(l.label.lon, l.label.lat);
        lx = p.x;
        ly = p.y;
        rotate = l.label.rotate;
      } else {
        const p = pointAt(total * (l.at ?? 0.5));
        rotate = (Math.atan2(p.dy, p.dx) * 180) / Math.PI;
        if (rotate > 90) rotate -= 180;
        if (rotate < -90) rotate += 180;
        // Set the label off the line on the side away from the teeth.
        const off = 6 * -(l.side ?? 1);
        lx = p.x + p.dy * off;
        ly = p.y - p.dx * off;
      }
      return {
        name: l.name,
        from: l.from,
        to: l.to,
        date: l.date ?? '',
        kind: l.kind,
        d: path({ type: 'LineString', coordinates: l.coords } as any) ?? '',
        teeth,
        lx: r1(lx),
        ly: r1(ly),
        rotate: Math.round(rotate),
      };
    }),
    scale: { x: MAP_W - 40 - mile100, y: MAP_H - 30, w: mile100 },
    north: (() => {
      // Point the arrow along the meridian where it stands; on this projection
      // north tilts from one side of the map to the other.
      const x = MAP_W - 40;
      const y = MAP_H - 92;
      const [lon, lat] = projection.invert!([x, y]) ?? [0, 0];
      const up = at(lon, lat + 0.5);
      const angle = Math.round((Math.atan2(up.x - x, y - up.y) * 180) / Math.PI * 10) / 10;
      return { x, y, angle };
    })(),
  };
}
