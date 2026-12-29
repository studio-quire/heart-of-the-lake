// The land round the water: low gold hills washed with green to the south and east, narrow banks under the mountains
// elsewhere, and far ranges standing behind one another, paler each time. Built to fit shared/shore.js. (Claude Opus 5.6.)
import * as THREE from "three";
import { shoreline, PLACES, PATHS, BRIDGE, TERRACE, FAR_PAVILION, DOME, FACE, FALL, ARBOUR, bare, SLEEPER } from "/shared/shore.js";
import { paint, rng, LAND_SIZE, U } from "./gl.js";
import { heightAt, shoreAt, hills, lumps } from "/shared/land.js";
export { heightAt, shoreAt, hills, lumps };

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
function pathNear(x, z) {
  let best = 1e9;
  for (const { line, later } of PATHS) if (!later) for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i]; if (Math.hypot(ax, az) < 40 && Math.hypot(bx, bz) < 40) continue; const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z)); }
  return best;
}
// What kind of ground it is. path, wood (shade under trees), meadow (how rich), reeds. paths: false for whoever doesn't ask about the path, which is most of the work.
export function groundAt(x, z, paths = true) {
  const d = shoreAt(x, z), p = paths ? pathNear(x, z) : 9, wob = paths ? (lumps(x * 0.5, z * 0.5) - 0.5) * 0.9 : 0;
  const clear = PLACES.reduce((m, q) => q.afloat || q.aloft || q.later ? m : Math.min(m, Math.hypot(x - q.x, z - q.z)), Math.max(0, Math.hypot(x - DOME.x, z - DOME.z) - 5));
  const reeds = smooth(0.52, 0.64, lumps(x * 0.075 + 60, z * 0.075 + 3)) * smooth(5, 10, clear) * smooth(2.4, 5, Math.hypot(x - BRIDGE.line.at(-1)[0], z - BRIDGE.line.at(-1)[1]));
  return { path: 1 - smooth(0.40, 1.15, p + wob), wood: smooth(0.50, 0.72, lumps(x * 0.05 + 11, z * 0.05)) * smooth(3, 8, clear), meadow: smooth(0.35, 0.65, lumps(x * 0.07 + 30, z * 0.07)), reeds: bare(x, z) ? 0 : reeds, shore: d, clear };
}

