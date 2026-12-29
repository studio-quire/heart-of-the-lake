// What several styles do: hair gathered up to a knot, long hair let fall, a loop of it.
import { lerp, smooth, clamp, TAU } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { rng } from "../../people/maths.js";
import { SHEET } from "./sheet.js";
import { ON, full } from "./kit.js";

const { straight, wave, wisp } = SHEET;
/** The painted locks a kind of hair is made of: broad, middling, narrow, and stray hairs. */
export const KINDS = { straight: { broad: straight.slice(0, 2), mid: straight.slice(2, 4), thin: straight.slice(4), stray: wisp.slice(0, 5), waves: 0.6 }, waving: { broad: wave.slice(0, 2), mid: wave.slice(2, 5), thin: wave.slice(5), stray: wisp.slice(1, 9), waves: 1 } };
KINDS.curling = { ...KINDS.waving, stray: wisp.slice(8), waves: 1.5 }; KINDS.coiled = { ...KINDS.curling, broad: SHEET.ringlet, mid: SHEET.ringlet, coils: true };
/** The kind of hair somebody has when nobody's said: by chance, leaning as a style and a complexion do in shared/body.js. */
export function kindOf(build) {
  if (build.curl) return build.curl; // what they've chosen
  const seed = build.face + build.skin; // not by name or id: the one seen while choosing has neither yet, and hair mustn't change on coming ashore, or on being renamed
  if (["cloud", "locs", "cornrows"].includes(build.hair)) return "coiled"; if (["waves", "curls"].includes(build.hair)) return "curling"; if (["fringe", "loose"].includes(build.hair)) return rng(seed + "/strand")() < 0.6 ? "straight" : "waving";
  const dark = ["copper", "chestnut", "umber", "ebony"].includes(build.skin), x = rng(seed + "/strand")(), [a, b, c] = dark ? [0.10, 0.38, 0.62] : [0.40, 0.82, 0.98]; return x < a ? "straight" : x < b ? "waving" : x < c ? "curling" : "coiled";
}

