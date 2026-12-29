// What the small things are made with: the carpenter's Kit, and a few shapes it hasn't got. (Claude Opus 5.6.)
import * as THREE from "three";
import { Kit } from "../built.js";
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export class Bench extends Kit {
  // A sheet from at(s, t) in 0..1, smooth. round: s comes back to where it began; flat: a floor.
  grid(at, n, m, { col, kind = 1, open = 1, flip = false, round = false, flat = false } = {}) {
    const o = this.p.length / 3, e = 1e-3, F = (s, t) => { const q = at(s, t); return q.isVector3 ? q : this.w(...q); }; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const s = i / n, t = j / m, p = F(s, t), ds = F(round ? s + e : Math.min(1, s + e), t).sub(F(round ? s - e : Math.max(0, s - e), t)), dt = F(s, Math.min(1, t + e)).sub(F(s, Math.max(0, t - e))), thin = Math.min(ds.lengthSq(), dt.lengthSq()), N = ds.cross(dt); const pole = thin < 1e-14 /* by each way of it, and not by the area: a cord a few millimetres thick was all pole, and lit as if it lay flat */; if (pole) N.set(0, t > 0.5 ? 1 : -1, 0); N.normalize(); if (flat) N.set(0, 1, 0); else if (flip && !pole) N.negate();
      const c = typeof col === "function" ? col(s, t) : col; this.p.push(p.x, p.y, p.z); this.n.push(N.x, N.y, N.z); flat ? this.u.push(p.x, p.z) : this.u.push(s * 0.6, t * 0.6); this.c.push(...c); this.m.push(kind, open); }
    if (!flat) this.measured(o, n, m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + n + 1; flip ? this.i.push(a, b, a + 1, a + 1, b, b + 1) : this.i.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // A sheet's paint is laid as if it were 0.6 m each way, which suits small things. Where that would pull the strokes out, they'd take their light and shadow from beside
  // the thing, and it would swarm with dots as one walked by: so there it's laid by the metre, and along the longer way (finer on what's under 0.6 m).
  measured(o, n, m) {
    const at = (i, j) => (o + j * (n + 1) + i) * 3, d = (a, b) => Math.hypot(this.p[a] - this.p[b], this.p[a + 1] - this.p[b + 1], this.p[a + 2] - this.p[b + 2]), longest = (rows, steps, f) => { let best = [0]; for (let r = 0; r <= rows; r++) { const l = [0]; for (let k = 1; k <= steps; k++) l.push(l[k - 1] + f(k, r)); if (l[steps] > best.at(-1)) best = l; } return best; };
    const S = longest(m, n, (i, j) => d(at(i, j), at(i - 1, j))), T = longest(n, m, (j, i) => d(at(i, j), at(i, j - 1))), out = (L, k) => L.some((v, i) => i && (v - L[i - 1]) * k / 0.6 > 2.5); if (!out(S, n) && !out(T, m)) return;
    const a = S.at(-1), b = T.at(-1), k = Math.max(1, 0.6 / Math.max(a, b)); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const q = (o + j * (n + 1) + i) * 2; [this.u[q], this.u[q + 1]] = b > a ? [T[j] * k, S[i] * k] : [S[i] * k, T[j] * k]; }
  }
  // Turned on a lathe about (x, z): line [[radius, height]..] from the bottom up.
  turned([x, y, z], line, sides, opt) { const n = line.length - 1, at = t => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; }; this.grid((s, t) => { const [r, h] = at(t); return [x + Math.cos(s * TAU) * r, y + h, z + Math.sin(s * TAU) * r]; }, sides, n * (opt.fine ?? 1), { ...opt, round: true, flip: !opt.flip }); }
  ball([x, y, z], [a, b, c], sides, rings, opt) { this.grid((s, t) => { const q = Math.sin(t * Math.PI), h = -Math.cos(t * Math.PI); return [x + Math.cos(s * TAU) * a * q, y + h * b, z + Math.sin(s * TAU) * c * q]; }, sides, rings, { ...opt, round: true, flip: true }); }
  // A cord through points, r thick.
  cord(points, r, col, { n = 14, sides = 5, kind = 4, closed = false } = {}) { const c = new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : this.w(...p)), closed, "centripetal"), f = c.computeFrenetFrames(n, closed), P = c.getSpacedPoints(n); this.grid((s, t) => { const u = Math.min(1, Math.max(0, t)) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i, a = s * TAU, R = typeof r === "function" ? r(t) : r; return P[i].clone().lerp(P[i + 1], k).addScaledVector(f.normals[i].clone().lerp(f.normals[i + 1], k).normalize(), Math.cos(a) * R).addScaledVector(f.binormals[i].clone().lerp(f.binormals[i + 1], k).normalize(), Math.sin(a) * R); }, sides, n, { col, kind, round: true }); }
}