export function bareUnder(rocks) { const t = U.uKind.value, n = t.image.width, d = t.image.data, m = LAND_SIZE / n; for (const [x, z, s] of rocks) { const r = s * 1.25, i0 = Math.floor((x / LAND_SIZE + 0.5) * n), j0 = Math.floor((z / LAND_SIZE + 0.5) * n), k = Math.ceil(r / m); for (let j = j0 - k; j <= j0 + k; j++) for (let i = i0 - k; i <= i0 + k; i++) { if (Math.hypot((i - i0) * m, (j - j0) * m) > r || i < 0 || j < 0 || i >= n || j >= n) continue; const o = (j * n + i) * 4; d[o + 1] = 255; d[o + 2] = 0; } } t.needsUpdate = true; }
export function* landSheets(n = 512) {
  // Worked out coarsely and drawn finer between, except the paths, whose edges matter.
  const m = n / 2, H = new Float32Array(m * m), K = [0, 1, 2].map(() => new Float32Array(m * m)), P = new Float32Array(n * n).fill(9);
  const cell = LAND_SIZE / m; for (let j = 0; j < m; j++, yield) for (let i = 0; i < m; i++) { const x = ((i + 0.5) / m - 0.5) * LAND_SIZE, z = ((j + 0.5) / m - 0.5) * LAND_SIZE, o = j * m + i; H[o] = heightAt(x, z); if (H[o] > -1.5 && Math.hypot(x, z) < 132) { const g = groundAt(x, z, false); K[0][o] = g.wood; K[1][o] = g.meadow; K[2][o] = g.reeds; } }
  const s = LAND_SIZE / n; for (const { line } of PATHS) for (let k = 1; k < line.length; k++) { const [ax, az] = line[k - 1], [bx, bz] = line[k]; if (Math.hypot(ax, az) < 40 && Math.hypot(bx, bz) < 40) continue; const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, at = v => (v / LAND_SIZE + 0.5) * n; for (let j = Math.floor(at(Math.min(az, bz) - 2)); j <= at(Math.max(az, bz) + 2); j++) for (let i = Math.floor(at(Math.min(ax, bx) - 2)); i <= at(Math.max(ax, bx) + 2); i++) { const x = (i + 0.5) * s - LAND_SIZE / 2, z = (j + 0.5) * s - LAND_SIZE / 2, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)), d = Math.hypot(ax + dx * t - x, az + dz * t - z), o = j * n + i; if (d < P[o]) P[o] = d; } }
  { const F = FAR_PAVILION, at = v => Math.round((v / LAND_SIZE + 0.5) * n), k = 10; for (let j = at(F.z) - k; j <= at(F.z) + k; j++) for (let i = at(F.x) - k; i <= at(F.x) + k; i++) { const o = j * n + i; P[o] = Math.min(P[o], Math.hypot((i + 0.5) * s - LAND_SIZE / 2 - F.x, (j + 0.5) * s - LAND_SIZE / 2 - F.z) - 3.2); } }        // trodden earth under the far pavilion and by its step, so that no grass comes up through the floor
  const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), C = (v, q) => (v < 0 ? 0 : v >= q ? q - 1 : v), hh = new Uint16Array(n * n), k = new Uint8Array(n * n * 4), row = new Float32Array(4);
  for (let j = 0; j < n; j++, yield) for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / 2 - 0.5, v = (j + 0.5) / 2 - 0.5, a = Math.floor(u), b = Math.floor(v), tx = u - a, tz = v - b, o = j * n + i;
    for (let q = 0; q < 4; q++) { const y = C(b + q - 1, m) * m; row[q] = cub(H[y + C(a - 1, m)], H[y + C(a, m)], H[y + C(a + 1, m)], H[y + C(a + 2, m)], tx); }
    hh[o] = THREE.DataUtils.toHalfFloat(cub(row[0], row[1], row[2], row[3], tz)); const y0 = C(b, m) * m, y1 = C(b + 1, m) * m, x0 = C(a, m), x1 = C(a + 1, m);
    for (let q = 0; q < 3; q++) { const g = K[q]; k[o * 4 + q + 1] = 255 * ((g[y0 + x0] * (1 - tx) + g[y0 + x1] * tx) * (1 - tz) + (g[y1 + x0] * (1 - tx) + g[y1 + x1] * tx) * tz); }
    if (P[o] < 2) { const x = (i + 0.5) * s - LAND_SIZE / 2, z = (j + 0.5) * s - LAND_SIZE / 2; k[o * 4] = 255 * (1 - smooth(0.40, 1.15, P[o] + (lumps(x * 0.5, z * 0.5) - 0.5) * 0.9)); }
  }
  const T = (d, f, t) => { const x = new THREE.DataTexture(d, n, n, f, t); x.magFilter = x.minFilter = THREE.LinearFilter; x.needsUpdate = true; return x; };
  U.uLand.value = T(hh, THREE.RedFormat, THREE.HalfFloatType); U.uKind.value = T(k, THREE.RGBAFormat, THREE.UnsignedByteType);
}

// The ground's own colour, used by the land and by the grass that grows from it: bare silk and gold, with washes of green.
export const GROUND = /* glsl */`
vec3 meadowPaint(vec2 p, vec4 k) {
  vec4 n = noise(p * .42), m = noise(p * .075 + 20.), w = noise(p * .030 + 3.); float dry = uGrow.y;
  vec3 g = mix(vec3(.72, .60, .31), vec3(.80, .70, .42), n.r); g = mix(g, vec3(.42, .45, .16), smoothstep(.34, .72, m.r * .6 + w.g * .4) * .85); g = mix(g, vec3(.24, .40, .22), smoothstep(.50, .80, m.g * .7 + n.g * .3) * .70);
  g = mix(g, vec3(.28, .45, .36), smoothstep(.55, .85, w.b) * .5);
  vec3 a = mix(vec3(.74, .55, .27), vec3(.58, .36, .18), n.b); g = mix(g, a, dry * (.45 + .4 * m.r));
  return mix(g, g * vec3(.62, .72, .55), k.y * .75);
}
vec3 groundPaint(vec2 p, float h, vec4 k, float id) {
  vec4 n = noise(p * 1.3); float over = h - uLevel; vec3 c = meadowPaint(p, k) * (.90 + .20 * id);
  vec3 sand = mix(vec3(.78, .67, .47), vec3(.66, .55, .40), n.g); vec3 path = mix(vec3(.70, .58, .40), vec3(.80, .70, .52), n.r) * (.92 + .16 * id);
  c = mix(c, path, k.x * (.70 + .25 * n.b)); c = mix(sand, c, smoothstep(.02, .45, h + (n.b - .5) * .3)); c *= mix(1., .68, smoothstep(.14, -.02, over) * (1. - smoothstep(-.1, -.5, over)));
  return mix(c, vec3(.13, .23, .21) + sand * .06, smoothstep(-.2, -1.8, over));
}`;

