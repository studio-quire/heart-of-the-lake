// Trees: grown branch by branch, their leaves single strokes that take their light at one point. Far off, fewer and
// larger leaves stand for the rest, each fading by itself, so nothing switches. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng, U } from "./gl.js";
import { GROUND, heightAt, groundAt, hills } from "./land.js";
import { FLATS, PINES, FAR_PINES, inRock } from "./mountains.js";
import { PLACES, TREE, DOME, shoreline, bare } from "/shared/shore.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// A tube along points with radii, added to lists. v runs along it in metres, u round it.
function tube(out, pts, rad, sides) {
  const base = out.p.length / 3; let up = V(0.3, 0, 1).normalize(), len = 0;
  pts.forEach((p, i) => {
    const t = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), a = up.clone().addScaledVector(t, -up.dot(t)).normalize(), b = V().crossVectors(t, a); up = a;
    if (i) len += p.distanceTo(pts[i - 1]);
    for (let k = 0; k <= sides; k++) { const w = k / sides * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); out.p.push(p.x + n.x * rad[i], p.y + n.y * rad[i], p.z + n.z * rad[i]); out.n.push(n.x, n.y, n.z); out.u.push(len, k / sides * Math.max(0.12, rad[0] * 6.28)); out.w.push(rad[i]); }
  });
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sides; k++) { const a = base + i * (sides + 1) + k, b = a + sides + 1; out.i.push(a, a + 1, b, b, a + 1, b + 1); }
}
// The whole wood; the same without its twigs; and for far off, trunk and boughs alone, three-sided.
const woods = (o, twigs, limbs) => { const n = o.i.length; for (const k of twigs.i) o.i.push(k); const g = woodGeometry(o), far = g.clone(); far.index = g.index; for (const k in g.attributes) far.setAttribute(k, g.attributes[k]); far.setDrawRange(0, n);
  const least = { p: [], n: [], u: [], w: [], i: [] }; for (const [pts, rad] of limbs) { const keep = (_, i) => i === pts.length - 1 || i % 3 === 0; tube(least, pts.filter(keep), rad.filter(keep), 3); } return [g, far, woodGeometry(least)]; };
const woodGeometry = o => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2)); g.setAttribute("aW", new THREE.Float32BufferAttribute(o.w, 1)); g.setIndex(o.i); g.computeBoundingSphere(); return g; };

// Leaves in rank order: any first part of them is an even thinning of the whole. Each: middle, facing, long axis, (rank, chance, size, how deep in).
const LODS = [1, 0.7, 0.48, 0.32, 0.2, 0.12, 0.07, 0.035];
function leafGeometries(leaves, r) {
  for (let i = leaves.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [leaves[i], leaves[j]] = [leaves[j], leaves[i]]; }
  const n = leaves.length, c = new Float32Array(n * 12), N = new Float32Array(n * 12), a = new Float32Array(n * 12), e = new Float32Array(n * 16), q = new Float32Array(n * 8), id = new Uint32Array(n * 6), K = [[-1, 0], [-0.25, -1], [1, 0], [-0.25, 1]];
  leaves.forEach((l, i) => { for (let k = 0; k < 4; k++) { const o = i * 4 + k, t = o * 3, f = o * 4; c[t] = l.at.x; c[t + 1] = l.at.y; c[t + 2] = l.at.z; N[t] = l.n.x; N[t + 1] = l.n.y; N[t + 2] = l.n.z; a[t] = l.a.x; a[t + 1] = l.a.y; a[t + 2] = l.a.z; e[f] = i / n; e[f + 1] = l.r; e[f + 2] = l.s; e[f + 3] = l.deep; q[o * 2] = K[k][0]; q[o * 2 + 1] = K[k][1]; } const j = i * 6, o = i * 4; id[j] = o; id[j + 1] = o + 1; id[j + 2] = o + 2; id[j + 3] = o; id[j + 4] = o + 2; id[j + 5] = o + 3; });
  const at = (d, k) => new THREE.BufferAttribute(d, k), A = { position: at(c, 3), normal: at(N, 3), aA: at(a, 3), aE: at(e, 4), aQ: at(q, 2) }, ix = new THREE.BufferAttribute(id, 1);
  const s = new THREE.Box3().setFromPoints(leaves.map(l => l.at)).getBoundingSphere(new THREE.Sphere()); s.radius += 0.6;
  return LODS.map(f => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(ix); g.setDrawRange(0, Math.ceil(n * f) * 6); g.boundingSphere = s; return g; });
}

