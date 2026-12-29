// Grass, flowers and reeds: strokes that grow out of the ground's own colour. One patch, used everywhere; what grows at
// each spot is worked out where it lands. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng } from "./gl.js";
import { GROUND, heightAt, groundAt, shoreAt } from "./land.js";
import { FLATS, topAt } from "./mountains.js";

const CELL = 4;
const STEPS = [1, 0.62, 0.38, 0.22, 0.12, 0.06];

// Blades: five points each. Flowers: ten dabs to a plant. All sorted by rank so any first part is an even thinning.
function patch(blades, seed) {
  const r = rng(seed), pos = new Float32Array(blades * 15), e = new Float32Array(blades * 15), id = new Uint32Array(blades * 9), Q = [[-1, 0], [1, 0], [-0.72, 0.5], [0.72, 0.5], [0, 1]];
  const side = Math.ceil(Math.sqrt(blades)), order = Array.from({ length: side * side }, (_, i) => [i, r()]).sort((a, b) => a[1] - b[1]).slice(0, blades);
  order.forEach(([c], i) => { const x = ((c % side) + r()) / side * CELL, z = (((c / side) | 0) + r()) / side * CELL, h = r(); Q.forEach(([a, b], k) => { pos.set([x, h, z], (i * 5 + k) * 3); e.set([i / blades, a, b], (i * 5 + k) * 3); }); id.set([0, 1, 2, 2, 1, 3, 2, 3, 4].map(k => i * 5 + k), i * 9); });
  return { pos, e, id, per: 9, n: blades };
}
function flowerPatch(plants, seed) {
  const r = rng(seed), D = 10, n = plants * D, pos = new Float32Array(n * 12), e = new Float32Array(n * 16), id = new Uint32Array(n * 6), K = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  for (let p = 0; p < plants; p++) { const x = r() * CELL, z = r() * CELL, h = r(); for (let j = 0; j < D; j++) { const i = p * D + j; K.forEach(([a, b], k) => { pos.set([x, h, z], (i * 4 + k) * 3); e.set([p / plants, a, b, j], (i * 4 + k) * 4); }); id.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6); } }
  return { pos, e, id, per: 6 * D, n: plants };
}
const cuts = (g, w) => STEPS.map(f => { const b = new THREE.BufferGeometry(); b.setAttribute("position", g.P ??= new THREE.BufferAttribute(g.pos, 3)); b.setAttribute("aE", g.E ??= new THREE.BufferAttribute(g.e, w)); b.setIndex(g.I ??= new THREE.BufferAttribute(g.id, 1)); b.setDrawRange(0, Math.ceil(g.n * f) * g.per); b.boundingSphere = new THREE.Sphere(new THREE.Vector3(CELL / 2, 0.3, CELL / 2), CELL * 0.8); return b; });

const PLACE = GROUND + /* glsl */`
uniform vec3 uEyeAt; uniform float uDetail; out vec3 vC;
#ifdef TURF
  in vec3 aAt, aUp;
#endif
vec3 rootAt(vec3 p, out vec3 up, out vec4 k, out float h) {
  #ifdef TURF
    up = aUp; k = vec4(0., 0., .75, 0.); h = 9.; return aAt;
  #else
    vec3 w = (modelMatrix * vec4(p.x, 0, p.z, 1)).xyz; k = kindAt(w.xz); h = landAt(w.xz); float e = .5; up = normalize(vec3(landAt(w.xz - vec2(e, 0)) - landAt(w.xz + vec2(e, 0)), 2. * e, landAt(w.xz - vec2(0, e)) - landAt(w.xz + vec2(0, e)))); w.y = h; return w;
  #endif
}
float thin(vec3 w, float rank, out float wide) { float D = distance(w, uEyeAt) / uDetail, f = clamp(pow(8. / max(D, 1.), 1.25), .05, 1.); wide = pow(f, -.62); return smoothstep(f, f * .8, rank + .0001) * smoothstep(70., 48., D); }
vec2 blown(vec2 p, float r) { float w = uWind.z, t = uTime; float g = noise(p * .16 - uGone.xy * .25 - uGone.zw * .5).r; return uWind.xy * w * (.25 + 1.5 * g * g) + vec2(sin(t * (2. + r * 2.) + r * 30.), cos(t * (1.7 + r * 2.) + r * 50.)) * (.03 + .06 * w); }
`;

