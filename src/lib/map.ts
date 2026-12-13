// Builds the campaign map as static SVG at build time: coastlines and borders
// from Natural Earth (public domain) via world-atlas, projected with d3-geo.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoConicConformal, geoPath, geoGraticule } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Stop } from './data';
import routeVia from '../data/route-via.json';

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

export const projection = geoConicConformal()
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
    // Overland legs follow the roads and railways through waypoints, so they stay
    // on land instead of cutting across a bay or the sea.
    const via = ((routeVia as Record<string, number[][]>)[b.id] ?? []).map(
      ([lon, lat]) => projection([lon, lat]) ?? [a.x, a.y],
    );
    const pts = [[a.x, a.y], ...via, [b.x, b.y]] as [number, number][];
    const line = smooth(pts);
    const d = line.map(([x, y], k) => `${k ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join(' ');
    legs.push({ d, line, arrow: '', sea: b.arrival === 'sea', record: b.source === 'record', to: b.index, campaign: b.campaign, prev: a.index });
  }
  // As on the Division's campaign map, a run of moves in one campaign by the same means
  // (land or sea) is drawn as one sweeping arrow: it thickens along the whole run and
  // ends in a single head. Each leg is still its own piece, so the fog can hide the
  // route ahead stop by stop.
  let g = 0;
  while (g < legs.length) {
    let e = g;
    while (
      e + 1 < legs.length &&
      legs[e + 1].prev === legs[e].to &&
      legs[e + 1].campaign === legs[g].campaign &&
      legs[e + 1].sea === legs[g].sea
    ) e++;
    const lens = legs.slice(g, e + 1).map((l) => pathLength(l.line));
    const total = lens.reduce((x, y) => x + y, 0);
    let from = 0;
    for (let k = g; k <= e; k++) {
      const len = lens[k - g];
      legs[k].arrow = arrowOutline(legs[k].line, from / total, (from + len) / total, k === g, k === e);
      from += len;
    }
    g = e + 1;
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

const r1 = (v: number) => Math.round(v * 10) / 10;

// A Catmull-Rom curve through the leg's points, so a leg bends smoothly through
// its waypoints the way a hand-drawn campaign arrow does.
function smooth(pts: [number, number][]): [number, number][] {
  if (pts.length < 3) return pts;
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, e: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - e) * t2 + (-a + 3 * b - 3 * c + e) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function pathLength(line: [number, number][]) {
  let t = 0;
  for (let i = 1; i < line.length; i++) t += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
  return t;
}

// The outline of one leg's piece of a campaign arrow. f0 and f1 are how far along the
// whole arrow this leg starts and ends (0 to 1), which sets its width; the first piece
// starts clear of its dot and the last ends in the arrowhead.
function arrowOutline(line: [number, number][], f0: number, f1: number, first: boolean, last: boolean) {
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = cum[cum.length - 1];
  if (total < 2) return '';
  const W0 = 1.1;
  const W1 = 3.6; // half-widths at the arrow's tail and just before its head
  const HEAD_LEN = 15;
  const HEAD_W = 7.5;
  const START = first ? Math.min(5, total * 0.25) : 0;
  const END = last ? total - Math.min(6.5, total * 0.25) : total;
  const head = last && END - START > HEAD_LEN + 4;
  const shaftEnd = head ? END - HEAD_LEN : END;
  const width = (s: number) => W0 + (W1 - W0) * (f0 + (f1 - f0) * (s / total));
  const at = (s: number) => {
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const f = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    const [x0, y0] = line[i - 1];
    const [x1, y1] = line[i];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, nx: -(y1 - y0) / len, ny: (x1 - x0) / len };
  };
  const left: string[] = [];
  const right: string[] = [];
  const n = Math.max(4, Math.ceil((shaftEnd - START) / 3));
  for (let k = 0; k <= n; k++) {
    const s = START + ((shaftEnd - START) * k) / n;
    const w = width(s);
    const p = at(s);
    left.push(`${r1(p.x + p.nx * w)} ${r1(p.y + p.ny * w)}`);
    right.push(`${r1(p.x - p.nx * w)} ${r1(p.y - p.ny * w)}`);
  }
  let tip = '';
  if (head) {
    const b = at(shaftEnd);
    const t = at(END);
    tip = ` L${r1(b.x + b.nx * HEAD_W)} ${r1(b.y + b.ny * HEAD_W)} L${r1(t.x)} ${r1(t.y)} L${r1(b.x - b.nx * HEAD_W)} ${r1(b.y - b.ny * HEAD_W)}`;
  }
  return `M${left.join(' L')}${tip} L${right.reverse().join(' L')} Z`;
}