// A weeping willow: a short thick leaning trunk that forks low, boughs that go up and spread, smaller ones off those, and
// long strands of leaves let down from all of them, so the whole is a soft hanging dome.
function willow(seed, tall) {
  const r = rng(seed), w = { p: [], n: [], u: [], w: [], i: [] }, tws = { ...w, i: [] }, limbs = [], leaves = [], turn = r() * 6.28, lean = 0.25 + r() * 0.35, R = 0.10 + tall * 0.036, pts = [], rad = [], S = 8; let p = V(0, -0.3, 0), d = V(Math.cos(turn) * lean, 1, Math.sin(turn) * lean).normalize(); const T = tall * 0.36;
  for (let i = 0; i <= S; i++) { pts.push(p.clone()); rad.push(R * (1 - i / S * 0.30) * (i === 0 ? 1.7 : i === 1 ? 1.2 : 1 + 0.10 * Math.sin(i * 2.7))); d.add(V((r() - 0.5) * 0.55, 0.12, (r() - 0.5) * 0.55)).normalize(); p = p.clone().addScaledVector(d, T / S); } tube(w, pts, rad, 9); limbs.push([pts, rad]); const top = pts[S], mid = V(top.x * 0.8, tall * 0.62, top.z * 0.8);
  const strands = (bp, from, each) => { for (let i = from; i < bp.length; i++) for (let k = 0; k < each; k++) {
    const o = bp[i].clone().lerp(bp[i - 1], r()).add(V((r() - 0.5) * 0.45, (r() - 0.35) * 0.3, (r() - 0.5) * 0.45)), oa = Math.atan2(o.z - mid.z, o.x - mid.x), L = Math.min(o.y - 0.3 - r() * 0.5, tall * (0.16 + 0.40 * r() ** 0.8)); if (L < 0.4) continue; const tw = [o.clone()], h = V(Math.cos(oa) * 0.55 + (r() - 0.5) * 0.5, 0.45, Math.sin(oa) * 0.55 + (r() - 0.5) * 0.5); let g = o.clone();
    for (let j = 0; j < 5; j++) { h.multiplyScalar(0.42).add(V(0, -0.8, 0)).normalize(); g = g.clone().addScaledVector(h, L / 5); tw.push(g.clone()); } tube(tws, tw, [0.006, 0.0045, 0.0035, 0.003, 0.0025, 0.002], 3);
    const n = Math.round(L / 0.105); for (let j = 0; j < n; j++) { const f = (j + r()) / n * 4.99, m = Math.floor(f), at = tw[m].clone().lerp(tw[m + 1], f - m).add(V((r() - 0.5) * 0.09, 0, (r() - 0.5) * 0.09)), nn = at.clone().sub(mid); nn.y = nn.y * 0.6 + 0.6; nn.normalize(); leaves.push({ at, n: nn.add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.35)).normalize(), a: V((r() - 0.5) * 0.7, -1, (r() - 0.5) * 0.7).normalize(), r: r(), s: 0.115 * (0.7 + 0.6 * r()), deep: Math.min(1, 0.25 + 0.75 * Math.hypot(at.x - mid.x, (at.y - mid.y) * 0.6, at.z - mid.z) / (tall * 0.36)) }); }
  } };
  const bough = (s, v, L, R0, n, gen) => { const bp = [s.clone()], br = [R0]; let q = s.clone(); for (let i = 0; i < n; i++) { v.add(V((r() - 0.5) * 0.55, gen ? -0.16 - 0.05 * i : -0.07 - 0.045 * i, (r() - 0.5) * 0.55)).normalize(); q = q.clone().addScaledVector(v, L / n); bp.push(q.clone()); br.push(R0 * (1 - (i + 1) / n * 0.82)); } tube(w, bp, br, gen ? 4 : 6); if (!gen) limbs.push([bp, br]); return bp; };
  const B = 6 + Math.floor(r() * 2);
  for (let b = 0; b < B; b++) { const a = b / B * 6.283 + r() * 0.8, up = 0.9 + 0.9 * r(), bp = bough(pts[S - (b % 3)], V(Math.cos(a), up, Math.sin(a)).normalize(), tall * (0.42 + 0.14 * r()), R * 0.50, 6, 0); strands(bp, 3, 3); for (let k = 0; k < 3; k++) { const i = 2 + k + (r() < 0.5 ? 1 : 0), c = a + (k % 2 ? 1 : -1) * (0.6 + 0.6 * r()); strands(bough(bp[i], V(Math.cos(c), 0.55 + 0.5 * r(), Math.sin(c)).normalize(), tall * (0.20 + 0.10 * r()), R * 0.20, 4, 1), 1, 3); } }
  return { wood: woods(w, tws, limbs), leaves: leafGeometries(leaves, r), kind: 0 };
}
// A pine of the high ledges: a crooked trunk, and flat clouds of needles held out on level boughs.
// turned: it went straight out, over the drop, and then thought better of it.
function pine(seed, tall, turned) {
  const r = rng(seed), w = { p: [], n: [], u: [], w: [], i: [] }, tws = { ...w, i: [] }, limbs = [], leaves = [], pts = [], rad = [], a0 = r() * 6.28, S = 9; let p = V(0, -0.3, 0), d = V(Math.cos(a0) * 0.35, 1, Math.sin(a0) * 0.35).normalize();
  for (let i = 0; i <= S; i++) { if (turned) d = V(...[[0.25, 1, 0], [0.7, 0.75, 0.05], [1, 0.12, 0.06], [1, -0.04, -0.08], [0.9, 0.30, -0.10], [0.35, 1, 0.06], [-0.10, 1, 0.08], [0.05, 1, -0.10], [0.18, 1, 0], [0, 1, 0]][i]).normalize(); pts.push(p.clone()); rad.push((0.05 + tall * 0.024) * (1 - i / S * 0.80) * (i ? 1 : 1.4)); if (!turned) d.add(V(Math.cos(a0 + i * 1.9) * 0.42, 0.18, Math.sin(a0 + i * 1.9) * 0.42)).normalize(); p = p.clone().addScaledVector(d, tall / S); } tube(w, pts, rad, 7); limbs.push([pts, rad]);
  const pad = (c, R) => { const n = Math.round(150 * R * R + 46); for (let i = 0; i < n; i++) { const a = r() * 6.283, m = Math.sqrt(r()), y = (1 - m * m) * R * 0.34 * (0.35 + 0.65 * r()) - (r() < 0.22 ? R * 0.10 : 0), at = V(c.x + Math.cos(a) * m * R, c.y + y, c.z + Math.sin(a) * m * R * 0.86), nn = V(Math.cos(a) * m * 0.8, 1, Math.sin(a) * m * 0.8).normalize(); leaves.push({ at, n: nn, a: V(Math.cos(a) * (0.3 + m), 0.55 + 0.5 * r(), Math.sin(a) * (0.3 + m)).normalize(), r: r(), s: 0.15 * (0.7 + 0.6 * r()), deep: 0.35 + 0.65 * Math.min(1, y / (R * 0.2)) }); } };
  pad(pts[S].clone().add(V(0, 0.05, 0)), tall * 0.17); const B = 7;
  for (let b = 0; b < B; b++) { const f = (turned ? 0.62 : 0.36) + (turned ? 0.34 : 0.58) * b / B, i = Math.floor(f * S), s = pts[i].clone().lerp(pts[i + 1], f * S - i), a = a0 + b * 2.5 + r() * 0.6, L = tall * (0.42 - 0.26 * f) * (0.75 + 0.5 * r()), bp = [s.clone()], br = [rad[i] * 0.5]; let q = s.clone(), v = V(Math.cos(a), 0.15, Math.sin(a)); for (let k = 0; k < 5; k++) { v.add(V((r() - 0.5) * 0.7, (r() - 0.45) * 0.35, (r() - 0.5) * 0.7)).normalize(); q = q.clone().addScaledVector(v, L / 5); bp.push(q.clone()); br.push(br[0] * (1 - (k + 1) / 5 * 0.8)); } tube(w, bp, br, 4); limbs.push([bp, br]); pad(q, tall * (0.105 + 0.05 * r())); if (r() < 0.75) pad(bp[3].clone().add(V((r() - 0.5) * 0.5, 0.12, (r() - 0.5) * 0.5)), tall * 0.085); }
  return { wood: woods(w, tws, limbs), leaves: leafGeometries(leaves, r), kind: 3 };
}

