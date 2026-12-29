// The mountains: blocks of rock crowding up into ranges, carved beforehand by tools/place/carve.mjs (rock.bin) and painted
// here after the blue-and-green scrolls. Each block has its own crown, azurite or malachite, washing down to bare gold at
// its foot, so that one stands clear of the next; ink lies in the creases, mist between the ranges. They throw their
// shadows on each other but not on the lake, which they'd keep dark half the day. (Claude Opus 5.6.)
import * as THREE from "three";
import { hollow } from "./grotto/plan.js";
import { LEDGE, PILLARS, SLEEPER, FALL } from "/shared/shore.js";
import { paint, rng } from "./gl.js";
import { ask } from "../people/sure.js";

// The carver's packing: each stream as differences from the one before, low bytes and high bytes apart; faces counted back from the newest point.
const load = async (name, from = 0) => {
  const b = await ask(new URL(name, import.meta.url), async file => new Uint8Array(await new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), { tries: 12 } /* there's no lake without it, and giving up begins the page anew, on a line that may be dead: a minute of silence, and not fifteen seconds */);
  const l = new DataView(b.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))), { n, m } = h; let o = 4 + l; const take = k => b.subarray(o, (o += k));
  const pos = new Uint16Array(n * 4), rest = [new Int8Array(n * 4), new Uint8Array(n * 4), new Uint8Array(n * 4)], back = z => (z >> 1) ^ -(z & 1);
  for (let k = 0; k < 3; k++) { const lo = take(n), hi = take(n); for (let i = 0, v = 0; i < n; i++) pos[i * 4 + k] = v = (v + back(lo[i] | hi[i] << 8)) & 65535; }
  { const a = take(n); for (let i = 0, v = 0; i < n; i++) { v = (v + back(a[i])) & 255; pos[i * 4 + 3] = v * 257; } }
  for (const d of rest) for (let k = 0; k < 4; k++) { const a = take(n); for (let i = 0, v = 0; i < n; i++) d[i * 4 + k] = v = (v + back(a[i])) & 255; }
  const index = new Uint32Array(m), i0 = take(m), i1 = take(m), i2 = take(m); for (let i = 0, high = from; i < m; i++) { const d = i0[i] | i1[i] << 8 | i2[i] << 16; index[i] = high - d; if (!d) high++; }
  return { ...h, pos, rest, index, tops: h.grid && take(h.grid[0] ** 2) };
};
const WHERE = "./";
let R = null; export let PINES = [], FAR_PINES = [];
/** Fetches the rock itself, once. Till it's in, nothing's inside rock. */
let coming = null; export const carved = () => (coming ??= load(WHERE + "rock.bin").then(r => { R = r; PINES = r.pines ?? []; FAR_PINES = r.few ?? []; }));
// The level places one can stand up there.
export const FLATS = [LEDGE, ...PILLARS].map(p => ({ x: p.x, z: p.z, r: p.r, h: p.y, brow: p.brow }));
export function topAt(x, z) { for (const p of FLATS) if (Math.hypot(x - p.x, z - p.z) < p.r * 0.86 && !(p.brow && (x - p.x) * p.brow[0] + (z - p.z) * p.brow[1] > p.brow[2])) return p.h; return null; }
// Whether a point is inside rock.
// room: how far off the crag by the far pavilion to keep, which leans out past where feet are stopped: for a camera, that would be in it.
export function inRock(x, y, z, room = 0) {
  if (x > 70 && x < 81 && z > 6 && z < 22) for (const [a, b, q, h] of FALL.rocks) if (y < h + room && Math.hypot(x - a, z - b) < q + (q > 0.5 ? room : 0)) return !(hollow(x, y, z) > 0);
  if (!R || y < -1) return false; const [n, g] = R.grid, a = Math.floor(x / g + n / 2), b = Math.floor(z / g + n / 2); if (a < 0 || b < 0 || a >= n || b >= n) return false; const t = R.tops[b * n + a]; if (!t) return false;
  const flat = topAt(x, z); return y < (flat ?? (t - 1) * 0.6 - 0.3) - 0.05;
}

