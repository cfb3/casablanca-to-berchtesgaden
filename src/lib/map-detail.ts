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

// German defensive lines and the Anzio beachhead perimeter, schematic.
const lines = [
  {
    name: 'WINTER LINE',
    kind: 'enemy',
    coords: [[13.75, 41.23], [13.93, 41.36], [13.86, 41.5], [14.05, 41.72], [14.28, 41.9], [14.38, 42.12], [14.42, 42.33]],
    label: { lon: 14.25, lat: 41.62, rotate: -55 },
  },
  {
    name: 'ANZIO BEACHHEAD',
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
    lines: lines.map((l) => ({
      ...l,
      d: path({ type: 'LineString', coordinates: l.coords } as any) ?? '',
      ...(() => {
        const p = at(l.label.lon, l.label.lat);
        return { lx: p.x, ly: p.y };
      })(),
    })),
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
