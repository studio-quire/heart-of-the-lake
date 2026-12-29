// What the tame crane's body does, from where it is and what it's doing (shared/crane.js), as a pose for body.js. Cranes' own dance, as it's seen and written
// of: the high-footed strut with the wings held half out; the bow, and the head thrown up over the back; leaps with the legs hanging; a bit of grass
// picked up, tossed, and leapt at; the run round with the wings spread. A foot that's down stays where it's put. (Claude Opus 5.6.)
import { dancing, GOES, LEAPS, LEANS, SETTLES } from "/shared/crane.js";
import { COUNT, LOOP, counted } from "/shared/dance.js";
import { STANDING } from "./body.js";

const { sin, cos, PI, max, min, floor, hypot, abs } = Math, TAU = 2 * PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, bump = (c, a, b, d, e) => smooth((c - a) / (b - a)) * smooth((e - c) / (e - d));

// ---- how it holds itself through the sixty-four counts ----
const TALL = [0.62, 1.40, 1.90, 1.78, 1.42, 1.15], BOW = [0.05, -0.45, -0.95, -1.25, -1.35, -1.40], ARCH = [1.05, 1.85, 2.45, 2.40, 1.95, 1.65], COIL = [0.35, 1.70, 2.65, 2.45, 1.30, 0.55], REACH = [0.55, 1.05, 1.35, 1.35, 1.20, 1.05], FLOOR = [-0.35, -0.75, -1.05, -1.20, -1.25, -1.30];
// [count, what's so by then]; what isn't said goes on as it was. It's quick and then it's still: most of what it does takes less than half a second.
const LOWER = [0.1, -0.20, -0.65, -1.0, -1.15, -1.2];
const ROWS = [
  [0.4, { neck: TALL, bill: -0.05, pitch: 0.16, open: 0, raise: -0.2 }], [1.3, { neck: TALL, bill: -0.10, pitch: 0.10, open: 0.42, raise: 0.42 }], [12.9, { neck: TALL, bill: -0.10, pitch: 0.10, open: 0.42, raise: 0.42 }], [13.9, { open: 0, raise: 0.1 }],
  // Up close to them, stopped, a look; and it bows, right down, and stays there while its wings go up.
  [14.6, { neck: TALL, pitch: 0.16 }], [15.2, { neck: COIL, bill: 0.05, pitch: 0.20 }], [17.0, { neck: COIL, bill: 0.0, pitch: 0.20, open: 0, raise: 0.1 }], [17.5, { pitch: 0.24 }],
  [18.1, { pitch: -0.36, neck: BOW, bill: -1.30, open: 0.70, raise: 0.55, lift: -0.10 }], [20.2, { pitch: -0.38, neck: BOW, bill: -1.34, open: 0.80, raise: 0.98, lift: -0.11 }],
  [20.8, { pitch: 0.06, neck: COIL, bill: -0.3, open: 0, raise: 0.30, lift: -0.03 }], [22.5, { pitch: 0.04, neck: COIL, bill: -0.3, open: 0, raise: 0.26, lift: -0.05, gape: 0 }],
  // Their sleeves go up at 23, and so do its head and its wings; and it calls.
  [23.0, { pitch: 0.48, neck: ARCH, bill: 1.40, gape: 0.9, open: 0.92, raise: 0.96, lift: 0.02 }], [24.5, { pitch: 0.46, neck: ARCH, bill: 1.36, gape: 0.8, open: 0.88, raise: 0.80, lift: 0.02 }], [25.1, { pitch: 0.18, neck: TALL, bill: 0, gape: 0, raise: 0.35, lift: 0 }], [25.5, { open: 0 }], [26.2, { pitch: 0.16, neck: TALL, bill: -0.05, open: 0, raise: 0.1 }], [26.4, { open: 0 }], [26.9, { open: 0.72, raise: 0.72 }],
  // Back from them by a hop and two leaps, turning.
  [27.1, { pitch: 0.22 }], [27.8, { pitch: 0.34, neck: REACH, bill: -0.10 }], [28.8, { pitch: 0.18, neck: TALL, bill: -0.15 }], [29.4, { pitch: 0.46, neck: REACH, bill: -0.05 }], [30.9, { pitch: 0.16, neck: TALL }], [31.7, { pitch: 0.40, neck: REACH, bill: -0.05 }], [32.9, { pitch: 0.10, neck: TALL, bill: -0.15, open: 0.80, raise: 0.55 }], [33.6, { pitch: 0.16, raise: 0.1, neck: TALL, bill: -0.1 }], [33.9, { open: 0 }],
  // Something on the floor: looked at with one eye, picked up, tossed, and leapt at as it comes down.
  [34.9, { pitch: 0.12, neck: TALL, bill: -0.1, open: 0 }], [35.4, { pitch: -0.10, neck: [0.35, 0.60, 0.25, -0.45, -0.95, -1.15], bill: -0.95, open: 0, raise: 0 }], [36.7, { pitch: -0.12, neck: [0.35, 0.60, 0.25, -0.45, -0.95, -1.15], bill: -0.95, gape: 0 }], [37.05, { pitch: -0.46, neck: FLOOR, bill: -1.25, lift: -0.10, gape: 0.5 }], [37.45, { pitch: -0.46, neck: FLOOR, bill: -1.25, lift: -0.10, gape: 0.12 }],
  [38.0, { pitch: 0.12, neck: COIL, bill: -0.35, open: 0, raise: 0.1, lift: -0.02 }], [39.1, { pitch: 0.14, neck: COIL, bill: -0.45, gape: 0.12, open: 0 }], [39.55, { pitch: 0.46, neck: ARCH, bill: 1.30, gape: 0.95, open: 0.66, raise: 0.70 }], [40.5, { pitch: 0.34, neck: ARCH, bill: 1.20, gape: 0.3 }], [41.5, { pitch: 0.44, neck: [1.0, 1.55, 1.75, 1.65, 1.5, 1.4], bill: 0.9, gape: 0.7 }], [42.3, { pitch: 0.10, neck: TALL, bill: -0.3, gape: 0, open: 0.7, raise: 0.5 }],
  [42.9, { pitch: 0.16, neck: [0.6, 1.35, 1.5, 0.7, 0.0, -0.5], bill: -0.75, open: 0, raise: 0 }], [43.9, { neck: [0.6, 1.35, 1.5, 0.7, 0.0, -0.5], bill: -0.75 }], [44.3, { neck: TALL, bill: -0.05, pitch: 0.16, open: 0 }], [47.3, { open: 0, raise: 0, neck: TALL, pitch: 0.16, bill: -0.05 }],
  // Round the other way with its wings right out.
  [48.4, { pitch: 0.02, open: 0.95, raise: 0.48, neck: [0.40, 0.95, 1.30, 1.25, 0.95, 0.70], bill: -0.05 }], [54.4, { pitch: 0.02, open: 0.95, raise: 0.48, neck: [0.40, 0.95, 1.30, 1.25, 0.95, 0.70], bill: -0.05 }], [55.5, { pitch: 0.16, raise: 0.3, neck: TALL, bill: -0.1, lift: 0 }], [56.1, { open: 0 }], [58.2, { pitch: 0.16, open: 0, raise: 0.1, neck: TALL, bill: -0.1, lift: 0 }],
  // A quick bow, and up with the last throw of their sleeves.
  [58.7, { pitch: -0.24, open: 0.55, raise: 0.70, lift: -0.06, neck: LOWER, bill: -1.1 }], [59.5, { pitch: -0.26, neck: LOWER, bill: -1.1, open: 0.6, raise: 0.8, lift: -0.07 }], [60.1, { pitch: 0.36, neck: [1.25, 1.65, 1.75, 1.65, 1.6, 1.55], bill: 1.45, gape: 0.5, open: 0.62, raise: 0.85, lift: 0.01 }], [61.3, { pitch: 0.34, neck: [1.25, 1.65, 1.75, 1.65, 1.6, 1.55], bill: 1.42, gape: 0.4, open: 0.5, raise: 0.6 }], [61.9, { pitch: 0.18, neck: TALL, bill: 0, gape: 0, raise: 0.2, lift: 0 }], [62.3, { open: 0, raise: 0 }],
];
const REST = { pitch: 0.16, bill: -0.1, open: 0, raise: 0, lift: 0, gape: 0 };
function track(of) {
  const keys = ROWS.map(([c, r]) => [c, of(r)]).filter(k => k[1] !== undefined), n = keys.length, at = i => { const k = keys[((i % n) + n) % n]; return [k[0] + floor(i / n) * LOOP, k[1]]; };
  const slope = keys.map((_, i) => { const [a, p] = at(i - 1), [b, q] = at(i), [c, r] = at(i + 1), s = (q - p) / (b - a), t = (r - q) / (c - b); return s * t <= 0 ? 0 : 2 * s * t / (s + t); }), m = i => slope[((i % n) + n) % n];
  return c => { let i = -1; while (i < n - 1 && keys[i + 1][0] <= c) i++; const [a, p] = at(i), [b, q] = at(i + 1), h = b - a, u = (c - a) / h, w = 1 - u; return p * w * w * (1 + 2 * u) + m(i) * h * u * w * w + q * u * u * (3 - 2 * u) - m(i + 1) * h * u * u * w; };
}
const TRACKS = Object.fromEntries(Object.keys(REST).map(k => [k, track(r => r[k])])), NECKS = [0, 1, 2, 3, 4, 5].map(i => track(r => r.neck?.[i]));