const grassMaterial = turf => paint({
  side: THREE.DoubleSide, defines: turf ? { TURF: 1 } : {}, uniforms: { uEyeAt: { value: new THREE.Vector3() }, uDetail: { value: 1 } },
  vertex: PLACE + /* glsl */`
    in vec3 aE;
    void main() {
      vec3 up; vec4 k; float h, wide, r = position.y; vec3 w = rootAt(position, up, k, h); float r2 = fract(r * 31.7), r3 = fract(r * 77.3);
      float keep = thin(w, aE.x, wide); vec4 n = noise(w.xz * .30);
      vec4 m = noise(w.xz * .11 + 20.); float seed = smoothstep(.55, .78, m.a) * step(.72, r2); float tall = (.07 + .17 * r * r + .22 * smoothstep(.45, .8, n.r) * r2 + .34 * seed) * (.35 + .65 * uGrow.x) * mix(1., .55, k.y) * (1. + (wide - 1.) * .25);
      tall *= keep * smoothstep(.55, .1, k.x + (r2 - .5) * .3) * smoothstep(-.20, -.10, h - uLevel + (r3 - .5) * .05) * smoothstep(.05, .22, h + (r2 - .5) * .08); tall *= 1. - uSnow * (.55 + .45 * step(.25, r2));
      vec3 c = meadowPaint(w.xz, k); vec3 tip = mix(c * vec3(1.08, 1.10, .95), vec3(.52, .56, .22), r3 * r3 * .6 * (1. - uGrow.y)); tip = mix(tip, vec3(.56, .42, .20), uGrow.y * r3 * .8); tip = mix(tip, mix(vec3(.62, .50, .36), vec3(.52, .34, .36), r3), seed * .8 * uGrow.x); c = mix(c * (.80 + .2 * r2), tip, aE.z); tall *= smoothstep(.25, .55, k.z * .5 + n.g * .6);
      float a = r3 * 6.283; vec3 to = normalize(cameraPosition - w); vec3 sd = normalize(mix(vec3(cos(a), 0, sin(a)), normalize(vec3(to.z, 0., -to.x)), .72));
      vec2 lean = (vec2(cos(a * 3.), sin(a * 3.)) * (.25 + .5 * r2) + blown(w.xz, r)) * aE.z * aE.z; vec3 q = w - up * .015 + (up * aE.z * (1. - .22 * min(1., dot(lean, lean))) + vec3(lean.x, 0., lean.y) * .7) * tall + sd * aE.y * (.0055 + .006 * r2) * wide * (1. - aE.z * .4);
      gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (tall < .012) gl_Position = vec4(2, 2, 2, 1);
      #ifndef SHADOW
        vec3 N = normalize(up + vec3(lean.x, 0, lean.y) * .5 + vec3(cos(a), 0, sin(a)) * .3); float sun = sunAt(w + up * tall * (.35 + .65 * aE.z), up) * cloudShade(w.xz);
        c = mix(c, vec3(.86, .90, .96), uSnow * .6 * aE.z); vC = airOver(lit(c, q, N, .55 * aE.z, mix(.50, 1., aE.z), sun), q, cameraPosition);
      #endif
    }`,
  fragment: `in vec3 vC; void main() { o = vec4(vC, 1); }`,
});

