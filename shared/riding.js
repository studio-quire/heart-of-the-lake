// Up on the tame crane's back (act=ride, ask=ride): the way it takes, how it holds itself, and where whoever's on it sits, at any moment, the same for the lake, every page and a photograph. When it's to be had, and what's told of it, is src/riding.js; where this comes in among
// the rest of what it does, `ridden` in crane.js. (Claude Opus 5.6, 28 December 2026)
//   told.ride: {who: [ids, in the order they sit], a: [x, z, way] where it left off what it was at, at: [x, y, z] where it takes them up, way: which way it faces there, up: [[x, y, z], ...] its way round and down again,
//     from, there, sits, leaves, lands, off, home: ms, in that order: it comes; it opens its wings; they get up on it; it runs, and goes up; it's down; they're off it; it's back at its round.
//     down?: {t, back: [[x, y, z], ...]}: it was asked to come down, then; fly?: {leaves, lands, way}: how it gets home, from somewhere across the lake; was?: `told.away` as it was, for one who'd flown over to dance with them: it dances on there till `from`}
// The bird's drawn at its own size about the terrace, with its back at 0.8 m. Whoever's painted riding one is smaller than the crane: so it opens its wings, and goes on opening. All of that is `size`.
const { min, max, sqrt, hypot, atan2, sin, cos, PI, floor, ceil } = Math, TAU = 2 * PI, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a)), lerp = (a, b, k) => a + (b - a) * k;

export const BIG = 2.25, KNEELS = 1.7; // times its own size: in the air, and as they get up on it
export const OPENS = 3000, SITS = 1400, LATER = 700, RUNS = 1300, FOLDS = 1400, SLIPS = 1300; // ms: it opens its wings and gets down; one gets up on it; the second, so much after the first; settled, before it runs; down, before they get off; and that
const RUN = 2.6, FAST = 7.8, DIVES = 15.5; // m it runs before its feet leave the ground; m a second, going round, and coming down when it's been asked to

// A way through points, each as far from the next: smooth, with how far along each step of it is and when the crane's there.
const STEPS = 10, MADE = new WeakMap();
function made(P, v0 = 0, most = FAST) {
  let W = MADE.get(P); if (W) return W; const n = P.length, at = i => P[clamp(i, 0, n - 1)], Q = [];
  for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < STEPS; j++) { const u = j / STEPS, u2 = u * u, u3 = u2 * u; Q.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3))); } } Q.push(P[n - 1]);
  const S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2]));
  const L = S.at(-1), v = s => min(most, sqrt(v0 ? v0 * v0 + 9 * s : 0.5 + 3.4 * s), sqrt(0.5 + (v0 ? 6 : 2.7) * (L - s))), T = [0]; for (let i = 1; i < Q.length; i++) T.push(T[i - 1] + 2 * (S[i] - S[i - 1]) / (v(S[i]) + v(S[i - 1])));
  W = { Q, S, T, L, takes: T.at(-1) }; MADE.set(P, W); return W;
}
const seek = (A, v) => { let a = 0, b = A.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (A[m] <= v) a = m; else b = m; } return [a, clamp((v - A[a]) / (A[b] - A[a] || 1))]; };
const along = (W, t) => { const [i, k] = seek(W.T, t), p = W.Q[i], q = W.Q[i + 1]; return [0, 1, 2].map(j => lerp(p[j], q[j], k)); };
/** How long a way takes it, in ms. v0: how fast it's going already, for one it turns onto in the air. */
export const takes = (P, v0) => Math.round(made(P, v0, v0 ? DIVES : FAST).takes * 1000);