const points = R => { const ib = new THREE.InterleavedBuffer(R.pos, 4), A = { position: new THREE.InterleavedBufferAttribute(ib, 3, 0, true), aW: new THREE.InterleavedBufferAttribute(ib, 1, 3, true), aN: new THREE.BufferAttribute(R.rest[0], 4, true), aS: new THREE.BufferAttribute(R.rest[1], 4), aC: new THREE.BufferAttribute(R.rest[2], 4, true) }; A.aS.gpuType = THREE.IntType; return A; };
export function mountains(level) {
  const group = new THREE.Group(), [x0, y0, w, h] = R.box, A = points(R), ix = new THREE.BufferAttribute(R.index, 1), shape = (A, ix, start, count, box) => { const g = new THREE.BufferGeometry(); for (const q in A) g.setAttribute(q, A[q]); g.setIndex(ix); g.setDrawRange(start, count); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return g; };
  const make = plain => paint({ defines: plain ? { PLAIN: 1 } : {}, vertex: VERTEX, fragment: ROCK + /* glsl */`
    in vec3 vP, vN; in vec4 vA; in vec3 vB;
    void main() { vec3 N = normalize(vN), st = vec3(0); float id = .5;
      #ifndef PLAIN
        Dab b = dabRock(vP, N, .42, st); id = b.id;
      #endif
      o = vec4(rockPaint(vP, vP + st * .8, N, vA, vB, id), 1); }` }), near = make(false), plain = make(true), v = new THREE.Vector3(), seen = [];
  for (const [s1, n1, s2, n2] of R.chunks) {
    const box = new THREE.Box3(); for (let i = s1; i < s1 + n1; i++) { const o = R.index[i] * 4; box.expandByPoint(v.set(R.pos[o], R.pos[o + 1], R.pos[o + 2]).divideScalar(65535)); }
    const mid = box.getCenter(new THREE.Vector3()), far = Math.hypot(x0 + mid.x * w, x0 + mid.z * w) > 185, a = new THREE.Mesh(far && level === "low" ? shape(A, ix, s2, n2, box) : shape(A, ix, s1, n1, box), near), b = new THREE.Mesh(shape(A, ix, s2, n2, box), plain); a.layers.set(1); b.layers.set(5); group.add(a, b); seen.push({ a, box, far });
  }
  group.position.set(x0, y0, x0); group.scale.set(w, h, w); const all = new THREE.Group(); all.add(group, tufts()); all.name = "mountains"; all.updateMatrixWorld(true); all.traverse(m => (m.matrixAutoUpdate = false));
  // The finest faces, for machines that can draw them.
  let fine = null; all.userData.refine = () => (fine ??= load(WHERE + "rock-fine.bin", R.n).then(F => { const join = (a, b) => { const c = new a.constructor(a.length + b.length); c.set(a); c.set(b, a.length); return c; }, B = points({ pos: join(R.pos, F.pos), rest: R.rest.map((d, i) => join(d, F.rest[i])) }), i = new THREE.BufferAttribute(F.index, 1); seen.forEach(({ a, box, far }, k) => { if (far && level === "mid") return; a.geometry = shape(B, i, ...F.chunks[k], box); }); }).catch(e => console.warn("the finer rock:", e.message)));
  return all;
}