const flowerMaterial = turf => paint({
  side: THREE.DoubleSide, defines: turf ? { TURF: 1 } : {}, uniforms: { uEyeAt: { value: new THREE.Vector3() }, uDetail: { value: 1 } },
  vertex: PLACE + /* glsl */`
    in vec4 aE;
    void main() {
      vec3 up; vec4 k; float h, wide, r = position.y; vec3 w = rootAt(position, up, k, h); float r2 = fract(r * 31.7), r3 = fract(r * 77.3), j = aE.w, jr = fract(r * 13.1 + j * .618);
      vec4 f = noise(w.xz * .13 + 3.), g = noise(w.xz * .5 + 17.); float drift = smoothstep(.40, .72, noise(w.xz * .085 + 41.).r * .7 + g.b * .3); float keep = thin(w, aE.x, wide) * step(r2 * .9 + .06, k.z * drift * 1.5) * step(k.x, .08) * step(k.y, .7) * smoothstep(-.12, .0, h - uLevel) * smoothstep(.08, .2, h);
      // which flower: rosebay in stands, cow parsley, buttercups, harebells
      int s = f.r > .60 && g.g > .42 ? 0 : f.g > .56 && r3 < .6 ? 1 : f.b > .47 ? 2 : 3; vec3 c, at; float sz, tall, open = uGrow.z;
      if (s == 0) { tall = .55 + .45 * r2; at = vec3(cos(j * 2.4), 0, sin(j * 2.4)) * .055 * (1.1 - j * .1); at.y = tall * (.48 + .054 * j); sz = .040 * (1.15 - j * .085); c = mix(vec3(.80, .30, .28), vec3(.88, .52, .46), jr); }
      else if (s == 1) { tall = .42 + .35 * r2; float a = j * 2.4 + r * 40., m = sqrt((j + .3) / 10.) * (.07 + .05 * r3); at = vec3(cos(a) * m, tall - m * m * 3. - .03 * jr, sin(a) * m); sz = .016 + .012 * jr; c = mix(vec3(.84, .86, .78), vec3(.93, .92, .90), jr); }
      else { float two = floor(j / 5.), pt = mod(j, 5.) * 1.2566 + r * 9., k2 = fract(r * 19. + two * .47); tall = .13 + .19 * k2; at = vec3(cos(two * 2.4 + r * 30.), 0, sin(two * 2.4 + r * 30.)) * .10 + vec3(cos(pt), .15, sin(pt)) * .011; at.y += tall; sz = .0125; c = s == 2 ? mix(vec3(.90, .66, .035), vec3(.95, .76, .10), jr) : mix(vec3(.20, .27, .78), vec3(.36, .36, .86), r3); }
      sz *= keep * smoothstep(r * .7, r * .7 + .3, open) * mix(1., wide, .7) * (1. - uSnow); vec2 bl = blown(w.xz, r) * at.y; vec3 q = w + up * at.y + vec3(at.x + bl.x * .55, 0, at.z + bl.y * .55);
      vec3 to = normalize(cameraPosition - q), n = normalize(to * .7 + up * .7 + (vec3(jr, r2, r3) - .5) * .8), a = normalize(cross(n, vec3(sin(jr * 9.), .3, cos(jr * 7.)))), b = cross(n, a); q += (a * aE.y + b * aE.z * .85) * sz;
      gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (sz < .001) gl_Position = vec4(2, 2, 2, 1);
      #ifndef SHADOW
        float sun = sunAt(q + up * .05, up) * cloudShade(w.xz); vC = airOver(lit(c * (.82 + .3 * jr), q, normalize(up + n * .5), .5, 1., sun), q, cameraPosition);
      #endif
    }`,
  fragment: `in vec3 vC; void main() { o = vec4(vC, 1); }`,
});

