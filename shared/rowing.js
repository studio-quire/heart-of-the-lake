// The little rowing boat, for whoever goes out in it together (ask=row): where it takes them, and where it is at any moment of that, the same for the lake, every page and a photograph. (Claude Opus 5.6)
// The bridge, the hall and the stones to the sleeper part the water in two, and nobody rows from one side to the other. Each way keeps to open water, comes back to where it set out, and goes the same way round as whatever else uses that water.
// If you change a line here, look along the whole of it from the boat: nothing checks what's in the water.

// What's looked at from the boat: [x, y, z].
export const SIGHTS = { hall: [-2, 5, 0], boards: [2, 2.5, 0], blossom: [29.5, 2, -20.5], falls: [71.8, 4.2, 13.7], face: [0, 17, -102], stones: [2.6, 1, -34], bridge: [3, 1, 28], wine: [18, 2.2, 19.5], willows: [38, 7, 50], lilies: [48, 0.4, 20], gate: [-8, 2.6, 0], farewell: [-28, 0.8, 0], town: [-60, 4, -66], songs: [-95, 4, 13], arbour: [-40, 2, 43] };

// line: the middle of the boat, from where it lies to where it lies. step: where they stand to get in and out. sees: from which point of the line on, what's looked at. tells: from which point, what's told of in words (src/rowing.js), twice at the most.
export const WAYS = {
  falls: { from: "terrace", step: [18.7, 3.5], line: [[19.4, 1.9], [23, 1.4], [30, -4], [38, -8.8], [47, -9], [55, -6.2], [60.6, -1.4], [59.6, 2.6], [53, 2.6], [44, 2.9], [36, 1.7], [28.5, 0.2], [23.6, 1.3], [19.4, 1.9]], sees: [[0, "hall"], [2, "blossom"], [4, "falls"], [9, "hall"], [11, "boards"]], tells: { 6: "falls", 9: "hall" } },
  face: { from: "terrace", step: [18.7, 3.5], line: [[19.4, 1.9], [23, 1.4], [25.6, -2.6], [23.8, -11], [19.5, -23], [15.5, -35], [12.6, -45], [13.4, -52], [17.6, -53.4], [21, -48.5], [23.6, -41.5], [29, -33], [35.2, -25.5], [37.5, -17.5], [35, -9], [29, -2.4], [23.8, 1.2], [19.4, 1.9]], sees: [[0, "hall"], [3, "blossom"], [4, "face"], [9, "hall"], [12, "blossom"], [15, "boards"]], tells: { 5: "face", 11: "hall" } },
  wine: { from: "wine-boat", step: [26.2, 21.7], line: [[28.05, 21.8], [28.9, 17.6], [34.5, 14.9], [42, 15.2], [47, 18], [45.5, 22.2], [39, 24.6], [31.5, 29.4], [23, 31.6], [17.4, 29.6], [18.6, 26.2], [24, 26.9], [27.7, 25.6], [28.05, 21.8]], sees: [[0, "hall"], [3, "lilies"], [5, "willows"], [7, "bridge"], [10, "wine"]], tells: { 4: "lilies", 8: "bridge" } },
  jetty: { from: "far-pavilion", step: [54.1, 13.1], line: [[52.9, 14.7], [49, 13.9], [46, 15.6], [44.4, 19], [40, 23.6], [32, 29], [23, 31.6], [17.4, 29.6], [18.6, 26.2], [24, 26.9], [28.7, 24], [30.2, 18.6], [35.5, 15.2], [42, 14.6], [48, 13.8], [52.9, 14.7]], sees: [[0, "lilies"], [4, "willows"], [6, "bridge"], [8, "wine"], [11, "hall"], [13, "falls"]], tells: { 2: "lilies", 9: "wine" } },
  willows: { from: "willows", step: [31.4, 32.5], line: [[30.8, 30.3], [24, 31.9], [17.4, 29.6], [18.6, 26.2], [24, 26.9], [28.7, 24], [30.2, 18.6], [35.5, 15.2], [42, 15.2], [47, 18], [45.5, 22.2], [38, 26.6], [30.8, 30.3]], sees: [[0, "bridge"], [3, "wine"], [6, "hall"], [8, "lilies"], [10, "willows"]], tells: { 1: "bridge", 8: "lilies" } },
  farewell: { from: "farewell", step: [-29.7, 0], line: [[-31.4, 0], [-31.8, -6], [-36, -15], [-41, -26], [-42, -37], [-37, -46.5], [-27.5, -51.5], [-16.5, -49.5], [-9.8, -41.5], [-11, -32.5], [-18, -25], [-27, -15.5], [-31.6, -6], [-31.4, 0]], sees: [[0, "gate"], [2, "town"], [4, "face"], [8, "stones"], [9, "gate"]], tells: { 5: "face", 10: "gate" } },
  sleeper: { from: "sleeper", step: [-15.1, -80.5], line: [[-16.9, -78.9], [-12.9, -74.9], [-8.6, -63], [-7.5, -51], [-9, -39], [-16, -28], [-27, -25], [-37, -31], [-41.5, -42], [-38, -56], [-31, -68], [-27.5, -76.5], [-21.8, -81.4], [-16.9, -78.9]], sees: [[0, "face"], [2, "stones"], [4, "gate"], [7, "town"], [9, "face"]], tells: { 4: "gate", 8: "town" } },
  arbour: { from: "arbour", step: [-34.4, 42.2], line: [[-33.6, 39.8], [-27, 37.4], [-18.5, 32.6], [-13.4, 26.4], [-17, 21.6], [-25, 17.6], [-34, 13.6], [-43, 12], [-49.5, 17.5], [-50.5, 27], [-46.6, 32.6], [-40.8, 36.4], [-33.6, 39.8]], sees: [[0, "arbour"], [1, "bridge"], [4, "gate"], [6, "songs"], [9, "arbour"]], tells: { 2: "bridge", 5: "gate" } },
};