// A leap's one movement, from the crouch to standing again, and its speed never breaks: the legs throw the body up from low down, so that it's going as
// fast as it ever will when its feet leave; they take it at that same speed when it lands, and it sinks as far, and gets up more slowly.
const LOW = 0.27, SINKS = 0.62, WAITS = 0.10, RISES = 1.15;                          // metres; and counts to go down in, wait there, and get up again
/** {up: the body above standing, or below it; press: 0 to 1, how hard its legs are pushing; air: {u 0 to 1, up, at, long, high} with its feet off the floor}. */
function leap(c) {
  let up = 0, press = 0, air = null, thrown = false;
  for (const [at, long, high] of LEAPS) {
    const speed = 4 * high / long, low = LOW * min(1, 0.45 + 0.6 * high), push = 2 * low / speed, x = c - at, y = x - long; let h = 0, p = 0;      // speed in metres a count; evenly slowed or sped from it over `low` takes `push`
    if (x <= -push) h = -low * smooth((x + push + WAITS + SINKS) / SINKS);
    else if (x < 0) { h = -low + low * (1 + x / push) ** 2; p = 1; }
    else if (y < 0) { const u = x / long; h = 4 * high * u * (1 - u); air = { u, at, long, high, up: h }; }
    else if (y < push) { h = -low + low * (1 - y / push) ** 2; p = 1; }
    else { const r = (y - push) / RISES; h = r < 1 ? -low * (1 - smooth(r)) + 0.02 * sin(PI * r) * r : 0; p = 0.6 * (1 - smooth(r * 3)); }
    if (air?.at === at || x > -push && x < 0) { up = h; thrown = true; } else if (!thrown) up = min(up, h) || max(up, h); press = max(press, p); // one that's begun has the say over the landing before it
  }
  return { up, press, air };
}
// Its wings through a leap: thrown up before it, one great stroke to leave the floor, up again, and a softer one to come down on. In shares of its time in the air.
const STROKE = [[-0.55, 0.70], [-0.16, 1.15], [0.24, -0.68], [0.58, 0.98], [0.94, -0.20], [1.22, 0.70], [1.6, 0.25]];
function strokes(c) {
  for (const [at, long, high] of LEAPS) {
    const x = (c - at) / long; if (x < -0.55 || x > 1.6) continue; let i = 0; while (i < STROKE.length - 2 && STROKE[i + 1][0] <= x) i++; const [a, p] = STROKE[i], [b, q] = STROKE[i + 1], u = (x - a) / (b - a), v = (1 - cos(u * PI)) / 2, big = min(1, 0.5 + high * 0.6);
    return { raise: 0.3 + (p + (q - p) * v - 0.3) * big, lag: -(q - p) * sin(u * PI) * 0.46 * big, down: q < p ? sin(u * PI) : 0, w: smooth((x + 0.55) / 0.3) * smooth((1.6 - x) / 0.45), open: 0.55 + 0.45 * big };
  }
  return null;
}
// Standing, its head goes from one thing to the next in a flick, and is quite still in between. t in seconds.
const chance = n => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
function glance(t) { const n = floor(t / 0.85), at = i => (chance(i) < 0.35 ? at(i - 1) : [chance(i + 0.3) * 2 - 1, chance(i + 0.6) * 2 - 1, chance(i + 0.8) * 2 - 1]), a = at(n - 1), b = at(n), k = smooth((t / 0.85 - n - 0.5 * chance(n + 0.1)) / 0.13); return a.map((x, i) => lerp(x, b[i], k)); }

