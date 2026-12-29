// The way somebody goes through the air from one spot to another: over roofs and round crags, and out from under a roof before they go up. The lake sends people by it (src/ways.js) and the map in Find draws it (web/ui/chart.js). Points are [x, z, y].
// Where nothing's in the way it's one arc. (Claude Opus 5.6.)
import { GROTTO, FAR_PAVILION, SONGS, DOME, ARBOUR, BALCONY } from "./shore.js"; import { HOUSE, into, out } from "./teahouse.js"; import { CELL, N, ALPHABET, ROWS } from "./tops.js";

const CLEAR = 1.2 /* how far over a roof their feet are */, STEEP = 0.8 /* at the most, up or down, wherever there's the room: metres to a metre along, some six metres a second */, NEAR = 3.5 /* where they set off and come down, whatever's beside them is their own affair */, ROOM = 0.8, SOFT = 11 /* metres it takes to come up to that, and to come down off it to the ground */;
const rise = (d, steep = STEEP) => (d < SOFT ? steep * d * d / (2 * SOFT) : steep * (d - SOFT / 2)); // how high at the most, so far from an end
let field = null; const tops = () => (field ??= Uint8Array.from(ROWS.join(""), c => ALPHABET.indexOf(c)));
const cell = v => Math.floor(v / CELL) + N / 2, inside = (i, j) => i >= 0 && j >= 0 && i < N && j < N, topOf = (i, j) => (inside(i, j) ? tops()[j * N + i] : 99);
/** The highest there is at a point, and as near it as an arm's length. */
export const topAt = (x, z) => Math.max(topOf(cell(x - ROOM), cell(z - ROOM)), topOf(cell(x + ROOM), cell(z - ROOM)), topOf(cell(x - ROOM), cell(z + ROOM)), topOf(cell(x + ROOM), cell(z + ROOM)));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), arcTop = (y0, y1, d, hop) => Math.max(y0, y1) + Math.min(14, 3 + d * 0.12) * (hop ? Math.min(1, d / 14) : 1) /* hop: from the edge of a roof to just beside it, which is no leap */, arch = (y0, y1, top, k) => { const y = y0 + (y1 - y0) * k; return y + (top - y) * Math.sin(k * Math.PI); };

// ---- under a roof ----

// The grotto's a hollow in a crag: whoever sets off by air from in there goes out round the pool first, and comes in the same way.
const LOW = GROTTO.y + 0.25, polar = (o, a, r, y) => [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r, y];
/** The way out from under whatever roof somebody's under, low, to where they can go up: {id, way}, or null in the open. toward: where they're off to. */
function shelter([x, z], y, toward) {
  const by = (o, r) => Math.hypot(x - o.x, z - o.z) < r;
  if (by(GROTTO, 2.7) && y < 6) return { id: "grotto", way: GROTTO.way.slice(1).reverse().map(p => [...p, LOW]) };
  if (x > -11.5 && x < -2.2 && Math.abs(z) < 10.9) { const w = Math.max(-6.4, Math.min(6.4, z)); // the hall: out by its open front, through the moon gate from behind the lattice; or over the gallery's rail
    if (y < 3.4) return { id: "hall", way: [...(x < -4.2 ? [[-5.6, 0, 0.9], [-3.6, 0, 0.9], [1.4, 0, 1.6]] : [[1.4, w, 1.6]])] }; if (y < 7) return { id: "gallery", way: [[-3.9, w, 4.6], [-3.3, w, 5.4], [1.4, w, 6]] }; }
  if (by(FAR_PAVILION, 3.3) && y < 4) { const c = Math.cos(FAR_PAVILION.facing), s = Math.sin(FAR_PAVILION.facing), d = [toward[0] - x, toward[1] - z], [a, b] = [[s, c], [-s, -c], [c, -s], [-c, s]].sort((p, q) => q[0] * d[0] + q[1] * d[1] - p[0] * d[0] - p[1] * d[1])[0]; return { id: "far-pavilion", way: [[FAR_PAVILION.x + a * 2, FAR_PAVILION.z + b * 2, FAR_PAVILION.y + 0.2], [FAR_PAVILION.x + a * 4.2, FAR_PAVILION.z + b * 4.2, FAR_PAVILION.y + 0.5]] }; }
  if (by(DOME, 5.9) && y < 6) return { id: "songs", way: [polar(DOME, SONGS.out, 5.4, SONGS.floor + 0.1), polar(DOME, SONGS.out, 8, SONGS.floor + 0.4)] };
  if (by(ARBOUR, 3.2) && y < 5) return { id: "arbour", way: [polar(ARBOUR, ARBOUR.out, 2.6, ARBOUR.y + 0.1), polar(ARBOUR, ARBOUR.out, 4.6, ARBOUR.y + 0.5)] };
  if (by(HOUSE, 6) && y < 4) { const [a, b] = into(x, z); if (Math.abs(a) < 3.3 && b > -2.6 && b < 2.6) return { id: "teahouse", way: [[...out(Math.max(-1.4, Math.min(1.4, a)), 2.4), HOUSE.y + 0.1], [...out(0, 5), HOUSE.y + 0.5]] }; }
  if (Math.abs(z - BALCONY.z) < 1.6 && Math.abs(x) < 9 && y > 7 && y < 11) return { id: "balcony", way: [[x, BALCONY.z + 1.3, BALCONY.y + 1.2], [x, BALCONY.z + 3.4, BALCONY.y + 1.6]] };
  return null;
}

