// A few flowers laid down for somebody: cut by the lake that day, tied with a bit of silk and laid on their side. (Claude Opus 5.6.)
import * as THREE from "three";
import { rng } from "./gl.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// Two or three kinds that go together, and the silk they're tied with. A flower: its petals from the outside in (how many, how long, how wide, how far they stand up), their colour at the foot and at the tip, and its eye.
const PEONY = (a, b) => ({ r: 0.047, rings: [[7, 1, 0.62, 0.30], [6, 0.78, 0.56, 0.75], [5, 0.52, 0.46, 1.15]], a, b, eye: [.80, .55, .12] }), DAISY = (a, b) => ({ r: 0.030, rings: [[9, 1, 0.26, 0.12]], a, b, eye: [.72, .44, .05] }), BELL = (a, b) => ({ r: 0.028, rings: [[5, 1, 0.66, 0.85]], a, b, eye: [.75, .66, .30] }), SPRIG = c => ({ r: 0.011, rings: [[5, 1, 0.7, 0.2]], a: c, b: c, many: 5 });
const KINDS = [
  { of: [PEONY([.62, .16, .24], [.86, .50, .52]), PEONY([.74, .42, .40], [.90, .76, .70]), DAISY([.86, .82, .70], [.92, .90, .84]), SPRIG([.88, .86, .78])], silk: [.72, .64, .50] },
  { of: [PEONY([.80, .72, .56], [.92, .89, .81]), BELL([.30, .24, .55], [.46, .42, .74]), SPRIG([.88, .86, .78])], silk: [.36, .05, .035] },
  { of: [PEONY([.52, .05, .06], [.74, .17, .14]), DAISY([.84, .60, .22], [.90, .76, .44]), SPRIG([.84, .74, .52])], silk: [.70, .60, .44] },
  { of: [BELL([.62, .30, .42], [.84, .62, .68]), DAISY([.86, .82, .70], [.92, .90, .84]), BELL([.40, .34, .62], [.62, .58, .80])], silk: [.17, .33, .30] },
];
const made = new Map();
/** One of eight, the same for whoever asks again: points for the built things' own paint (built.js). Its heads lie toward +z. */
export function bunch(n) {
  n %= 8; if (made.has(n)) return made.get(n); const r = rng(400 + n * 7), K = KINDS[n % 4], p = [], u = [], c = [], m = [], ix = [];
  const face = (P, C) => { const k = p.length / 3; P.forEach((q, i) => { p.push(q.x, q.y, q.z); u.push(q.x * 3 + n, q.z * 3 + q.y * 3); c.push(...(C[i] ?? C[0])); m.push(4, 1); }); for (let i = 1; i < P.length - 1; i++) ix.push(k, k + i, k + i + 1, k, k + i + 1, k + i); };          // both ways round: a petal's seen from under as well
  const stem = (pts, w, C) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = b.clone().sub(a).normalize(), s = V(d.z, 0, -d.x).normalize().multiplyScalar(w), h = V(0, w, 0); face([a.clone().sub(s), a.clone().add(h), b.clone().add(h), b.clone().sub(s)], [C]); face([a.clone().add(h), a.clone().add(s), b.clone().add(s), b.clone().add(h)], [C]); } };
  const leaf = (at, to, w, C) => { const d = to.clone().sub(at), s = V(d.z, 0, -d.x).normalize().multiplyScalar(w), mid = at.clone().addScaledVector(d, 0.45).add(V(0, 0.012, 0)); face([at, mid.clone().add(s), to], [C, mix(C, [.34, .46, .16], 0.35), C]); face([at, to, mid.clone().sub(s)], [mix(C, [0, 0, 0], 0.2)]); };
  const flower = (F, at, up, s) => { const X = V(up.z, 0.3, -up.x).cross(up).normalize(), Z = up.clone().cross(X), R = F.r * s; F.rings.forEach(([k, l, w, rise], j) => { for (let i = 0; i < k; i++) { const a = (i + j * 0.5 + r() * 0.25) / k * 6.283, d = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a)), t = up.clone().cross(d), e = rise + (r() - 0.5) * 0.25, L = R * l * (0.9 + 0.2 * r()), out = q => at.clone().addScaledVector(d, L * q * Math.cos(e * q)).addScaledVector(up, L * q * Math.sin(e * (0.4 + 0.6 * q)) + 0.003 * j), W = L * w * 0.5, k0 = mix(F.a, F.b, 0.15), k1 = mix(F.a, F.b, 0.7 + 0.3 * r()); face([out(0.05), out(0.6).addScaledVector(t, W), out(1).addScaledVector(t, W * 0.45), out(0.94), out(1).addScaledVector(t, -W * 0.45), out(0.6).addScaledVector(t, -W)], [k0, k1, F.b, k1, F.b, k1]); } });
    if (F.eye) { const q = R * 0.2, y = at.clone().addScaledVector(up, R * 0.26); face([0, 1, 2, 3, 4].map(i => y.clone().addScaledVector(X, Math.cos(i * 1.2566) * q).addScaledVector(Z, Math.sin(i * 1.2566) * q)), [F.eye]); } };
  const knot = V(0, 0.026, -0.075), heads = 6 + n % 3; for (let i = 0; i < heads; i++) {
    const F = K.of[i % K.of.length], a = ((i + 0.5) / heads - 0.5) * 0.95 + (r() - 0.5) * 0.12, L = 0.15 + 0.10 * r() + (i % 2) * 0.035, y = F.rings.length > 1 ? 0.052 : 0.040 + 0.035 * r(), end = V(Math.sin(a) * L, y, Math.cos(a) * L - 0.02), green = mix([.10, .20, .07], [.20, .30, .10], r()), k = r() - 0.5;
    stem([V(-Math.sin(a) * 0.055 + k * 0.012, 0.007 + 0.012 * r(), -0.075 - 0.075 - 0.03 * r()), knot.clone().add(V(k * 0.022, (r() - 0.5) * 0.016, 0)), knot.clone().lerp(end, 0.55).add(V(0, 0.016, 0)), end], 0.0028, green);
    const up = V(Math.sin(a) * 0.55, 0.72, Math.cos(a) * 0.6).normalize(); if (F.many) for (let j = 0; j < F.many; j++) { const q = end.clone().add(V((r() - 0.5) * 0.06, r() * 0.03 - 0.008, (r() - 0.5) * 0.06)); stem([knot.clone().lerp(end, 0.7).add(V(0, 0.012, 0)), q], 0.0012, green); flower(F, q, up, 0.9 + r() * 0.4); } else flower(F, end, up, 0.88 + 0.26 * r());
    if (i % 2 === 0) { const at = knot.clone().lerp(end, 0.25 + 0.2 * r()), b = a + (r() < 0.5 ? -1 : 1) * (0.35 + 0.3 * r()); leaf(at, at.clone().add(V(Math.sin(b) * 0.10, 0.012 - at.y * 0.5, Math.cos(b) * 0.10)), 0.013 + 0.006 * r(), green); }
  }
  // the silk: twice round, a bow lying to one side, two ends
  const S = K.silk, D = mix(S, [0, 0, 0], 0.25), band = (z, w) => { const N = 8, at = (i, z) => V(Math.cos(i / N * 6.283) * 0.021, 0.024 + Math.sin(i / N * 6.283) * 0.019, z); for (let i = 0; i < N; i++) face([at(i, z - w), at(i + 1, z - w), at(i + 1, z + w), at(i, z + w)], [i % 2 ? S : D]); }; band(-0.081, 0.007); band(-0.068, 0.006);
  for (const s of [-1, 1]) { const o = V(0.004 * s, 0.044, -0.074), q = [V(0.030 * s, 0.056, -0.060), V(0.046 * s, 0.045, -0.070), V(0.030 * s, 0.040, -0.086)]; face([o, q[0], q[1]], [D, S, S]); face([o, q[1], q[2]], [D, S, D]); const e = [o, V(0.022 * s, 0.030, -0.100), V((0.040 + 0.02 * r()) * s, 0.006, -0.115 - 0.02 * r()), V((0.062 + 0.02 * r()) * s, 0.005, -0.150 - 0.03 * r())]; for (let i = 1; i < 4; i++) { const w = V(0.0055, 0, 0.0035 * s); face([e[i - 1].clone().sub(w), e[i - 1].clone().add(w), e[i].clone().add(w), e[i].clone().sub(w)], [i % 2 ? S : D]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("aM", new THREE.Float32BufferAttribute(m, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix);
  // Every face is there twice, once for each side; lit as if from above, as petals are, light coming through them.
  const N = g.attributes.normal, a = V(0, 0, 0), b = V(0, 0, 0), d = V(0, 0, 0), P = g.attributes.position; for (let i = 0; i < ix.length; i += 6) { a.fromBufferAttribute(P, ix[i]); b.fromBufferAttribute(P, ix[i + 1]).sub(a); d.fromBufferAttribute(P, ix[i + 2]).sub(a); b.cross(d).normalize(); if (b.y < 0) b.negate(); b.y += 0.55; b.normalize(); for (let j = 0; j < 3; j++) N.setXYZ(ix[i + j], b.x, b.y, b.z); }
  g.computeBoundingSphere(); made.set(n, g); return g;
}