// ---- its feet ----
// A foot is put down at some moment, where the body will be when it's over it, and there it stays till it's lifted. where(t) is its way over the ground.
const WIDE = 0.062;
const under = (p, k, ahead = 0) => { const s = k ? -WIDE : WIDE; ahead += k ? -0.04 : 0.04; // the one a little before the other, or from the side it has only one leg
  return [p.x + cos(p.way) * s + sin(p.way) * ahead, p.z - sin(p.way) * s + cos(p.way) * ahead]; };
/** Steps, from `from` to `to` seconds, each taking `each`, left and right by turns: where a foot is. {at: [x, z], up, toe} */
function stepping(where, t, k, from, to, each, high) {
  const n = max(2, Math.round((to - from) / each)), dt = (to - from) / n, last = n + 1, lands = i => from + (i + 1) * dt, spot = i => (i < 0 ? under(where(from), k) : under(where(min(to, lands(i) + dt * 0.55)), k));
  let i = floor((t - from) / dt); if ((((i % 2) + 2) % 2) !== k) i--;                        // this foot's own steps are every other one
  if (t < from) return { at: spot(-1), up: 0, toe: 0 }; if (i >= last) i = last - ((last % 2) !== k ? 1 : 0); if (i < 0) return { at: spot(-1), up: 0, toe: 0 };
  const a = spot(i - 2), b = spot(i), u = clamp((t - (from + (i + 0.10) * dt)) / (dt * 0.86)), go = smooth(u), far = hypot(b[0] - a[0], b[1] - a[1]); if (far < 0.002) return { at: b, up: 0, toe: 0 };
  // The strut: lifted quickly, toes hanging, held a moment at the top, and set down.
  const up = u >= 1 ? 0 : sin(PI * min(1, u) ** 0.8) ** 0.9; return { at: [lerp(a[0], b[0], go), lerp(a[1], b[1], go)], up: high * up * min(1, far / 0.14 + 0.15), toe: u >= 1 ? 0 : clamp(up * 1.3) * (1 - 0.6 * u) };
}
function danceFeet(t, body, L) {
  const { c, all } = counted(t), start = (all - c) * COUNT, way = u => dancing(u, body.turn);
  if (L.air) { // hanging, the one a little behind the other, drawn up and then reached down with
    const { u } = L.air, tuck = sin(PI * u) ** 0.7, from = way(start + (L.air.at - LEANS) * COUNT), to = way(start + (L.air.at + L.air.long + SETTLES) * COUNT);
    return [0, 1].map(k => { const a = under(from, k), b = under(to, k), h = under(body, k, (k ? 0.10 : -0.20) * tuck), w = smooth(min(u, 1 - u) / 0.16), q = u < 0.5 ? a : b; return { at: [lerp(q[0], h[0], w), lerp(q[1], h[1], w)], up: max(0, L.air.up) * lerp(1, k ? 1.05 : 0.92, tuck) + 0.10 * tuck * (k ? 2.6 : 1.5), toe: clamp(u < 0.8 ? u / 0.06 : 1 - (u - 0.8) / 0.2) * (k ? 0.75 : 1) }; });
  }
  const going = GOES.findLast(([from, to]) => c >= from && c < to + 1.0); if (going) { const [from, to, rate] = going; return [0, 1].map(k => stepping(way, t, k, start + from * COUNT, start + to * COUNT, COUNT / rate, from === 48 ? 0.18 : rate > 1 ? 0.10 : 0.21)); }
  const stood = max(...GOES.map(g => [g[1], g[1]]).concat(LEAPS.map(l => [l[0] + l[1], l[0] + l[1] + SETTLES])).filter(x => x[0] <= c).map(x => x[1])); return [0, 1].map(k => ({ at: under(way(start + stood * COUNT), k), up: 0, toe: 0 }));
}

