// Ways over the ground for whoever walks where they like instead of from place to place: src/ground.json has every quarter
// metre that can be stood on, taken from the page's own ground. Points are [x, z], with a
// height after them for the floors that aren't the ground: the gallery and the sleeper's balcony, up their stairs, and the pine ledge.
import ground from "./ground.json"; import { heightAt } from "../shared/land.js"; import { flight, alight } from "./ways.js";
import { FACE, BALCONY, DOORS, roomWithin } from "../shared/shore.js"; import { OPEN as ROUND, floor as boat, MOORED, STEPS } from "../shared/round.js";
const C = ground.cell, STAIRS = { gallery: [-1, 1].map(s => ({ foot: [7.2, 9.4 * s], up: [[7.2, 9.4 * s, 0.76], [2.3, 9.4 * s, 4.2]] })), balcony: [-1, 1].map(s => ({ foot: [19.6 * s, BALCONY.z], up: [[19.6 * s, BALCONY.z, FACE.y], [BALCONY.foot * s, BALCONY.z, FACE.y], [BALCONY.half * s, BALCONY.z, BALCONY.y], [(BALCONY.half - 1) * s, BALCONY.z, BALCONY.y]] })) }, HIGH = { gallery: 4.2, balcony: BALCONY.y };

// The round boat and the stones to it aren't in the file, so that opening it is one switch and nothing to make over.
function afloat(l, b) {
  const xs = [MOORED.x - MOORED.r, MOORED.x + MOORED.r, ...STEPS.line.map(p => p[0])], zs = [MOORED.z - MOORED.r, MOORED.z + MOORED.r, ...STEPS.line.map(p => p[1])], to = v => Math.round(v / C) * C, more = STEPS.half + C;
  for (let x = to(Math.min(...xs) - more); x < Math.max(...xs) + more; x += C) for (let z = to(Math.min(...zs) - more); z < Math.max(...zs) + more; z += C) if (boat(x + C / 2, z + C / 2) !== null) b[cellOf(l, x + C / 2, z + C / 2)] = 1;
}
const unrun = (l, runs) => { const b = new Uint8Array(l.w * l.h); let i = 0; runs.split(" ").forEach((n, k) => { n = parseInt(n, 36); if (k % 2) b.fill(1, i, i + n); i += n; }); return b; };
const layers = Object.fromEntries(ground.layers.map(l => [l.id, { ...l, get bits() {
  const b = unrun(l, l.runs); if (ROUND && l.id === "ground") afloat(l, b);
  Object.defineProperty(this, "bits", { value: b }); return b;
}, get steep() { const b = unrun(l, l.rough); Object.defineProperty(this, "steep", { value: b }); return b; } }]));
const cellOf = (l, x, z) => { const i = Math.floor((x - l.x0) / C), j = Math.floor((z - l.z0) / C); return i < 0 || j < 0 || i >= l.w || j >= l.h ? -1 : j * l.w + i; };
/** The sleeper's doors open, or shut again (src/sleeper.js): there's floor behind them only while they're open, and it isn't in the file. */
export function ajar(open) { const l = layers.ground; for (let x = -4.875; x < 5; x += C) for (let z = DOORS.z - 8.5; z < DOORS.z + 1; z += C) if (roomWithin(x, z) && (z < DOORS.z || Math.abs(x) < 2)) l.bits[cellOf(l, x, z)] = kept(l, x, z) || open ? 1 : 0; } // (what was there is looked at first: a lake begun again while they stood open would take the open floor for its own)
const was = new Map(), kept = (l, x, z) => { const a = cellOf(l, x, z); if (!was.has(a)) was.set(a, l.bits[a]); return was.get(a); };
const middle = (l, a) => [l.x0 + (a % l.w + 0.5) * C, l.z0 + (Math.floor(a / l.w) + 0.5) * C];
export const layerOf = (y = 0) => (y > 30 ? "pine-ledge" : y > 6.5 ? "balcony" : y > 3 ? "gallery" : "ground");
export const canWalk = (layer, x, z) => { const l = layers[layer], a = cellOf(l, x, z); return a >= 0 && !!l.bits[a]; };

/** How far it is from a point to the nearest edge, wall, step or steep bit: how wide a ring can be danced round it. */
export function levelRound(layer, x, z, most) {
  const l = layers[layer], n = Math.ceil(most / C) + 1, i0 = Math.floor((x - l.x0) / C), j0 = Math.floor((z - l.z0) / C); let near = most;
  for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) if (i < 0 || j < 0 || i >= l.w || j >= l.h || !l.bits[j * l.w + i] || l.steep[j * l.w + i]) near = Math.min(near, Math.hypot(l.x0 + (i + 0.5) * C - x, l.z0 + (j + 0.5) * C - z) - C / 2);
  return Math.max(0, near);
}

/** How high feet are at x, z, for somebody there of whom no height was told: on the boards or the stone of the place p they're at, on the land where it's higher (the hills stand up to fifteen metres over their places) or well below, or in the water. Near enough to
 *  set out from and come down toward; the page knows every step, so a way that comes down ends without a height (alight, ways.js). */
export function footing(x, z, p) {
  if (p.up || p.aloft) return p.y; const land = heightAt(x, z), y = p.y ?? 0.6; if (land > y) return land; if (land < -0.3) return canWalk("ground", x, z) ? y : Math.max(land, -1.12); return y - land < 1 ? y : land;
}
/** By air from where somebody is (here, as Lake.at has it, at the place `from`) to a spot at another, and down. */
export const byAir = (here, from, at, to) => alight(flight([here.x, here.z], here.y ?? footing(here.x, here.z, from), at, footing(at[0], at[1], to)), to);

