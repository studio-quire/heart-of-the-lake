// What hair is made of here: painted hair (parts/hair.webp, cut apart in sheet.js) laid on simple forms. The strands, the light ones and the dark
// between them and the way an edge thins out are the painter's; a form only says where the mass goes. So forms stay few, smooth and big.
//   crown   a sheet combed from the hairline to where the hair's gathered
//   lock    one painted lock along a line on the head; `fall`, one down the back, on the hair's net (../cloth.js)
//   roll    a thick rope of hair, bent into the loops a knot is made of
//   puff    a ball of coils
// Lines are in the head's own mm, on the first woman's skull, and `on` carries them to anybody's; roots are where their own face says hair begins.
import { lerp, smooth, clamp, rng, TAU } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { B } from "../shape.js";
import { KIND, NET } from "../kinds.js";
import { HAIR } from "../nets.js";
import { SHEET } from "./sheet.js";
import { out as outAt, shares, NONE } from "./lie.js";

export const HERS = [[0, 72, 18], [71, 92, 81]], ACROSS = 0.024, ROW = 0.126; // between the net's threads, m, unless a style's own net says otherwise (index.js)
/** Pieces that go on and on, there and back so that no seam shows: paint.js turns them round. A point on one is marked with which it is. */
export const ON = { begin: 1, mass: 2, waves: 3, coils: 4, crop: 5, row: 6, plait: 7, loc: 8, braid: 9, twist: 10 };
const HAIRS = HAIR.cols;
const turn = (a, b, t) => { const w = Math.acos(clamp(v.dot(a, b), -1, 1)), s = Math.sin(w); return s < 1e-3 ? a : v.unit(v.add(v.mul(a, Math.sin((1 - t) * w) / s), v.mul(b, Math.sin(t * w) / s))); };
/** Levels of detail, every so many rows and columns: near, a little off, far, and between those two. null: not drawn. */
const ALL = [[1, 1], [2, 2], [4, 4], [3, 4]];

/** How thick a rolled strand is along it: full in the middle. */
export const full = (big, thin = 0.55) => (s) => big * lerp(thin, 1, Math.sin(Math.PI * clamp(s)) ** 0.7);