function spreading(seed, { tall, wide, kind, stems = 1, dens = 1, leaf = 0.082, stout = 1, trunk = 0.36, rise = 0.35 }) {      // apple trees, willow bushes
  const r = rng(seed), w = { p: [], n: [], u: [], w: [], i: [] }, leaves = [], mid = V(0, tall * 0.62, 0), tws = { ...w, i: [] }, limbs = [];
  const put = (q, spread) => { const l = q.clone().add(V((r() - 0.5) * spread, (r() - 0.5) * spread, (r() - 0.5) * spread)), n = l.clone().sub(mid); n.x /= wide; n.z /= wide; n.y /= tall * 0.5; const deep = Math.min(1, n.length()); n.y += 0.15; n.normalize(); leaves.push({ at: l, n: n.add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.8)).normalize(), a: V(r() - 0.5, r() * 0.9 - 0.6, r() - 0.5).normalize(), r: r(), s: leaf * (0.7 + 0.6 * r()), deep }); };
  const grow = (p, v, L, R, gen) => {
    const n = gen ? 4 : 5, pts = [p.clone()], rad = [R]; let q = p.clone(), d = v.clone();
    for (let i = 0; i < n; i++) { const bend = gen === 0 ? 0.42 : 0.6; d.add(V((r() - 0.5) * bend, gen === 0 ? 0.06 : gen > 1 ? -0.10 + 0.1 * r() : 0.12, (r() - 0.5) * bend)).normalize(); q = q.clone().addScaledVector(d, L / n); pts.push(q.clone()); rad.push(R * (1 - (i + 1) / n * (gen > 2 ? 0.8 : 0.42))); }
    tube(gen > 2 ? tws : w, pts, rad, gen === 0 ? 8 : gen === 1 ? 6 : 3); if (gen < 2) limbs.push([pts, rad]);
    if (gen >= 2) for (let i = 1; i <= n; i++) for (let k = 0; k < (gen === 2 ? 8 : 18) * dens; k++) put(pts[i].clone().lerp(pts[i - 1], r()), 0.42);
    if (gen < 3) { const m = gen === 0 ? 4 : gen === 1 ? 4 : 4; for (let k = 0; k < m; k++) { const f = gen === 0 ? 1 : 0.4 + 0.6 * (k + 1) / m, i = Math.min(n - 1, Math.floor(f * n - 0.001)), s = pts[i].clone().lerp(pts[i + 1], f * n - i), a = k / m * 6.283 + r() * 1.4 + gen; const nv = d.clone().multiplyScalar(gen === 0 ? 0.55 : 0.8).add(V(Math.cos(a), (gen === 0 ? rise : 0.1) * r(), Math.sin(a)).multiplyScalar(0.95)).normalize(); grow(s, nv, L * (gen === 0 ? wide / tall * 1.25 : 0.62) * (0.8 + 0.4 * r()), rad[i + 1] * (gen === 0 ? 0.72 : 0.62), gen + 1); } }
  };
  for (let s = 0; s < stems; s++) { const a = s / stems * 6.28 + r(); grow(V(stems > 1 ? Math.cos(a) * 0.12 : 0, -0.15, stems > 1 ? Math.sin(a) * 0.12 : 0), stems > 1 ? V(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize() : V((r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3).normalize(), stems > 1 ? tall * 0.4 : tall * trunk, stems > 1 ? 0.03 : 0.085 * stout, stems > 1 ? 1 : 0); }
  return { wood: woods(w, tws, limbs), leaves: leafGeometries(leaves, r), kind };
}

// The fragrant tree, as the lake has always told it: very old, evergreen, with small sweet flowers twice in the year. Three stems wound together,
// a low bough at the right height to lean on (LOW_BOUGH: which way it goes), and roots that have lifted the ground. It's grown for the one spot it stands on.
export const LOW_BOUGH = [-0.76, -0.65];
function ancient(seed) {
  const r = rng(seed), w = { p: [], n: [], u: [], w: [], i: [] }, tws = { ...w, i: [] }, limbs = [], leaves = [], lamps = [], mid = V(0, 3.9, 0), soil = (x, z) => heightAt(TREE.x + x, TREE.z + z) - (TREE.y - 0.05);
  const line = (P, R, n) => { const c = new THREE.CatmullRomCurve3(P.map(q => V(...q)), false, "centripetal"), pts = c.getSpacedPoints(n), k = R.length - 1; return [pts, pts.map((_, i) => { const t = i / n * k, a = Math.min(k - 1, Math.floor(t)); return R[a] + (R[a + 1] - R[a]) * (t - a); })]; };
  const limb = (P, R, n, sides) => { const l = line(P, R, n); tube(w, ...l, sides); limbs.push(l); return l[0]; };
  // leaves in soft pads, as if clipped by the wind, and hardly any underneath
  const pad = (c, R, n = 235) => { for (let i = 0; i < n * R * R / 0.62; i++) { const a = r() * 6.283, y = r() * 1.25 - 0.32, m = Math.sqrt(Math.max(0, 1 - y * y)) * Math.cbrt(0.25 + 0.75 * r()), at = V(c.x + Math.cos(a) * m * R, c.y + y * R * 0.56, c.z + Math.sin(a) * m * R), N = at.clone().sub(c); N.y = N.y * 1.6 + 0.1; N.normalize().multiplyScalar(0.7).add(at.clone().sub(mid).normalize().multiplyScalar(0.5)).add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5)).normalize(); leaves.push({ at, n: N, a: V(Math.cos(a) + r() - 0.5, r() * 0.8 - 0.5, Math.sin(a) + r() - 0.5).normalize(), r: r(), s: 0.122 * (0.7 + 0.6 * r()), deep: Math.min(1, 0.32 + 0.5 * (y + 0.32) + 0.35 * m) }); } };
  const twigs = (from, to, R) => { const d = to.clone().sub(from); for (let k = 0; k < 4; k++) { const a = r() * 6.283, e = to.clone().add(V(Math.cos(a) * R * 0.75, R * (0.05 + 0.3 * r()), Math.sin(a) * R * 0.75)), s = from.clone().addScaledVector(d, 0.55 + 0.4 * r()); tube(tws, [s, s.clone().lerp(e, 0.5).add(V(0, 0.07, 0)), e], [0.022, 0.014, 0.006], 3); } };
  // the three stems, wound round one another as far as a person's chest
  const wind = (a, h) => { const t = a + h * 0.95, q = 0.26 - 0.05 * Math.min(1, h); return [Math.cos(t) * q + 0.06 * h, h, Math.sin(t) * q - 0.03 * h]; }, foot = a => [[...wind(a, 0)].map((v, i) => i === 1 ? -0.4 : v * 1.55), wind(a, 0.15), wind(a, 0.55), wind(a, 0.95)];
  const A0 = Math.atan2(LOW_BOUGH[1], LOW_BOUGH[0]) - 1.0, tops = [], [bx, bz] = LOW_BOUGH;
  { const low = limb([...foot(A0), [bx * 0.55, 1.30, bz * 0.55], [bx * 1.15 + 0.05, 1.24, bz * 1.15], [bx * 1.8 - 0.08, 1.27, bz * 1.8 + 0.1], [bx * 2.45, 1.52, bz * 2.45], [bx * 2.9 + 0.08, 2.12, bz * 2.9 - 0.06], [bx * 3.5, 2.75, bz * 3.5]], [0.42, 0.33, 0.27, 0.25, 0.22, 0.19, 0.175, 0.15, 0.11, 0.06], 30, 9);
    const e = low.at(-1), s = low.at(-7); for (const [x, y, z, R] of [[0, 0.25, 0, 0.85], [-0.75, 0.05, 0.75, 0.66], [0.75, 0.10, -0.7, 0.70]]) { const c = e.clone().add(V(x, y, z)); if (x) tube(w, [s, s.clone().lerp(c, 0.55).add(V(0, 0.16, 0)), c], [0.06, 0.04, 0.02], 5); twigs(s, c, R); pad(c, R); } }
  for (const [k, P] of [[1, [[0.45, 1.6, 0.25], [0.75, 2.4, 0.55], [0.85, 3.2, 0.85]]], [2, [[-0.15, 1.65, 0.05], [-0.35, 2.5, 0.0], [-0.30, 3.5, -0.25]]]]) tops.push(limb([...foot(A0 + k * 2.094), ...P], [0.42, 0.34, 0.29, 0.27, 0.24, 0.20, 0.15], 22, 9));
  // boughs to places set out over a broad low crown, each carrying its pads
  const sprays = [];
  for (let i = 0; i < 15; i++) { const f = (i + 0.5) / 15, a = i * 2.39996 + 0.7, q = Math.sqrt(f) * 3.75, end = V(Math.cos(a) * q + 0.15, 5.75 - 2.35 * f ** 1.6 + (r() - 0.5) * 0.4, Math.sin(a) * q + 0.1); if (f > 0.55 && Math.cos(a) * bx + Math.sin(a) * bz > 0.8) end.y += 0.7;                                   // over the low bough there's room to stand
    const from = tops.map(t => t[12 + (i * 5) % 10]).sort((p, s) => p.distanceTo(end) - s.distanceTo(end))[0], half = from.clone().lerp(end, 0.5).add(V((r() - 0.5) * 0.5, 0.40 * f, (r() - 0.5) * 0.5)), b = limb([from.toArray(), half.toArray(), end.toArray()], [0.13, 0.085, 0.035], 9, 6), R = 0.78 + 0.22 * r(); twigs(b[5], end, R); pad(end.clone().add(V(0, 0.1, 0)), R);
    for (const s of [-1, 1]) { const g = a + s * (0.5 + 0.35 * r()), o = b[4 + (s > 0 ? 1 : 0)], e = o.clone().add(V(Math.cos(g) * (0.75 + 0.5 * r()), 0.30 + 0.35 * r(), Math.sin(g) * (0.75 + 0.5 * r()))); tube(w, [o, o.clone().lerp(e, 0.5).add(V(0, 0.10, 0)), e], [0.05, 0.035, 0.018], 4); sprays.push([o, o.clone().lerp(e, 0.5).add(V(0, 0.10, 0)), e]); twigs(o, e, 0.6); pad(e, 0.62 + 0.16 * r()); }
    if (i > 5 && i % 2) lamps.push(half.clone().lerp(end, 0.35).toArray()); }
  lamps.push([bx * 1.75, 1.2, bz * 1.75 + 0.02]);
  const boughs = [...limbs.slice(3).map(l => l[0]), ...sprays].flatMap(l => l.slice(1).flatMap((b, i) => { const n = Math.ceil(b.distanceTo(l[i]) / 0.16); return Array.from({ length: n }, (_, k) => l[i].clone().lerp(b, (k + 1) / n)); })).filter(p => p.y > 2.5 && p.y < 4.9 && Math.hypot(p.x, p.z) > 0.9).concat(limbs[0][0].filter(p => p.y > 1.1 && p.y < 2.35 && Math.hypot(p.x, p.z) > 1 && Math.abs(Math.hypot(p.x, p.z) - 1.75) > 0.18 /* where the lantern hangs */)); // where a cord could be tied (carved.js), the bent bough's last
  // roots, over the ground and under it
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + (r() - 0.5) * 0.4, far = 1.3 + 1.5 * r(), R = 0.13 + 0.07 * r(), P = []; let b = a; for (let i = 0; i <= 5; i++) { const q = 0.30 + i / 5 * far, x = Math.cos(b) * q, z = Math.sin(b) * q; P.push([x, soil(x, z) + (i === 0 ? 0.20 : i === 5 ? -0.12 : [0, 0.08, 0.035, 0.05, 0.0][i]), z]); b += (r() - 0.5) * 0.42; } limb(P, [R * 1.25, R, R * 0.8, R * 0.62, R * 0.45, R * 0.2], 12, 7); }
  return { wood: woods(w, tws, limbs), leaves: leafGeometries(leaves, r), kind: 5, lamps, limbs: boughs };
}

