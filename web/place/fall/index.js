// Behind the far pavilion: a crag with a hollow in it, and a waterfall coming down in front of that, so thin that the wind moves it, into
// a pool that runs away to the lake. The words had it from the first day (src/telling.js, src/touch.js); this is where they mean.
// The rock is carved beforehand (tools/place/crag.mjs) and has the mountains' own paint. (Claude Opus 5.6.)
import * as THREE from "three";
import { FALL } from "/shared/shore.js";
import { paint, rng } from "../gl.js";
import { ROCK } from "../mountains.js";
import { heightAt } from "../land.js";
import { CAVE } from "../grotto/light.js";

async function rock() {
  const f = await fetch(new URL("./crag.bin", import.meta.url)), b = new Uint8Array(await new Response(f.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), l = new DataView(b.buffer).getUint32(0, true); let o = 4 + l;
  const take = n => b.subarray(o, (o += n)), wide = (n, A) => { const lo = take(n), hi = take(n), a = new A(n); for (let i = 0; i < n; i++) a[i] = lo[i] | hi[i] << 8; return a; };
  return JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))).map(([n, m]) => {
    const p = wide(n * 3, Int16Array), pos = new Float32Array(n * 3), at = [76, 7, 14]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { if (i) p[i * 3 + k] += p[i * 3 - 3 + k]; pos[i * 3 + k] = p[i * 3 + k] / 2000 + at[k]; }
    const N = new Int8Array(take(n * 4)), A = new Uint8Array(take(n * 4)), ix = wide(m, Uint16Array); let high = 0; for (let i = 0; i < m; i++) { const d = ix[i]; ix[i] = high - d; if (!d) high++; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aN", new THREE.BufferAttribute(N, 4, true)); g.setAttribute("aC", new THREE.BufferAttribute(A, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return g;
  });
}
const WATER = /* glsl */`
// What water shows: silk, by the light there is.
vec3 white(vec3 P, float much) { vec3 c = mix(vec3(.50, .62, .64), vec3(.93, .95, .93), much), N = vec3(-.62, .62, .1); return lit(c, P, normalize(N), .35, 1.05, sunAt(P + vec3(-.4, .1, 0.), N) * .8 + .2); }
`;
// The thread itself: a few strands that part and join, each a ribbon turned to whoever looks; and what it throws up at its foot.
function thread(low) {
  const pos = [], ix = [], r = rng(8), strand = (z, wide, late, id) => { const n = low ? 16 : 30, o = pos.length / 4; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) pos.push(i / n, s * wide, z, id + late); for (let i = 0; i < n; i++) { const a = o + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  strand(0, .15, 0, 0); strand(-.09, .10, .1, 1); strand(.11, .085, .05, 2); strand(-.21, .045, .3, 3); strand(.24, .05, .25, 4); if (!low) { strand(.05, .06, .15, 5); strand(-.30, .025, .45, 6); }
  const drops = pos.length / 4; for (let k = 0; k < (low ? 14 : 34); k++) { const o = pos.length / 4, a = 1 + Math.floor(r() * 10), d = r(), no = 10 + r() * 0.99; for (const [x, y] of [[-1, 0], [1, 0], [0, 1.6]]) pos.push(x + a * 10, y, d, no); ix.push(o, o + 1, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("aW", new THREE.Float32BufferAttribute(pos, 4)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(FALL.x, 5, FALL.z), 7);
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, depthWrite: false, vertex: /* glsl */`in vec4 aW; out vec3 vP; out vec4 vW;
      const vec3 TOP = vec3(${FALL.top.x.toFixed(2)}, ${(FALL.top.y - 0.16).toFixed(2)}, ${FALL.top.z.toFixed(2)}); const float DROP = ${(FALL.top.y - 0.16 - FALL.y).toFixed(2)};
      // Where the wind has it, by how far it has come: hardly at all at the edge, and an arm's length either way at the foot.
      vec3 blown(float s, float id) { vec2 d = vec2(uWind.x, uWind.y); float g = .45 + .55 * sin(uTime * .9 - dot(TOP.xz, d) * .25 + .35), t = uTime; vec2 b = d * uWind.z * (.35 + .85 * g) * .62 + vec2(sin(t * .53 + id), cos(t * .41 + id * 1.7)) * .05 + vec2(sin(t * 1.7 - s * 5. + id * 2.), cos(t * 1.4 - s * 4. + id)) * .035 * (.4 + uWind.z); b.x = clamp(b.x, -1.1, .22); b.y = clamp(b.y, -.75, .75); return vec3(b.x, 0., b.y) * s * s; }
      void main() { vec3 p; vW = aW;
        if (aW.w < 9.) { float s = aW.x, id = floor(aW.w + .001); p = TOP + vec3(-.55 * sqrt(s) - .32 * s, -DROP * s, aW.z * (1. + .8 * s)) + blown(s, id); vec3 v = p - cameraPosition; vec2 side = normalize(vec2(-v.z, v.x)); float far = length(v); p.xz += side * aW.y * (.75 + 1.1 * s) * mix(1., .62, uIce) * (1. + .35 * uWet) * max(1., far * .016); }
        else { float a = floor((aW.x + 1.) / 10.) * .62 + aW.w * 40., t = fract(uTime * (.9 + .5 * aW.z) + aW.w * 17.), one = aW.x - floor((aW.x + 1.) / 10.) * 10.; vec3 c = TOP + vec3(-.87, -DROP, 0.) + blown(1., 0.); float up = 1.1 + 1.3 * aW.z; p = c + vec3(cos(a) * t * (.25 + .5 * aW.z), max(0., up * t * .55 - 1.5 * t * t * .55), sin(a) * t * (.25 + .5 * aW.z)); vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); p += (R * one + vec3(0., aW.y, 0.)) * .016 * (1. - t); }
        vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1); }`,
    fragment: WATER + /* glsl */`in vec3 vP; in vec4 vW; void main() { float a = .8, much = .9;
        if (vW.w < 9.) { float s = vW.x, id = vW.w, fall = sqrt(max(s, .0004)) * 3.1, e = abs(vW.y) / max(1e-4, fwidth(vW.y)), u = vW.y * 9. + id * 7.3; vec4 n = noise(vec2(u + s * 1.2, (fall - uTime * 1.25) * 3.6 + id * 11.)), f = noise(vec2(u * 2.6, (fall - uTime * 1.25) * 10. + id * 5.));
          // whole at the edge, and breaking into threads and then into drops
          float broken = mix(.20, .46, smoothstep(.05, 1., s)) + .10 * step(2.5, id) - .12 * uWet; a = smoothstep(broken - .10, broken + .16, n.r * .62 + f.g * .38) * mix(.90, .82, s) * smoothstep(1., id < .5 ? .985 : .84, s); much = .55 + .55 * f.g; }
        if (a < .02) discard; vec3 c = white(vP, clamp(much, 0., 1.)); o = vec4(airOver(c, vP, cameraPosition), a); }` }));
  m.renderOrder = 31; m.frustumCulled = true; m.layers.set(0); m.castShadow = false; m.name = "waterfall"; return m;
}
// The pool under it, and the runnel, all one sheet: rings from where the water comes in, and then running.
function pool(low) {
  const p = [], u = [], ix = [], n = low ? 24 : 40; p.push(FALL.x, FALL.y, FALL.z); u.push(0, 0, 0); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, R = FALL.r + 0.35; p.push(FALL.x + Math.cos(a) * R, FALL.y, FALL.z + Math.sin(a) * R); u.push(1, 0, 0); if (i) ix.push(0, i + 1, i); }
  const c = new THREE.CatmullRomCurve3(FALL.run.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = low ? 30 : 64, o = p.length / 3, q = new THREE.Vector3(), t = new THREE.Vector3(); let y = FALL.y - 0.01 /* under the pool where it begins */; for (let i = 0; i <= N; i++) { c.getPointAt(i / N, q); c.getTangentAt(i / N, t); y = Math.min(y, Math.max(0.005, heightAt(q.x, q.z) + 0.17)); const w = 0.30 + 0.10 * Math.sin(i * 0.9) + 0.25 * (i / N) ** 3; for (const s of [-1, 1]) { p.push(q.x - t.z * s * w, y, q.z + t.x * s * w); u.push(s, i / N * 16, 1); } if (i) { const a = o + i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 3)); g.setIndex(ix); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, vertex: "in vec3 aU; out vec3 vP, vU; void main() { vP = position; vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1); }",
    fragment: SKYISH + WATER + /* glsl */`in vec3 vP, vU; void main() { vec2 d; float a, foam = 0.; vec3 N = vec3(0., 1., 0.); Dab b = dabG(vP.xz, dFdx(vP.xz), dFdy(vP.xz), .30);
      if (vU.z < .5) { vec2 q = vP.xz - vec2(${(FALL.top.x - 0.87).toFixed(2)}, ${FALL.top.z.toFixed(2)}) + b.off * .3; float r = length(q), k = sin(r * 17. - uTime * 6.) * exp(-r * 1.5); N = normalize(vec3(q.x / max(r, .05) * k * .5, 1., q.y / max(r, .05) * k * .5)); foam = smoothstep(.42, .06, r + .22 * noise(vP.xz * 5. + uTime * .8).r) + .30 * smoothstep(.6, 1., k * 2.); a = smoothstep(0., .10, uLevelOf(vP)); }
      else { vec4 n = noise(vec2(vU.x * 1.5, vU.y * 1.6 - uTime * 1.6)), f = noise(vec2(vU.x * 3.5 + 7., vU.y * 4. - uTime * 3.1)); N = normalize(vec3(n.r - .5, 1., n.g - .5)); foam = smoothstep(.62, .80, f.r * .6 + n.b * .4) * .55; a = smoothstep(1., .62, abs(vU.x) + (n.b - .5) * .4) * .85 * smoothstep(16., 14., vU.y); }
      vec3 v = normalize(vP - cameraPosition), R = reflect(v, N); R.y = abs(R.y) + .02; float F = .06 + .80 * pow(1. - max(0., dot(-v, N)), 3.); vec3 deep = lit(vec3(.10, .20, .19), vP, N, 0., .75, sunAt(vP, N)); vec3 c = mix(deep, bareSky(normalize(R)) * .85, F); c *= .92 + .16 * b.id; c = mix(c, white(vP, .9), clamp(foam, 0., 1.)); 
      vec3 ice = lit(vec3(.72, .78, .80), vP, N, 0., 1., 1.); c = mix(c, ice, uIce * smoothstep(.35, .8, vU.z < .5 ? length(vP.xz - vec2(${FALL.x}, ${FALL.z})) / ${FALL.r.toFixed(2)} + b.id * .3 - .2 : abs(vU.x) + b.id * .3) * .8);
      if (a < .02) discard; o = vec4(airOver(c, vP, cameraPosition), a); }` }));
  m.renderOrder = 29; m.layers.set(1); m.castShadow = false; m.name = "pool"; return m;
}
const SKYISH = `float uLevelOf(vec3 P) { return P.y - landAt(P.xz) + .02; }\n`;