export const landMaterial = () => paint({
  vertex: "out vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
  fragment: GROUND + /* glsl */`
    in vec3 vP; in vec3 vN;
    void main() {
      vec3 N = normalize(vN), st; Dab b = dabOn(vec2(vP.x * .8 + vP.z * .6, vP.z * .8 - vP.x * .6), vP, .42, st);
      vec3 P = vP + st; vec4 k = kindAt(P.xz); float h = max(abs(P.x), abs(P.z)) < ${(LAND_SIZE / 2 - 2).toFixed(1)} ? landAt(P.xz) : P.y; vec3 c = groundPaint(P.xz, h, k, b.id);
      // the lie of the hills, drawn: long thin strokes that follow the slope
      float hatch = noise(vec2(P.y * 2.6 + noise(P.xz * .10).g * 3., dot(P.xz, vec2(.7, .7)) * .12)).r; c *= 1. - .22 * smoothstep(.62, .80, hatch) * smoothstep(.99, .93, N.y);
      N = normalize(N + wob(b.id) * vec3(.18, 0., .18)); float s = snowOn(vec3(0, 1, 0), P.xz, b.id * .6 + noise(P.xz * .4).r * .8) * smoothstep(-.02, .06, h - uLevel) * .8; c = mix(c, vec3(.88, .87, .88), s); c *= mix(1., .80, uWet * (1. - s));
      float sun = sunAt(vec3(P.x, max(P.y, uLevel - .05), P.z), N) * mix(1., cloudShade(P.xz), .6); vec3 l = lit(c, P, normalize(N * vec3(1.5, 1., 1.5)), 0., mix(1., .82, k.y), sun);
      o = vec4(airOver(l, vP, cameraPosition), 1);
    }`,
});

export function* landMesh() {
  const NA = 300, rows = []; rows.push(-120, -70); for (let d = -44; d < -4; d += 3) rows.push(d); for (let d = -4; d < 8; d += 0.8) rows.push(d); for (let d = 8; d < 80; d += 2.2) rows.push(d); for (let d = 80, s = 4; d < 420; d += s, s *= 1.25) rows.push(d);
  const pos = [], idx = [], R = rows.length;
  for (let i = 0; i <= NA; i++, yield) { const a = i / NA * TAU, r0 = shoreline(a); for (const d of rows) { const r = Math.max(2, r0 + d), x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, heightAt(x, z), z); } }
  for (let i = 0; i < NA; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(), few = []; for (let i = 0; i < NA; i += 2) for (let j = 0; j < R - 1; j += 2) { const a = i * R + j, b = a + 2 * R, q = Math.min(2, R - 1 - j); few.push(a, b, a + q, b, b + q, a + q); } g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const N = new Float32Array(pos.length), e = 0.5;
  for (let i = 0; i < pos.length; i += 3) { if (i % 300 === 0) yield; const x = pos[i], z = pos[i + 2], a = heightAt(x + e, z) - heightAt(x - e, z), b = heightAt(x, z + e) - heightAt(x, z - e), l = Math.hypot(a, 2 * e, b); N[i] = -a / l; N[i + 1] = 2 * e / l; N[i + 2] = -b / l; }
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); const m = new THREE.Mesh(g, landMaterial()), h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(few); m.layers.set(1); const plain = new THREE.Mesh(h, m.material); plain.layers.set(5); plain.castShadow = true; plain.customDepthMaterial = m.material.shadow; const all = new THREE.Group(); all.name = "land"; for (const q of [m, plain]) { q.frustumCulled = false; all.add(q); } return all;
}