export const leafMaterial = () => paint({
  side: THREE.DoubleSide, uniforms: { uKindOf: { value: 0 }, uDetail: { value: 1 }, uMost: { value: 1 }, uLeast: { value: .07 }, uSlim: { value: 0.62 } },
  vertex: /* glsl */`
    in vec3 aA; in vec4 aE; in vec2 aQ; uniform float uKindOf, uDetail; uniform vec3 uEyeAt; uniform float uMost, uLeast, uSlim; out vec3 vC; out vec3 vF;
    void main() {
      #ifdef USE_INSTANCING
      mat4 M = modelMatrix * instanceMatrix;
      #else
      mat4 M = modelMatrix;
      #endif
      float grown = length(M[1].xyz); vec3 base = M[3].xyz, c = (M * vec4(position, 1)).xyz; float hue = h2(base.xz), D = distance(base, uEyeAt) / uDetail / grown;
      float f = min(uMost, clamp(pow(15. / max(D, 1.), 1.15), uLeast, 1.)), keep = smoothstep(f, f * .86, aE.x + .0001);
      vF = vec3(aQ, 0.); float sz = aE.z * keep / sqrt(f) * mix(uKindOf == 0. ? .85 : .55, 1.06, smoothstep(3., 16., D)) * grown; vec3 N = normalize(mat3(M) * normal);
      float leaf = smoothstep(aE.y * .8, aE.y * .8 + .2, uSeason.x);
      // paint, by kind and season
      vec3 young = vec3(.62, .66, .20), full = mix(vec3(.26, .40, .17), vec3(.44, .52, .24), hue); float n = aE.y;
      if (uKindOf == 3.) { young = full = mix(vec3(.070, .230, .215), vec3(.150, .330, .250), hue * .6 + n * .4); leaf = 1.; } else if (uKindOf == 5.) { young = full = mix(vec3(.055, .170, .085), vec3(.150, .300, .120), n * n); if (fract(n * 17.) < .22) young = full = mix(full, vec3(.46, .40, .14), uSeason.z); leaf = 1.; } else if (uKindOf == 2.) { young = vec3(.50, .58, .22); full = mix(vec3(.17, .33, .19), vec3(.34, .44, .20), hue); } else if (uKindOf == 1.) full = mix(vec3(.20, .36, .16), vec3(.36, .48, .20), n);
      vec3 p = mix(young, full, smoothstep(.3, 1., uSeason.x)); vec3 gold = uKindOf == 2. ? mix(vec3(.80, .22, .07), vec3(.86, .50, .10), step(.45, hue) * .8 + n * .2) : mix(vec3(.86, .66, .16), vec3(.74, .46, .10), n * n); if (uKindOf != 3. && uKindOf != 5.) p = mix(p, gold, smoothstep(n * .7, n * .7 + .3, uSeason.y)); p = mix(p, vec3(.80, .74, .48), uKindOf == 5. ? .05 : .12);
      p = mix(p, p * vec3(1.18, 1.12, .85), fract(n * 13.)) * (.82 + .36 * fract(n * 29.)); float thin = uKindOf == 3. ? .35 : .85;
      if (uKindOf == 1. || uKindOf == 4.) { float bl = uKindOf == 4. ? 1. : uSeason.z; if (fract(n * 57.) < (uKindOf == 4. ? .95 : .62)) { float o = smoothstep(fract(n * 91.) * .7, fract(n * 91.) * .7 + .3, bl); p = mix(p, mix(vec3(.95, .88, .84), vec3(.90, .52, .56), pow(fract(n * 37.), 4.)), o); leaf = max(leaf, o); sz *= 1. + .55 * o; thin = mix(thin, .5, o); vF.z = o; } else if (uKindOf == 1. && fract(n * 57.) > .955) { float ap = uGrow.w; p = mix(p, vec3(.62, .05, .035), step(.02, ap)); sz *= 1. + .25 * ap; leaf = max(leaf * (1. - step(.02, ap)), ap); } }
      // the fragrant tree flowers cream-white in spring, and again in autumn, small and gold, until the snow
      if (uKindOf == 5.) { float k = fract(n * 57.), q = fract(n * 91.) * .7, sp = smoothstep(q, q + .3, uSeason.z) * step(k, .55), au = smoothstep(q, q + .3, uSeason.y) * (1. - smoothstep(q, q + .3, uSnow)) * step(k, .55), o = max(sp, au); p = mix(p, sp > au ? mix(vec3(.93, .90, .76), vec3(.96, .84, .52), fract(n * 37.)) : mix(vec3(.96, .62, .07), vec3(.90, .42, .04), fract(n * 37.)), o); sz *= 1. - .10 * o; thin = mix(thin, .5, o); vF.z = o; }
      // in winter, snow lies along the twigs where some of the leaves were
      if (uKindOf == 3. || uKindOf == 5.) { float sn = uSnow * smoothstep(.35, .8, aE.w) * step(uKindOf == 5. ? .45 : .25, fract(n * 71.)); p = mix(p, vec3(.88, .88, .90), sn * .9); } else if (uKindOf != 0. && uSnow > .02 && leaf < .5) { float s = uSnow * step(.45, fract(n * 71.)) * step(.1, aE.w); if (s > 0.) { p = vec3(.86, .90, .97); leaf = s * .75; N = normalize(N * .4 + vec3(0, 1, 0)); thin = .3; } }
      sz *= leaf; if (uKindOf == 0.) sz *= smoothstep(2.4, 4.6, distance(c, cameraPosition));                 // a willow parts for whoever's looking through it: the way to the arbour goes under one
      float w = uWind.z, ph = dot(c.xz, uWind.xy) * .25; vec3 way = vec3(uWind.x, 0., uWind.y);
      float gust = w * (.45 + .55 * sin(uTime * .9 - ph)) ; c += way * gust * gust * .030 * position.y; if (uKindOf == 0.) { float hang = max(0., .7 - aE.w * .2) * smoothstep(1., .0, position.y / 7.); c += way * hang * (w * .9 * (.6 + .4 * sin(uTime * 1.1 + ph * 3. + position.x * 2.)) + .05 * sin(uTime * .8 + position.z * 3.)); } c += (sin(uTime * (2.4 + 3. * aE.y) + aE.y * 40.) * way + vec3(0, cos(uTime * (2.9 + 2. * aE.y) + aE.y * 70.), 0)) * (.008 + .035 * w) * min(1., position.y * .2);
      vec3 to = normalize(cameraPosition - c), a = normalize(mat3(M) * aA / grown + way * w * .55 * sin(uTime * 3.1 + aE.y * 50.)), bb = normalize(cross(a, normalize(N + to * .55 + vec3(sin(aE.y * 60.), 0, cos(aE.y * 83.)) * .5)));
      vec3 q = c + a * aQ.x * sz * .92 + bb * aQ.y * sz * mix(uKindOf == 0. ? mix(uSlim, .46, smoothstep(5., 26., D)) : uSlim, .92, vF.z); if (vF.z > .5 && aQ.y != 0.) { q += a * .25 * sz * .92; vF.x = 0.; }
      gl_Position = projectionMatrix * viewMatrix * vec4(q, 1);
      if (sz < .002) gl_Position = vec4(2, 2, 2, 1);
      #ifndef SHADOW
        float sun = sunAt(c + uSun * .30, N) * mix(1., cloudShade(c.xz), .6);
        vec3 l = lit(p, c, N, thin, mix(.55, 1.05, aE.w), sun); if (uKindOf == 4.) l += p * vec3(1.25, .95, .86) * smoothstep(.3, .9, uLampOn) * .62 / (1. + .10 * dot(c - base - vec3(0, 3.2, 0), c - base - vec3(0, 3.2, 0)));      // the lamps hung in it
        vC = airOver(l, c, cameraPosition);
      #endif
    }`,
  // blossom has five petals; leaves are the stroke itself
  fragment: `in vec3 vC; in vec3 vF; void main() { vec3 c = vC; if (vF.z > .5) { float r = length(vF.xy), a = atan(vF.y, vF.x), w = fwidth(r); if (w < .30) { if (r > .50 + .20 * cos(a * 5.)) discard; c *= mix(.80, 1.08, smoothstep(.05, .5, r)); if (r < .13) c = mix(c, c * vec3(.95, .75, .25), .8); } } o = vec4(c, 1); }`,
});