/** Up and back over the crown to a knot: the sheet, some locks lying over it to break its evenness, and hairs that won't lie down. */
export function gathered(L, way, { reach = 1, locks = 6, stray = 13, puff = 1 } = {}) {
  const N = (a, b) => L.near(a, b), K = L.of; L.crown((q) => ({ ...way(q), lift: (way(q).lift ?? 9) * puff }), K.coils ? { reach, piece: "coils", size: [58, 120] } : { reach }); if (K.coils) { stray = 3; locks = 0; }
  L.burns(); for (const g of [1, -1]) {
    for (let i = 0; i < locks; i++) { const t = (i + N(0.2, 0.8)) / locks, q = reach < 1 ? t * 0.33 : t < 0.75 ? (t / 0.75) * 0.41 : lerp(0.7, 0.95, (t - 0.75) / 0.25), w = way(q); L.sweep(g, q, { ...w, lift: (w.lift ?? 9) * puff + N(1.5, 4), wide: N(20, 34), piece: L.one(i % 2 ? straight.slice(2, 4) : straight.slice(0, 2)), wander: N(1, 3), start: N(-3, 5) }); }
    for (let i = 0; i < stray; i++) { const q = N(0.02, reach < 1 ? reach : 0.42), w = way(q); L.sweep(g, q, { ...w, lift: (w.lift ?? 9) * puff + N(3, 8) + 9 * L.r() ** 3, wide: N(5, 10), piece: L.one(wisp.slice(0, 6)), wander: N(2, 5), start: N(-6, 6), segs: 13, levels: [[1, 1], null, null, null] }); }
  }
}
/** Long hair down the back: broad locks side by side beneath, others over them ending at their own heights, and stray hairs. */
/** high: where on the net it begins, in rows: above it (less than nothing) where something hides its roots. */
export function falling(L, { down = 6.9, much = 1, wave = 1, wide = 1, high = -0.45 } = {}) {
  const N = (a, b) => L.near(a, b), K = L.of, root = high > -0.3 ? 1 : 0.55; if (K.coils) return bank(L, down, 0.118, high);
  const w = wave * K.waves, deep = (x) => lerp(0.044, 0.062, Math.min(1, w)) * (1 - 0.55 * x * x), ends = (x) => down - 1.3 * Math.abs(x) ** 2.2;
  L.curtain({ piece: K.waves > 1.2 ? "waves" : "mass", half: 4.9 * wide, from: high - 0.1, to: down * 0.8 });
  for (let i = 0; i < 6; i++) { const x = ((i + 0.5) / 6) * 2 - 1; L.fall(5 + x * 4.5 * wide, { piece: K.broad[i % 2], wide: 0.080 * wide, end: ends(x) + N(-0.5, 0.3), top: N(0.4, 1.0), out: N(0.004, 0.010), amp: 0.012, wave: w, root, shade: 0.80, levels: [[1, 1], [2, 2], [10, 2], [5, 2]] }); }
  const n = Math.round(16 * much); for (let i = 0; i < n; i++) { const x = ((i + N(0.2, 0.8)) / n) * 2 - 1; L.fall(5 + x * 4.9 * wide, { piece: L.one(i % 3 ? K.mid : K.broad), wide: lerp(0.030, 0.105, L.r() ** 1.7), end: ends(x) + N(-2.2, 0.35), top: high + N(0, 0.4) * (1 - x * x), out: lerp(0.012, 1, i % 2 ? L.r() ** 0.6 : 0.3 * L.r()) * deep(x), amp: N(0.018, 0.036), wave: w, drift: N(-0.6, 0.6), root, shade: N(0.86, 1), levels: [[1, 1], [2, 2], i % 2 ? [10, 2] : null, [5, 2]] }); }
  for (let i = 0; i < 11; i++) { const x = i < 2 ? (i ? 0.98 : -0.98) : N(-0.94, 0.94); L.fall(5 + x * 5, { piece: L.one(i < 4 ? K.thin : K.stray), wide: N(0.016, 0.034), end: N(down - 3, down + 0.55), top: high + N(0, 0.6), out: lerp(0.4, 1.05, L.r()) * deep(x) * (1 - 0.6 * x * x), amp: N(0.02, 0.036) * (1 - 0.5 * x * x), wave: w, root, drift: -x * N(0, 1), levels: [[1, 1], i < 4 ? [2, 2] : null, null, null] }); }
}
/** Coiled hair let fall: thick and round, shorter for its curl, ringlets over ringlets with the dark of it between. half: half its width, m. */
export function bank(L, down, half = 0.118, high = -0.45) {
  const N = (a, b) => L.near(a, b), root = high > -0.3 ? 1.35 : 0.55, end = down * 0.70, u = (m) => 5 + m / L.across, foot = (x) => end - 1.2 * x * x, thick = (x, j) => 0.006 + 0.040 * Math.sqrt(Math.max(0, 1 - x * x)) * smooth(-0.6, 1.2, j);
  for (const [x, wide, to, out] of [[0, 1.7, end - 0.5, 0.012], [-0.45, 0.95, end - 1.0, 0.018], [0.45, 0.95, end - 0.9, 0.018]]) L.fall(u(x * half), { piece: "coils", size: [(wide * half) / 0.07, (to * L.row) / 0.07], wide: wide * half, end: to, top: high - 0.15, out, amp: 0.006, bulge: high > -0.3 ? (s) => 0.18 * smooth(0.02, 0.3, s) : 0.18, cross: 6, shown: (s, q) => smooth(0, 0.5, 1 - Math.abs(q)) * smooth(1.0, 0.7, s) * (high > -0.3 ? smooth(-0.12, 0.07, s) : 1), root, shade: 0.66, levels: [[1, 1], [2, 2], [10, 2], [5, 2]] });
  const rows = Math.max(3, Math.round((end * L.row) / 0.085)); let n = 0; for (let r = rows; r >= 0; r--) for (let i = 0, wide = Math.round((half * 2) / 0.030); i < wide; i++, n++) { // from the ends up, each row hanging over the one below
    const x = lerp(-1, 1, (i + 0.5 + (r % 2 ? 0.25 : -0.25)) / wide) + N(-0.06, 0.06), long = N(0.13, 0.19) / L.row, tip = Math.min(foot(x) + N(-0.2, 0.35), lerp(0.7, end, r / rows) + long * 0.6), w = N(0.036, 0.052);
    L.fall(u(x * half), { piece: L.one(SHEET.ringlet), wide: w, top: tip - long, end: tip, out: thick(x, tip) + N(-0.004, 0.008), amp: N(0.002, 0.006), segs: 5, bulge: 0.25, shade: N(0.82, 1), shown: (s) => smooth(-0.02, 0.22, s), levels: [[1, 1], n % 2 ? null : [5, 2], n % 5 ? null : [5, 2], n % 4 ? null : [5, 2]] }); }
}
/** A loop for a roll: round c, in the plane of a and b (its two half widths, as vectors), from one angle to another (turns), going sideways by `drift`. */
export const loop = (c, a, b, from, to, drift = [0, 0, 0]) => (s) => { const t = lerp(from, to, s) * TAU; return v.add(v.mad(c, drift, s - 0.5), v.add(v.mul(a, Math.cos(t)), v.mul(b, Math.sin(t)))); };
export { full };