/** Where it is in the air, and going which way, at t (ms), between `leaves` and `lands`. */
export function wayAt(r, t) {
  const D = r.down && t >= r.down.t ? r.down : null, W = D ? made(D.back, D.v, DIVES) : made(r.up), s = (t - (D ? D.t : r.leaves)) / 1000, p = along(W, s), a = along(W, max(0, s - 0.25)), b = along(W, min(W.takes, s + 0.25)), d = hypot(b[0] - a[0], b[2] - a[2]), n = along(W, min(W.takes, s + 1.1)), m = along(W, min(W.takes, s + 0.6));
  const before = !D || s > 0.25 ? 0 : 1 - s / 0.25, way = d > 0.02 ? atan2(b[0] - a[0], b[2] - a[2]) : r.way, o = before && r.down ? wayAt({ ...r, down: undefined }, D.t) : null; // the first moment of the way down follows from the way up
  return { x: p[0], y: p[1], z: p[2], way: o ? way + wrap(o.way - way) * before : way, climbs: clamp((b[1] - a[1]) / max(d, 0.3), -1.2, 1.2), turns: hypot(n[0] - m[0], n[2] - m[2]) > 0.2 ? wrap(atan2(n[0] - m[0], n[2] - m[2]) - way) : 0, gone: seek(W.T, s)[0], v: d / 0.5 };
}
/** How it holds itself for them: {size, lift, pitch, open, raise, lag, flex, flat, flare, banks}, as body.js has them, but size. y: how high it is over where it set off. */
export function holds(r, t, p) {
  const s = (t - r.leaves) / 1000, left = (r.lands - t) / 1000, crouch = smooth((t - r.there - 700) / 1500) * (1 - smooth((s + 0.55) / 0.5)) + smooth((t - r.lands - 100) / 900) * (1 - smooth((t - r.off + 200) / 1100));
  const size = 1 + (KNEELS - 1) * smooth((t - r.there) / (r.sits - r.there + 300)) + (BIG - KNEELS) * smooth((s + 1.4) / 6.5) - (BIG - KNEELS) * smooth((4.5 - left) / 5.5) - (KNEELS - 1) * smooth((t - r.off - 100) / 2600);
  const open = smooth((t - r.there - 300) / 1900) * (1 - smooth((t - r.off + 300) / 1500)), up = smooth(s / 1.1) * smooth(left / 0.5), flat = smooth((s - 0.5) / 1.6) * smooth((left - 1.0) / 1.7), flare = up * (1 - smooth((left - 0.8) / 1.9)); let lift = -0.40 * crouch, pitch = 0.10 + 0.04 * crouch, raise = 0.42 + 0.08 * sin(t / 900) * (1 - up), lag = 0, flex = 0;
  if (p) {
    // It beats as it leaves, and as it comes in; and in between it soars, as they do on warm air, with three slow beats now and then. As much as is under them is all they feel of it.
    const u = s + 0.9, n = floor(s / 8.5), rests = s - n * 8.5, beats = max(smooth((u - 0.1) / 0.5) * (1 - smooth((s - 7.5) / 2.5)), s > 12 && left > 7 ? smooth((rests - 1) / 0.8) * smooth((4.4 - rests) / 0.9) * 0.5 : 0, flare * 0.85) * smooth(left / 0.6), hard = lerp(1, 0.62, smooth((s - 2.5) / 3)), f = (u > 0 ? u * TAU * 1.05 : 0), b = sin(f) + 0.2 * sin(2 * f);
    raise = lerp(raise, 0.15 + 0.04 * sin(t / 1300) + 0.52 * b * beats * hard + 0.3 * flare, smooth((s + 0.7) / 0.5) * smooth((left + 0.3) / 0.8)); lag = -0.34 * cos(f) * beats * hard; flex = 0.14 * up + 0.35 * max(0, cos(f)) * beats * hard; lift += -0.030 * sin(f - 0.4) * beats * up; pitch = lerp(pitch, lerp(0.30, 0.03 + 0.22 * p.climbs, flat), up) + 0.24 * flare;
  }
  const c = p && callsAt(r), calls = c ? smooth((t - c + 500) / 450) * smooth((c + 1900 - t) / 500) : 0;
  return { calls, size, lift, pitch, open, raise, lag, flex, flat, flare, crouch, banks: p ? clamp(p.turns * 0.5, -0.12, 0.12) * flat : 0 };
}
// Where they sit: along its back from over its legs, in its own size. They sit sideways, side by side, looking to its right: in over the lake, all the way round.
const PLACES = [[-0.265], [-0.19, -0.42]], TOP = 0.86 + 0.128, SEAT = 0.45; // SEAT: how high a seat they have it for (people/moves/air.js, ride)
const from = (p, z, side = 0) => [p.x + sin(p.way) * z + cos(p.way) * side, p.z + cos(p.way) * z - sin(p.way) * side];
/** Where the ith of them stands beside it to get up, and stands again when they're down: [x, z]. p: {x, z, way}. */
export const beside = (p, i, of) => from(p, PLACES[of - 1][i] * KNEELS * (of > 1 ? 1.25 : 1) - 0.42 /* behind its wing, which is out */, -0.80);
/** Its way over to where it takes them up, from a ({x, z}), round whoever's standing there for it: the points between, or none. */
export function round_(a, p, of) {
  const spots = Array.from({ length: of }, (_, i) => beside(p, i, of)), side = (ahead, left) => { const [x, z] = from(p, ahead, left); return { x, z }; }, near = L => { let n = 9; for (let i = 1; i < L.length; i++) for (let k = 0; k <= 12; k++) for (const s of spots) n = min(n, hypot(lerp(L[i - 1].x, L[i].x, k / 12) - s[0], lerp(L[i - 1].z, L[i].z, k / 12) - s[1])); return n; };
  const ways = [[], [side(-0.4, 1.3)], [side(-2.4, 0.9), side(-0.6, 0.9)], [side(1.7, -0.9), side(1.5, 0.7), side(0.2, 1.0)]]; return ways.map((w, i) => ({ w, n: min(0.8, near([a, ...w, p])) - i * 0.02 })).sort((x, y) => y.n - x.n)[0].w;
}
/** The ith of them at t (ms), from when they get up on it till they're off: {x, y, z, facing, sat: 0 to 1}. c: where the crane is (crane.js). */
export function seated(r, i, t, c) {
  const of = r.who.length, h = c.held, z = PLACES[of - 1][i], cp = cos(h.pitch), sp = sin(h.pitch), sat = min(smooth((t - r.sits - i * LATER) / SITS), 1 - smooth((t - r.lands - FOLDS - (of - 1 - i) * 500) / SLIPS)), [x, z0] = from(c, (z * cp - (TOP - 0.86) * sp) * h.size, -0.03 * h.size), y = c.y + (0.86 + h.lift + (TOP - 0.86) * cp + z * sp) * h.size - SEAT, facing = c.way - PI / 2;
  if (sat >= 1) return { x, y, z: z0, facing, sat }; const M = { x: r.at[0], z: r.at[2], way: r.way }, L = t > r.lands ? { x: c.x, z: c.z, way: c.way } : M, [bx, bz] = beside(L, i, of), k = smooth(sat * 1.25 - 0.25), up = smooth(sat * 1.35); return { x: lerp(bx, x, k), y: lerp(c.y, y, up) + 0.09 * sin(up * PI), z: lerp(bz, z0, k), facing, sat }; // up first, and then back onto it
}
/** How far the cloud has opened for them to come down by, 0 to 1. */
export const opened = (r, t) => smooth((t - (r.down ? r.down.t : r.lands - 25_000)) / (r.down ? 2200 : 7000));
/** When it calls, over the cloud: once, and it's heard all over the lake. Null for one that has been brought down before then. ms. */
export const callsAt = r => (c => (r.down && r.down.t < c + 1500 || r.quits ? null : c))(max(r.leaves + 15_000, (r.first ?? r.lands) - 26_000));
/** When everything of a ride is, from when it's there and each of them is beside it (ms). */
export function times(there, ready, up, of) { const sits = Math.max(there + OPENS, ready + 300), leaves = sits + SITS + (of - 1) * LATER + RUNS, lands = leaves + takes(up); return { there, sits, leaves, lands, off: lands + FOLDS + SLIPS + (of - 1) * 500 }; }