export const barkMaterial = () => paint({
  uniforms: { uKindOf: { value: 0 } },
  vertex: /* glsl */`
    in float aW; out vec3 vP, vN; out vec2 vU; out float vW;
    void main() {
      #ifdef USE_INSTANCING
      mat4 M = modelMatrix * instanceMatrix;
      #else
      mat4 M = modelMatrix;
      #endif
      vec3 c = (M * vec4(position, 1)).xyz; float w = uWind.z, ph = dot(c.xz, uWind.xy) * .25, gust = w * (.45 + .55 * sin(uTime * .9 - ph)); c.xz += uWind.xy * gust * gust * .030 * position.y;
      vP = c; vN = mat3(M) * normal; vU = uv; vW = aW; gl_Position = projectionMatrix * viewMatrix * vec4(c, 1); }`,
  fragment: /* glsl */`
    in vec3 vP, vN; in vec2 vU; in float vW; uniform float uKindOf;
    void main() {
      if (uKindOf == 0. && vW < .02 && distance(vP, cameraPosition) < 3.4) discard;                 // a willow's strands, when the eye's in among them
      vec3 st; Dab b = dabOn(vU.yx, vP, .10, st); vec3 P = vP + st, N = normalize(vN); vec2 q = vU + b.off.yx; vec3 c;
      float g = noise(q * vec2(1.6, 9.)).r; c = uKindOf == 3. ? mix(vec3(.16, .085, .065), vec3(.36, .20, .14), g) : mix(vec3(.13, .105, .085), vec3(.34, .27, .20), g); c *= .80 + .4 * b.id; c = mix(c, vec3(.30, .36, .20), smoothstep(.6, .85, noise(q * 3.).b) * .35);
      if (uKindOf == 0.) c = mix(c, mix(vec3(.74, .34, .07), vec3(.86, .50, .13), b.id), smoothstep(.030, .010, vW) * (1. - uSeason.x));                 // a willow's young wood goes orange when it's bare
      N = normalize(N + (b.id - .5) * .4); float s = snowOn(N, P.xz, b.id) * smoothstep(.3, .75, N.y); c = mix(c, vec3(.86, .90, .96), s);
      o = vec4(airOver(lit(c, P, N, 0., .8, sunAt(P, N) * cloudShade(P.xz)), vP, cameraPosition), 1);
    }`,
});