// In a ring somebody may step in or out at any moment, and then they all move over; so there it's always free to take a step, and takes one only if its
// place has moved. Its run inside a ring is slower than its run round one, so it takes longer steps to it, or it would seem to skate. from and to in counts; till: no foot's put down for where it will be after that.
const STEPS = [], LANDS = l => l[0] + l[1] + SETTLES; { let n = 0; const go = (from, to, many, high) => { const d = (to - from) / many; for (let i = 0; i < many; i++) STEPS.push({ foot: n++ % 2, from: from + i * d, to: from + (i + 1) * d, spot: min(to, from + (i + 1.55) * d), high }); }, jump = l => { for (const foot of [0, 1]) STEPS.push({ foot, from: l[0], to: l[0] + l[1], spot: LANDS(l), leap: l }); };
  go(0, 15, 15, 0.20); go(15, 17.1, 4, 0.10); go(17.1, 26.9, 20, 0.10); for (const l of LEAPS.slice(0, 3)) jump(l); go(33.4, 34.4, 2, 0.10); go(34.4, 40.4, 12, 0.09); jump(LEAPS[3]); go(42.6, 44, 2, 0.09); go(44, 45, 2, 0.10); go(45, 48, 6, 0.09); go(48, 57, 18, 0.20); go(57, 64, 9, 0.16); }
