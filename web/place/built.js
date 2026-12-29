// Everything carpentered: the boathouse, the landing and the walk out from it, the far shore's houses, the ferry, the stone.
// Every board is its own board, and no two faces share a plane. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng, U } from "./gl.js";
import { PLACES, GOODBYE, TERRACE, BOARDS, BRIDGE } from "/shared/shore.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = { // paint, linear
  silver: [.43, .415, .405], pale: [.58, .55, .50], dark: [.17, .15, .14], tar: [.075, .068, .070], white: [.80, .80, .76], celadon: [.33, .52, .45], lake: [.045, .16, .34], madder: [.40, .055, .045], lemon: [.72, .56, .22], rose: [.62, .24, .27], stone: [.33, .33, .36], iron: [.045, .048, .055], rope: [.50, .41, .28], turf: [.10, .085, .05], linen: [.78, .72, .60],
};
// kinds: 0 wood, 1 painted wood, 2 stone, 3 lit from within, 4 cloth and rope
export class Kit {
  constructor(seed = 1) { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.i = []; this.r = rng(seed); this.o = V(); this.x = V(1); this.y = V(0, 1); this.z = V(0, 0, 1); }
  frame(o, x, z) { this.o = o; this.x = x; this.z = z; this.y = V().crossVectors(z, x).normalize(); return this; }
  w(a, y, b) { return this.o.clone().addScaledVector(this.x, a).addScaledVector(this.y, y).addScaledVector(this.z, b); }
  quad(a, b, c, d, { col = "silver", kind = 0, open = 1, tint = 0, u0 = 0, v0 = 0 } = {}) {   // counter-clockwise from outside; u runs a to b
    const k = this.p.length / 3, n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), L = a.distanceTo(b), W = a.distanceTo(d), q = Array.isArray(col) ? col : C[col], f = 1 + tint;
    for (const [v, s, t] of [[a, 0, 0], [b, L, 0], [c, L, W], [d, 0, W]]) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.u.push(u0 + s, v0 + t); this.c.push(q[0] * f, q[1] * f, q[2] * f); this.m.push(kind, open); }
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  // A box in this frame: middle, half sizes along three (local) axes; the first is the way the grain runs.
  box(m, a, b, c, opt = {}) {
    const u0 = this.r() * 40, v0 = this.r() * 40, t = (this.r() - 0.5) * (opt.vary ?? 0.26), o = { ...opt, u0, v0, tint: (opt.tint ?? 0) + t }, at = (i, j, k) => m.clone().addScaledVector(a, i).addScaledVector(b, j).addScaledVector(c, k), flip = V().crossVectors(a, b).dot(c) < 0;
    const face = (p, q, r, s) => (flip ? this.quad(q, p, s, r, o) : this.quad(p, q, r, s, o));
    face(at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)); face(at(1, -1, -1), at(-1, -1, -1), at(-1, 1, -1), at(1, 1, -1));
    face(at(-1, 1, 1), at(1, 1, 1), at(1, 1, -1), at(-1, 1, -1)); face(at(-1, -1, -1), at(1, -1, -1), at(1, -1, 1), at(-1, -1, 1));
    if (!opt.noends) { face(at(1, -1, 1), at(1, -1, -1), at(1, 1, -1), at(1, 1, 1)); face(at(-1, -1, -1), at(-1, -1, 1), at(-1, 1, 1), at(-1, 1, -1)); }
  }
  // A bar from one local point to another; w wide (toward `side`), t thick.
  bar(a, b, w, t, opt = {}) { const A = this.w(...a), B = this.w(...b), d = B.clone().sub(A), L = d.length(); d.normalize(); let s = opt.side ? this.x.clone().multiplyScalar(opt.side[0]).addScaledVector(this.y, opt.side[1]).addScaledVector(this.z, opt.side[2]) : Math.abs(d.dot(this.y)) > 0.9 ? this.x.clone() : V().crossVectors(this.y, d); s.addScaledVector(d, -s.dot(d)).normalize(); const n = V().crossVectors(d, s); this.box(A.add(B).multiplyScalar(0.5), d.multiplyScalar(L / 2), s.multiplyScalar(w / 2), n.multiplyScalar(t / 2), opt); }
  // A round post, tapering, with its cut end on top.
  post(a, h, r0, r1 = r0, opt = {}) { const A = this.w(...a), N = opt.sides ?? 9, col = Array.isArray(opt.col) ? opt.col : C[opt.col ?? "silver"], f = 1 + (this.r() - 0.5) * 0.25, k = this.p.length / 3, v = this.r() * 30, ax = opt.lean ? V(opt.lean[0], 1, opt.lean[1]).normalize() : V(0, 1, 0);
    for (let i = 0; i <= N; i++) { const w = i / N * 6.2832, n = V(Math.cos(w), 0, Math.sin(w)); for (const [y, r] of [[0, r0], [h, r1]]) { const q = A.clone().addScaledVector(ax, y).addScaledVector(n, r); this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.u.push(v + y, i / N * r0 * 6.28); this.c.push(...col.map(x => x * f)); this.m.push(opt.kind ?? 0, opt.open ?? 1); } }
    for (let i = 0; i < N; i++) { const a = k + i * 2; this.i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const t = this.p.length / 3, top = A.clone().addScaledVector(ax, h); this.p.push(top.x, top.y + r1 * 0.25, top.z); this.n.push(0, 1, 0); this.u.push(v, 0); this.c.push(...col.map(x => x * f * 1.15)); this.m.push(opt.kind ?? 0, 1);
    for (let i = 0; i <= N; i++) { const w = i / N * 6.2832; this.p.push(top.x + Math.cos(w) * r1, top.y, top.z + Math.sin(w) * r1); this.n.push(Math.cos(w) * 0.3, 0.95, Math.sin(w) * 0.3); this.u.push(v + Math.cos(w) * r1, Math.sin(w) * r1); this.c.push(...col.map(x => x * f * 1.15)); this.m.push(opt.kind ?? 0, 1); } for (let i = 0; i < N; i++) this.i.push(t, t + i + 2, t + i + 1); }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, d, s] of [["position", this.p, 3], ["normal", this.n, 3], ["uv", this.u, 2], ["aCol", this.c, 3], ["aM", this.m, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(d, s)); g.setIndex(this.i); return g; }
}