const PACE = 1.35, STEP = 0.05, TURN = 0.17 /* radians a second, at the most, or the boat slows for it */, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), kept = new Map();
export const SITS = 2600, STEPS = 1900; // ms: from stepping in to the first stroke, and from lying still again to stepping out
// Each way worked out once: a point every STEP metres, and when the boat's there.
function made(id) {
  let W = kept.get(id); if (W) return W; const L = WAYS[id].line, P = [], marks = [], n = L.length, at = i => L[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    marks.push(P.length); const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP);
    // Through every point, as smoothly for a long stretch beside a short one as for two alike (centripetal).
    const gap = (p, q) => Math.max(1e-3, Math.hypot(p[0] - q[0], p[1] - q[1]) ** 0.5), g1 = gap(a, b), g2 = gap(b, c), g3 = gap(c, d), m1 = [0, 1].map(o => i ? (c[o] - b[o]) + g2 * ((b[o] - a[o]) / g1 - (c[o] - a[o]) / (g1 + g2)) : c[o] - b[o]), m2 = [0, 1].map(o => i < n - 2 ? (c[o] - b[o]) + g2 * ((d[o] - c[o]) / g3 - (d[o] - b[o]) / (g2 + g3)) : c[o] - b[o]);
    for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u; P.push([0, 1].map(o => (2 * u3 - 3 * u2 + 1) * b[o] + (u3 - 2 * u2 + u) * m1[o] + (3 * u2 - 2 * u3) * c[o] + (u3 - u2) * m2[o])); }
  }
  marks.push(P.length); P.push(L[n - 1]);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  // Which way it points: along its way, over its own length, so it comes round as a boat does and not as a line bends.
  const R = Math.round(1.6 / STEP), F = P.map((_, i) => { const a = P[Math.max(0, i - R)], b = P[Math.min(P.length - 1, i + R)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); });
  const total = S.at(-1), V = P.map((_, i) => { const a = Math.max(0, i - 10), b = Math.min(P.length - 1, i + 10), bend = Math.abs(wrap(F[b] - F[a])) / Math.max(STEP, S[b] - S[a]); return Math.min(PACE, bend ? TURN / bend : PACE, Math.sqrt(0.02 + 0.34 * S[i]), Math.sqrt(0.008 + 0.22 * (total - S[i]))); });
  for (let i = 1; i < V.length; i++) V[i] = Math.min(V[i], Math.sqrt(V[i - 1] ** 2 + 0.4 * (S[i] - S[i - 1]))); for (let i = V.length - 2; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] ** 2 + 0.3 * (S[i + 1] - S[i])));
  const T = [0]; for (let i = 1; i < P.length; i++) T.push(T[i - 1] + 2000 * (S[i] - S[i - 1]) / (V[i] + V[i - 1]));
  W = { P, F, S, T, marks, total, lasts: SITS + T.at(-1) + STEPS }; kept.set(id, W); return W;
}
const seek = (A, v) => { let a = 0, b = A.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (A[m] <= v) a = m; else b = m; } return [a, Math.min(1, Math.max(0, (v - A[a]) / (A[b] - A[a] || 1)))]; };
const point = (W, i, k) => { const p = W.P[i], q = W.P[i + 1]; return { x: p[0] + (q[0] - p[0]) * k, z: p[1] + (q[1] - p[1]) * k, facing: W.F[i] + wrap(W.F[i + 1] - W.F[i]) * k }; };
/** How long the whole of it is, ms, from stepping in to stepping out. */
export const lasts = way => made(way).lasts;
/** How many strokes have been pulled, and how much of the next, ms after they step in; null while the oars are still. OUT: how far into one the blades come out. */
export const OUT = 0.42; const STROKE = 3000;
export function strokeAt(ms, all) { const row = all - SITS - STEPS, t = ms - SITS; return t < 0 || t > row ? null : t / (row / Math.round(row / STROKE)); }
/** Where the boat is, so many ms after they step in: {x, z, facing, speed (m a second), gone (m)}. */
export function boatAt(way, ms) { const W = made(way), [i, k] = seek(W.T, ms - SITS), going = ms > SITS && ms < W.lasts - STEPS; return { ...point(W, i, k), gone: W.S[i] + (W.S[i + 1] - W.S[i]) * k, speed: going ? (W.S[i + 1] - W.S[i]) / (W.T[i + 1] - W.T[i]) * 1000 : 0 }; }
/** It comes in by itself to where they'll get in, stern first by the way it'll go out, and goes off so again when they've got out: m off it still. end: at the end of its way. */
export function boatOff(way, m, end) { const W = made(way), [i, k] = seek(W.S, end ? W.total - m : m); return point(W, i, k); }
export const COMES = 6000, GOES = 8000; // ms: on its way in for them, and off again
const OFF = 9, ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }; // m off, where it's first and last seen
/** How far from where they get in it is, before they do; and where it is altogether, for as long as there's anything of it to be seen: null before and after. */
export const awaited = early => OFF * ease(early / COMES);
export function hullAt(way, since, until, now) { const early = since - now, late = now - until; return early > COMES || late > GOES ? null : early > 0 ? boatOff(way, awaited(early)) : late > 0 ? boatOff(way, OFF * ease(late / GOES), true) : boatAt(way, now - since); }
/** When it passes a point of its line, ms after they step in. */
export const passes = (way, i) => { const W = made(way); return SITS + W.T[W.marks[i]]; };
/** Whether a point is within r metres of the middle of any way: where no lotus grows (web/place/creatures.js), or it would stand up through the boat. */
export const onWay = (x, z, r) => (lane ??= Object.keys(WAYS).flatMap(id => made(id).P.filter((_, i) => !(i % 12)))).some(p => Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r && Math.hypot(p[0] - x, p[1] - z) < r); let lane;
/** What there is to look at, that long after they step in: [x, y, z]. */
export const sightAt = (way, ms) => SIGHTS[WAYS[way].sees.findLast(([i]) => !i || passes(way, i) <= ms)[1]];
/** Its way as the lake keeps anybody's: [[x, z, ms], ...], a point every second and a half. since: when they step in. */
export function pathOf(way, since) { const W = made(way), out = [], n = Math.ceil(W.lasts / 1500); for (let i = 0; i <= n; i++) { const ms = W.lasts * i / n, p = boatAt(way, ms); out.push([Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100, Math.round(since + ms)]); } return out; }
// Who sits where: along the boat, across it, and whether they face the way it's going. The first of them rows, looking back at where they've been, and at whoever's in the stern.
const SEATS = [[0.25, 0, false], [-1.12, 0, true], [1.38, 0, false], [-1.12, 0.3, true]];
export const HOLDS = SEATS.length;
export const seatAt = (p, i, of) => { const [o, side, ahead] = SEATS[Math.min(i, HOLDS - 1)], s = Math.sin(p.facing), k = Math.cos(p.facing), a = side || (i === 1 && of > 3 ? -0.3 : 0); return { x: p.x + s * o + k * a, z: p.z + k * o - s * a, facing: p.facing + (ahead ? 0 : Math.PI) }; };