// Where everything stands.
// Everything stands twice: once as it's looked at, and once with fewer, larger leaves and no twigs, on the layer only the
// water's mirror and the shadow maps draw.
//
// Those one may come near number some two hundred, and each was four things of its own to draw, and to be asked about in every drawing. Now all of one kind at one fineness are drawn at once (`Many`), and who's among them is picked by hand for each of the four that draw them:
// the picture (layer 1), the mirror (6), and the two shadow maps (7 near, 8 far).
const ballOf = K => (K.ball ??= (() => { const b = new THREE.Sphere(); b.copy(K.leaves[0].boundingSphere); K.wood[0].computeBoundingSphere(); b.union(K.wood[0].boundingSphere); b.radius += 0.6; /* the wind */ return b; })());
class Many {
  constructor(group, all) { this.group = group; this.all = all; this.sets = new Map(); this.held = []; }
  /** One more tree for the thing that's drawn with these. */
  add(key, geometry, material, layer, tree) { let S = this.sets.get(key); if (!S) this.sets.set(key, (S = { geometry, material, layer, now: [], was: [], mesh: null })); S.now.push(tree); }
  /** Puts what was added in the scene, and only that; what hasn't changed since the last picture isn't told to the card again. */
  done() {
    const shown = (this.group.children = [...this.held]); for (const S of this.sets.values()) {
      const { now, was } = S; if (!now.length) continue; if (!S.mesh || S.mesh.instanceMatrix.count < now.length) this.make(S, Math.ceil(now.length * 1.5) + 2);
      if (now.length !== was.length || now.some((t, i) => t !== was[i])) { const a = S.mesh.instanceMatrix; now.forEach((t, i) => a.array.set(t.M, i * 16)); a.clearUpdateRanges(); a.addUpdateRange(0, now.length * 16); a.needsUpdate = true; S.mesh.count = now.length; }
      S.was = now; S.now = was; was.length = 0; shown.push(S.mesh);
    }
  }
  make(S, room) {
    if (S.mesh) { this.all.splice(this.all.indexOf(S.mesh), 1); S.mesh.dispose(); S.was = []; } const g = new THREE.BufferGeometry(), of = S.geometry; for (const k in of.attributes) g.setAttribute(k, of.attributes[k]); g.setIndex(of.index); g.setDrawRange(of.drawRange.start, of.drawRange.count);
    const m = (S.mesh = new THREE.InstancedMesh(g, S.material, room)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.boundingSphere = new THREE.Sphere(); /* only for what's drawn before what; or three goes over every leaf to find it, the first time each is drawn */ m.matrixAutoUpdate = false; m.layers.set(S.layer); m.castShadow = S.layer > 6; if (m.castShadow) m.customDepthMaterial = S.material.shadow; m.parent = this.group; this.all.push(m);
  }
}
export function* plantTrees(eyeAt, level = "high") {
  const PLAIN = { low: 0.30, mid: 0.40, high: 0.55, still: 0.8 }[level] ?? 0.5, FAR = level === "low" ? 6 : 5;
  const group = new THREE.Group(), r = rng(2025), trees = [], solidsHere = [];
  const kinds = { willow: [willow(11, 7.8), (yield, willow(12, 6.6)), (yield, willow(13, 9.0)), (yield, willow(14, 5.6))], pine: [(yield, pine(41, 5.6)), (yield, pine(42, 7.2)), (yield, pine(43, 4.4)), (yield, pine(44, 6.4))], round: [(yield, spreading(51, { tall: 5.4, wide: 2.9, kind: 2, leaf: 0.12 })), (yield, spreading(52, { tall: 6.6, wide: 3.1, kind: 2, leaf: 0.12 }))], shrub: [(yield, spreading(31, { tall: 1.7, wide: 1.2, kind: 2, stems: 5, dens: 0.8, leaf: 0.085 }))], blossom: [(yield, spreading(74, { tall: 7.2, wide: 5.4, kind: 4, dens: 1.5, leaf: 0.088, stout: 3.4, trunk: 0.23, rise: 1.9 }))], fragrant: [(yield, ancient(61))], turned: [(yield, pine(45, 5.4, true))] }; yield;
  const slim = [0.17, 0.62, 0.66, 0.24, 0.62, 0.44], ALL = [0, 1, 2, 3, 4, 5], make = (k, most, least = 0.07) => { const m = leafMaterial(), u = m.uniforms; u.uKindOf.value = k; u.uSlim.value = slim[k]; u.uMost.value = most; u.uLeast.value = Math.min(most, least); for (const q of [m, m.shadow]) Object.assign(q.uniforms, { uEyeAt: eyeAt, uKindOf: u.uKindOf, uDetail: u.uDetail, uSlim: u.uSlim, uMost: u.uMost, uLeast: u.uLeast }); return m; }, leafM = ALL.map(k => make(k, 1)), plainM = ALL.map(k => make(k, 0.7, 0.035)), farM = ALL.map(k => make(k, LODS[FAR])), farPlainM = ALL.map(k => make(k, LODS[FAR + 1], 0.035)), barkM = ALL.map(k => { const m = barkMaterial(); m.uniforms.uKindOf.value = k; return m; });
  const stand = (K, x, z, s = 1, turn = r() * 6.28, y = heightAt(x, z), lean, anywhere) => { if (!anywhere && y < 12 && bare(x, z)) return; const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean?.[0] ?? 0, turn, lean?.[1] ?? 0, "ZYX")), V(s, s, s)); trees.push({ x, y, z, k: K, s, M: M.elements, ball: ballOf(K).clone().applyMatrix4(M) }); };
  let ids = 0; const under = V(); const many = new Map(), later = (K, x, z, s, y, lean) => { if (y < 36 && bare(x, z)) return void r(); const key = K, m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean?.[0] ?? 0, r() * 6.28, lean?.[1] ?? 0, "ZYX")), V(s, s, s)); many.has(key) || many.set(key, []); many.get(key).push(m); };
  const pick = a => a[Math.floor(r() * a.length)], free = (x, z, gap) => trees.every(t => Math.hypot(t.x - x, t.z - z) > gap), solid = (x, z, q) => bare(x, z) || solidsHere.push([x, z, q]);
  stand(kinds.fragrant[0], TREE.x, TREE.z, 1, 0, TREE.y - 0.05); solid(TREE.x, TREE.z, 0.7); solid(TREE.x + LOW_BOUGH[0] * 1.35, TREE.z + LOW_BOUGH[1] * 1.35, 0.3); group.userData.lamps = kinds.fragrant[0].lamps.map(([x, y, z]) => [TREE.x + x, TREE.y - 0.05 + y, TREE.z + z]); group.userData.boughs = kinds.fragrant[0].limbs.map(p => [TREE.x + p.x, TREE.y - 0.05 + p.y, TREE.z + p.z]);
  // by hand, where they're seen from the terrace and the bridge
  for (const [k, x, z, s] of [[0, -5.5, 47.5, 1], [2, 20.5, 47.2, 1.05], [1, 27, 50.6, 1], [3, -11.5, 49, 1.1], [0, 45.6, 47.5, 1], [1, 33.6, 54.5, 1.05], [2, 71, 8.5, 0.95], [0, 70.5, 24.5, 1], [3, 61.5, 27.5, 1]]) { stand(kinds.willow[k], x, z, s); solid(x, z, 0.42); }
  for (let n = 0, t = 0; n < 62 && t < 3000; t++) { if (t % 16 === 0) yield; const a = -0.25 + r() * 2.75, d = 1.5 + r() ** 1.4 * 46, R = shoreline(a) + d, x = Math.cos(a) * R, z = Math.sin(a) * R, g = groundAt(x, z); if (g.shore < 1 || g.clear < 6 || g.path > 0.02 || !free(x, z, 5.5)) continue; stand(r() < 0.72 ? pick(kinds.willow) : pick(kinds.round), x, z, 0.75 + r() * 0.5); solid(x, z, 0.4); n++; }
  for (let n = 0, t = 0; n < 34 && t < 1500; t++) { if (t % 16 === 0) yield; const a = r() * 6.283, d = 0.6 + r() * 12, R = shoreline(a) + d, x = Math.cos(a) * R, z = Math.sin(a) * R, g = groundAt(x, z); if (g.shore < 0.4 || g.clear < 5 || g.path > 0.02 || !free(x, z, 2.5)) continue; stand(kinds.shrub[0], x, z, 0.7 + r() * 0.7); n++; }
  for (let n = 0, t = 0; n < 230 && t < 6000; t++) { if (t % 16 === 0) yield; const a = r() * 6.283, H = hills(Math.cos(a), Math.sin(a)); if (r() > 0.25 + 0.75 * H) continue; const d = (H > 0.5 ? 20 : 2) + r() ** 1.2 * (H > 0.5 ? 110 : 34), R = shoreline(a) + d, x = Math.cos(a) * R, z = Math.sin(a) * R; if (inRock(x, heightAt(x, z) + 1, z) || PLACES.some(p => Math.hypot(p.x - x, p.z - z) < 7) || Math.hypot(DOME.x - x, DOME.z - z) < 12 || !free(x, z, 4.5) || groundAt(x, z).path > 0.02) continue; const K = r() < 0.6 ? pick(kinds.willow) : pick(kinds.round), s = 0.8 + r() * 0.55; n++; if (PLACES.some(p => !p.aloft && Math.hypot(p.x - x, p.z - z) < 34)) { stand(K, x, z, s); solid(x, z, 0.4); } else later(K, x, z, s, heightAt(x, z)); }
  for (const p of FLATS) for (let i = 0; i < 4; i++) { const a = Math.atan2(p.z, p.x) + (r() - 0.5) * 2.6, m = p.r * (0.42 + 0.3 * r()); stand(kinds.shrub[0], p.x + Math.cos(a) * m, p.z + Math.sin(a) * m, 0.55 + r() * 0.4, r() * 6, p.h - 0.05); }
  // pines: on the crowns and ledges the carver found, each leaning out over its drop
  for (const p of FLATS) for (let i = 0; i < (p.brow ? 3 : 5); i++) { const back = p.brow ? Math.atan2(-p.brow[1], -p.brow[0]) : Math.atan2(p.z, p.x), a = back + (p.brow ? [-1.45, -1.1, 1.35][i] : (r() - 0.5) * 3.6), m = p.r * (0.74 + 0.16 * r()); const K = pick(kinds.pine), size = 0.55 + r() * 0.45, turn = r() * 6, bent = p.brow && i === 2; stand(bent ? kinds.turned[0] : K, p.x + Math.cos(a) * m, p.z + Math.sin(a) * m, bent ? 0.9 : size, bent ? Math.atan2(-p.brow[1], p.brow[0]) : turn, p.h - 0.1, [Math.sin(a) * 0.08, -Math.cos(a) * 0.08]); }
  for (const [x, y, z] of PINES) { if (FLATS.some(p => p.brow && Math.hypot(x - p.x, z - p.z) < 20 && y > p.h - 9 && (x - p.x) * p.brow[0] + (z - p.z) * p.brow[1] > -3)) continue; const a = Math.atan2(-z, -x) + (r() - 0.5), lean = 0.10 + 0.22 * r(); later(pick(kinds.pine), x - Math.cos(a) * 0.45, z - Math.sin(a) * 0.45, 0.5 + r() * 0.65, y - 0.5, [Math.sin(a) * lean, -Math.cos(a) * lean]); }
  for (const [K, list] of many) { yield; const parts = Array.from({ length: 10 }, () => []); for (const x of list) parts[Math.floor((Math.atan2(x.elements[14], x.elements[12]) / 6.2832 + 0.5) * 9.999)].push(x); for (const q of parts) if (q.length) for (const [g, mt, layer] of [[K.wood[2], barkM[K.kind], 1], [K.leaves[FAR], farM[K.kind], 1], [K.leaves[FAR + 1], farPlainM[K.kind], 5]]) { const m = new THREE.InstancedMesh(g, mt, q.length), b = new THREE.Box3(); q.forEach((x, i) => { m.setMatrixAt(i, x); b.expandByPoint(V(x.elements[12], x.elements[13], x.elements[14])); }); m.boundingSphere = b.expandByScalar(9).getBoundingSphere(new THREE.Sphere()); m.castShadow = false; m.layers.set(layer); group.add(m); } }

  // How many leaves each tree draws from here, and which are drawn at all. look: { frustum: what the camera sees, level: the lake's, focus: the middle of the near shadows, sun }; without it, all of them.
  const all = (group.userData.all = [...group.children]), draws = new Many(group, all), once = new THREE.Sphere(); draws.held = [...group.children];
  group.userData.choose = (eye, detail, look) => {
    for (const m of [...leafM, ...farM]) m.uniforms.uDetail.value = detail; for (const m of [...plainM, ...farPlainM]) m.uniforms.uDetail.value = detail * PLAIN; const cut = (D, most, least) => { const f = Math.min(most, Math.max(least, (15 / Math.max(1, D)) ** 1.15)); let i = 0; while (i < LODS.length - 1 && LODS[i + 1] >= f) i++; return i; };
    for (const t of trees) {
      const D = Math.hypot(t.x - eye.x, t.y - eye.y, t.z - eye.z) / detail / t.s, K = t.k, c = t.ball.center, f = look?.frustum, id = (K.id ??= ids++) * 100, plain = cut(D / PLAIN, 0.7, 0.035), twin = layer => { draws.add(id * 10 + layer * 100 + plain, K.leaves[plain], plainM[K.kind], layer, t); draws.add(id * 10 + layer * 100 + 20, K.wood[2], barkM[K.kind], layer, t); };
      if (!f || f.intersectsSphere(t.ball)) { const l = cut(D, 1, 0.07), w = D < 24 ? 0 : D < 75 ? 1 : 2; draws.add(id * 10 + l, K.leaves[l], leafM[K.kind], 1, t); draws.add(id * 10 + 20 + w, K.wood[w], barkM[K.kind], 1, t); }
      if (!f || f.intersectsSphere(once.set(c, t.ball.radius).translate(under.set(0, 2 * (look.level - c.y), 0)))) twin(6); // it's seen in the lake just where it would be if it stood under it
      if (!f || under.copy(c).sub(look.focus).cross(look.sun).length() < 27 + t.ball.radius) twin(7); twin(8); // near: within the map's corners of the line from its middle to the sun
    }
    draws.done();
  };
  group.updateMatrixWorld = () => {}; /* each knows where it stands */ group.userData.choose({ x: 0, y: 2, z: 0 }, 1); // one of each, for their paints to be built
  // For what's built later (gate/growing.js): a pine, a bush, wherever one could take root.
  group.userData.root = (kind, n, x, y, z, s, turn, lean) => stand(kinds[kind][n % kinds[kind].length], x, z, s, turn, y, lean, true);
  // The old tree on the white boat, always in blossom.
  group.userData.plantBlossom = at => { stand(kinds.blossom[0], at.x, at.z, 1.3, 0.7, at.y - 0.05); group.userData.choose({ x: 0, y: 2, z: 0 }, 1); }; // (and its paints with the rest)
  group.userData.trees = trees; group.userData.trunks = solidsHere; return group;
}