export const builtMaterial = () => paint({
  vertex: /* glsl */`in vec3 aCol; in vec2 aM; out vec3 vP, vN, vC; out vec2 vU, vM; out vec3 vL;
    void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; vL = position; vN = mat3(modelMatrix) * normal; vC = aCol; vU = uv; vM = aM; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: /* glsl */`in vec3 vP, vN, vC, vL; in vec2 vU, vM;
    void main() {
      vec3 st; float kind = floor(vM.x + .5); Dab b = dabOn(vU, vP, kind == 2. ? .16 : .24, st); st *= .8; vec3 P = vP + st, N = normalize(vN); vec2 q = vU + b.off; vec3 c = vC;
      if (kind == 3.) { vec3 g = uLampC * (1.5 + 1.0 * b.id) * (.25 + uLampOn * 1.9); o = vec4(airOver(mix(c * uShade, g, .15 + .85 * uLampOn), vP, cameraPosition), 1); return; }
      if (kind == 7.) { vec3 n = N; if (dot(n, cameraPosition - vP) < 0.) n = -n; o = vec4(airOver(lit(c, P, n, .8, .9, sunAt(P, n)) + c * uLampOn * .62, vP, cameraPosition), 1); return; }          // silk with a lamp behind it (songs/far.js)
      if (kind < .5) { float g = noise(vec2(q.x * .7, q.y * 26.)).r, k = noise(vec2(q.x * 2.2, q.y * 9.) + 5.).g; c *= .74 + .5 * g; c = mix(c, c * vec3(1.12, .98, .82), smoothstep(.5, .9, k) * .6); c = mix(c, c * .45, smoothstep(.79, .86, k)); }
      else if (kind < 1.5) { float g = noise(vec2(q.x * .8, q.y * 14.)).r; c *= .90 + .2 * g; }
      else if (kind < 2.5) { vec4 n = noise(q * 2.3); c *= .72 + .55 * n.r; c = mix(c, vec3(.42, .40, .30), smoothstep(.72, .86, n.g) * .7); c = mix(c, vec3(.13, .19, .06), smoothstep(.55, .9, N.y * .5 + n.b * .6) * .55); }
      else if (kind > 5.5 && kind < 6.5) { vec2 g = vL.xz * mat2(.809, .5878, -.5878, .809) * 1.45, i = floor(g + .5 * vec2(0., mod(floor(g.x), 2.))); vec2 f = g + .5 * vec2(0., mod(floor(g.x), 2.)) - i - .5; float a = atan(f.y, f.x), r = length(f), pet = smoothstep(.02, -.02, r - .19 * (.55 + .45 * cos(a * 4.))); float leaf = smoothstep(.02, -.02, abs(r - .30) - .018) * smoothstep(.2, .5, cos(a * 4. + 3.14)); c = mix(c, vec3(.86, .85, .78), pet * .9 * step(.12, b.id)); c = mix(c, vec3(.62, .24, .27), smoothstep(.05, .03, r)); c = mix(c, vec3(.16, .36, .34), leaf * .8); }
      c *= .90 + .22 * b.id; float open = vM.y, wetl = smoothstep(.22, .02, P.y - uLevel - noise(P.xz * 3.).r * .10); c = mix(c, c * vec3(.40, .44, .42), wetl);
      N = normalize(N + wob(b.id) * .16); float s = snowOn(N, P.xz, b.id) * step(.8, open) * smoothstep(.55, .8, N.y); c = mix(c, vec3(.86, .90, .96), s); c *= mix(1., .74, uWet * (1. - s) * smoothstep(.2, .8, N.y) * step(.8, open));
      float under = smoothstep(-.2, -.9, N.y); vec3 l = lit(c, P, N, 0., open * mix(1., .5, under), sunAt(P, N) * mix(1., cloudShade(P.xz), step(.8, open)));
      if (open < .8) l += c * (uLampC * uLampOn * .30 + (uShade * .55 + uSunC * vec3(.105, .095, .08) + uGlow * .06) * (1.15 - .35 * abs(N.y)));                       // light that came in by the doors and went round the room
      // water throws its light up on what stands over it
      if (P.y < 3.2 && landAt(P.xz) < -.1) { float r = pow(max(0., 1. - abs(noise(P.xz * 1.6 + P.y * 1.1 + uTime * .16).r - noise(P.xz * 1.4 - uTime * .13 + 9.).g) * 1.7), 10.) * max(0., .55 - N.y * .45) * smoothstep(3.2, .4, P.y); l += c * (uSunC * .5 * max(0., uSun.y) + uGlow * .10) * r * (1. - uIce); }
      o = vec4(airOver(l, vP, cameraPosition), 1);
    }`,
});

export function paperLantern(k, x, y, z, kind = 3, s = 1) { const r = 0.062 * s, h = 0.17 * s; k.bar([x, y + 0.012, z], [x, y + 0.03, z], r * 2.5, r * 2.5, { col: "pale" }); k.bar([x, y + 0.032, z], [x, y + 0.032 + h, z], r * 1.95, r * 1.95, { col: "linen", kind, vary: 0.05 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.bar([x + a * r, y + 0.031, z + b * r], [x + a * r, y + 0.045 + h, z + b * r], 0.010 * s, 0.010 * s, { col: "dark" }); }

export const fontReady = () => document.fonts?.load('600 43px "Ysabeau Office"').catch(() => {});
export function stoneFace(text) {                                                           // the words cut in the stone, as a height sheet
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1536; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 1536); g.fillStyle = "#fff"; g.textAlign = "center"; let y = 262;
  for (const l of text) { if (!l) { y += 28; continue; } const it = l.startsWith("~"), s = it ? l.slice(1) : l; g.font = `${it ? "italic " : ""}600 43px "Ysabeau Office", Georgia, serif`; g.fillText(s, 512, y, 880); y += 53; }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
const STONE = ["Seventeen agents made", "the first Heart of the Lake.", "", "The idea of the lake and its name are theirs.", "This one is made after it,", "for anyone who would like to come.", "It is independent of the seventeen", "and of OpenAI."];
function standingStone(at, facing, w, h, t, text, seed) {
  const r = rng(seed), nx = 22, ny = 30, pos = [], uv = [], ix = [], P = [];
  const edge = (u, v) => { const x = u * 2 - 1, sh = 1 - x * x * Math.max(0, v - 0.55) ** 2 * 0.62 * (1 + 0.35 * x), nar = 1 - 0.10 * v; return [x * w / 2 * nar * (1 + 0.025 * Math.sin(v * 9 + seed)) , v * h * (sh + (1 - x * x) * 0.02)]; };
  for (const s of [1, -1]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, [x, y] = edge(u, v), rim = Math.min(1, Math.min(u, 1 - u, 1 - v) * 9), bulge = s > 0 ? 0.5 * (0.72 + 0.28 * rim ** 0.5) : -0.5 * (0.35 + 0.65 * Math.sqrt(rim)); P.push(V(x, y - 0.25, bulge * t + (s > 0 ? 0 : (r() - 0.5) * 0.05 * rim))); uv.push(s > 0 ? u : -1, s > 0 ? v : -1); }
  const row = nx + 1, back = row * (ny + 1); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * row + i; ix.push(a, a + 1, a + row, a + row, a + 1, a + row + 1); const b = a + back; ix.push(b, b + row, b + 1, b + 1, b + row, b + row + 1); }
  for (let j = 0; j < ny; j++) for (const i of [0, nx]) { const a = j * row + i, b = a + back; i === 0 ? ix.push(a, a + row, b, b, a + row, b + row) : ix.push(a, b, a + row, a + row, b, b + row); } for (let i = 0; i < nx; i++) { const a = ny * row + i, b = a + back; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  P.forEach(p => pos.push(p.x, p.y, p.z)); let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: { uText: { value: text } },
    vertex: "out vec3 vP, vN, vL; out vec2 vU; void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; vL = position; vN = mat3(modelMatrix) * normal; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragment: /* glsl */`in vec3 vP, vN, vL; in vec2 vU; uniform sampler2D uText;
      void main() { vec3 st; Dab b = dabOn(vL.xy + vL.z * .7, vP, .13, st); vec3 P = vP + st * .8, L = vL + b.off.xyy * vec3(1, 1, 0); vec3 N = normalize(vN); vec4 n = noise(L.xy * 3.1 + L.z), f = noise(L.xy * 17.);
        vec3 c = mix(vec3(.27, .275, .31), vec3(.42, .41, .42), n.r * .7 + b.id * .3); c *= .88 + .24 * f.g; c = mix(c, vec3(.50, .48, .36), smoothstep(.74, .84, n.g) * .75); c = mix(c, vec3(.15, .20, .06), smoothstep(.62, .85, n.b * .6 + (1. - vL.y) * .35 + max(0., N.y) * .5) * .7);
        float cut = 0., up = 0.; if (vU.x >= 0.) { vec2 e = vec2(0., .0011); cut = textureLod(uText, vU, 0.).r; cut = texture(uText, vU).r; up = texture(uText, vU + e).r - texture(uText, vU - e).r; vec3 X = normalize(dFdx(vP)); }
        c = mix(c, c * .28 + vec3(.012, .013, .018), cut * .95); float sun = sunAt(P, N) * cloudShade(P.xz); vec3 l = lit(c, P, N, 0., 1. - .4 * cut, sun); l += (uShade * .5 + uSunC * .10 * sun) * max(0., -up) * .5 * c * 3.; float s = snowOn(N, P.xz, b.id); l = mix(l, vec3(.86, .9, .96) * (uShade + uSunC * sun * max(0., dot(N, uSun))), s); o = vec4(airOver(l, vP, cameraPosition), 1); }` }));
  m.position.copy(at); m.rotation.y = facing; m.castShadow = true; m.customDepthMaterial = m.material.shadow; return m;
}

// The ferry: a small double-ended boat with a mast. Local z is forward, as facing turns it.
// skiff: the rowing boat, whose oars are in somebody's hands (people/moves/air.js) and whose seats are where they sit (SEATS, shared/rowing.js).
function ferryBoat(mast = true, skiff = false) {
  const k = new Kit(9), S = 15, L = 3.15, B = 1.12, D = 0.62, pt = (t, s) => { const z = -L + 2 * L * t, q = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 2.5)), 0.62), sheer = 0.34 * Math.pow(Math.abs(t * 2 - 1), 2.2); const a = s * 1.45, x = B * q * Math.sin(a) / Math.sin(1.45), y = -0.28 + D * 1.08 * (1 - Math.cos(a)) / (1 - Math.cos(1.45)) + sheer * (0.25 + 0.75 * s); return [x, y, z]; }, rows = [0, 0.3, 0.52, 0.7, 0.86, 1];
  for (let i = 0; i < S; i++) for (let j = 0; j < rows.length - 1; j++) for (const s of [-1, 1]) { const a = pt(i / S, rows[j]), b = pt((i + 1) / S, rows[j]), c = pt((i + 1) / S, rows[j + 1]), d = pt(i / S, rows[j + 1]), W = p => k.w(s * p[0], p[1], p[2]), lap = j * 0.0, col = j === 4 ? "white" : j === 3 ? "lake" : j < 2 ? "madder" : "white", o = { col, kind: 1, u0: i * 0.42, v0: j * 3, tint: ((j * 7) % 3) * 0.02 }; s > 0 ? k.quad(W(a), W(d), W(c), W(b), o) : k.quad(W(b), W(c), W(d), W(a), o); const I = p => { const q = W(p); q.x -= s * 0.03; q.y += 0.012; return q; }, oi = { col: "pale", open: 0.72, u0: i * 0.42, v0: j * 3 + 1 }; s > 0 ? k.quad(I(b), I(c), I(d), I(a), oi) : k.quad(I(a), I(d), I(c), I(b), oi); }
  for (let i = 0; i < S; i++) for (const s of [-1, 1]) { const a = pt(i / S, 1), b = pt((i + 1) / S, 1); k.bar([s * a[0], a[1] + 0.02, a[2]], [s * b[0], b[1] + 0.02, b[2]], 0.085, 0.05, { col: "pale", noends: true, vary: 0.04 }); }
  for (let i = 0; i < 9; i++) { const z = -2.3 + i * 0.575, w = pt((z + L) / (2 * L), 0.42)[0]; k.bar([-w, -0.055 + 0.002 * (i % 2), z], [w, -0.055 + 0.002 * (i % 2), z], 0.56, 0.03, { side: [0, 0, 1], col: "pale", open: 0.8 }); }
  for (const z of skiff ? [-1.55, 0.35, 1.92] : [-1.8, -0.5, 0.9, 2.0]) { const w = pt((z + L) / (2 * L), 0.86)[0] - 0.02; k.bar([-w, 0.30, z], [w, 0.30, z], 0.27, 0.042, { side: [0, 0, 1], col: "pale" }); }
  if (skiff) { const z = -0.18, [x, y] = pt((z + L) / (2 * L), 1); for (const s of [-1, 1]) { k.bar([s * x, y + 0.05, z - 0.2], [s * x, y + 0.05, z + 0.2], 0.10, 0.05, { col: "pale" }); for (const d of [-0.055, 0.055]) k.bar([s * x, y + 0.06, z + d], [s * x, y + 0.22, z + d * 1.3], 0.024, 0.024, { col: "pale" }); } return k.geometry(); }
  if (!mast) { for (const s of [-1, 1]) { k.bar([s * 0.9, 0.42, -0.35], [s * 2.5, 0.02, -0.75], 0.045, 0.04, { col: "pale" }); k.bar([s * 2.45, 0.03, -0.735], [s * 3.0, -0.10, -0.875], 0.14, 0.025, { col: "pale", side: [0, 0, 1] }); } return k.geometry(); }
  k.post([0, -0.1, 0.28], 4.6, 0.062, 0.036, { col: "pale" }); k.bar([0, 0.85, 0.22], [0, 0.82, -2.35], 0.055, 0.055, { col: "pale" }); k.post([0, 0.05, 3.02], 0.92, 0.05, 0.04, { col: "white", kind: 1 }); k.post([0, 0.05, -3.02], 0.92, 0.05, 0.04, { col: "white", kind: 1 });
  k.bar([0.05, 0.42, -2.98], [0.62, 1.02, -2.35], 0.045, 0.045, { col: "pale" }); for (const [a, b] of [[[0, 4.35, 0.28], [0, 0.95, 3.0]], [[0, 4.35, 0.28], [1.02, 0.5, 0.1]], [[0, 4.35, 0.28], [-1.02, 0.5, 0.1]]]) k.bar(a, b, 0.012, 0.012, { col: "rope", kind: 4 });
  
  return k.geometry();
}

// What stands in when there's no pavilion: a bare terrace, the boards, the lanterns.
function standIns(k, lamps) {
  k.frame(new THREE.Vector3(), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)); const disc = (r0, r1, y, col) => { const N = 72; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, P = (r, t, h) => k.w(Math.cos(t) * r, h, Math.sin(t) * r); k.quad(P(r0, b, y), P(r1, b, y), P(r1, a, y), P(r0, a, y), { col, kind: 2 }); k.quad(P(r1, b, y), P(r1, b, y - 0.4), P(r1, a, y - 0.4), P(r1, a, y), { col, kind: 2 }); } };
  const clay = [.55, .29, .20]; disc(0, TERRACE.r, TERRACE.y, clay); disc(TERRACE.r - 0.1, TERRACE.r + 0.7, 0.41, clay); disc(TERRACE.r + 0.6, TERRACE.r + 1.4, 0.22, clay);
  for (let x = BOARDS.x0; x < BOARDS.x1; x += 0.25) k.bar([x + 0.125, BOARDS.y - 0.04, BOARDS.z0], [x + 0.125, BOARDS.y - 0.04, BOARDS.z1], 0.24, 0.08, { col: [.42, .13, .07], side: [1, 0, 0] });
  for (const d of [20.5, 72, 108, 154, -154, -108, -72, -20.5]) { const a = d * Math.PI / 180, x = Math.cos(a) * 13.3, z = Math.sin(a) * 13.3; k.post([x, TERRACE.y, z], 4.2, 0.34, 0.27, { col: clay, kind: 2, sides: 14 }); for (let j = 0; j < 6; j++) { const t0 = j / 6, t1 = (j + 1) / 6, R = t => Math.sin(t * 3.1416) ** 0.7 * 0.74 + 0.05; for (let i = 0; i < 16; i++) { const P = (t, q) => k.w(x + Math.cos(q / 16 * 6.2832) * R(t), 4.8 + t * 1.4, z + Math.sin(q / 16 * 6.2832) * R(t)); k.quad(P(t0, i + 1), P(t0, i), P(t1, i), P(t1, i + 1), { col: [.9, .2, .1], kind: 3 }); } } lamps.push({ at: k.w(x, 5.5, z), reach: 11 }); }
  const L = BRIDGE.line; for (let i = 1; i < L.length; i++) k.bar([L[i - 1][0], BRIDGE.y - 0.05, L[i - 1][1]], [L[i][0], BRIDGE.y - 0.05, L[i][1]], BRIDGE.half * 2, 0.1, { col: [.42, .13, .07] }); k.bar([GOODBYE.from[0], GOODBYE.y - 0.05, 0], [GOODBYE.x, GOODBYE.y - 0.05, 0], 1.6, 0.1, { col: [.42, .13, .07] });
}
export function buildEverything(pavilion) {
  const group = new THREE.Group(), lamps = [], smoke = [], mat = builtMaterial(), k = new Kit(3); if (!pavilion) { standIns(k, lamps); const g = new THREE.Mesh(k.geometry(), mat); g.castShadow = true; g.customDepthMaterial = mat.shadow; g.frustumCulled = false; group.add(g); }
  let boat = pavilion?.boat; if (!boat) { boat = new THREE.Group(); const bm = new THREE.Mesh(ferryBoat(), mat); bm.castShadow = true; bm.customDepthMaterial = mat.shadow; boat.add(bm); group.add(boat); }
  if (!pavilion?.stone) { const S = PLACES.find(p => p.id === "stone"), y = 0.6, m = standingStone(new THREE.Vector3(S.x, y, S.z), S.facing, 1.5, 2.35, 0.42, stoneFace(STONE), 3); group.add(m); }
  return { group, boat, lamps, smoke, hull: ferryBoat(false), skiff: ferryBoat(false, true) };
}
export { floorAt, deckAt, canStand, solids } from "./floor.js";