// Reeds stand in the water's edge. They go white as the century ends.
function reedPatch(n, seed) {
  const r = rng(seed), pos = [], e = [], id = [], at = []; const R = [[-1, 0], [1, 0], [-0.9, 0.35], [0.9, 0.35], [-0.6, 0.7], [0.6, 0.7], [0, 1]];
  for (let i = 0; i < n; i++) { const a = r() * 6.28, m = Math.sqrt(r()) * 1.9, x = Math.cos(a) * m + 2, z = Math.sin(a) * m + 2, h = r(), leaf = i % 3; if (i % 23 === 0) at.push(id.length); let o = pos.length / 3; R.forEach(([p, q]) => { pos.push(x, h, z); e.push(i / n, p, q, leaf); }); id.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4, o + 4, o + 3, o + 5, o + 4, o + 5, o + 6); if (leaf === 0) { for (let j = 0; j < 3; j++) { o = pos.length / 3; [[-1, 0], [0, -1], [1, 0], [0, 1]].forEach(([p, q]) => { pos.push(x, h, z); e.push(i / n, p, q, 10 + j); }); id.push(o, o + 1, o + 2, o, o + 2, o + 3); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e, 4)); g.setIndex(id); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(2, 0.8, 2), 3); at.push(id.length);
  return Array.from({ length: 10 }, (_, k) => { const c = new THREE.BufferGeometry(); for (const q in g.attributes) c.setAttribute(q, g.attributes[q]); c.setIndex(g.index); c.boundingSphere = g.boundingSphere; c.setDrawRange(0, at[k + 1]); return c; });       // the first tenth, two tenths... all
}
const reedMaterial = () => paint({
  side: THREE.DoubleSide, uniforms: { uEyeAt: { value: new THREE.Vector3() }, uDetail: { value: 1 } },
  vertex: PLACE + /* glsl */`
    in vec4 aE;
    void main() {
      vec3 w = (modelMatrix * vec4(position.x, 0, position.z, 1)).xyz; vec4 k = kindAt(w.xz); float h = landAt(w.xz), r = position.y, r2 = fract(r * 31.7), r3 = fract(r * 77.3), under = -h; w.y = h;
      float ok = smoothstep(.35, .6, k.a + (r2 - .5) * .3) * smoothstep(-.14, .02, under) * smoothstep(.85, .55, under + r3 * .2); float tall = (1.05 + .85 * r) * ok * mix(.8, 1., uGrow.x) + under * ok; float leaf = aE.w;
      vec3 c = mix(vec3(.13, .26, .07), vec3(.26, .36, .11), r2); c = mix(c, mix(vec3(.55, .42, .20), vec3(.66, .54, .32), r3), max(uGrow.y, .0)); c = mix(c, vec3(.88, .87, .82), uSeason.w * (.8 + .2 * r2)); c *= .82 + .3 * r3;
      float D = distance(w, uEyeAt), f = clamp(16. * uDetail / max(D, 1.), .1, 1.); ok *= smoothstep(f + .001, f * .75, aE.x); float y = leaf >= 10. ? .92 + .035 * (leaf - 10.) : aE.z * (leaf < .5 ? 1. : .72 + .2 * r3), a = r3 * 6.283; vec2 lean = vec2(cos(a), sin(a)) * (leaf < .5 || leaf >= 10. ? .10 : .42) + blown(w.xz, r) * .55 + vec2(0.);
      vec3 to = normalize(cameraPosition - w), sd = normalize(mix(vec3(cos(a * 5.), 0, sin(a * 5.)), vec3(to.z, 0, -to.x), .8)); vec3 q = w + vec3(lean.x * y * y, y * (1. - .12 * dot(lean, lean) * y), lean.y * y * y) * tall; float wd = (leaf < .5 ? .0055 : .010) * (1. + D * .022) / sqrt(f);
      if (leaf >= 10.) { q += (sd * aE.y * .028 + (vec3(lean.x, 1.2, lean.y)) * aE.z * .085) * step(.3, ok) * smoothstep(.2, .6, max(uSeason.w, uGrow.y * .8 + .2)) * (1. + D * .010); c = mix(vec3(.30, .20, .16), vec3(.55, .42, .33), r3); c = mix(c, vec3(.95, .94, .90), uSeason.w); } else q += sd * aE.y * wd * (1. - aE.z * .7);
      gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (ok < .05) gl_Position = vec4(2, 2, 2, 1);
      #ifndef SHADOW
        c = mix(c, vec3(.9, .93, .98), uSnow * step(.55, y) * step(.4, r2) * .8); float sun = sunAt(q, vec3(0, 1, 0)) * cloudShade(w.xz); vC = airOver(lit(c, q, normalize(vec3(cos(a), .8, sin(a))), .6, mix(.45, 1., y), sun), q, cameraPosition);
      #endif
    }`,
  fragment: `in vec3 vC; void main() { o = vec4(vC, 1); }`,
});