// The nearest place to stand to a point, within so many metres; of two as near, the one on `from`'s side. [x, z] or null.
export function standNear(layer, [x, z], from = [x, z], most = 12) {
  const l = layers[layer]; if (canWalk(layer, x, z)) return [x, z];
  let best = null; const n = Math.ceil(most / C), i0 = Math.floor((x - l.x0) / C), j0 = Math.floor((z - l.z0) / C);
  for (let r = 1; r <= n && !(best && best.s < (r - 1) * C); r++) for (let k = -r; k <= r; k++) for (const [i, j] of [[i0 + k, j0 - r], [i0 + k, j0 + r], [i0 - r, j0 + k], [i0 + r, j0 + k]]) {
    if (i < 0 || j < 0 || i >= l.w || j >= l.h || !l.bits[j * l.w + i]) continue;
    const p = middle(l, j * l.w + i), d = Math.hypot(p[0] - x, p[1] - z), s = d + 0.12 * Math.hypot(p[0] - from[0], p[1] - from[1]); if (d <= most && (!best || s < best.s)) best = { s, p };
  }
  return best && best.p;
}
// Whether there's nothing between two points but ground.
function open(l, a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (C * 0.5)); for (let i = 0; i <= n; i++) { const c = cellOf(l, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (c < 0 || !l.bits[c]) return false; } return true; }
export const clearWay = (layer, a, b) => open(layers[layer], a, b);
// As far along a straight line as the ground goes: [x, z], and how many metres that is.
export function straight(layer, a, yaw, metres) { const s = Math.sin(yaw), k = Math.cos(yaw); let d = 0; while (d + 0.1 <= metres && canWalk(layer, a[0] + s * (d + 0.1), a[1] + k * (d + 0.1))) d += 0.1; if (metres - d < 0.1 && canWalk(layer, a[0] + s * metres, a[1] + k * metres)) d = metres; return { at: [a[0] + s * d, a[1] + k * d], metres: d }; }

// The shortest way over one floor, pulled straight: [[x, z], ...], or null. most: it isn't looked for further than so many metres.
function over(layer, from, to, most = Infinity) {
  const l = layers[layer], start = standNear(layer, from, from, 3), end = standNear(layer, to, from, 1); if (!start || !end) return null;
  if (open(l, start, end)) return [from, end];
  const { w, h, bits } = l, a0 = cellOf(l, ...start), goal = cellOf(l, ...end), gx = goal % w, gz = (goal / w) | 0, cost = new Map([[a0, 0]]), via = new Map(), heap = [[0, a0]];
  const push = x => { let i = heap.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= x[0]) break; heap[i] = heap[p]; i = p; } heap[i] = x; }, pop = () => { const top = heap[0], x = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= x[0]) break; heap[i] = heap[c]; i = c; } heap[i] = x; } return top; };
  const far = a => { const dx = Math.abs(a % w - gx), dz = Math.abs(((a / w) | 0) - gz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  for (let tries = 0; heap.length && tries < 400_000; tries++) {
    const [f, a] = pop(), g = cost.get(a); if (a === goal || f * C > most) break; if (f > g + far(a) * 1.001 + 0.01) continue;
    const i = a % w, j = (a / w) | 0;
    for (let k = 0; k < 8; k++) { const di = [1, -1, 0, 0, 1, 1, -1, -1][k], dj = [0, 0, 1, -1, 1, -1, 1, -1][k], p = i + di, q = j + dj, b = q * w + p; if (p < 0 || q < 0 || p >= w || q >= h || !bits[b] || k > 3 && !(bits[j * w + p] && bits[q * w + i])) continue; const c = g + (k > 3 ? 1.414 : 1); if (c < (cost.get(b) ?? Infinity)) { cost.set(b, c); via.set(b, a); push([c + far(b), b]); } }
  }
  if (!via.has(goal) || cost.get(goal) * C > most * 1.1) return null;
  const line = [end]; for (let a = via.get(goal); a !== undefined; a = via.get(a)) line.unshift(middle(l, a));
  const out = [start]; for (let i = 0; i < line.length - 1;) { let j = line.length - 1; while (j > i + 1 && !open(l, out.at(-1), line[j])) j--; out.push(line[j]); i = j; }
  return [from, ...out.slice(Math.hypot(start[0] - from[0], start[1] - from[1]) < 0.4 ? 1 : 0)];
}
const long = line => line.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
// From one point to another, by the stairs if they're on different floors. Points upstairs carry their height.
export function wayTo(from, layerA, to, layerB, most) {
  const y = layers[layerB].y, high = (line, y) => (y === null ? line : line.map(p => [p[0], p[1], y]));
  if (layerA === layerB) { const line = over(layerA, from, to, most); return line && high(line, y); }
  if ([layerA, layerB].includes("pine-ledge")) return null;
  if (layerA !== "ground" && layerB !== "ground") return null;
  const up = layerA === "ground", F = up ? layerB : layerA, h = HIGH[F], ways = STAIRS[F].map(s => { const top = s.up.at(-1), a = up ? over("ground", from, s.foot) : over(F, from, top), b = up ? over(F, top, to) : over("ground", s.foot, to); return a && b && (up ? [...a.slice(0, -1), ...s.up, ...high(b.slice(1), h)] : [...high(a.slice(0, -1), h), ...[...s.up].reverse(), ...b.slice(1)]); }).filter(Boolean);
  return ways.sort((p, q) => long(p) - long(q))[0] || null;
}