// The little trees in rows along the crests, as the scroll has them: one upright patch each, a trunk and a few round heads.
// They come in with distance, where the real pines are too few to be a wood.
function tufts() {
  const r = rng(12), c = [], q = [], ix = [], n = R.pos.length / 4, [x0, y0, w, h] = R.box;
  for (let i = 0; i < n; i++) {
    const up = R.rest[0][i * 4 + 1] / 127, crown = (R.pos[i * 4 + 3] & 255) / 255, X = x0 + R.pos[i * 4] / 65535 * w, Y = y0 + R.pos[i * 4 + 1] / 65535 * h, Z = x0 + R.pos[i * 4 + 2] / 65535 * w; if (Y < 9 || crown < 0.62 || up < 0.42 || topAt(X, Z) !== null || r() > 0.85) continue;
    const s = 1.5 + 1.3 * r(), no = r(); for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { c.push(X, Y - 0.35, Z); q.push(a, b, no, s); } const o = c.length / 3 - 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(q, 4)); g.setIndex(ix);
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide,
    vertex: /* glsl */`in vec4 aK; out vec3 vC, vK; void main() { vec3 v = position - cameraPosition; float far = length(v), s = aK.w * smoothstep(60., 115., far); vec3 a = normalize(vec3(-v.z, 0., v.x)), q = position + (a * aK.x * .62 + vec3(0, aK.y, 0)) * s; vK = vec3(aK.xy, aK.z);
      vec3 p = mix(vec3(.060, .170, .150), vec3(.150, .270, .160), aK.z); p = mix(p, vec3(.80, .82, .84), uSnow * .55); vec3 l = lit(p, position, vec3(0, 1, 0), .3, 1., .8), sky = bareSky(normalize(vec3(v.x, max(v.y * .35, 0.) + far * .05, v.z))); vC = mix(l, sky, hazeTo(max(0., far - 40.), cameraPosition.y, position.y)); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (s < .05) gl_Position = vec4(2, 2, 2, 1); }`,
    fragment: /* glsl */`in vec3 vC, vK; void main() { vec2 p = vK.xy; float n = vK.z * 6.28, d = abs(p.x - .10 * sin(n + p.y * 3.)) - .05; if (p.y > .55) d = 1.;
      vec2 w = p + vec2(sin(p.y * 31. + n), cos(p.x * 27. + n)) * .045;
      for (int i = 0; i < 6; i++) { float k = float(i), a = n * 3. + k * 2.2; vec2 e = w - vec2(.52 * sin(a) * (1. - k * .13), .40 + k * .10); d = min(d, length(e * vec2(1., 2.6)) - .30 + .035 * k); } if (d > 0.) discard; o = vec4(vC * (.72 + .5 * p.y), 1); }` }));
  m.frustumCulled = false; m.castShadow = false; m.layers.set(1); return m;
}

const VERTEX = /* glsl */`
in vec4 aN, aC; in uvec4 aS; in float aW; out vec3 vP, vN; out vec4 vA; out vec3 vB;                       // vA: crown, crease, open sky, sun; vB: hue, bend, chance
void main() {
  vec4 q = vec4(position.xyz, 1); vP = (modelMatrix * q).xyz; vN = aN.xyz; vB = aC.xyz;
  float H[8]; for (int i = 0; i < 4; i++) { H[i] = float(aS[i] & 15u); H[i + 4] = float(aS[i] >> 4u); }
  float open = 0.; for (int i = 0; i < 8; i++) { float s = cos(H[i] * .10472); open += s * s; } open /= 8.;
  float a = mod(atan(uSun.z, uSun.x) / 6.2831853 * 8. + 8., 8.); int i = int(a) & 7; float rim = mix(H[i], H[(i + 1) & 7], fract(a)) * .10472, up = asin(clamp(uSun.y, -1., 1.));
  vA = vec4(aW, aN.w, open, smoothstep(-.10, .10, up - rim)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1);
}`;