// ---- in the open ----

const clean = (line, a, b, more) => { for (let i = 1; i < line.length; i++) { const n = Math.max(1, Math.ceil(dist(line[i - 1], line[i]))); for (let k = 1; k <= n; k++) { const p = lerp(line[i - 1], line[i], k / n); if (dist(p, a) > NEAR && dist(p, b) > NEAR && p[2] < topAt(p[0], p[1]) + more) return false; } } return true; };
/** The corners of the shortest way from a to b with room to climb over whatever's under it, or null. wide: how many cells off a thing to keep. */
function round(a, y0, b, y1, wide) {
  const [ai, aj, bi, bj] = [cell(a[0]), cell(a[1]), cell(b[0]), cell(b[1])]; if (!inside(ai, aj) || !inside(bi, bj)) return null; const goal = bj * N + bi, best = new Float32Array(N * N).fill(Infinity), via = new Int16Array(N * N).fill(-1), shut = new Uint8Array(N * N), heap = [], cruise = arcTop(y0, y1, dist(a, b)), mid = (i, j) => [(i - N / 2 + 0.5) * CELL, (j - N / 2 + 0.5) * CELL];
  const high = (i, j) => { let h = 0; for (let p = -wide; p <= wide; p++) for (let q = -wide; q <= wide; q++) h = Math.max(h, topOf(i + p, j + q)); return h; };
  const push = (f, n) => { let i = heap.push([f, n]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let i = 0; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top[1]; };
  const start = aj * N + ai, gone = new Float32Array(N * N); best[start] = 0; push(0, start);
  while (heap.length) {
    const n = pop(); if (shut[n]) continue; shut[n] = 1; if (n === goal) { const way = [b]; for (let k = via[n]; k > -1 && k !== start; k = via[k]) way.unshift(mid(k % N, (k / N) | 0)); return [a, ...way]; }
    const i = n % N, j = (n / N) | 0;
    for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) {
      const p = i + di, q = j + dj, m = q * N + p; if (!di && !dj || !inside(p, q) || shut[m]) continue; const at = mid(p, q), step = Math.hypot(di, dj) * CELL, far = gone[n] + step, left = dist(at, b), want = high(p, q) + CLEAR;
      if (dist(at, a) > NEAR && left > NEAR && want > Math.min(y0 + STEEP * far, y1 + STEEP * left)) continue; const g = best[n] + step * (1 + 0.08 * Math.max(0, want - cruise)); if (g < best[m]) { best[m] = g; gone[m] = far; via[m] = n; push(g + left, m); }
    }
  }
  return null;
}
/** Along those corners, taken as widely as there's room for, up over what's under them and down again. */
function flown(way, y0, y1, top) {
  const a = way[0], b = way.at(-1), across = pts => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0), over = p => (dist(p, a) > NEAR && dist(p, b) > NEAR ? topAt(p[0], p[1]) + CLEAR : -Infinity);
  // Straight from corner to corner, wherever there's still the way there and the way after it to climb by.
  const fits = pts => { const all = across(pts); let gone = 0; for (let i = 1; i < pts.length; i++) { const d = dist(pts[i - 1], pts[i]), n = Math.ceil(d / 1.5); for (let k = 1; k <= n; k++) { const at = gone + d * k / n; if (over(lerp(pts[i - 1], pts[i], k / n)) > Math.min(y0 + STEEP * at, y1 + STEEP * (all - at)) + 0.3) return false; } gone += d; } return true; };
  const few = [a]; for (let i = 0; i < way.length - 1;) { let j = way.length - 1; while (j > i + 1 && !fits([...few, ...way.slice(j)])) j--; few.push(way[j]); i = j; }
  const line = eased(spaced(few), few.length > 2 ? 5 : 0);
  return heights(line, y0, y1, k => arch(y0, y1, top, k));
}
/** How high to be all along a line with a point every metre or two: as base has it (k: 0 to 1 of the way), over whatever's in the way, and up and down again no steeper than STEEP, or than it takes. */
function heights(line, y0, y1, base) {
  const a = line[0], b = line.at(-1), s = [0]; for (let i = 1; i < line.length; i++) s.push(s[i - 1] + dist(line[i - 1], line[i])); const L = s.at(-1) || 1, want = line.map(p => (dist(p, a) > NEAR && dist(p, b) > NEAR ? topAt(p[0], p[1]) + CLEAR : -Infinity));
  const steep = Math.max(STEEP, Math.abs(y1 - y0) / Math.max(1, L - SOFT / 2), ...want.map((h, i) => (h === -Infinity ? 0 : Math.max((h - y0) / s[i], (h - y1) / (L - s[i])))));
  let y = s.map((v, i) => Math.max(Math.min(base(v / L), y0 + rise(v, steep), y1 + rise(L - v, steep)), ...want.map((h, j) => h - steep * Math.abs(s[j] - v)))); y[0] = y0; y[y.length - 1] = y1; for (let t = 0; t < 6; t++) y = y.map((v, i) => (i && i < y.length - 1 ? Math.max(want[i], (y[i - 1] + 2 * v + y[i + 1]) / 4) : v));
  return Object.assign(thin(line.map((p, i) => [p[0], p[1], y[i]])), { steep });
}
const steepest = line => line.reduce((m, p, i) => (i ? Math.max(m, Math.abs(p[2] - line[i - 1][2]) / (dist(line[i - 1], p) || 1e-3)) : 0), 0);
// A point every so many metres, corners and all.
const spaced = (line, by = 1.5) => line.flatMap((p, i) => { if (!i) return [p.slice(0, 2)]; const n = Math.max(1, Math.round(dist(line[i - 1], p) / by)); return Array.from({ length: n }, (_, k) => lerp(line[i - 1].slice(0, 2), p.slice(0, 2), (k + 1) / n)); });
const eased = (line, times) => { for (let t = 0; t < times; t++) line = line.map((p, i) => (i && i < line.length - 1 ? [(line[i - 1][0] + 2 * p[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * p[1] + line[i + 1][1]) / 4] : p)); return line; };
// Without the points that say nothing: what's sent to every page is a handful.
function thin(line, off = 0.15) {
  if (line.length < 3) return line; const a = line[0], b = line.at(-1), d = b.map((v, i) => v - a[i]), l = d.reduce((t, v) => t + v * v, 0) || 1; let far = 0, at = 0; for (let i = 1; i < line.length - 1; i++) { const k = Math.min(1, Math.max(0, line[i].reduce((t, v, q) => t + (v - a[q]) * d[q], 0) / l)), e = Math.hypot(...line[i].map((v, q) => v - a[q] - d[q] * k)); if (e > far) { far = e; at = i; } }
  return far <= off ? [a, b] : [...thin(line.slice(0, at + 1), off).slice(0, -1), ...thin(line.slice(at), off)];
}
// Two points within a hand's breadth are one: of two going side by side, each would be a jump.
const apart = line => { const out = []; line.forEach((p, i) => { if (i && i < line.length - 1 && (dist(p, out.at(-1)) < 0.5 || dist(p, line.at(-1)) < 0.5)) return; out.push(p); }); return out; };
/** From one spot to another through the air, at y0 and y1 at its ends. */
export function flight(a, y0, b, y1, n = 14) {
  a = a.slice(0, 2); b = b.slice(0, 2); const from = shelter(a, y0, b), to = shelter(b, y1, a); if (!from && !to || from?.id === to?.id) return open(a, y0, b, y1, n);
  const off = from?.way.at(-1) ?? [...a, y0], down = to?.way.at(-1) ?? [...b, y1]; return apart([...(from ? [[...a, y0], ...from.way.slice(0, -1)] : []), ...open(off, off[2], down, down[2], n, true), ...(to ? [...to.way.slice(0, -1).reverse(), [...b, y1]] : [])]);
}
function open(a, y0, b, y1, n, hop) {
  a = a.slice(0, 2); b = b.slice(0, 2); const d = dist(a, b), top = arcTop(y0, y1, d, hop), arc = Array.from({ length: n + 1 }, (_, i) => [...lerp(a, b, i / n), arch(y0, y1, top, i / n)]); if (clean(arc, a, b, 0.6)) return steepest(arc) < STEEP + 0.05 ? arc : heights(spaced([a, b], 1), y0, y1, k => arch(y0, y1, top, k));
  const way = round(a, y0, b, y1, 1) ?? round(a, y0, b, y1, 0); return way ? flown(way, y0, y1, top) : arc;
}
/** Once round the lake at the height of the pines, and down where they started: out along a widening turn if there's nothing in the way of that, or else by whichever way there is to the round, joining it as far along as the climb is long. */
export function overLake([x, z], ground = 0.6, n = 32) {
  const from = shelter([x, z], ground, [0, 0]), [x1, z1, y1] = from?.way.at(-1) ?? [x, z, ground], a0 = Math.atan2(z1, x1), r0 = Math.hypot(x1, z1), R = 44, UP = 22, end = [x, z, ground], here = [x1, z1], out = k => Math.min(1, Math.sin(k * Math.PI) * 1.8);
  const loop = Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = a0 + k * Math.PI * 2, r = r0 + (R - r0) * out(k); return i === 0 || i === n ? [x1, z1, y1] : [Math.cos(a) * r, Math.sin(a) * r, y1 + UP * out(k)]; });
  let whole = clean(loop, here, here, 0.4) && steepest(loop) < STEEP + 0.05 ? loop : null; if (!whole) {
    const climb = line => heights(line, y1, y1, () => y1 + UP);
    whole = climb(spaced(loop)); if (whole.steep > STEEP + 0.05) {
      const far = UP / STEEP + SOFT / 2 + 4, ring = loop.filter((p, i) => i && i < n && out(i / n) >= 1), i = ring.findIndex(p => dist(p, here) > far), j = ring.findLastIndex(p => dist(p, here) > far), leg = (a, ya, b, yb) => round(a, ya, b, yb, 1) ?? round(a, ya, b, yb, 0) ?? [a, b], [p, q] = [ring[Math.max(0, i)], ring[j < 0 ? ring.length - 1 : j]].map(p => p.slice(0, 2));
      whole = climb(eased(spaced([...leg(here, y1, p, y1 + UP), ...ring.slice(Math.max(0, i) + 1, j < 0 ? -1 : j), ...leg(q, y1 + UP, here, y1)]), 6)); } }
  return apart(from ? [end, ...from.way.slice(0, -1), ...whole, ...from.way.slice(0, -1).reverse(), end] : [...whole]);
}