export async function fall({ level, trees }) {
  const low = level === "low", [near, plain, room] = await rock(), group = new THREE.Group(), m = paint({ side: THREE.DoubleSide,
    vertex: `in vec4 aN, aC; out vec3 vP, vN; out vec4 vA; out vec2 vB; void main() { vP = position; vN = aN.xyz; vA = vec4(aC.x, aN.w, aC.z, 1.); vB = vec2(aC.y, aC.w); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }`,
    fragment: ROCK + CAVE + /* glsl */`in vec3 vP, vN; in vec4 vA; in vec2 vB; void main() { vec3 N = normalize(vN), st; Dab b = dabRock(vP, N, .34, st); vec3 c = rockPaint(vP, vP + st * .7, N, vA, vec3(vB.x, 0., 0.), b.id);
      // wet where the water has been, and dark in behind it
      float by = length(vec2(vP.z - ${FALL.z.toFixed(1)}, (vP.x - 72.) * .5)), wet = smoothstep(1.5, .3, by) * smoothstep(9.2, 7.5, vP.y) + smoothstep(.45, .0, vP.y - ${FALL.y.toFixed(2)}) * smoothstep(4., 2., length(vP.xz - vec2(${FALL.x}, ${FALL.z}))); c *= mix(vec3(1.), vec3(.50, .58, .56), clamp(wet, 0., 1.) * .85 * (1. - uSnow * .4)); c = mix(c, c * vec3(.62, .80, .62) + vec3(.004, .012, .004), clamp(wet, 0., 1.) * smoothstep(.4, .7, noise(vP.yz * 1.7).g) * .6); 
      // inside, plain rock in its own light: darker and wetter toward the back, streaked where it runs down, and the ledges worn pale at the lip
      if (vB.y > 0.) { vec3 s2; Dab e = dabRound(vP, N, .24, s2); vec3 P = vP + s2 * .7; float in2 = smoothstep(73.4, 76.6, P.x), run = noise(vec2(atan(P.z - 13.7, P.x - 74.7) * 5.5, P.y * .45)).r; vec4 n = noise(P.xz * 1.3 + P.y * .9);
        vec3 k = mix(vec3(.17, .21, .22), vec3(.36, .34, .28), smoothstep(.3, .75, n.r)); k = mix(k, vec3(.11, .27, .25), smoothstep(.5, .8, n.g) * .6); float streak = smoothstep(.56, .74, run) * (1. - abs(N.y)); k = mix(k, vec3(.52, .50, .42), streak * .55); k = mix(k, vec3(.10, .17, .13), smoothstep(.42, .26, run) * (1. - abs(N.y)) * .6);
        k = mix(k, vec3(.58, .52, .41), smoothstep(.55, .95, N.y) * mix(.75, .3, smoothstep(.95, .4, vA.z))); float damp_ = mix(.25, .95, in2) * (.4 + .6 * smoothstep(.35, .7, n.b)); k *= (.76 + .46 * e.id) * mix(1., .62, damp_) * mix(1., .72, in2);
        vec3 q = airOver(caveLit(k, P, normalize(N + wob(e.id) * .24), sunAt(P, N), vA.z, damp_ * .55), vP, cameraPosition); c = mix(c, q, smoothstep(0., .8, vB.y)); } o = vec4(c, 1); }` });
  for (const [g, layer] of [[near, 1], [room, 1], [plain, 5]]) { const q = new THREE.Mesh(g, m); q.layers.set(layer); q.castShadow = layer === 5; q.customDepthMaterial = m.shadow; q.name = "crag"; group.add(q); }
  group.add(thread(low), pool(low)); for (const [kind, n, x, y, z, s, lean] of [["pine", 1, 77.2, 12.9, 14.0, 0.55, [0.1, 0.35]], ["pine", 0, 75.4, 10.9, 10.2, 0.42, [0.05, 0.4]], ["shrub", 0, 74.9, 9.2, 17.2, 0.5, [0, 0.25]], ["shrub", 0, 72.7, 2.2, 19.4, 0.8, [0, 0]], ["shrub", 0, 73.0, 1.9, 7.2, 0.75, [0, 0]]]) trees.userData.root(kind, n, x, y, z, s, n + x, lean); group.name = "fall"; return group;
}