const OWN = [0, 1].map(k => STEPS.filter(s => s.foot === k).sort((a, b) => a.from - b.from));
function ringFeet(t, body, L, where) {
  const { c, all } = counted(t), start = all - c, since = body.since ?? -1e9;
  return [0, 1].map(k => {
    const S = OWN[k], n = S.length; let i = n - 1; while (i >= 0 && S[i].from > c) i--; const e = j => { const s = S[((j % n) + n) % n], by = floor(j / n) * LOOP; return { s, spot: under(where(max(since, (start + by + s.spot) * COUNT)), k) }; }, { s, spot } = e(i), c0 = i < 0 ? c + LOOP : c;
    if (c0 >= s.to) return { at: spot, up: 0, toe: 0 };
    if (s.leap) { const { u } = L.air ?? { u: 1 }, tuck = sin(PI * u) ** 0.7, a = under(where((start + s.from - LEANS) * COUNT), k), h = under(body, k, (k ? 0.10 : -0.20) * tuck), w = smooth(min(u, 1 - u) / 0.16), q = u < 0.5 ? a : spot; return { at: [lerp(q[0], h[0], w), lerp(q[1], h[1], w)], up: max(0, L.air?.up ?? 0) * lerp(1, k ? 1.05 : 0.92, tuck) + 0.10 * tuck * (k ? 2.6 : 1.5), toe: clamp(u < 0.8 ? u / 0.06 : 1 - (u - 0.8) / 0.2) * (k ? 0.75 : 1) }; }
    const a = e(i - 1).spot, far = hypot(spot[0] - a[0], spot[1] - a[1]), u = clamp((c0 - s.from) / (s.to - s.from) / 0.92), go = smooth(u), up = far < 0.004 || u >= 1 ? 0 : sin(PI * u ** 0.8) ** 0.9;
    return { at: [lerp(a[0], spot[0], go), lerp(a[1], spot[1], go)], up: s.high * up * min(1, far / 0.16), toe: clamp(up * 1.3) * (1 - 0.6 * u) * min(1, far / 0.16) };
  });
}