/** Hair parted in the middle and combed down and back on either side. Gives side(g, t, s, lift): a place on it, t along the part from the brow (0) to the crown (1), s from
 *  the part down to its end. end(t): where it goes, and by way of via(t), in her mm; lift: how full it stands; under: where the hair beneath goes, from the hairline. Past the end of the part both sides are one, and fall from it together: at t = 1 they must go down the very middle (x 0), or what's
 *  beneath shows between them. halved: it's parted all the way to the nape, and they go each to its own side. */
export function parted(L, { end, via = null, lift = 10, part = [0, 150, 70], locks = 9, under = null, low = 1.04, size = L.of.coils ? 2.6 : 1.8, long = L.of.coils ? 1.9 : 1.2, halved = false, stray = 7 } = {}) {
  const K = L.of, N = (a, b) => L.near(a, b), brow = L.hairline(0), from = v.unit(v.sub([0, brow[1] - 1, brow[2] - 3], L.mid)), back = v.unit(v.sub(L.on(part), L.mid)), dir = (p) => v.unit(v.sub(L.on(p), L.mid));
  if (under) L.crown((q) => ({ end: L.on(under), lift: 0, by: 0.3, to: halved ? 1 : lerp(0.7, 1, smooth(0.55, 0.7, q)) }), { rows: 10, swell: 0, ...(K.coils && { piece: "coils", size: [58, 120] }) }); // no more than its roots are seen, and it stays under what's combed over it
  const side = (g, t, s, more = 0) => { t = Math.max(0, t); // a lock waves to either side of the parting, and a power of less than nothing is no number: it was a hole in the hair
    const a = v.unit(v.add(v.mul(from, 1 - t), v.add(v.mul([0, 0, 1], Math.sin(Math.PI * t) * 0.9), v.mul(back, t)))), to = end(t), E = L.on([g * to[0], to[1], to[2]]), b = v.unit(v.sub(E, L.mid)); let d;
    if (via) { const m = via(t), c = dir([g * m[0], m[1], m[2]]), q = v.sub(v.mul(c, 2), v.mul(v.add(a, b), 0.5)); d = v.unit(v.add(v.add(v.mul(a, (1 - s) ** 2), v.mul(q, 2 * s * (1 - s))), v.mul(b, s * s))); } else { const w = Math.acos(clamp(v.dot(a, b), -1, 1)); d = v.unit(v.add(v.mul(a, Math.sin((1 - s) * w)), v.mul(b, Math.sin(s * w)))); }
    return v.mad(L.mid, d, lerp(L.reach(d) + 1 + (halved ? 4 : 1.5) * smooth(0, 0.15, t) + (lift + more) * smooth(0, 0.35, s), v.len(v.sub(E, L.mid)) + more * 0.5, smooth(0.7, 1, s)));
  };
  const round = 2 * Math.round(size) /* the painting goes there and back, so both sides begin alike at the brow and are one behind */, cols = 26, rows = 20, /* with half as many its outline was a row of corners from close by */ piece = K.coils ? ON.coils : ON.mass; for (const g of [1, -1]) L.sheet(rows, cols, (s, cx) => { const p = side(g, cx, s), T = v.unit(v.sub(side(g, cx, Math.min(1, s + 0.04)), side(g, cx, Math.max(0, s - 0.04)))), S = v.sub(cx > 0.95 && !halved ? side(-g, 1.95 - cx, s) : side(g, cx + 0.05, s), side(g, Math.max(0, cx - 0.05), s)); let n = v.unit(v.cross(T, S)); const o = L.out(p); if (v.dot(n, o) < 0) n = v.mul(n, -1); return { p: L.m.face(p), n: L.m.way(v.unit(v.mix(o, n, 0.5))), more: L.m.way(T), open: 1 - (0.38 * smooth(0.18, 0, s) + 0.42 * smooth(0.055, 0, s)) * (halved ? 1 : smooth(1, 0.8, cx)) /* a parting is a line of shade: with none the two sides met like patches */, tex: [g > 0 ? cx * size : round - cx * (round - size), s * long + 0.2, piece + 0.5, smooth(-0.06, 0.12, cx) * (halved ? smooth(1.02, 0.93, cx) : 1) * smooth(low, low - 0.24, s)], bones: L.onHead }; }, [[1, 1], [2, 2], [4, 3], [3, 3]] /* any fewer from afar, and the skull came through */);
  if (!K.coils) for (const g of [1, -1]) {
    for (let i = 0; i < locks; i++) { const t = i < locks - 1 ? ((i + N(0.2, 0.8)) / (locks - 1)) ** 1.2 * 0.95 : 0.02, more = N(1, 5), wide = N(24, 40), ph = N(0, TAU); L.lock({ segs: 12, cross: 2, piece: L.one(i % 2 ? straight.slice(2, 4) : straight.slice(0, 2)), mirror: g > 0, wide: (s) => wide * (0.4 + 0.6 * smooth(0, 0.3, s)) * (via ? 1 - 0.4 * smooth(0.7, 1, s) : 1), shown: (s) => smooth(0.02, 0.26, s), at: (s) => { const p = side(g, t + 0.03 * Math.sin(s * 5 + ph), s, more); return { p, out: L.out(p) }; }, levels: [[1, 1], [3, 2], null, null] }); }
    for (let i = 0; i < stray; i++) { const t = N(0.01, 0.8), more = N(5, 9) + 6 * L.r() ** 3, wide = N(6, 11), ph = N(0, TAU); L.lock({ segs: 12, cross: 1, bulge: 0, piece: L.one(wisp.slice(0, 6)), mirror: i % 2 > 0, wide: () => wide, shown: (s) => smooth(0, 0.12, s), at: (s) => { const p = side(g, t + 0.05 * Math.sin(s * 4 + ph), lerp(0.05, 0.98, s), more); return { p, out: L.out(p) }; }, levels: [[1, 1], null, null, null] }); }
  }
  return side;
}
/** A few fine hairs let go at the temples, and at the nape. */
export function wisps(L, { temple = [[0.395, 135, 13], [0.365, 85, 10]] /* close by the ear: further forward they were cracks in a cheek */, nape = [[0.72, 70, 12], [0.84, 55, 12], [0.95, 45, 12]] } = {}) { for (const g of [1, -1]) for (const [q, long, wide] of [...(L.of.coils ? [] : temple), ...nape]) L.loose(g, q + L.near(-0.02, 0.02), { long: long * L.near(0.8, 1.15), wide, piece: L.one(L.of.stray), curl: 6, bow: 8 }); }
/** The end of a braid on the net, y mm down it: a gold band, r mm, and what's left of the hair below. */
export function tied(L, y, r, tail) {
  const lay = L.onNet(); L.band((s) => [0, y + s * 12, r * 0.9], () => r, { lay }); for (let i = 0; i < 6; i++) { const x = L.near(-9, 9), k = 1.07e-3; L.fall(5 + (x * k) / L.across, { piece: L.one(i < 3 ? L.of.mid : L.of.stray), wide: i < 3 ? 0.030 : 0.018, top: ((y + 6) * k) / L.row, end: ((y + tail * L.near(0.7, 1.1)) * k) / L.row, out: 0.004 + 0.003 * i, amp: 0.005, segs: 7, shown: () => 1, levels: [[1, 1], [2, 2], i ? null : [7, 2], i > 1 ? null : [3, 2]] }); }
}
