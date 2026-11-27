// Builds the campaign map as static SVG at build time: coastlines and borders
// from Natural Earth (public domain) via world-atlas, projected with d3-geo.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoConicConformal, geoPath, geoGraticule } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Stop } from './data';

const require = createRequire(import.meta.url);
const atlas = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));

export const MAP_W = 1000;
export const MAP_H = 780;
const EDGE = 22;
const EDGE_GAP = 34;

// From Morocco to Austria.
const extent = {
  type: 'Feature',
  geometry: {
    type: 'MultiPoint',
    coordinates: [
      [-9.8, 32.6],
      [17.5, 32.6],
      [-9.8, 50.6],
      [17.5, 50.6],
    ],
  },
} as const;

const projection = geoConicConformal()
  .parallels([35, 48])
  .rotate([-4, 0])
  .fitExtent(
    [
      [16, 16],
      [MAP_W - 16, MAP_H - 16],
    ],
    extent as any,
  );
const path = geoPath(projection);

export function buildMap(stops: Stop[]) {
  const countries = feature(atlas, atlas.objects.countries) as any;
  const land = path(countries) ?? '';
  const borders = path(mesh(atlas, atlas.objects.countries, (a: unknown, b: unknown) => a !== b) as any) ?? '';
  const grid = path(geoGraticule().step([2, 2])() as any) ?? '';

  const onMap = (s: Stop) => s.lon > -11 && s.lon < 19 && s.lat > 31 && s.lat < 52;
  const raw = stops.map((s, i) => {
    const [x, y] = projection([s.lon, s.lat]) ?? [-100, -100];
    return { ...s, index: i, x, y, visible: onMap(s), edge: false };
  });

  // Stops beyond the map (New York, mid-Atlantic, Newport News) get a marker
  // on the map's edge, where the route leaves toward them from the nearest
  // stop that is on the map.
  const box = { x0: EDGE, y0: EDGE + 14, x1: MAP_W - EDGE, y1: MAP_H - EDGE };
  const exitPoint = (fx: number, fy: number, tx: number, ty: number) => {
    const dx = tx - fx;
    const dy = ty - fy;
    const ts = [
      dx < 0 ? (box.x0 - fx) / dx : dx > 0 ? (box.x1 - fx) / dx : Infinity,
      dy < 0 ? (box.y0 - fy) / dy : dy > 0 ? (box.y1 - fy) / dy : Infinity,
    ];
    const t = Math.min(...ts);
    return [fx + dx * t, fy + dy * t];
  };
  for (const p of raw) {
    if (p.visible) continue;
    let anchor = null;
    for (let d = 1; d < raw.length && !anchor; d++) {
      anchor = [raw[p.index + d], raw[p.index - d]].find((q) => q?.visible) ?? null;
    }
    if (!anchor) continue;
    [p.x, p.y] = exitPoint(anchor.x, anchor.y, p.x, p.y);
    p.edge = true;
  }
  // Keep edge markers from sitting on top of each other.
  const edges = raw.filter((p) => p.edge).sort((a, b) => a.y - b.y);
  for (let i = 1; i < edges.length; i++) {
    if (Math.hypot(edges[i].x - edges[i - 1].x, edges[i].y - edges[i - 1].y) < EDGE_GAP) {
      edges[i].y = Math.min(box.y1, edges[i - 1].y + EDGE_GAP);
    }
  }
  const points = raw.map((p) => ({ ...p, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }));

  // One segment per leg, so sea legs can be drawn dashed.
  const legs = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (!(a.visible || a.edge) || !(b.visible || b.edge)) continue;
    legs.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, sea: b.arrival === 'sea', record: b.source === 'record' });
  }

  // Grid letters and numbers, as on a military map.
  const cols = 10;
  const rows = 8;
  const colLabels = Array.from({ length: cols }, (_, i) => ({ label: String.fromCharCode(65 + i), x: ((i + 0.5) * MAP_W) / cols }));
  const rowLabels = Array.from({ length: rows }, (_, i) => ({ label: String(i + 1), y: ((i + 0.5) * MAP_H) / rows }));

  const labelFor = (s: { x: number; y: number }) =>
    `${String.fromCharCode(65 + Math.min(cols - 1, Math.floor((s.x / MAP_W) * cols)))}${Math.min(rows, Math.floor((s.y / MAP_H) * rows) + 1)}`;

  return {
    land,
    borders,
    grid,
    legs,
    points: points.map((p) => ({ ...p, square: p.visible ? labelFor(p) : null })),
    cols,
    rows,
    colLabels,
    rowLabels,
  };
}
