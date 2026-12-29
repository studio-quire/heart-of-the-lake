import { B } from "../shape.js";
import { KIND } from "../kinds.js";
import { TAU } from "../../people/maths.js";
import { add, mul, cross, unit } from "../../people/vec.js";

const FINGERS = ["thumb", "index", "middle", "ring", "little"];
/** Hands, sculpted once; full: how much thicker than hers. Fills in what the rig needs of them. */
export function setHands(mesh, m, hand, full = 0) {
  const J = m.joints, { lean } = m.arm, S = Math.pow(m.k, 0.85), wide = 1 + 0.16 * full, deep = 1 + 0.30 * full; m.hand = {};
  for (const [side, g] of [["L", 1], ["R", -1]]) {
    const j = J["hand" + side], X = [g * Math.sin(lean), -Math.cos(lean), 0], Z = [g * Math.cos(lean), Math.sin(lean), 0], turn = (p) => [X[0] * p[0] + Z[0] * p[2], X[1] * p[0] + Z[1] * p[2], p[1]], world = (p) => { const q = turn([p[0], p[1] * wide, p[2] * deep]); return [j[0] + q[0] * S, j[1] + q[1] * S, j[2] + q[2] * S]; };
    m.hand[side] = { S, dir: X, back: Z, fingers: {} }; for (const f of FINGERS) { const q = hand.hand[f]; q.at.forEach((p, i) => (J[f + (i + 1) + side] = world(p))); m.hand[side].fingers[f] = { dir: turn(q.dir), up: turn(q.up) }; }
    const first = mesh.n; for (let i = 0; i < hand.points; i++) { const p = [0, 1, 2].map((c) => hand.position[i * 3 + c] * 1e-5), n = [0, 1, 2].map((c) => hand.normal[i * 3 + c] / 127); mesh.put({ p: world(p), n: turn(n), tex: [0, 1, 2, 3].map((c) => hand.tex[i * 4 + c] / 255), kind: KIND.hand, more: p.map((q) => q * 5), bones: [0, 1, 2, 3].map((c) => [B[hand.names[hand.bones[i * 4 + c]] + side] ?? 0, hand.weights[i * 4 + c] / 255]) }); }
    hand.levels.forEach(([start, count], l) => { const to = mesh.index[l], x = hand.index; for (let i = start; i < start + count; i += 3) g > 0 ? to.push(first + x[i], first + x[i + 2], first + x[i + 1]) : to.push(first + x[i], first + x[i + 1], first + x[i + 2]); });
  }
}

// Five rings, always there and shown as they're given (uRings, by tex.w): on the left the ring finger's first, then its middle one; then three on the right.
// Each a gold band with something of its own on it.
const RINGS = [["L", "ring", KIND.gem, 1], ["L", "middle", KIND.pearl, 0.8], ["R", "ring", KIND.jade, 1.15], ["R", "index", KIND.gold, 0.8], ["R", "little", KIND.gem, 0.7]];
export function setRings(mesh, m, hand) {
  RINGS.forEach(([side, f, stone, big], i) => {
    const { S, fingers } = m.hand[side], J = m.joints, a = J[f + 1 + side], b = J[f + 2 + side], { up } = fingers[f], along = unit(b.map((q, k) => q - a[k])), over = unit(cross(cross(along, up), along)), wide = cross(over, along), at = a.map((q, k) => q + (b[k] - q) * 0.58), bones = [[B[f + 1 + side], 1]], tex = [0, 0, 0, 100 + i];
    // how thick the finger is there, by the points of the hand itself
    const h = hand.hand[f].at, c = [0, 1, 2].map((k) => h[0][k] + (h[1][k] - h[0][k]) * 0.58), d = hand.hand[f].dir; let r = 0; for (let v = 0; v < hand.points; v++) { const q = [0, 1, 2].map((k) => hand.position[v * 3 + k] * 1e-5 - c[k]), t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], far = Math.hypot(...q.map((x, k) => x - d[k] * t)); if (Math.abs(t) < 0.004 && far < 0.013) r = Math.max(r, far); }
    const R = (r || 0.0088) * S * 1.03, band = 0.0011 * S, put = (p, n, kind) => mesh.put({ p, n, kind, bones, tex }), seg = 18, ids = [];
    for (let u = 0; u < seg; u++) for (let v = 0; v < 6; v++) { const A = (u / seg) * TAU, V = (v / 6) * TAU, out = add(mul(over, Math.cos(A)), mul(wide, Math.sin(A))), n = add(mul(out, Math.cos(V)), mul(along, Math.sin(V))); ids.push(put(add(at, add(mul(out, R + Math.cos(V) * band), mul(along, Math.sin(V) * band * 1.7))), n, KIND.gold)); }
    for (let u = 0; u < seg; u++) for (let v = 0; v < 6; v++) { const e = (u + 1) % seg, w = (v + 1) % 6; mesh.index[0].push(ids[u * 6 + v], ids[e * 6 + v], ids[e * 6 + w], ids[u * 6 + v], ids[e * 6 + w], ids[u * 6 + w]); if (v % 2 === 0) mesh.index[1].push(ids[u * 6 + v], ids[e * 6 + v], ids[e * 6 + (v + 2) % 6], ids[u * 6 + v], ids[e * 6 + (v + 2) % 6], ids[u * 6 + (v + 2) % 6]); }
    const top = add(at, mul(over, R + band * 0.6)), dome = (size, tall, kind, lift) => { const o = [], N = 10; for (let j = 0; j <= 4; j++) for (let u = 0; u < N; u++) { const F = (j / 4) * Math.PI * 0.55, A = (u / N) * TAU, n = add(mul(over, Math.cos(F)), mul(add(mul(along, Math.cos(A)), mul(wide, Math.sin(A))), Math.sin(F))); o.push(put(add(add(top, mul(over, Math.cos(F) * tall + lift)), mul(add(mul(along, Math.cos(A) * 1.25), mul(wide, Math.sin(A))), Math.sin(F) * size)), n, kind)); } for (let j = 0; j < 4; j++) for (let u = 0; u < N; u++) { const e = (u + 1) % N, q = [o[j * N + u], o[(j + 1) * N + u], o[(j + 1) * N + e], o[j * N + u], o[(j + 1) * N + e], o[j * N + e]]; mesh.index[0].push(...q); if (j > 1) mesh.index[1].push(...q); } };
    dome(0.0036 * S * big, 0.0014 * S, KIND.gold, 0); if (stone !== KIND.gold) dome(0.0028 * S * big, 0.0026 * S * big, stone, 0.0006 * S);
  });
}
