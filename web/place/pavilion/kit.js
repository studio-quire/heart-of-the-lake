// A joiner's bench: puts boxes, prisms, turned things and curved sheets into one list of vertices, small enough to
// make on a phone as the page opens. No three and no document, so the light can be baked in node. (Claude Opus 5.6.)
//
// Every vertex: position, normal, uv (metres along and across the grain, or a place in the painted sheet), colour,
// and `m`: kind (see KIND), rim (distance in from a painted edge, 2.55 mm steps... 0 means "on the edge"), sway, seed.
export const KIND = { wood: 0, sheet: 1, planks: 2, clay: 3, tile: 4, silk: 5, flame: 6, cloth: 7, glaze: 8, gilt: 9, bare: 10, stone: 11, gourd: 12, scale: 13, inlay: 14, glow: 15, door: 16, paving: 17, leafgold: 18 };
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const NORIM = 255;
export class Kit {
  // detail: 2 everything, 1 for small machines (fewer sides, the finest pieces left out), 0 the plain twin that only the
  // water's mirror and the shadow maps see.
  constructor(seed = 1, detail = 2) {
    this.detail = detail; this.r = rng(seed); this.n = 0; this.cap = 1 << 14; this.P = new Float32Array(this.cap * 3); this.N = new Int8Array(this.cap * 4); this.U = new Float32Array(this.cap * 2); this.C = new Uint8Array(this.cap * 4); this.M = new Uint8Array(this.cap * 4);
    this.I = new Uint32Array(1 << 16); this.ni = 0; this.at0(); this.parts = {}; this.mark = [];
  }
  grow() { const g = a => { const b = new a.constructor(a.length * 2); b.set(a); return b; }; this.P = g(this.P); this.N = g(this.N); this.U = g(this.U); this.C = g(this.C); this.M = g(this.M); this.cap *= 2; }
  // The frame everything is put down in: origin and three axes (x, y, z), any of which may be flipped.
  at(o, x = [1, 0, 0], y = [0, 1, 0], z = cross(x, y)) { this.o = o; this.x = x; this.y = y; this.z = z; this.flip = dot(cross(x, y), z) < 0; return this; }
  at0() { return this.at([0, 0, 0]); }
  turned(o, a, mirror = 1) { const c = Math.cos(a), s = Math.sin(a); return this.at(o, [c, 0, -s], [0, 1, 0], [s * mirror, 0, c * mirror]); }           // like three's rotation.y
  // Start a chunk, so parts of the place can be drawn (and left out) on their own.
  chunk(name) { this.mark.push({ name, start: this.ni }); }
  vert(p, n, u, v, c, kind, rim = NORIM, sway = 0, seed = 0) {
    if (this.n >= this.cap) this.grow(); const { o, x, y, z } = this, i = this.n++, j = i * 3, k = i * 4;
    for (let a = 0; a < 3; a++) { this.P[j + a] = o[a] + x[a] * p[0] + y[a] * p[1] + z[a] * p[2]; this.N[k + a] = Math.round(clamp(x[a] * n[0] + y[a] * n[1] + z[a] * n[2], -1, 1) * 127); this.C[k + a] = Math.round(Math.sqrt(clamp(c[a])) * 255); }
    this.U[i * 2] = u; this.U[i * 2 + 1] = v; this.M[k] = kind; this.M[k + 1] = rim; this.M[k + 2] = sway; this.M[k + 3] = seed; return i;
  }
  tri(a, b, c) { if (this.ni + 3 > this.I.length) { const b2 = new Uint32Array(this.I.length * 2); b2.set(this.I); this.I = b2; } if (this.flip) { const t = b; b = c; c = t; } this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c; }
  shade(o) { const f = 1 + (this.r() - 0.5) * (o.vary ?? 0.10); return (o.col ?? [.5, .5, .5]).map(c => c * f); }
  // A flat four-sided face, counter-clockwise from the front; `cut` splits it along a-b so baked light has somewhere to sit.
  quad(a, b, c, d, o = {}) {
    const n = unit(cross(sub(b, a), sub(d, a))), L = len(sub(b, a)), W = len(sub(d, a)), col = o.raw ? o.col : this.shade(o), seed = o.seed ?? this.r() * 255 | 0, k = KIND[o.kind ?? "wood"], cut = (o.cut ?? 1.3) * [6, 1.7, 1][this.detail], cu = Math.max(1, Math.round(L / cut)), cv = Math.max(1, Math.round(W / cut));
    const [u0, v0, u1, v1] = o.uv ?? (() => { const u = this.r() * 40, v = this.r() * 40; return [u, v, u + L, v + W]; })(), base = this.n;
    for (let j = 0; j <= cv; j++) for (let i = 0; i <= cu; i++) { const s = i / cu, t = j / cv, p = [0, 1, 2].map(q => mix(mix(a[q], b[q], s), mix(d[q], c[q], s), t)); this.vert(p, n, mix(u0, u1, s), mix(v0, v1, t), col, k, o.rim ?? NORIM, 0, seed); }
    for (let j = 0; j < cv; j++) for (let i = 0; i < cu; i++) { const q = base + j * (cu + 1) + i, r = q + cu + 1; this.tri(q, q + 1, r + 1); this.tri(q, r + 1, r); }
  }
  // A convex outline [[a, b]..] (counter-clockwise seen from +n), carried from one end to the other. ends: 0 none, 1 near, 2 far, 3 both.
  // The outline's axes are s and t; n runs from A to B, and s x t = n.
  prism(A, B, s, t, outline, o = {}) {
    const n = unit(sub(B, A)), L = len(sub(B, A)), k = KIND[o.kind ?? "wood"], seed = o.seed ?? this.r() * 255 | 0, col = this.shade(o), u0 = this.r() * 40, cuts = Math.max(1, Math.round(L / ((o.cut ?? 1.3) * [9, 1.7, 1][this.detail]))), N = outline.length, ends = o.ends ?? 3; let v0 = this.r() * 40;
    const pt = (O, q) => [0, 1, 2].map(i => O[i] + s[i] * q[0] + t[i] * q[1]), skip = o.skip ?? [];
    for (let i = 0; i < N; i++) {
      const p = outline[i], q = outline[(i + 1) % N], w = Math.hypot(q[0] - p[0], q[1] - p[1]); if (w < 1e-6) continue; const e = [(q[1] - p[1]) / w, -(q[0] - p[0]) / w], nn = [0, 1, 2].map(j => s[j] * e[0] + t[j] * e[1]);
      if (skip.includes(i)) { v0 += w; continue; }
      const f = o.face?.[i], base = this.n, uv = f?.uv, c = f?.col ?? col, kk = f ? KIND[f.kind ?? "wood"] : k;
      for (let j = 0; j <= cuts; j++) { const g = j / cuts, O = add(A, n, L * g); if (uv) { this.vert(pt(O, p), nn, mix(uv[0], uv[2], g), uv[1], c, kk, NORIM, 0, seed); this.vert(pt(O, q), nn, mix(uv[0], uv[2], g), uv[3], c, kk, NORIM, 0, seed); } else { this.vert(pt(O, p), nn, u0 + L * g, v0, c, kk, NORIM, 0, seed); this.vert(pt(O, q), nn, u0 + L * g, v0 + w, c, kk, NORIM, 0, seed); } }
      for (let j = 0; j < cuts; j++) { const a = base + j * 2; this.tri(a, a + 1, a + 2); this.tri(a + 2, a + 1, a + 3); } v0 += w;
    }
    const cx = o.hub?.[0] ?? outline.reduce((a, p) => a + p[0], 0) / N, cy = o.hub?.[1] ?? outline.reduce((a, p) => a + p[1], 0) / N, rim = o.rims ? Math.min(200, Math.round(o.rims * 1000)) : NORIM;
    for (const [on, O, d] of [[ends & 1, A, -1], [ends & 2, B, 1]]) { if (!on) continue; const nn = n.map(v => v * d), c = this.vert(pt(O, [cx, cy]), nn, u0 + cx, v0 + cy, o.endCol ?? col, k, rim, 0, seed), base = this.n; for (const p of outline) this.vert(pt(O, p), nn, u0 + p[0], v0 + p[1], o.endCol ?? col, k, o.rims ? 0 : NORIM, 0, seed); for (let i = 0; i < N; i++) { const p = base + i, q = base + (i + 1) % N; d > 0 ? this.tri(c, p, q) : this.tri(c, q, p); } }
  }
  // A squared timber from A to B: w across, h along `up`. ch takes the corners off.
  beam(A, B, w, h, o = {}) {
    const n = unit(sub(B, A)); let up = o.up ?? (Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]); up = unit(add(up, n, -dot(up, n))); const s = cross(up, n), a = w / 2, b = h / 2, big = Math.max(w, h), d = this.detail, c = d === 2 || (d === 1 && big > 0.12) ? o.ch ?? 0 : 0; if (!o.keep && big < [0.05, 0.016, 0][d]) return; if (d === 0 && big < 0.13) o = { ...o, ends: 0 };
    const q = c ? [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]] : [[-a, -b], [a, -b], [a, b], [-a, b]];
    this.prism(A, B, s, up, q, o);                                                  // without ch the faces are 0 under, 1 right, 2 top, 3 left
  }
  box(c, w, h, d, o = {}) { this.beam([c[0], c[1], c[2] - d / 2], [c[0], c[1], c[2] + d / 2], w, h, o); }                   // w along x, h along y, d along z, which is the way the grain runs
  // Turned on a lathe: outline [[radius, y]..] from the bottom up, about an axis through c.
  turned_(c, line, sides, o = {}) {
    const d = this.detail, most = Math.max(...line.map(p => p[0])); if (d < 2) { if (!o.keep && most < [0.08, 0.03][d]) return; sides = Math.max(5, Math.round(sides * [0.36, 0.62][d])); }
    const k = KIND[o.kind ?? "wood"], col = this.shade(o), seed = o.seed ?? this.r() * 255 | 0, u0 = o.u0 ?? this.r() * 40, base = this.n; let v = o.uvSheet ? 0 : this.r() * 40; const total = line.reduce((s, p, i) => i ? s + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0, 0);
    const rings = []; line.forEach((p, i) => { const a = line[i - 1], b = line[i + 1], n1 = a && [p[1] - a[1], a[0] - p[0]], n2 = b && [b[1] - p[1], p[0] - b[0]], un = q => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l]; }; const A = n1 && un(n1), B = n2 && un(n2); if (i) v += Math.hypot(p[0] - a[0], p[1] - a[1]); const c2 = o.cols?.[i]; if (A && B && A[0] * B[0] + A[1] * B[1] < (o.crease ?? 0.8)) rings.push([p, A, v, c2, true], [p, B, v, o.cols?.[i + 1] ?? c2]); else rings.push([p, un([(A?.[0] ?? 0) + (B?.[0] ?? 0), (A?.[1] ?? 0) + (B?.[1] ?? 0)]), v, c2]); });
    for (const [p, n, v2, c2] of rings) for (let i = 0; i <= sides; i++) { const w = i / sides * Math.PI * 2, C = Math.cos(w), S = Math.sin(w); this.vert([c[0] + C * p[0], c[1] + p[1], c[2] + S * p[0]], [C * n[0], n[1], S * n[0]], o.uvSheet ? mix(o.uvSheet[0], o.uvSheet[2], i / sides * (o.repeat ?? 1)) : o.around ? i / sides : v2 + u0, o.uvSheet ? mix(o.uvSheet[1], o.uvSheet[3], v2 / total) : o.around ? (v2 - v + total) / total : i / sides * 6.2832 * (o.rad ?? line[0][0]), c2 ?? col, k, NORIM, 0, seed); }
    for (let j = 0; j < rings.length - 1; j++) { if (rings[j][4]) continue; for (let i = 0; i < sides; i++) { const a = base + j * (sides + 1) + i, b = a + sides + 1; this.tri(a, b, a + 1); this.tri(a + 1, b, b + 1); } }
  }
  // A sheet from a function of (s, t) in 0..1; smooth normals. uv(s, t), sway(s, t) 0..1. Front is where ds x dt points.
  sheet(f, ns, nt, o = {}) {
    if (this.detail < 2) { const m = [0.4, 0.65][this.detail]; ns = Math.max(1, Math.round(ns * m)); nt = Math.max(1, Math.round(nt * m)); }
    const col = this.shade(o), k = KIND[o.kind ?? "wood"], seed = o.seed ?? this.r() * 255 | 0, base = this.n, e = 1e-3, u0 = this.r() * 40, faces = o.both ? 2 : 1;
    for (let side = 0; side < faces; side++) { const b0 = this.n;
      for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) { const s = i / ns, t = j / nt, p = f(s, t), ds = sub(f(Math.min(1, s + e), t), f(Math.max(0, s - e), t)), dt = sub(f(s, Math.min(1, t + e)), f(s, Math.max(0, t - e))); let n = o.n ?? unit(cross(ds, dt)); if (side) n = n.map(v => -v); const [u, v] = o.uv ? o.uv(s, t, p) : [u0 + p[0], p[2]]; this.vert(p, n, u, v, o.colAt ? o.colAt(s, t) : col, k, NORIM, o.sway ? Math.round(clamp(o.sway(s, t)) * 255) : 0, seed); }
      for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = b0 + j * (ns + 1) + i, b = a + ns + 1; if (side) { this.tri(a, b, a + 1); this.tri(a + 1, b, b + 1); } else { this.tri(a, a + 1, b); this.tri(a + 1, b + 1, b); } } }
  }
  // A tube along a line of points, its half-width and half-height given at each; `wide` is the way width is measured.
  tube(points, w, h, sides, o = {}) {
    { const d = this.detail, most = Math.max(...[w, h].flat()); if (d < 2) { if (!o.keep && most < [0.04, 0.016][d]) return; sides = Math.max(4, Math.round(sides * [0.4, 0.65][d])); if (points.length > 6) { const keep = points.map((_, i) => i === points.length - 1 || i % (d ? 2 : 3) === 0), f = a => Array.isArray(a) ? a.filter((_, i) => keep[i]) : a; w = f(w); h = f(h); points = f(points); } } }
    const k = KIND[o.kind ?? "wood"], col = this.shade(o), seed = o.seed ?? this.r() * 255 | 0, n = points.length, base = this.n, wide = o.wide ?? [0, 0, 1]; let v = this.r() * 40;
    for (let i = 0; i < n; i++) { const p = points[i], d = unit(sub(points[Math.min(n - 1, i + 1)], points[Math.max(0, i - 1)])), s = unit(add(wide, d, -dot(wide, d))), t = cross(d, s), W = Array.isArray(w) ? w[i] : w, H = Array.isArray(h) ? h[i] : h; if (i) v += len(sub(p, points[i - 1])); for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2, c = Math.cos(a), e = Math.sin(a), nn = unit([0, 1, 2].map(q => s[q] * c * H + t[q] * e * W)); this.vert([0, 1, 2].map(q => p[q] + s[q] * c * W + t[q] * e * H), nn, v, j / sides * (W + H) * 3.14, col, k, NORIM, 0, seed); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, b = a + sides + 1; this.tri(a, a + 1, b); this.tri(a + 1, b + 1, b); }
    for (const [i, d] of [[0, -1], [n - 1, 1]]) { if (o.open) break; const p = points[i], q = unit(sub(points[Math.min(n - 1, i + 1)], points[Math.max(0, i - 1)])).map(x => x * d), c = this.vert(p, q, v, 0, col, k, NORIM, 0, seed), e = this.n; for (let j = 0; j <= sides; j++) { const m = (base + i * (sides + 1) + j) * 3; const g = this.n++; if (g >= this.cap) { this.n--; this.grow(); this.n++; } for (let x = 0; x < 3; x++) this.P[g * 3 + x] = this.P[m + x]; for (let x = 0; x < 4; x++) { this.N[g * 4 + x] = this.N[c * 4 + x]; this.C[g * 4 + x] = this.C[c * 4 + x]; this.M[g * 4 + x] = this.M[c * 4 + x]; } this.U[g * 2] = v; this.U[g * 2 + 1] = 0; } for (let j = 0; j < sides; j++) d > 0 ? this.tri(c, e + j, e + j + 1) : this.tri(c, e + j + 1, e + j); }
  }
  // A bar following a line of points, square, w wide and h high, upright.
  rail(points, w, h, o = {}) { const P = points; for (let i = 0; i < P.length - 1; i++) this.beam(P[i], P[i + 1], w, h, { ...o, ends: (i === 0 ? 1 : 0) | (i === P.length - 2 ? 2 : 0) }); }
  // Keep what `make` builds as a part, to be put down many times: far quicker than building it again.
  part(name, make) { const k = new Kit(this.r() * 1e9 | 0, this.detail); make(k); this.parts[name] = k; return k; }
  put(name, o, a = 0, mirror = 1, vary = 0.08, axes) {
    const k = this.parts[name], base = this.n; axes ? this.at(o, ...axes) : this.turned(o, a, mirror); const f = 1 + (this.r() - 0.5) * vary, seed = this.r() * 255 | 0, { x, y, z } = this; while (this.n + k.n > this.cap) this.grow();
    for (let i = 0; i < k.n; i++) { const p = k.P, n = k.N, j = i * 3, q = i * 4, w = base + i; for (let c = 0; c < 3; c++) { this.P[w * 3 + c] = o[c] + x[c] * p[j] + y[c] * p[j + 1] + z[c] * p[j + 2]; this.N[w * 4 + c] = clamp(Math.round(x[c] * n[q] + y[c] * n[q + 1] + z[c] * n[q + 2]), -127, 127); this.C[w * 4 + c] = Math.min(255, k.C[q + c] * Math.sqrt(f)); } this.U[w * 2] = k.U[i * 2] + (k.M[q] === 0 ? seed * 0.13 : 0); this.U[w * 2 + 1] = k.U[i * 2 + 1]; this.M[w * 4] = k.M[q]; this.M[w * 4 + 1] = k.M[q + 1]; this.M[w * 4 + 2] = k.M[q + 2]; this.M[w * 4 + 3] = (k.M[q + 3] + seed) & 255; }
    this.n = base + k.n; for (let i = 0; i < k.ni; i += 3) this.tri(base + k.I[i], base + k.I[i + 1], base + k.I[i + 2]); this.at0();
  }
  done() { const m = this.mark; m.forEach((c, i) => { c.count = (m[i + 1]?.start ?? this.ni) - c.start; }); return { n: this.n, P: this.P.subarray(0, this.n * 3), N: this.N.subarray(0, this.n * 4), U: this.U.subarray(0, this.n * 2), C: this.C.subarray(0, this.n * 4), M: this.M.subarray(0, this.n * 4), I: this.I.subarray(0, this.ni), chunks: m }; }
}