// The far ranges: silhouettes standing behind one another, gathered into groups with gaps, each paler, feet in mist.
export function ridges() {
  const out = new THREE.Group(), defs = [[340, 74, 26], [480, 118, 30], [700, 190, 30], [1000, 285, 34]];
  defs.forEach(([R, H, count], i) => {
    const r = rng(600 + i * 37), peaks = Array.from({ length: count }, (_, k) => { const a = (k + r()) / count * TAU, gather = smooth(0.30, 0.66, lumps(Math.cos(a) * 1.7 + i * 9 + 20, Math.sin(a) * 1.7 + 20, 2)); return { a, h: H * (0.16 + 0.84 * gather * (0.35 + 0.65 * r())), w: (0.035 + 0.075 * r()) * (1 + gather), s: (r() - 0.5) * 0.9, p: 1.3 + 1.6 * r() }; });
    const top = a => { let h = 0.05 * H; for (const p of peaks) { let d = Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)) / p.w; d /= d > 0 ? 1 + p.s : 1 - p.s; d = Math.abs(d); if (d < 1.6) { const y = p.h * (Math.max(0, 1 - d ** p.p) * 0.8 + 0.2 * Math.max(0, 1 - d / 1.6)); if (y > h) h = y; } } const x = Math.cos(a) * R / H, z = Math.sin(a) * R / H; return h * (0.80 + 0.40 * lumps(x * 3 + 50, z * 3 + 50, 4)) + H * 0.035 * (lumps(x * 14 + 90, z * 14 + 90, 2) - 0.5); };
    const n = 720, pos = [], tp = [], idx = []; for (let k = 0; k <= n; k++) { const a = k / n * TAU, t = top(a), e = TAU / n, s = (top(a + e) - top(a - e)) / (2 * e * R); for (const v of [-0.2 * H, t]) { pos.push(Math.cos(a) * R, v, Math.sin(a) * R); tp.push(t, s); } if (k < n) { const o = k * 2; idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aT", new THREE.Float32BufferAttribute(tp, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: { uR: { value: new THREE.Vector3(R, H, i) } },
      vertex: "in vec2 aT; out vec3 vP; out vec2 vT; void main() { vP = position; vT = aT; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
      fragment: /* glsl */`in vec3 vP; in vec2 vT; uniform vec3 uR;
        void main() { float al = atan(vP.z, vP.x) * uR.x / uR.y, y = vP.y / uR.y, t = clamp(y, 0., 1.), under = (vT.x - vP.y) / uR.y;
          float f = noise(vec2(al * 6. + under * vT.y * 4., y * 3.2 + uR.z * 5.)).r, f2 = noise(vec2(al * 17. + under * vT.y * 9., y * 6.)).g; f = f * .7 + f2 * .3;
          vec3 c = mix(vec3(.52, .64, .54), vec3(.20, .38, .54), smoothstep(.34, .0, under + (f - .5) * .2)); c *= .80 + .40 * f; c = mix(c, vec3(.88, .88, .90), uSnow * smoothstep(.35, .7, f + t * .4));
          vec3 a = normalize(vec3(-vP.x, 0., -vP.z)), r = vec3(-a.z, 0., a.x), N = normalize(a + vec3(0, .5, 0) - r * clamp(vT.y, -1.5, 1.5) * .7 + r * (f - .5) * 1.8); vec3 l = c * (uSunC * max(0., dot(N, uSun)) * .8 + skyOn(N));
          vec3 v = vP - cameraPosition, sky = bareSky(normalize(vec3(v.x, max(v.y, 0.) + 12., v.z))); l = mix(l, sky * mix(vec3(.90, .92, .95), vec3(1.), uNight), .40 + .11 * uR.z + min(.18, uAir.x * 90.));
          l = mix(l, sky * 1.01, clamp(exp(-max(0., vP.y) / (uR.y * (.14 + .22 * noise(vec2(al * uR.y / uR.x * 6., uR.z * 3. + uTime * .003)).g))) * 1.05, 0., 1.)); o = vec4(l, 1); }`,
    })); m.renderOrder = 10 - i; m.layers.set(4); m.frustumCulled = false; out.add(m);
  });
  return out;
}