export function* sowGrass() {
  const group = new THREE.Group(), B = cuts(patch(1150, 6), 3), F = cuts(flowerPatch(40, 8), 4), Rg = reedPatch(230, 9), gm = grassMaterial(false), fm = flowerMaterial(false), rm = reedMaterial(), rm2 = reedMaterial(), cells = []; for (const m of [rm, rm2]) Object.assign(m.shadow.uniforms, { uEyeAt: m.uniforms.uEyeAt, uDetail: m.uniforms.uDetail }); const r = rng(3);
  for (let x = -120; x < 124; x += CELL, yield) for (let z = -120; z < 124; z += CELL) {
    const sd = shoreAt(x + 2, z + 2); if (sd < -9 || sd > 44) continue;
    let land = false, wet = false, rich = 0, reed = 0; for (const [a, b] of [[0, 0], [4, 0], [0, 4], [4, 4], [2, 2]]) { const h = heightAt(x + a, z + b); if (h > 0.1 && h < 16) { land = true; } if (h > -0.7 && h < 0.1) { wet = true; reed = Math.max(reed, groundAt(x + a, z + b, false).reeds); } if (land) rich = Math.max(rich, groundAt(x + a, z + b, false).meadow); }
    const y = heightAt(x + 2, z + 2), put = (g, m, layer) => { const q = new THREE.Mesh(g, m); q.position.set(x, 0, z); q.updateMatrixWorld(); q.matrixAutoUpdate = false; q.layers.set(layer); group.add(q); return q; };
    const c = { x: x + 2, z: z + 2, y, g: null, f: null, w: null };
    if (land) { c.g = put(B[0], gm, 1); if (rich > 0.3) c.f = put(F[0], fm, 1); }
    if (wet && reed > 0.3) { c.w = put(Rg[9], rm, 1); c.w2 = put(Rg[2], rm2, 5); c.w2.layers.set(6); c.w2.layers.enable(7); /* in the far shadows a reed is less than a dot */ c.w2.castShadow = true; c.w2.customDepthMaterial = rm2.shadow; }
    if (c.g || c.w) cells.push(c);
  }
  // Up on the rocks: a thin turf, with flowers.
  const turf = [grassMaterial(true), flowerMaterial(true)], tops = []; for (const p of FLATS) for (const [k, src, per, w] of [[0, patch(1500, 21), 5, 3], [1, flowerPatch(34, 22), 40, 4]]) {
    yield;
    const at = new Float32Array(src.pos.length), up = new Float32Array(src.pos.length); for (let i = 0; i < src.n; i++) { let x, z, t = 0; do { const a = r() * 6.283, m = Math.sqrt(r()) * p.r * 0.86; x = p.x + Math.cos(a) * m; z = p.z + Math.sin(a) * m; } while (topAt(x, z) === null && t++ < 30); for (let j = i * per; j < (i + 1) * per; j++) { at.set([x, p.h, z], j * 3); up[j * 3 + 1] = 1; } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(src.pos, 3)); g.setAttribute("aE", new THREE.BufferAttribute(src.e, w)); g.setAttribute("aAt", new THREE.BufferAttribute(at, 3)); g.setAttribute("aUp", new THREE.BufferAttribute(up, 3)); g.setIndex(new THREE.BufferAttribute(src.id, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(p.x, p.h, p.z), p.r); const m = new THREE.Mesh(g, turf[k]); m.layers.set(1); group.add(m); tops.push(m); }
  // Some three thousand squares of it, a few dozen in the picture: the rest aren't in the scene at all, or each would be passed over by hand in every drawing of the lake. `all` has them.
  group.updateMatrixWorld = () => {}; // each was put where it stands as it was made
  const all = (group.userData.all = [...group.children]), always = all.filter(m => m.material === rm || m.material === rm2);
  group.userData.choose = (eye, detail, frustum) => {
    const shown = (group.children = [...always]);
    for (const m of turf) { m.uniforms.uEyeAt.value.copy(eye); m.uniforms.uDetail.value = detail; } for (const m of tops) m.visible = m.geometry.boundingSphere.center.distanceTo(eye) < 60 * detail; shown.push(...tops.filter(m => m.visible));
    for (const m of [gm, fm, rm, rm2]) { m.uniforms.uEyeAt.value.copy(eye); m.uniforms.uDetail.value = m === rm2 ? detail * 0.3 : detail; }
    const s = new THREE.Sphere(new THREE.Vector3(), 3.4);
    for (const c of cells) {
      const D = Math.max(1, Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z) - 2.6) / detail; s.center.set(c.x, c.y + 0.4, c.z); const seen = D < 68 && frustum.intersectsSphere(s), f = Math.min(1, Math.max(0.05, (8 / D) ** 1.25)); let i = 0; while (i < STEPS.length - 1 && STEPS[i + 1] >= f) i++;
      if (c.w) { const k = q => Math.min(9, Math.floor(Math.min(1, Math.max(0.1, 16 * q / (D * detail))) * 10)); c.w.geometry = Rg[k(detail)]; c.w2.geometry = Rg[k(detail * 0.3)]; }
      if (seen && c.g) { c.g.geometry = B[i]; c.g.frustumCulled = false; shown.push(c.g); } if (seen && c.f) { c.f.geometry = F[i]; c.f.frustumCulled = false; shown.push(c.f); }
    }
  };
  return group;
}

