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

// German defensive lines and the Anzio beachhead perimeter. Points were read off the
// maps in the Army's official histories (U.S. Army Center of Military History, public
// domain, on HyperWar), good to about 2 km. A line is drawn only as far as those
// sources support. Each shows only at stops whose dates overlap its own, so the glass
// holds the lines being fought at the time and not every line at once.
// Enemy lines carry teeth on the German side (side 1 is to the left of the line's
// direction, -1 to the right). Labels sit upright in clear space beside each line,
// since the Italian lines run too close together to carry names along them.
type Line = {
  name: string;
  // The days the line mattered: it shows in the glass only at stops in this window.
  from: string;
  to: string;
  date?: string;
  kind: 'enemy' | 'friendly';
  coords: number[][];
  side?: 1 | -1;
  label: { lon: number; lat: number; anchor: 'start' | 'end' };
};
const lines: Line[] = [
  // Salerno to Cassino, map IV. East of Monte Acero it is poorly sourced, so it stops there.
  {
    name: 'VOLTURNO LINE',
    from: '1943-10-12',
    to: '1943-10-16',
    date: 'OCT 43',
    kind: 'enemy',
    coords: [[13.92, 41.01], [14.1, 41.09], [14.21, 41.11], [14.32, 41.14], [14.46, 41.2], [14.48, 41.28]],
    side: 1,
    label: { lon: 14.46, lat: 41.6, anchor: 'start' },
  },
  // Salerno to Cassino, ch. 13, which calls it ill-defined. Drawn from the coast to the Matese.
  {
    name: 'BARBARA LINE',
    from: '1943-10-26',
    to: '1943-11-04',
    date: 'OCT–NOV 43',
    kind: 'enemy',
    coords: [[13.85, 41.12], [13.92, 41.16], [14.07, 41.25], [14.08, 41.38], [14.2, 41.43]],
    side: 1,
    label: { lon: 14.2, lat: 41.43, anchor: 'start' },
  },
  // The Bernhardt position, front edge on 15 November: Salerno to Cassino, map 6. The fighting went on into January, but the division was relieved in mid-November.
  {
    name: 'WINTER LINE',
    from: '1943-11-05',
    to: '1943-11-18',
    date: 'NOV 43–JAN 44',
    kind: 'enemy',
    coords: [[13.72, 41.25], [13.87, 41.31], [13.92, 41.37], [13.97, 41.42], [14.0, 41.46], [14.03, 41.49], [14.04, 41.58], [14.07, 41.65]],
    side: 1,
    label: { lon: 14.07, lat: 41.65, anchor: 'start' },
  },
  // Salerno to Cassino, map VII. Its Adriatic end is poorly sourced, so it stops in the Apennines.
  {
    name: 'GUSTAV LINE',
    from: '1944-01-17',
    to: '1944-05-18',
    date: 'JAN–MAY 44',
    kind: 'enemy',
    coords: [[13.72, 41.26], [13.83, 41.29], [13.88, 41.34], [13.87, 41.39], [13.83, 41.44], [13.83, 41.49], [13.8, 41.54], [13.95, 41.61], [14.05, 41.71], [14.13, 41.8], [14.17, 41.94]],
    side: 1,
    label: { lon: 14.17, lat: 41.94, anchor: 'start' },
  },
  // Cassino to the Alps, map IV.
  {
    name: 'HITLER LINE',
    from: '1944-05-18',
    to: '1944-05-25',
    date: 'MAY 44',
    kind: 'enemy',
    coords: [[13.25, 41.29], [13.36, 41.35], [13.43, 41.36], [13.46, 41.41], [13.56, 41.45], [13.67, 41.46], [13.71, 41.49], [13.75, 41.5], [13.77, 41.53]],
    side: 1,
    label: { lon: 13.78, lat: 41.8, anchor: 'end' },
  },
  // Cassino to the Alps, map VII and ch. 8, which says it was built only as far as Labico.
  {
    name: 'CAESAR LINE',
    from: '1944-05-26',
    to: '1944-06-04',
    date: 'MAY–JUN 44',
    kind: 'enemy',
    coords: [[12.41, 41.62], [12.53, 41.64], [12.6, 41.66], [12.7, 41.66], [12.78, 41.68], [12.83, 41.7], [12.85, 41.74], [12.89, 41.78]],
    side: 1,
    label: { lon: 13.0, lat: 41.8, anchor: 'start' },
  },
  // The Last Offensive, maps I, V and IX. Through the Saar it was two belts; this is the forward one.
  {
    name: 'SIEGFRIED LINE',
    from: '1944-12-01',
    to: '1945-03-21',
    date: 'DEC 44–MAR 45',
    kind: 'enemy',
    coords: [[7.62, 47.6], [7.64, 47.98], [7.7, 48.31], [7.85, 48.57], [8.16, 48.87], [8.26, 48.98], [7.92, 49.09], [7.36, 49.22], [6.94, 49.24], [6.65, 49.47], [6.57, 49.72], [6.24, 50.1]],
    side: -1,
    label: { lon: 7.88, lat: 48.14, anchor: 'start' },
  },
  // Riviera to the Rhine, maps 33 and 35: the front on 19 January 1945.
  {
    name: 'COLMAR POCKET',
    from: '1944-12-22',
    to: '1945-02-09',
    date: 'DEC 44–FEB 45',
    kind: 'enemy',
    coords: [[7.7, 48.32], [7.53, 48.32], [7.46, 48.26], [7.4, 48.19], [7.29, 48.13], [7.16, 48.1], [7.04, 48.1], [6.96, 48.0], [6.99, 47.89], [7.08, 47.81], [7.35, 47.77], [7.51, 47.69]],
    side: 1,
    label: { lon: 7.6, lat: 47.72, anchor: 'start' },
  },
  // Anzio Beachhead, map 21: the line held from late February to 23 May.
  {
    name: 'ANZIO BEACHHEAD',
    from: '1944-01-22',
    to: '1944-05-25',
    date: 'JAN–MAY 44',
    kind: 'friendly',
    coords: [[12.51, 41.57], [12.6, 41.575], [12.66, 41.553], [12.71, 41.578], [12.75, 41.59], [12.81, 41.573], [12.854, 41.535], [12.83, 41.5], [12.81, 41.47], [12.807, 41.41]],
    label: { lon: 12.62, lat: 41.06, anchor: 'end' },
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
      // Walk the line to place the teeth.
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
      const p = at(l.label.lon, l.label.lat);
      return {
        name: l.name,
        from: l.from,
        to: l.to,
        date: l.date ?? '',
        kind: l.kind,
        d: path({ type: 'LineString', coordinates: l.coords } as any) ?? '',
        teeth,
        lx: r1(p.x),
        ly: r1(p.y),
        anchor: l.label.anchor,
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