export const ROCK = /* glsl */`
// Strokes that run down the rock.
Dab dabRock(vec3 P, vec3 N, float size, out vec3 st) {
  vec3 px = dFdx(P), py = dFdy(P); Dab b;
  #ifndef LOW
    N += (noise(vec2(P.x + P.z, P.y) * 1.7).rgb - .5) * .7;          // where one way of laying them gives over to the other, raggedly
  #endif
  if (abs(N.y) > .8) { b = dabG(P.xz, px.xz, py.xz, size); st = vec3(b.off.x, 0., b.off.y); }
  else if (abs(N.x) > abs(N.z)) { b = dabG(P.yz, px.yz, py.yz, size); st = vec3(0., b.off.x, b.off.y); }
  else { b = dabG(P.yx, px.yx, py.yx, size); st = vec3(b.off.y, b.off.x, 0.); }
  return b;
}
vec3 rockPaint(vec3 V, vec3 P, vec3 N, vec4 A, vec3 B, float id) {
  vec4 n = noise(P.xz * .11 + P.y * .035), w = noise(P.xz * .035 + P.y * .015 + 7.), d = noise(vec2((P.x + P.z) * .21 + n.b * 1.5, P.y * .035 + (P.x - P.z) * .02));
  float up = clamp(A.x + (n.r - .5) * .42 + (d.g - .5) * .30, 0., 1.), crease = smoothstep(.05, .75, A.y), rib = smoothstep(-.05, -.6, A.y);
  vec3 azur = mix(vec3(.045, .215, .500), vec3(.130, .380, .610), n.g), mala = mix(vec3(.105, .430, .370), vec3(.300, .610, .460), w.r), gold = mix(vec3(.72, .56, .34), vec3(.85, .74, .52), n.b);
  float blue = smoothstep(.30, .62, B.x + (w.g - .5) * .6); vec3 top = mix(mala, azur, blue), mid = mix(vec3(.40, .62, .44), mala, .25 + .75 * blue);
  vec3 c = mix(gold, mid, smoothstep(.12, .52, up)); c = mix(c, top, smoothstep(.46, .88, up));
  c = mix(c, vec3(.72, .60, .64), smoothstep(.58, .82, w.b) * .30 * smoothstep(.9, .4, up)); c = mix(c, vec3(.90, .86, .72), rib * .30 * (.4 + .6 * n.a));                       // a rose glaze, and silk showing on the ribs
  c = mix(c, c * c * 1.25, crease * .60); c *= .84 + .32 * id;
  // the painter's lines down the rock: thin, broken, closer under the crowns
  float steep = smoothstep(.85, .45, abs(N.y)), across = abs(N.x) + (n.b - .5) * .8 > abs(N.z) ? P.z : P.x, fine = length(fwidth(V)); vec4 q = noise(vec2(across * .95 + n.g * 2.2, P.y * .075));
  float cun = smoothstep(.050 + fine * .10, .008, abs(q.r - .5)) * smoothstep(.9, .3, fine);
  #ifndef LOW
    if (fine < .35) { vec4 q2 = noise(vec2(across * 2.6 + n.b * 3., P.y * .16 + 21.)); cun += .8 * smoothstep(.060 + fine * .25, .010, abs(q2.g - .5)) * smoothstep(.35, .1, fine); }
  #endif
  c = mix(c, c * vec3(.40, .46, .50), clamp(cun, 0., 1.) * steep * smoothstep(.30, .60, q.b + .18 * up) * .62);
  c = mix(c, vec3(.045, .090, .115), smoothstep(.45, .95, A.y) * .60);                                              // ink
  float ledge = smoothstep(.62, .88, N.y); vec4 tuft = noise(P.xz * .8), fray = noise(P.xz * 3.1); vec3 moss = mix(mix(vec3(.22, .40, .27), vec3(.50, .56, .28), tuft.r * .6 + fray.g * .4), top, .30 - .25 * smoothstep(.86, .97, N.y)); moss = mix(moss, vec3(.70, .62, .36), smoothstep(.55, .75, tuft.b * .6 + fray.r * .4) * .7); c = mix(c, moss * (.80 + .36 * id), ledge * .85); c = mix(c, vec3(.62, .42, .16), uSeason.y * ledge * .4);
  float s = uSnow * smoothstep(.12, .55, N.y + (n.b - .5) * .4 + rib * .15 - .08) * .95; s = max(s, uSnow * smoothstep(.55, 1.05, up + (d.r - .5) * .7) * .55); c = mix(c, vec3(.88, .88, .90), clamp(s, 0., .95));
  float open = A.z * mix(1., .72, crease), sun = A.w * mix(1., cloudShade(P.xz), .6); vec3 l = lit(c, P, normalize(N + vec3(0, .12, 0) + wob(id) * .22), 0., mix(.45, 1.10, open), sun);
  // air: further ranges go to the sky, and mist lies at the feet and drifts across in bands
  vec3 v = V - cameraPosition; float far = length(v); vec3 sky = bareSky(normalize(vec3(v.x, max(v.y * .35, 0.) + far * .05, v.z)));
  float band = noise(vec2(atan(v.z, v.x) * 5. + uTime * .004, V.y * .05)).r, low = exp(-max(0., V.y - 1.) / (4. + 12. * band + 1500. * uAir.y));
  float m = clamp(low * (.18 + .75 * smoothstep(60., 210., far)) + smoothstep(.62, .85, band) * .40 * smoothstep(90., 230., far) * smoothstep(80., 25., V.y), 0., .95);
  l = mix(l, sky * vec3(1.0, .99, .97), hazeTo(max(0., far - 40.), cameraPosition.y, V.y)); m = 1. - (1. - m * .92) * (1. - bankAt(V, far, cameraPosition.y));
  l = mix(l, mix(sky, uHor + uGlow * .25, .4) * 1.02 + uLampC * hallTo(V) * .20, m); l = sea(l, V, cameraPosition); if (uCarry.w > 0.) l += halo(V, cameraPosition); return uBow > 0. ? l + bowIn(v / far) * .55 * smoothstep(60., 170., far) : l;
}`;