export class Hair {
  constructor(mesh, m, face, head, seed, kind = KIND.hair) {
    Object.assign(this, { mesh, m, face, head, kind, r: rng(seed + "/hair"), mid: face.skull[0], skull: face.skull[1], onHead: [[B.head, 1]], across: ACROSS, row: ROW }); this.on = (q) => q.map((x, i) => face.skull[0][i] + ((x - HERS[0][i]) / HERS[1][i]) * face.skull[1][i] * (i ? 1 : 0.95));
    this.far = face.line.reduce((a, p, i) => [...a, i ? a[i - 1] + v.dist(p, face.line[i - 1]) : 0], []);
  }
  near(a, b) { return lerp(a, b, this.r()); }
  one(list) { return list[Math.floor(this.r() * list.length)]; }
  /** q round the hairline: 0 the brow, about 0.41 before the ear, 0.68 behind it, 1 the nape. */
  hairline(q) { const L = this.face.line, F = this.far, s = clamp(q) * F.at(-1); let i = 1; while (i < F.length - 1 && F[i] < s) i++; return v.mix(L[i - 1], L[i], (s - F[i - 1]) / (F[i] - F[i - 1])); }
  reach(d) { const S = this.skull; return 1 / Math.hypot(d[0] / S[0], d[1] / S[1], d[2] / S[2]); }
  /** The skin of the head nearest p: where, and which way it faces. */
  skinAt(p) { const P = this.m.skin, N = this.m.skinN; let far = 1e9, at = 0; for (const i of (this.scalp ??= P.flatMap((q, i) => (this.head.more[i * 3 + 2] === 0 && this.head.more[i * 3] > 128 && q[2] > -90 ? [i] : [])))) { const q = P[i], d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < far) { far = d; at = i; } } return { i: at, n: N[at], p: v.mad(p, N[at], -v.dot(v.sub(p, P[at]), N[at])) }; }
  out(p) { return v.unit([0, 1, 2].map((i) => (p[i] - this.mid[i]) / this.skull[i] ** 1.5)); }
  /** A place on a painted piece: x across it, s from root to tip. */
  static at(cell, x, s) { return [lerp(cell[0], cell[2], x), lerp(cell[1], cell[3], s)]; }
  /** Rows by columns of points and what joins them. */
  sheet(rows, cols, fn, levels = ALL) {
    const M = this.mesh, first = M.n; for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) M.put({ kind: this.kind, ...fn(r / rows, c / cols, r, c) });
    levels.forEach((lv, l) => { if (!lv) return; const id = (a, b) => first + a * (cols + 1) + b, si = Math.min(rows, lv[0]), sc = Math.min(cols, lv[1]); for (let i = 0; i < rows; i += si) for (let c = 0; c < cols; c += sc) { const j = Math.min(rows, i + si), e = Math.min(cols, c + sc); M.index[l].push(id(i, c), id(j, c), id(j, e), id(i, c), id(j, e), id(i, e)); } });
  }
  /** A line up over the skull from the hairline at q (g: which side) to `end`. lift: how high it stands off the head, and by where along it does. */
  path(g, q, { end, lift = 8, by = 0.45, drop = 0, from = 0, wander = 0, ph = 0, soft = 0.5, keep = 0.55 }) {
    const nape = 1 - smooth(0.88, 1, q), root = v.add(this.hairline(q), [0, from * (1 - smooth(0.42, 0.6, q)), from * 0.5]), start = [g * root[0] * nape, root[1], root[2]], E = [g * end[0] * nape, end[1], end[2]], a = v.unit(v.sub(start, this.mid)), b = v.unit(v.sub(E, this.mid)), far = v.len(v.sub(E, this.mid)), ra = v.len(v.sub(start, this.mid)) + 0.6;
    return (s) => { const d = turn(a, b, s), rad = lerp(lerp(ra, this.reach(d), smooth(0, soft, s)) + lift * smooth(0, by, s) * lerp(1, keep, smooth(0.55, 1, s)), far, smooth(0.62, 1, s)), p = v.mad(this.mid, d, rad); p[2] -= drop * Math.sin(Math.PI * s); p[0] += Math.sin(s * 7 + ph) * wander; p[1] += Math.cos(s * 6 + ph) * wander; return p; };
  }
  /** The hair on the head: from the whole hairline (as far round as `reach`) to where way(q).end gathers it. way(q) gives what path() takes. The painting's
   *  own feathered roots lie along the hairline. And `to`: how much of the way it goes, where something covers the rest. */
  /** Gives its points back: lines of { p, o (outward), s }. */
  crown(way, { reach = 1, rows = 12, turns = 1.75, feather = 19, over = 18, swell = 1.6, piece = "begin", size = 90, thin = 0, levels = [[1, 1], [2, 2], [4, 4], [3, 4]] } = {}) {
    const step = 1 / 16, half = Math.round(turns / step), cols = half * 2, ph = this.near(0, 6), lines = Array.from({ length: cols + 1 }, (_, c) => { const x = c / half - 1, q = Math.abs(x) * reach, g = x < 0 ? -1 : 1, { to = 1, ...w } = way(q), line = this.path(g, q, { from: 2, ...w }), pts = Array.from({ length: rows }, (_, r) => line(to * (r / (rows - 1)) ** 1.35)), low = v.unit(v.sub(pts[0], pts[1])), stray = over * (0.75 + 0.25 * Math.sin(c * 2.1 + ph)); let run = 0;
      pts.unshift(this.skinAt(v.mad(this.skinAt(pts[0]).p, low, stray)).p); pts.forEach((p, i) => { run += i ? v.dist(p, pts[i - 1]) : 0; const k = smooth(over + 24, over - 2, run); if (k > 0) { const on = this.skinAt(p); pts[i] = v.mix(p, v.mad(on.p, on.n, 0.7 + 0.10 * run), k); } }); run = 0; /* roots lie on the skin, and rise off it */ const far = pts.map((p, i) => (run += i ? v.dist(p, pts[i - 1]) : 0)); return pts.map((p, i) => { const o = this.out(p), sw = swell * Math.sin(c * 0.9 + ph + Math.sin(c * 0.37)) * smooth(0.05, 0.4, far[i] / run) ; return { p: v.mad(p, o, sw), o, s: far[i] / run, v: piece !== "begin" ? -far[i] / (size[1] ?? size) : far[i] < feather ? 1 - 0.24 * (far[i] / feather) : lerp(0.76, 0.03, (far[i] - feather) / Math.max(1, run - feather)) }; }); });
    this.sheet(rows, cols, (_, __, r, c) => { const L = lines[c], q = L[r], a = L[Math.max(0, r - 1)].p, b = L[Math.min(rows, r + 1)].p, x = lines[Math.max(0, c - 1)][Math.max(r, 1)].p, y = lines[Math.min(cols, c + 1)][Math.max(r, 1)].p, T = v.unit(v.sub(b, a)); let n = v.unit(v.cross(T, v.sub(y, x))); if (v.dot(n, q.o) < 0) n = v.mul(n, -1);
      const edge = reach < 1 ? smooth(1, 0.90, Math.abs(c / half - 1)) : 1;
      return { p: this.m.face(q.p), n: this.m.way(v.unit(v.mix(q.o, n, 0.75))), more: this.m.way(T), open: 0.92 - 0.45 * smooth(0.8, 1, q.s), tex: [piece === "begin" ? 0.5 + (c - half) * step : (c - half) * step * 180 / (size[0] ?? size), q.v, ON[piece] + 0.5, piece === "begin" ? edge : edge * (1 - thin) * smooth(-0.02, 0.10, q.s)], bones: this.onHead }; }, levels); return lines;
  }
  /** One painted lock. at(s) gives where it is and which way out; wide(s) in mm (m on the net); bulge: how far its middle stands out, a share of its width (or by s).
   *  flip: tip first, for hair combed up from its roots. shown(s): how much of it there is (it goes stroke by stroke). round: how much it's lit as itself, not as the head it lies on. */
  lock({ at, wide, piece, flip = false, mirror = false, segs = 10, cross = 2, bulge = 0.12, shown = () => 1, open = () => 1, round = 0.35, net = false, skin = -1, from = 0, to = 1, bones = null, levels = [[1, 1], [2, 2], [5, 2], [3, 2]], kind = this.kind, size = 0, light = null, swing = null }) {
    const own = this.r() * 0.9, pts = Array.from({ length: segs + 1 }, (_, i) => at(i / segs)), metres = (q) => q.metres ?? q.p;
    this.sheet(segs, cross, (s, cx, r) => {
      const q = pts[r], x = cx * 2 - 1, T = v.unit(v.sub(metres(pts[Math.min(segs, r + 1)]), metres(pts[Math.max(0, r - 1)]))), O = v.unit(v.flat(q.out, T)), S = v.cross(T, O), W = wide(s) / 2, d = v.add(v.mul(S, x * W), v.mul(O, (bulge.call ? bulge(s) : bulge) * 2 * W * (1 - x * x))), n = light ? light(s) : v.unit(v.add(O, v.mul(S, x * round * 1.6))), along = lerp(from, to, s), [u, w] = size ? [cx * size[0], along * size[1]] : Hair.at(piece, mirror ? 1 - cx : cx, flip ? 1 - along : along), common = { kind, tex: [u, w, size ? ON[piece] + own : own, shown(s, x)], open: clamp(open(s)) };
      return net ? { ...common, p: [q.p[0] + d[0] / this.across, q.p[1] + d[1] / this.row, d[2] + (q.lift ?? 0)], n, more: T, net: NET.hair } : { ...common, p: this.m.face(v.add(q.p, d)), n: this.m.way(n), more: this.m.way(T), bones: bones ? bones(s) : this.onHead, skin: swing ? 40000 + Math.round(1000 * swing(s)) : skin };
    }, levels);
  }
  /** A lock combed over the crown, its fine end at the hairline. */
  sweep(g, q, { wide, piece, segs = 9, levels, shown = (s) => 1 - 0.8 * smooth(0.8, 1, s), start = -5, ...way }) {
    const line = this.path(g, q, { from: start, ph: this.r() * TAU, ...way }); this.lock({ segs, piece, flip: true, mirror: this.r() < 0.5, wide: (s) => wide * (0.55 + 0.45 * smooth(0, 0.3, s)) * (1 - 0.35 * smooth(0.7, 1, s)), at: (s) => { let p = line(s); if (s < 0.3) { const on = this.skinAt(p); p = v.mix(v.mad(on.p, on.n, 1 + 14 * s), p, smooth(0.02, 0.3, s)); } return { p, out: this.out(p) }; }, shown, open: (s) => 1 - 0.4 * smooth(0.8, 1, s), levels: levels ?? [[1, 1], [3, 2], null, null] });
  }
  /** A lock let go at the hairline, or anywhere: out a little, then down in slow waves, its end following the breast more than the head. */
  loose(g, q, { long, wide, piece, size, ph = this.near(0, 6), bow = 9, curl = 5, into = 6, turns = clamp(long / 62, 1, 3.4) * 2.2, up = 6, front = -2, segs = 14, root = null, follow = 0.5 }) {
    const r = root ?? this.hairline(q), p0 = [r[0] - 2, r[1] + 5 + front, r[2] + up];
    this.lock({ segs, piece, size, mirror: g > 0, bulge: 0.10, wide: (s) => wide * (0.75 + 0.25 * smooth(0, 0.3, s)), shown: (s) => smooth(-0.04, 0.10, s), open: (s) => 0.75 + 0.25 * smooth(0, 0.2, s), round: 0.5, swing: (s) => (long / 250) * s * s, bones: (s) => [[B.head, 1 - follow * smooth(0.35, 1, s)], [B.chest, follow * smooth(0.35, 1, s)]], levels: [[1, 1], [2, 2], wide > 7 ? [7, 2] : null, wide > 5 ? [4, 2] : null],
      at: (s) => { const e = smooth(0, 0.16, s), c = smooth(0.08, 0.6, s), a = s * turns + ph, b = Math.sin(Math.PI * Math.min(1, s * 1.5)); return { p: [g * (p0[0] + 4 * e + b * bow - into * smooth(0.3, 1, s) + c * curl * Math.sin(a)), p0[1] - 6 * e - b * bow * 0.5 + c * curl * 0.8 * Math.cos(a) + 6 * s, p0[2] + 6 * Math.sin(Math.min(1, s * 7) * Math.PI) - long * s ** 1.10], out: v.unit([g * 0.65, -0.75, 0.1]) }; } });
  }
  /** A place at rest, in metres, as the head's own mm: m.face backward. */
  mm(P) { const { mm, eyes } = this.m; return [P[0] / mm, (eyes[2] - P[2]) / mm, (P[1] - eyes[1]) / mm]; }
  /** Which bones a lock let fall goes with, at a height: the head's, then its neck's, and what it lies on. */
  rides(y) { const k = this.m.k, h = smooth(1.36 * k, 1.50 * k, y), n = 0.5 * smooth(1.32 * k, 1.42 * k, y) * (1 - h), [p, s, c] = shares(y, k), t = 1 - h - n; return [[B.head, h], [B.neck, n], [B.chest, t * c], [B.spine, t * s], [B.pelvis, t * p]]; }
  /** The line of a lock that leaves the head and falls before the shoulder, to lie on whatever they have on. before: its places on the head, mm, the last where it lets go;
   *  long: mm from there; to(t): how far out from the middle it hangs, mm. Gives s => { p, out, y, on }, s by length; on: how much it's lying. */
  drape(g, before, { long, to = () => 70, off = 5, bow = 10, side = "front" }) {
    const { m, lies } = this, T = lies[side], way = side === "front" ? 1 : -1, n = 26, step = (long * m.mm) / n, P = [m.face(before.at(-1))], on = [0], x0 = Math.abs(P[0][0]), z0 = P[0][2] * way;
    for (let i = 1; i <= n; i++) { const t = i / n, q = P[i - 1], x = lerp(x0, to(t) * m.mm, smooth(0, 0.7, t)), hang = z0 + (bow * m.mm) * Math.sin(Math.PI * Math.min(1, t * 1.6)); let y = q[1] - step, z = hang, lie = 0; for (let j = 0; j < 3; j++) { const b = outAt(T, lies.low, g * x, y), at = b > NONE ? lerp(Math.min(hang, b), b, side === "back" ? smooth(0.05, 0.5, t) : 1) + off * m.mm : -9; lie = at > hang ? 1 : 0; z = Math.max(hang, at, on[i - 1] > 0.5 ? q[2] * way - 0.10 * step : -9); const d = Math.hypot(x - Math.abs(q[0]), y - q[1], z * way - q[2]), f = step / Math.max(d, 1e-6); y = q[1] + (y - q[1]) * f; } P.push([g * x, y, z * way]); on.push(lie); }
    for (let pass = 0; pass < 4; pass++) for (let i = 1; i < n; i++) { const soft = (P[i - 1][2] + P[i + 1][2]) / 2; P[i][2] = lerp(P[i][2], way > 0 ? Math.max(P[i][2], soft) : Math.min(P[i][2], soft), 0.7); on[i] = (on[i - 1] + on[i] * 2 + on[i + 1]) / 4; } // it bridges hollows, and never bends sharply
    const all = [...before.slice(0, -1).map((p) => ({ p, out: this.out(p), y: 9, on: 1 })), ...P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = v.sub(b, a), face = v.unit([g * 0.35 * (1 - on[i] * 0.6), 0.1, way]); return { p: this.mm(q), out: v.unit(v.mix(this.out(before.at(-1)), v.unit([face[0], -face[2], face[1]]), smooth(0, 0.3, i / n))), y: q[1], on: on[i], d }; })];
    return this.along(all);
  }
  /** For roll and plait along such a line, s of it a share `end` of the whole: with the bones it rides on, swinging a little where it's far from the head. */
  before(line, end = 1, swing = 0.32) { return (q, n, T, s) => { const at = line(s * end); return { p: this.m.face(q), n: this.m.way(n), more: this.m.way(T), bones: this.rides(at.y), skin: 40000 + Math.round(1000 * swing * smooth(1.44, 1.02, at.y / this.m.k)) }; }; }
  /** Places in a row as a line: s from 0 to 1 by its length. */
  along(all) { const far = [0]; for (let i = 1; i < all.length; i++) far.push(far[i - 1] + v.dist(all[i].p, all[i - 1].p)); const L = far.at(-1), f = (s) => { const d = clamp(s) * L; let i = 1; while (i < all.length - 1 && far[i] < d) i++; const t = clamp((d - far[i - 1]) / Math.max(1e-6, far[i] - far[i - 1])), a = all[i - 1], b = all[i]; return { p: v.mix(a.p, b.p, t), out: v.unit(v.mix(a.out, b.out, t)), y: lerp(a.y ?? 9, b.y ?? 9, t), on: lerp(a.on ?? 1, b.on ?? 1, t) }; }; f.long = L; return f; }
  /** A painted lock along such a line, swaying where it hangs free. */
  hung(line, { wide, piece, size, curl = 4, turns = 2, ph = this.near(0, 6), segs = 18, shown = (s) => smooth(-0.04, 0.08, s), open = () => 1, taper = 0.75, levels, round = 0.45, bulge = 0.12, swing = 1, mirror = this.r() < 0.5, twine = null }) {
    this.lock({ segs, piece, size, mirror, bulge, round, shown, open, wide: (s) => wide * lerp(taper, 1, smooth(0, 0.35, s)), levels: levels ?? [[1, 1], [2, 2], wide > 14 ? [6, 2] : null, wide > 14 ? [3, 2] : null], bones: (s) => this.rides(line(s).y), swing: (s) => { const q = line(s); return swing * (1 - 0.55 * q.on) * smooth(1.52, 1.30, q.y / this.m.k) * 0.9; },
      at: (s) => { const q = line(s), c = curl * smooth(0.25, 0.7, s), a = s * turns * TAU + ph, side = v.unit(v.cross(q.out, [0, 0, 1])), more = twine?.(s) ?? [0, 0]; return { p: v.add(q.p, v.add(v.mul(side, c * Math.sin(a) + more[0]), v.mul(q.out, c * 0.35 * (1 + Math.cos(a)) + more[1]))), out: q.out }; } });
  }
  /** The short hair before an ear, lying on the skin. */
  burns({ long = 34 } = {}) {
    for (const g of [1, -1]) for (const [q, l, w] of [[0.385, 0.7, 13], [0.405, 1, 16], [0.425, 0.9, 16], [0.445, 0.6, 16], [0.47, 0.4, 14]]) { const r = this.hairline(q), top = [g * r[0], r[1] + 2, r[2] + 8]; this.lock({ segs: 5, cross: 2, piece: this.one(SHEET.tuft), mirror: g < 0, wide: () => w, bulge: 0.05, shown: (s) => smooth(-0.05, 0.3, s), at: (s) => { const on = this.skinAt(v.add(top, [0, 3 * s, -(long * l + 8) * s])); return { p: v.mad(on.p, on.n, 1.2), out: on.n }; }, levels: [[1, 1], [5, 2], null, null] }); }
  }
  /** What falls from behind the knot over the back of the head, to where the net begins. */
  mane({ from = 100, piece = "mass", arc = 1.45, lift = 6, low = -78, wide = 60, tiles = 2 } = {}) {
    const cols = Math.round(tiles * 16), rows = 8, line = (x) => { const a = x * arc, A = this.on([Math.sin(a) * 66, 74 + 8 * Math.cos(a), 18 + Math.cos(a) * (from - 18)]), E = this.on([x * wide, 126 - 40 * x * x, low + 10 * x * x]), u = v.unit(v.sub(A, this.mid)), w = v.unit(v.sub(E, this.mid)), far = v.len(v.sub(E, this.mid)); return (s) => { const d = turn(u, w, s); return v.mad(this.mid, d, lerp(this.reach(d) + lift * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, s * 1.1))) * (1 - 0.6 * x ** 4), far + 4, smooth(0.6, 1, s))); }; };
    this.sheet(rows, cols, (s, cx) => { const x = cx * 2 - 1, f = line(x), p = f(s), T = v.unit(v.sub(f(Math.min(1, s + 0.05)), f(Math.max(0, s - 0.05)))); return { p: this.m.face(p), n: this.m.way(this.out(p)), more: this.m.way(T), open: 0.5 + 0.45 * smooth(0, 0.35, s), tex: [cx * tiles, s, ON[piece] + 0.5, smooth(0, 0.30, 1 - Math.abs(x)) * smooth(1.02, 0.66, s)], bones: this.onHead }; }, [[1, 1], [2, 4], [2, 5], [2, 4]]);
  }
  /** A thick rope of hair along a line: at(s) its middle, thick(s) its half width, mm; twist: how far its strands wind round it. */
  roll(at, thick, { piece = "mass", segs = 18, round = 12, twist = 1.2, fine = 1.5, flat = 1, along = 1, ends = 0.10, out = null, shade = 1, lay = null, tone = null, tight = 0.45, steer = null, levels = [[1, 1], [3, 2], [9, 4], [6, 3]] } = {}) {
    const own = this.r(), a0 = this.near(0, TAU), pts = Array.from({ length: segs + 1 }, (_, i) => at(i / segs)), mid = v.mul(pts.reduce(v.add), 1 / pts.length); let X = null; const frames = pts.map((p, i) => { const T = v.unit(v.sub(pts[Math.min(segs, i + 1)], pts[Math.max(0, i - 1)])); X = v.unit(v.flat(steer ? steer(i / segs) : X ?? out ?? v.sub(p, mid), T)); return [T, X, v.cross(T, X)]; });
    this.sheet(segs, round, (s, cx, r) => { const [T, X, Y] = frames[r], a = cx * TAU, k = thick(s), d = v.add(v.mul(X, Math.cos(a) * k * flat), v.mul(Y, Math.sin(a) * k)), n = v.unit(v.add(v.mul(X, Math.cos(a) / flat), v.mul(Y, Math.sin(a)))), inner = v.dot(n, v.unit(v.sub(mid, pts[r])));
      const q = v.add(pts[r], d), way = v.unit(v.add(T, v.mul(v.cross(T, n), twist * 0.3))); return { ...(lay ? lay(q, n, way, s) : { p: this.m.face(q), n: this.m.way(n), more: this.m.way(way), bones: this.onHead }), open: tone ? tone(s, n, q) : clamp(shade * (0.98 - 0.45 * smooth(-0.1, 0.9, inner)) * lerp(tight, 1, smooth(0, 0.22, Math.min(s, 1 - s)))), tex: [cx * 2 * Math.round(fine * 2) / 2 + twist * s + a0, s * along + own, ON[piece] + own * 0.9, smooth(-0.02, ends, Math.min(s, 1 - s)) * 0.8 + 0.2] }; }, levels);
  }
  /** Three strands plaited along a line: place(s) gives { p, T, X (across it), O (out of what it lies on) }, mm; wide(s) how wide it is there. lay: as roll takes it, for the net. */
  plait(place, wide, long, { lay = null, period = 1.9, piece = "mass", shade = 1, thick = 0.62, levels = [[1, 1], [2, 2], [4, 3], [3, 2]] } = {}) {
    const mean = [0.1, 0.3, 0.5, 0.7, 0.9].reduce((a, s) => a + wide(s), 0) / 5, turns = long / (mean * period), segs = Math.round(turns * 9), ph = this.near(0, 1);
    for (let k = 0; k < 3; k++) {
      const wave = (s) => (s * turns + ph + k / 3) * TAU, deep = (s) => Math.sin(2 * wave(s)); let last = null;
      const at = (s) => { const f = place(s), W = wide(s); return v.add(f.p, v.add(v.mul(f.X, W * 0.27 * Math.cos(wave(s))), v.mul(f.O, W * (0.27 + 0.15 * deep(s))))); };
      this.roll(at, (s) => wide(s) * 0.30, { piece, segs, round: 7, flat: thick, fine: 0.5, along: long / 75, twist: 0, ends: 0, out: place(0).O, lay, levels, steer: (s) => place(s).O, tone: (s, n) => { const f = place(s); return shade * clamp(0.62 + 0.24 * deep(s) + 0.34 * v.dot(n, f.O) - 0.30 * Math.abs(v.dot(n, f.X)) ** 2 * (deep(s) < 0 ? 1 : 0.35)); } });
    }
  }
  /** For roll and plait, a line given on hair's net: x across from its middle, y down, z out, all mm. */
  onNet() { const k = 1.07e-3, c = (HAIRS - 1) / 2; return (q, n, T) => ({ p: [c + (q[0] * k) / this.across, (q[1] * k) / this.row, q[2] * k], n, more: T, net: NET.hair }); }
  /** A knot: a dome of hair, r mm wide, about c, standing out along N, wound of broad strands that turn into one another like a rose. */
  bun(c, N, r, { high = 0.75, turn = 0, wind = 1, strands = 5, over = 2 } = {}) {
    const K = this.of; this.knot ??= { c, N: v.unit(N), r, high: r * high * 1.25 }; if (K.coils) return this.puff(v.mad(c, N, r * high * 0.4), [r, r, r * 0.9], { size: 50, tufts: 46 });
    const X = v.unit(v.cross(Math.abs(N[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1], N)), Y = v.cross(N, X), at = (a, rad, up) => v.add(c, v.add(v.mul(N, up), v.add(v.mul(X, Math.cos(a) * rad), v.mul(Y, Math.sin(a) * rad))));
    this.roll((s) => at(0, 0.001 + s * 0.01, lerp(-0.1, high * 0.8, s) * r), (s) => r * 0.72 * Math.sqrt(1 - (s * 0.998) ** 2), { segs: 5, round: 10, shade: 0.6, ends: 0, out: X, levels: [[1, 1], [2, 2], [5, 3], [5, 2]] });
    for (let i = 0; i < strands; i++) { const t = i / strands, rad = r * lerp(0.64, 0.20, t ** 1.2), up = r * high * lerp(0.05, 0.72, t), a0 = turn + i * 2.25, sweep = lerp(4.6, 3.6, t) * wind, fat = r * lerp(0.42, 0.26, t), f = (s) => at(a0 + s * sweep, rad * lerp(1.12, 0.72, s), up + r * high * 0.30 * Math.sin(Math.PI * s) - (1 - s) ** 3 * r * 0.10);
      this.roll(f, full(fat, 0.35), { segs: 20, round: 10, twist: 0.8 * wind, flat: 0.92, ends: 0.06, shade: lerp(0.86, 1, t) });
      for (let j = 0; j < over; j++) { const side = this.near(-0.8, 0.8), w = fat * this.near(0.7, 1.1), a = this.near(0.02, 0.2), b = this.near(0.75, 0.98); this.lock({ segs: 12, piece: this.one(j ? K.stray : K.mid), wide: () => w, bulge: 0.10, at: (s) => { const u = lerp(a, b, s), p = f(u), o = v.unit(v.add(v.sub(p, at(0, 0.001, up)), v.mul(N, r * (0.35 + side * 0.6)))); return { p: v.mad(p, o, full(fat, 0.35)(u) * 0.98 + (j ? 1.5 : 0.4)), out: o }; }, shown: (s) => smooth(0, 0.2, Math.min(s, 1 - s)), levels: [[1, 1], j ? null : [4, 2], null, null] }); } }
  }
  /** A gold band round hair. */
  band(at, thick, { lay = null, out = null, round = 8 } = {}) { const was = this.kind; this.kind = KIND.gold; this.roll(at, (s) => thick(s) * (1 + 0.10 * Math.sin(Math.PI * s)), { segs: 3, round, twist: 0, ends: 0, out: out ?? [1, 0, 0], lay, tone: () => 1, levels: [[1, 1], [3, 2], null, [3, 2]] }); this.kind = was; }
  /** Tufts standing off a surface to break its edge: where(i) gives {p, out}. */
  tufts(count, where, { pieces = SHEET.puff, long = 20, wide = 20, sink = 0.35, open = 1, levels = [[1, 1], null, null, null] } = {}) {
    for (let i = 0; i < count; i++) { const { p, out } = where(i), side = v.unit(v.flat([this.near(-1, 1), this.near(-1, 1), this.near(-1, 1)], out)), l = long * this.near(0.75, 1.2), w = wide * this.near(0.8, 1.2), lean = v.unit(v.add(out, v.mul(side, this.near(0, 0.6))));
      this.lock({ segs: 1, cross: 1, bulge: 0, piece: this.one(pieces), mirror: i % 2 > 0, wide: () => w, at: (s) => ({ p: v.mad(p, lean, l * (s - sink)), out: side }), light: () => out, open: () => open, levels }); }
  }
  /** A ball of coils, `r` its three half widths, mm. */
  puff(c, r, { piece = "coils", size = 55, tufts = 40, lump = 0.05, long = 20 } = {}) {
    const ph = this.near(0, 6), on = (d) => { const k = 1 + lump * (Math.sin(d[0] * 7 + ph) + Math.sin(d[1] * 6 + d[2] * 5 + ph)); return d.map((x, i) => c[i] + x * r[i] * k); }, dir = (s, a) => [Math.sin(s * Math.PI) * Math.cos(a), Math.sin(s * Math.PI) * Math.sin(a), Math.cos(s * Math.PI)], round = (TAU * r[0]) / size;
    this.sheet(9, 14, (s, cx) => { const d = dir(lerp(0.02, 0.98, s), cx * TAU), n = v.unit(d.map((x, i) => x / r[i])); return { p: this.m.face(on(d)), n: this.m.way(n), more: this.m.way([0, 0, 1]), open: 0.72 + 0.28 * smooth(-0.8, 0.6, n[2]), tex: [cx * round, (s * Math.PI * r[2]) / size, ON[piece] + 0.5, 1], bones: this.onHead }; }, [[1, 1], [2, 2], [3, 5], [3, 2]]);
    this.tufts(tufts, () => { const d = dir(Math.acos(this.near(-0.95, 1)) / Math.PI, this.near(0, TAU)); return { p: on(d), out: v.unit(d.map((x, i) => x / r[i])) }; }, { long, wide: long });
  }
  /** A lock down the back on the net: u0 across it, from row `top` to row `end`. */
  fall(u0, { piece, size, shown = (s) => smooth(-0.03, 0.16, s), slim = 0.7, bulge = 0.14, wide, end, top = -0.5, out = 0.01, amp = 0.015, wave = 1, drift = 0, shade = 1, segs = 20, ph = u0 * 0.45 + this.near(0, 1), beat = 2.0, levels, cross = 2, root = 0.55 }) {
    this.lock({ net: true, segs, cross, piece, size, mirror: this.r() < 0.5, levels, bulge, round: 0.5, wide: (s) => wide * lerp(slim, 1, smooth(0, 0.22, s)), shown, open: (s) => shade * lerp(root, 1, smooth(0.02, 0.22, s)), at: (s) => { const j = lerp(top, end, s), k = smooth(0, 0.35, s) * amp * wave, a = j * beat + ph, x = u0 + drift * s + (k * Math.sin(a)) / this.across, lift = out * lerp(0.3, 1, smooth(-0.2, 1.8, j)) + 0.28 * k * (1 + Math.cos(a)); return { p: [x, j], lift, metres: [x * this.across, j * this.row, lift], out: [0, 0, 1] }; } });
  }
  /** The body of long hair on its net, unbroken from the head to where it parts into locks. */
  curtain({ piece = "mass", from = -0.6, to = 4.6, tile = 0.13, shade = 0.72, half = 5, out = 0.004 } = {}) {
    const c = (HAIRS - 1) / 2, wide = 2 * half * this.across; this.sheet(12, 12, (s, cx) => { const x = cx * 2 - 1, j = lerp(from, to, s); return { kind: this.kind, net: NET.hair, p: [c + x * half * lerp(1, 0.9, s), j, from > -0.3 ? lerp(-0.014, out + 0.010 * (1 - x * x), smooth(0, 0.2, s)) /* it comes out from under what covers its top */ : out + 0.010 * (1 - x * x)], n: v.unit([x * 0.6, 0, 1]), more: [0, 1, 0], open: from > -0.3 ? lerp(0.95, shade, smooth(0.1, 0.5, s)) /* no shade under the edge of what covers it, or that's a bob with a tail */ : shade * lerp(0.75, 1, smooth(0, 0.3, s)), tex: [(cx * wide) / tile, (j * this.row) / tile, ON[piece] + 0.3, smooth(0, 0.12, 1 - Math.abs(x)) * (from > -0.3 ? smooth(-0.12, 0.08, s + 0.03 * Math.sin(cx * 23)) /* all there by where what covers it ends, or a neck shows between them */ : 1) * smooth(1.05, 0.55, s + 0.10 * Math.sin(cx * 17))] }; }, [[1, 1], [2, 2], [4, 2], [3, 2]] /* its edges are nothing: with fewer across, that was a third of it */);
  }
}