// ---- the whole of it ----
const local = (p, f) => { const dx = f.at[0] - p.x, dz = f.at[1] - p.z; return { x: dx * cos(p.way) - dz * sin(p.way), z: dx * sin(p.way) + dz * cos(p.way), y: f.up, toe: f.toe }; };
/** The pose for a moment. t in seconds; p: what shared/crane.js says (over: how far it still has to go over from where it was: follow.js); where(t): the same at another time, for its feet. */
export function pose(t, p, where) {
  const q = { ...STANDING, neck: STANDING.neck.slice(), open: [0, 0], raise: [0, 0], lift: 0, twist: 0, lag: 0, flex: 0 }; let feet;
  if (p.how === "dances" && !p.aloft) {
    const { c, g } = p, L = leap(c), S = strokes(c), stand = smooth((t - (p.since ?? -1e9)) / 1.2), v = k => lerp(REST[k], TRACKS[k](c), stand); NECKS.forEach((f, i) => { q.neck[i] = lerp(STANDING.neck[i], f(c - 0.05 - 0.055 * i), stand); }); // each part of the neck a little after the one before it
    q.pitch = v("pitch"); q.bill = lerp(REST.bill, TRACKS.bill(c - 0.30), stand); q.gape = clamp(TRACKS.gape(c - 0.12) * stand); q.lift = v("lift") + L.up; L.press && NECKS.forEach((_, i) => { q.neck[i] = lerp(q.neck[i], COIL[i], 0.42 * L.press); });                     // its head stays behind, going up and coming down
     const wing = u => TRACKS.raise(u - 0.14); let open = clamp(lerp(0, TRACKS.open(c - 0.10), stand)), raise = lerp(0, wing(c), stand), lag = max(-0.5, min(0.5, (wing(c - 0.12) - wing(c + 0.12)) * 1.1)) * stand;                          // the wings after the body, and the hand of each after its arm
    const strut = bump(c, 0.3, 1.8, 12.8, 14.6), runs = bump(c, 48, 48.6, 54.6, 56.2), beat = c * TAU, sway = sin(beat / 2);
    q.lift += 0.016 * cos(beat) * strut + (0.020 * cos(beat * (p.among ? 2 : 3)) - 0.15) * runs; q.neck[0] += 0.05 * sin(beat) * strut; q.neck[3] -= 0.10 * sin(beat - 0.6) * strut; q.neck[5] += 0.10 * sin(beat - 0.9) * strut; q.roll = 0.035 * sway * strut; raise += 0.07 * sin(beat - 0.8) * strut; lag -= 0.08 * cos(beat - 0.8) * strut;
    { const f = (c - 48.4) / 1.5 * TAU; raise += 0.30 * sin(f) * runs; lag -= 0.34 * cos(f) * runs; q.flex += 0.25 * max(0, -cos(f)) * runs; q.twist = 0.06 * runs; q.roll += (-g * 0.12 + 0.05 * sin(beat * 1.5)) * runs;
      if (p.steep) raise = lerp(raise, max(raise, p.steep + 0.22 * sin(f)), runs);                                      // round the inside of a ring its wings go over their heads
      q.lift -= 0.055 * sin(f - 0.3) * runs; q.pitch += 0.07 * cos(f - 0.3) * runs; q.neck[0] -= 0.07 * cos(f - 0.6) * runs; }   // each stroke down lifts it, and it sinks as they go up; its head keeps steadier than its body
    if (S) { open = lerp(open, S.open, S.w); raise = lerp(raise, S.raise, S.w); lag = lerp(lag, S.lag, S.w); q.flex = max(q.flex, S.down * S.w * 0.9); q.twist = 0.10 * S.w; }
    { const s = bump(c, 45.3, 45.5, 46.3, 46.8); q.roll += 0.10 * sin(c * 21) * s; open += 0.10 * s; q.tilt = 0.35 * sin(c * 21 + 1) * s; q.lift += 0.02 * s; }                       // and shakes itself
    q.open = [open, open]; q.raise = [raise + 0.05 * sway * strut, raise - 0.05 * sway * strut]; q.lag = lag;
    { const still = max(bump(c, 14.4, 14.8, 16.9, 17.3), bump(c, 21, 21.3, 22.2, 22.5), bump(c, 25.2, 25.5, 26.4, 26.8), bump(c, 33.4, 33.8, 34.6, 35.0), bump(c, 38.1, 38.3, 38.8, 39.1), bump(c, 44.4, 44.7, 45.1, 45.4), bump(c, 46.6, 46.9, 47.4, 47.9), bump(c, 56.5, 56.8, 57.9, 58.3), bump(c, 62.2, 62.5, 63.9, 64.1)), [a, b, d] = glance(t); q.turn = 0.30 * a * still; q.tilt += 0.20 * b * still; q.bill += 0.10 * d * still; q.roll += 0.012 * a * still; }
    // Never quite still: it breathes, and with its wings held up they tremble.
    q.lift += 0.004 * sin(t * 2.1); q.neck[1] += 0.018 * sin(t * 1.7); q.neck[4] += 0.02 * sin(t * 2.3 + 1); { const held = bump(c, 18.1, 18.6, 20.0, 20.4) + bump(c, 23.1, 23.5, 24.3, 24.8) + bump(c, 60.2, 60.5, 61.0, 61.5); q.raise = q.raise.map((x, i) => x + 0.030 * sin(t * (21 + i * 2.3)) * held); q.lag += 0.05 * sin(t * 23 + 1) * held; }
    // Going round, it looks at whoever it dances with, who is well to one side of the way it faces; but once in the strut it looks away, and back.
    { const coy = bump(c, 5.5, 6.0, 7.1, 7.6); q.turn += p.in * lerp(1.15, -0.45, coy); q.tilt += 0.18 * p.in * coy; }
    q.tilt += 0.30 * bump(c, 35.2, 35.5, 36.5, 36.9) * g; if (p.among || p.over > 0.01) { const by = p.shift ?? 0; q.feet = ringFeet(t + by, by && p.since !== undefined ? { ...p, since: p.since + by } : p, L, by ? u => where(u - by) : where).map(f => local(p, f)); return reaching(q); }
    feet = danceFeet(t, p, L);
    if (stand < 1 && !L.air && !GOES.some(([a, b]) => c >= a && c < b)) feet = [0, 1].map(k => ({ at: under(dancing(p.since, p.turn), k), up: 0, toe: 0 }));
  } else if (p.held && p.how !== "goes") {
    // With somebody on its back, or getting up on it (shared/riding.js has how it holds itself, since they go by that too). Down on its legs for them, with its wings out, it looks round at them with one eye; in the air its neck and legs are out straight, and it looks about.
    const h = p.held, [a, b, d] = glance(t), LONG = [0.16, 0.08, 0.02, -0.02, -0.03, 0.0], still = 1 - h.flat, S = [0.80, 1.45, 1.85, 1.70, 1.30, 0.95]; for (let i = 0; i < 6; i++) q.neck[i] = lerp(S[i], LONG[i], h.flat) + 0.20 * h.flare * (1 - h.flat) - 0.6 * h.lag * 0.10; q.bill = lerp(-0.12, -0.04, h.flat);
    q.turn = -0.95 * h.crouch * (0.7 + 0.3 * a) + 0.22 * a * h.flat; q.tilt = 0.22 * h.crouch + 0.12 * b * h.flat; q.bill += 0.06 * d * still + 0.35 * h.calls; q.gape = 0.9 * h.calls; q.neck[3] += 0.12 * h.calls; q.neck[4] += 0.22 * h.calls; q.neck[5] += 0.30 * h.calls; q.pitch = h.pitch; q.lift = h.lift; q.open = [h.open, h.open]; q.raise = [(h.raise + 0.8 * h.banks) * h.open, (h.raise - 0.8 * h.banks + 0.38 * h.crouch /* over the heads of whoever's getting up, or down */) * h.open]; q.lag = h.lag; q.flex = h.flex; q.twist = 0.05 * h.open; q.roll = -h.banks;
    const run = p.how === "flies" ? p.gone : 0, f = p.how === "flies" ? hypot(p.x - where(p.since).x, p.z - where(p.since).z) : 0, on = p.how === "flies" ? smooth((p.lands - t) / 0.4) * smooth((t - p.since) / 0.3) : 0; void run;
    feet = [0, 1].map(k => { const u = f / 0.62 * Math.PI + k * Math.PI, step = on * (1 - h.flat), s = under(p, k, step * 0.22 * cos(u) * h.size - 0.84 * h.flat * h.size); if (h.size !== 1) { const w = (k ? -1 : 1) * WIDE * (h.size - 1); s[0] += cos(p.way) * w; s[1] -= sin(p.way) * w; } return { at: s, up: 0.75 * h.flat + step * 0.16 * max(0, sin(u)) + 0.10 * h.flare * (1 - smooth((p.lands ?? t) - t < 0.5 ? 1 : 0)), toe: min(1, 1.2 * h.flat + step * 0.5 * max(0, sin(u))) }; });
  } else if (p.how === "flies" || p.aloft) {
    // Up off the stone in three great strokes, and then as cranes go: neck and legs straight out, the wings slow going down and quick coming up; and in to land with them held up before it, and its legs let down.
    const s = t - p.since, left = p.lands - t, off_ = smooth(s / 0.9), flat = off_ * smooth((left - 0.9) / 1.5), flare = off_ * (1 - smooth((left - 0.7) / 1.7)), glide = smooth((-p.climbs - 0.10) / 0.25) * flat, f = s * TAU * 1.75, stroke = lerp(1, 0.22, glide), beat = sin(f) + 0.22 * sin(2 * f), W = lerp(off_, smooth(left / 0.5), 1 - smooth(left / 0.6));
    const LONG = [0.10, 0.06, 0.02, 0.0, -0.02, -0.02]; for (let i = 0; i < 6; i++) q.neck[i] = lerp(lerp(q.neck[i], LONG[i], flat), TALL[i], 0.7 * flare) + 0.03 * cos(f) * flat; q.pitch = lerp(lerp(0.30, 0.02 + 0.5 * p.climbs, flat), 0.50, flare) * W + REST.pitch * (1 - W); q.bill = lerp(-0.05, -0.02, flat) - 0.2 * flare;
    const raise = 0.20 + (0.62 - 0.12 * flat) * beat * stroke + 0.25 * flare; q.open = [W, W]; q.raise = [(raise + 0.2 * p.banks) * W, (raise - 0.2 * p.banks) * W]; q.lag = -0.36 * cos(f) * stroke * W; q.flex = 0.35 * max(0, cos(f)) * stroke * W; q.twist = 0.06 * W; q.roll = -p.banks * flat; q.lift = -0.045 * sin(f - 0.4) * stroke * W;
    feet = [0, 1].map(k => ({ at: under(p, k, -0.70 * flat), up: 0.74 * flat + lerp(0, 0.05, flare), toe: min(1, 1.2 * flat + 0.5 * flare) }));
  } else {
    const w = p.walk, going = w ? smooth((t - w.from) / 0.7) * smooth((w.to - t) / 0.7) : 0, soon = p.how === "comes" ? 1 : 0, each = soon ? 0.36 : p.how === "goes" ? 0.46 : 0.62, u = w ? (t - w.from) / each : 0;
    const since = p.since ?? -1e9, way = u => where(max(u, since));                                 // back on its round part of the way through a stretch of it, its feet haven't come by the beginning
    feet = [0, 1].map(k => (w ? stepping(way, t, k, w.from, w.to, each, soon ? 0.15 : 0.13) : { at: under(p, k), up: 0, toe: 0 }));
    // The head goes forward by jerks as it walks: still while the body passes under it, then on.
    const nod = sin(u * TAU) * going; q.neck[0] -= 0.10 * nod; q.neck[2] += 0.12 * nod; q.neck[4] -= 0.06 * nod; q.lift += 0.012 * cos(u * TAU) * going; q.pitch -= 0.05 * going;
    if (soon) { q.open = [0.30 * going, 0.30 * going]; q.raise = [0.30, 0.30]; q.neck[1] -= 0.12 * going; }
    if (p.how === "greets") { // come to see who it is: with one eye, for that's how a crane looks, and with the other; a bow; and then about its own business, with a look up at them now and again
      const s = p.stood, end = smooth((p.stays - s) / 1.2), one = bump(s, 0.5, 0.75, 2.1, 2.35) * end, two = bump(s, 2.35, 2.6, 4.0, 4.25) * end, bow = bump(s, 4.7, 5.4, 6.3, 7.2) * end, rest = smooth((s - 7.6) / 0.8) * end, [a, b, d] = glance(t), up = max(...[11.0, 16.9, 21.8].map(k => bump(s, k, k + 0.25, k + 1.9, k + 2.2))) * end, peck = bump(s, 19.0, 19.7, 19.9, 20.7) * end, preen = bump(s, 12.8, 13.9, 15.4, 16.4) * end, to = clamp(p.aside, -1.15, 1.15) /* where they are, now that it has turned aside */, tall = max(one, two, up) * (1 - bow);
      const D = [-0.30, -0.62, -0.95, -1.15, -1.25, -1.30]; for (let i = 0; i < 6; i++) q.neck[i] = lerp(lerp(lerp(q.neck[i], TALL[i], tall), BOW[i], bow), D[i], peck); { const P = [0.7, 1.75, 2.75, 3.35, 3.7, 3.9]; for (let i = 0; i < 6; i++) q.neck[i] = lerp(q.neck[i], P[i], preen); }
      q.turn = 0.95 * (one - two) + to * up + 0.4 * a * rest * (1 - up) * (1 - peck); q.tilt = 0.24 * (one - two) + 0.2 * to * up + 0.2 * b * rest * (1 - up); q.bill = lerp(lerp(q.bill + 0.1 * d * rest, -1.30, bow), -1.25, peck); q.pitch = lerp(lerp(q.pitch, -0.34, bow), -0.42, peck); q.lift -= 0.09 * bow + 0.07 * peck; q.gape = 0.3 * peck;
      q.turn = lerp(q.turn, 0.55, preen); q.bill = lerp(q.bill, -2.6 + 0.12 * sin(s * 9), preen); q.open = [0.34 * bow + 0.14 * preen, 0.34 * bow]; q.raise = [0.5 * bow, 0.5 * bow];
    }
    if (p.how === "about" && p.stood > 0) { const [a, b, d] = glance(t), w = smooth(p.stood) * smooth(15 - p.stood) * (1 - bump(p.stood, 2.2, 2.8, 13, 13.8)); q.turn = 0.5 * a * w; q.tilt = 0.25 * b * w; q.bill += 0.12 * d * w; }
    if (p.how === "about" && p.stood > 1 && p.stood < 14) { // it looks about, pecks at the stone, sees to its feathers
      const s = p.stood, peck = max(bump(s, 2.6, 3.5, 3.7, 4.7), bump(s, 5.0, 5.8, 6.0, 7.0)), preen = bump(s, 8.2, 9.4, 11.8, 13.2), D = [-0.30, -0.62, -0.95, -1.15, -1.25, -1.30], P = [0.7, 1.75, 2.75, 3.35, 3.7, 3.9]; for (let i = 0; i < 6; i++) q.neck[i] = lerp(lerp(q.neck[i], D[i], peck), P[i], preen);
      q.pitch = lerp(q.pitch, -0.42, peck); q.lift -= 0.07 * peck; q.bill = lerp(lerp(q.bill, -1.25, peck), -2.6 + 0.12 * sin(s * 9), preen); q.gape = 0.3 * peck; { const [a] = glance(t); q.turn = lerp(lerp(q.turn, 0.5 * a, bump(s, 2.2, 2.8, 13, 13.8)) * (1 - peck), 0.55, preen); } if (preen) q.open = [0.14 * preen, 0];
    }
  }
  q.feet = feet.map(f => local(p, f)); return reaching(q);
}
function reaching(q) {
  // Low enough that the leg that's furthest off reaches; and up on its toes behind.
  const tall = 0.758 + q.lift; let most = 0; for (const f of q.feet) most = max(most, hypot(f.x, f.z + 0.045) * (1 - smooth(f.y / 0.09))); const reach = Math.sqrt(max(0.1, 0.775 ** 2 - most * most)); if (tall > reach && !(q.feet[0].y > 0.02 && q.feet[1].y > 0.02)) q.lift -= tall - reach;
  return q;
}

// ---- the bit of grass ----
export const PICKS = 37.3, TOSSES = 39.55; const UP = 3.9, FALLS = 6.2;
/** Where it is, in the dance, if it's anywhere to be seen: {lies} on the floor, blowing in from the front till it's 1, {held} in the bill, or {flies} so far over where it was tossed from, till it's on the floor again, 1.57 s later: twice over by then, and lying flat as it did. */
export function grass(c) { if (c < 24 || c > 47) return null; if (c < PICKS) return { lies: 1 - (1 - clamp((c - 24) / 9.5)) ** 2 }; if (c < TOSSES) return { held: true }; const s = (c - TOSSES) * COUNT, y = UP * s - FALLS * s * s / 2; return { flies: y, s, turn: min(4 * PI, s * 8), gone: smooth((47 - c) / 2) }; }