// Rocks along the water's edge.
export function boulders(level) {
  const near = pile(level === "low" ? 2 : 4, 1), plain = pile(1, 5); near.castShadow = false; plain.material = near.material; plain.customDepthMaterial = near.material.shadow; const all = new THREE.Group(); all.add(near, plain); all.name = "boulders"; all.userData.at = near.userData.at; return all;
}
function pile(fine, layer) {
  const r = rng(77), pos = [], nor = [], idx = []; const base = new THREE.IcosahedronGeometry(1, fine), merged = new Map(), bp = base.attributes.position, verts = [], ix = [];
  for (let i = 0; i < bp.count; i++) { const k = [bp.getX(i), bp.getY(i), bp.getZ(i)].map(v => v.toFixed(4)).join(); if (!merged.has(k)) { merged.set(k, verts.length); verts.push(V(bp.getX(i), bp.getY(i), bp.getZ(i))); } ix.push(merged.get(k)); }
  const where = [], add = (x, z, s) => {
    if (bare(x, z)) { for (let i = 0; i < 28; i++) r(); return; } where.push([x, z, s]);
    const o = pos.length / 3, y = heightAt(x, z), cuts = Array.from({ length: 6 }, () => ({ n: V(r() - 0.5, r() * 0.7 - 0.1, r() - 0.5).normalize(), d: 0.62 + r() * 0.3 })), sx = 1 + r() * 0.7, sz = 0.8 + r() * 0.4, sy = 0.5 + r() * 0.3, t = r() * 6.28;
    const P = verts.map(v => { let l = 1; for (const c of cuts) { const k = v.dot(c.n); if (k > 0) l = Math.min(l, 1 / Math.pow((1 + Math.pow(k / c.d, 14)), 1 / 14)); } const q = v.clone().multiplyScalar(l); q.set(q.x * sx, q.y * sy, q.z * sz).multiplyScalar(s).applyAxisAngle(V(0, 1, 0), t); return q; });
    const N = P.map(() => V()); for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], n = P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a])); N[a].add(n); N[b].add(n); N[c].add(n); idx.push(o + a, o + b, o + c); }
    P.forEach((p, i) => { pos.push(p.x + x, p.y + y + s * 0.12, p.z + z); N[i].normalize(); nor.push(N[i].x, N[i].y, N[i].z); });
  };
  for (const [x, z, s] of [[7.4, 45.4, 0.7], [1.2, 45.2, 0.5], [-3.6, 44.2, 0.9], [59.6, 20.6, 0.8], [58.2, 23, 0.5], [60.8, 9.4, 0.7]]) add(x, z, s);
  for (let n = 0; n < 60;) { const a = r() * 6.283, q = 0.97 + r() ** 2 * 0.2, x = Math.cos(a) * shoreline(a) * q, z = Math.sin(a) * shoreline(a) * q, g = groundAt(x, z); if (g.shore < -2.2 || g.clear < 6 || g.path > 0.01) { if (r() < 0.02) n++; continue; } add(x, z, 0.3 + r() ** 3 * 2.0); n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, paint({
    vertex: "out vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
    fragment: GROUND + /* glsl */`
      in vec3 vP, vN;
      void main() { vec3 N = normalize(vN), st; Dab b = dabRound(vP, N, .22, st); vec3 P = vP + st; vec4 n = noise(P.xz * 1.3 + P.y * 2.);
        vec3 c = mix(vec3(.24, .42, .44), vec3(.40, .56, .46), n.r); c = mix(vec3(.72, .60, .38), c, smoothstep(.0, .7, N.y * .5 + n.b * .7)); c *= .84 + .30 * b.id; c = mix(c, vec3(.13, .19, .22), smoothstep(.06, .0, abs(n.g - .52)) * .35); c *= mix(1., .6, smoothstep(.10, .0, P.y - uLevel - n.r * .08));
        N = normalize(N + wob(b.id) * .4); float s = snowOn(N, P.xz, b.id) * step(uLevel + .05, P.y); c = mix(c, vec3(.88, .87, .88), s); c *= mix(1., .75, uWet * (1. - s));
        o = vec4(airOver(lit(c, P, N, 0., .55 + .45 * smoothstep(-.4, .6, N.y), sunAt(P, N) * cloudShade(P.xz)), vP, cameraPosition), 1); }`,
  })); m.castShadow = true; m.customDepthMaterial = m.material.shadow; m.frustumCulled = false; m.layers.set(layer); m.userData.at = where; return m;
}
