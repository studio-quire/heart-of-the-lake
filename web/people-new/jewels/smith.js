// The jeweller's ways: painted pieces on curved cards (bits.webp, hand.bin's `box` says where each is), and pins, beads and silk flowers that are really
// there. Places are in the head's own mm, on the first woman's skull; smith.on carries them to anybody's.
import { rng, lerp, TAU } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { B } from "../shape.js";
import { KIND, NET } from "../kinds.js";
import { BITS } from "./bits.js";

export function smith(mesh, m, hand, seed, L, seat) {
  const box = { ...hand.box, ...BITS };
  let goes = -1; const r = rng(seed + "/jewels"), bones = [[B.head, 1]], put = (q, d, kind, tex = [0, 0, 0, 0], open = 1) => mesh.put({ p: m.face(q), n: m.way(v.unit(d)), tex, open, kind, bones, skin: goes }), quad = (levels, a, b, c, d) => levels.forEach((l) => mesh.index[l].push(a, b, c, a, c, d));
  /** A painted piece facing `out`, `wide` mm; dome: how far its middle stands forward of its edge, a share of its width. turn: radians. */
  const card = (name, at, out, wide, { dome = 0.12, turn = 0, up = [0, 0, 1], cols = 6, levels = [0, 1, 2], flip = false } = {}) => {
    const [x0, y0, x1, y1] = box[name], tall = (wide * (y1 - y0) * 0.667) / (x1 - x0), F = v.unit(out), X0 = v.unit(v.cross(up, F)), Y0 = v.cross(F, X0), c = Math.cos(turn), s = Math.sin(turn), X = v.add(v.mul(X0, c), v.mul(Y0, s)), Y = v.add(v.mul(Y0, c), v.mul(X0, -s)), id = [];
    for (let i = 0; i <= cols; i++) for (let j = 0; j <= cols; j++) { const a = (j / cols) * 2 - 1, b = 1 - (i / cols) * 2, z = dome * wide * (1 - a * a - b * b * 0.6); id.push(put(v.add(at, v.add(v.add(v.mul(X, (a * wide) / 2), v.mul(Y, (b * tall) / 2)), v.mul(F, z))), v.add(F, v.add(v.mul(X, a * dome * 3), v.mul(Y, b * dome * 2))), KIND.card, [lerp(x0, x1, flip ? 0.5 - a / 2 : 0.5 + a / 2), lerp(y0, y1, i / cols) * 0.667, 0, 0])); }
    for (let i = 0; i < cols; i++) for (let j = 0; j < cols; j++) { const k = i * (cols + 1) + j; quad(levels.slice(0, 1), id[k], id[k + cols + 1], id[k + cols + 2], id[k + 1]); } quad(levels.slice(1), id[0], id[cols * (cols + 1)], id[(cols + 1) ** 2 - 1], id[cols]);
  };
  /** A painted piece bent round a line through c along N, `arc` radians of it, its foot r mm out, leaning out by `lean`; from: which way its middle faces. */
  const wrap = (name, c, N, from, r, arc, { lean = 0.25, cols = 16, rows = 3, levels = [0, 1, 2] } = {}) => {
    const [x0, y0, x1, y1] = box[name], tall = (r * arc * (y1 - y0) * 0.667) / (x1 - x0), F = v.unit(v.flat(from, N)), S = v.cross(N, F), id = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const a = (j / cols - 0.5) * arc, h = i / rows, d = v.add(v.mul(F, Math.cos(a)), v.mul(S, Math.sin(a))), rr = r + lean * tall * h; id.push(put(v.add(c, v.add(v.mul(d, rr), v.mul(N, tall * h))), v.mad(d, N, -lean), KIND.card, [lerp(x0, x1, j / cols), lerp(y1, y0, h) * 0.667, 0, 0])); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const k = i * (cols + 1) + j; quad(levels.slice(0, 1), id[k], id[k + cols + 1], id[k + cols + 2], id[k + 1]); } for (let j = 0; j < cols; j += 4) quad(levels.slice(1), id[j], id[rows * (cols + 1) + j], id[rows * (cols + 1) + j + 4], id[j + 4]); return tall;
  };
  /** Cut from silk: a strip along at(s) (place, the way across it, the way it faces), wide(s) mm. lay puts it on the hair's net, as for hair. */
  const strip = (at, wide, { kind = KIND.bow, segs = 12, cols = 2, lay = null, own = bones, levels = [[1, 1], [2, 2], [4, 2], [3, 2]], shade = () => 1, dome = 0, swing = null } = {}) => {
    const first = mesh.n; let run = 0, was = null; for (let i = 0; i <= segs; i++) { const s = i / segs, { p, X, O } = at(s), W = wide(s) / 2; run += was ? v.dist(p, was) : 0; was = p; for (let c = 0; c <= cols; c++) { const x = (c / cols) * 2 - 1, q = v.add(p, v.add(v.mul(X, x * W), v.mul(O, dome * W * (1 - x * x)))), n = v.unit(v.mad(O, X, x * 0.25)); mesh.put({ kind, tex: [x, run, Math.min((1 - Math.abs(x)) * W, 99), 0], open: shade(s), ...(lay ? lay(q, n, [0, 1, 0]) : { p: m.face(q), n: m.way(n), bones: own, skin: swing ? 40000 + Math.round(1000 * swing(s)) : -1 }) }); } }
    levels.forEach((lv, l) => { if (!lv) return; for (let i = 0; i < segs; i += lv[0]) for (let c = 0; c < cols; c += lv[1]) { const j = Math.min(segs, i + lv[0]), e = Math.min(cols, c + lv[1]), id = (a, b) => first + a * (cols + 1) + b; mesh.index[l].push(id(i, c), id(j, c), id(j, e), id(i, c), id(j, e), id(i, e)); } });
  };
  /** Something let hang from a place: a painted card and another across it. */
  const hang = (name, at, long, { face = [0.7, -0.7, 0] } = {}) => { const [x0, y0, x1, y1] = box[name], w = (long * (x1 - x0)) / ((y1 - y0) * 0.667), mid = v.add(at, [0, 0, -long / 2]); card(name, mid, face, w, { dome: 0.05, cols: 2, levels: [0, 1] }); card(name, mid, [face[1], -face[0], 0], w, { dome: 0.05, cols: 2, levels: [0] }); };
  const bead = (at, size, kind, tall = 1) => { const R = 4, seg = 6, ids = []; for (let i = 0; i <= R; i++) for (let c = 0; c < seg; c++) { const f = (i / R) * Math.PI, a = (c / seg) * TAU, d = [Math.sin(f) * Math.cos(a), Math.sin(f) * Math.sin(a), Math.cos(f)]; ids.push(put([at[0] + d[0] * size, at[1] + d[1] * size, at[2] + d[2] * size * tall], d, kind)); } for (let i = 0; i < R; i++) for (let c = 0; c < seg; c++) { const e = (c + 1) % seg; quad([0], ids[i * seg + c], ids[(i + 1) * seg + c], ids[(i + 1) * seg + e], ids[i * seg + e]); } };
  const rod = (a, b, ra, rb, kind = KIND.gold) => { const T = v.unit(v.sub(b, a)), X = v.unit(v.cross(T, Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), Y = v.cross(T, X), ids = []; for (const [q, rr] of [[a, ra], [b, rb]]) for (let c = 0; c < 6; c++) { const t = (c / 6) * TAU, d = v.add(v.mul(X, Math.cos(t)), v.mul(Y, Math.sin(t))); ids.push(put(v.mad(q, d, rr), d, kind)); } for (let c = 0; c < 6; c++) { const e = (c + 1) % 6; quad([0, 1], ids[c], ids[c + 6], ids[e + 6], ids[e]); } };
  /** Petals of silk, cupped, in rings: a peony big enough to be seen from the side. */
  const peony = (at, out, size, tint) => {
    const F = v.unit(out), X = v.unit(v.cross([0, 0, 1], F)), Y = v.cross(F, X), R = 4, C = 4; for (const [count, long, wide, lift, start, a0] of [[8, 1, 1.05, 0.06, 0.12, 0], [7, 0.84, 0.92, 0.5, 0.1, 0.4], [7, 0.62, 0.72, 0.95, 0.08, 0.1], [5, 0.42, 0.5, 1.3, 0.05, 0.7]]) for (let i = 0; i < count; i++) {
      const a = a0 + (i / count) * TAU + (r() - 0.5) * 0.25, ca = Math.cos(a), sa = Math.sin(a), ph = r() * 6, l = long * lerp(0.92, 1.1, r()), ids = []; for (let k = 0; k <= R; k++) for (let c = 0; c <= C; c++) { const s = k / R, x = (c / C) * 2 - 1, half = (wide / 2) * Math.sin(Math.PI * Math.min(1, 0.1 + s * 0.62)) ** 0.9 * (1 - 0.12 * s), bend = lift + s * 0.18, q = start + s * l * (1 - 0.10 * x * x * s), z = Math.sin(bend) * q + 0.16 * wide * x * x + 0.05 * s * Math.sin(x * 5 + ph), rr = Math.cos(bend) * q, u = x * half, px = rr * ca - u * sa, py = rr * sa + u * ca, nz = Math.cos(bend), nr = -Math.sin(bend), nx = -0.54 * x; ids.push(put(v.add(at, v.mul(v.add(v.add(v.mul(X, px), v.mul(Y, py)), v.mul(F, z + lift * 0.08)), size)), v.add(v.add(v.mul(F, nz), v.mul(X, nr * ca - nx * sa)), v.mul(Y, nr * sa + nx * ca)), KIND.petal, [tint, 0, 0, 0], lerp(0.42, 1, s) * (1 - 0.15 * (1 - Math.abs(x))))); }
      for (let k = 0; k < R; k++) for (let c = 0; c < C; c++) { const o = k * (C + 1) + c; quad([0], ids[o], ids[o + C + 1], ids[o + C + 2], ids[o + 1]); } if (count === 8 || i % 2 === 0) quad([1, 2], ids[0], ids[R * (C + 1)], ids[(R + 1) * (C + 1) - 1], ids[C]); }
    for (let i = 0; i < 6; i++) bead(v.add(at, v.mul(v.add(v.add(v.mul(X, Math.cos(i * 2.4) * 0.05 * i ** 0.5), v.mul(Y, Math.sin(i * 2.4) * 0.05 * i ** 0.5)), v.mul(F, 0.3)), size)), size * 0.045, KIND.gold);
  };
  /** Whatever make() puts on goes with point i of the shared skin when the face moves or ages. */
  const withSkin = (i, make) => { goes = i; make(); goes = -1; };
  return { mesh, m, L, seat, on: m.on, r, put, quad, card, wrap, strip, hang, bead, rod, peony, withSkin };
}
