// Under the water: behind the painting. The lake above is painted on silk; from down here one sees the back of it, lit from the other side, and past the rim of that round of light the water's a dark mirror. (Claude Opus 5.6.)
// The world above is drawn once, into the picture the reflection has otherwise (Water.map, which nobody sees from here), from just over the water above one's head; the underside reads it bent, as water bends it. Of what's near, only what's in the water is drawn at all.
import * as THREE from "three";
import { U, paint, quality } from "./gl.js";
import { SLOPE } from "./water.js";

export const FAR = 34;                          // m: nothing's seen further off than this down here
const REACH = 14, STEEPEST = 3.6, N = 1.333;    // how far off what's above is taken to be, for bending the way to it; the widest that's looked, as a tangent; water
const DIM = .5, V = () => new THREE.Vector3(), lerp = (a, b, t) => a + (b - a) * t, murkAlong = up => ['x', 'y', 'z'].map(k => lerp(U.uMurk.value[k], U.uMurkUp.value[k], up)); // DIM: how much less light there is

export class Under {
  constructor(place) {
    this.place = place; const w = place.water; this.eye = new THREE.PerspectiveCamera(); this.eye.layers.mask = w.eye.layers.mask; this.group = new THREE.Group(); this.group.visible = false; this.group.name = "under";
    const g = new THREE.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); g.scale(FAR, 1, FAR); g.computeVertexNormals();
    this.top = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: { uMirror: w.own.uMirror, uVP: w.own.uVP, uRings: w.own.uRings, uRain: w.own.uRain, uBoats: w.own.uBoats, uHow: w.own.uHow, uCalm: { value: globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? .4 : 1 } /* everything over one trembles: less, for whoever has asked for less */ },
      vertex: "out vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
      fragment: SLOPE + /* glsl */`in vec3 vP; uniform sampler2D uMirror; uniform mat4 uVP; uniform float uCalm;
        vec3 above(vec3 q, vec3 R) { vec4 c = uVP * vec4(q, 1.); vec2 uv = c.xy / max(c.w, 1e-3) * .5 + .5, k = clamp(uv, .004, .996); vec3 m = textureLod(uMirror, k, 0.).rgb; if (!(m.r + m.g + m.b < 60.)) m = uHor; float off = c.w < .01 ? 1. : distance(uv, k); return off > 0. ? mix(m, bareSky(R), smoothstep(0., .10, off)) : m; }
        void main() {
          vec3 E = cameraPosition, st; float far = length(vP - E); vec2 rp = vec2(vP.x * .94 - vP.z * .34, vP.x * .34 + vP.z * .94);
          Dab b = dabOn(rp - uGone.xy * .05, vP, .34, st); vec3 P = vP + st * .55; P.y = vP.y; float ring; vec2 s = slope(P.xz, far, ring) * 1.5 * uCalm + wob(b.id).xz * .012;
          vec3 v = normalize(P - E), n = normalize(vec3(-s.x, 1., -s.y)); float c1 = max(dot(v, n), 1e-3), k = 1. - ${(N * N).toFixed(4)} * (1. - c1 * c1);
          vec3 r = reflect(v, n); vec3 c = murkAt(normalize(vec3(r.x, min(r.y, -.05), r.z))) * (.80 + .30 * b.id);                       // the bed's own dark, given back
          if (k > 0.) { float c2 = sqrt(k); vec3 R = normalize(v * ${N} + n * (c2 - ${N} * c1)); R.y = max(R.y, .012); float rs = (${N} * c1 - c2) / (${N} * c1 + c2), rp2 = (c1 - ${N} * c2) / (c1 + ${N} * c2), F = clamp(.5 * (rs * rs + rp2 * rp2), 0., 1.);
            vec3 q = P + normalize(R) * ${REACH.toFixed(1)}, m = above(q, R); m *= .94 + .12 * b.id + .10 * (b.bristle - .5); c = mix(m * 1.12, c, F); }
          vec4 t = noise(vec2(rp.x * .8, rp.y * 5.)); c *= 1. + (t.r - .5) * .14; c = mix(c, c * vec3(.55, .56, .60), ring * .5);
          if (uIce > 0.) { float th = uIce * 1.05 - max(0., uLevel - landAt(P.xz)) * .9 + (noise(P.xz * .17).r - .5) * 1.1, ic = smoothstep(.10, .26, th); c = mix(c, (uShade * 1.5 + uSunC * .25 * max(uSun.y, 0.)) * vec3(.72, .84, .88) * (.8 + .4 * b.id), ic * .85); }
          if (aboard(vP.xz)) c = murkAt(vec3(0., -1., 0.)) * .42 * (.85 + .3 * b.id);          // the bottom of a boat
          o = vec4(mix(c, airOver(c, vP, E), smoothstep(1.5, 15., far)), 1.); }` }));
    // The bed: rings about whoever's looking, laid on the land as its picture has it.
    const pos = [], ix = [], A = 72, R = [0, .5, 1, 1.6, 2.2, 2.9, 3.6, 4.4, 5.2, 6.1, 7, 8, 9.2, 10.6, 12.4, 15, 19, 25, 34]; R.forEach((r, i) => { for (let j = 0; j <= A; j++) { const a = j / A * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i && j < A) { const p = i * (A + 1) + j, q = p - A - 1; ix.push(q, q + 1, p, q + 1, p + 1, p); } } });
    const bed = new THREE.BufferGeometry(); bed.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); bed.setIndex(ix);
    this.bed = new THREE.Mesh(bed, paint({ side: THREE.DoubleSide,
      vertex: "out vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1)).xyz; vP.y = landAt(vP.xz); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
      fragment: /* glsl */`in vec3 vP; void main() {
        vec3 st; vec2 lie = vec2(vP.x * .82 + vP.z * .57, vP.z * .82 - vP.x * .57); Dab b = dabOn(lie * vec2(.45, 1.), vP, .55, st); vec3 P = vP + st; vec4 n = noise(P.xz * vec2(.16, .30)), f = noise(lie * vec2(.35, 3.2)); float e = .6; vec3 N = normalize(vec3(landAt(P.xz - vec2(e, 0.)) - landAt(P.xz + vec2(e, 0.)), 2. * e, landAt(P.xz - vec2(0., e)) - landAt(P.xz + vec2(0., e))));
        vec3 c = mix(vec3(.60, .60, .50), vec3(.44, .50, .45), n.r) * (.86 + .26 * b.id); c = mix(c, vec3(.30, .38, .33), smoothstep(.58, .74, n.g) * .5); c *= 1. - .22 * smoothstep(.56, .70, f.g);
        vec2 g = uGone.xy * .10 + P.xz * .55; float w = noise(g).r + noise(g * 1.9 + 5. - uTime * .05).g, lines = smoothstep(.09, .0, abs(w - 1.)) ;                       // where the water above gathers the light
        o = vec4(airOver(1.7 * c * (uShade * .75 + uSunC * max(uSun.y, .0) * (.30 + .75 * lines * uCloudL.w)) + c * lampsOn(P + vec3(0., 2.5, 0.), N, .8) * .25, vP, cameraPosition), 1.); }` }));
    // And where there's nothing: silk, with less and less laid on it.
    this.nothing = new THREE.Mesh(new THREE.SphereGeometry(FAR * .97, 32, 20), paint({ side: THREE.BackSide, depthWrite: false,
      vertex: "out vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1); }",
      fragment: /* glsl */`in vec3 vD; void main() { vec3 d = normalize(vD); vec2 q = vec2(atan(d.z, d.x) * 4., d.y * 5.); vec4 n = noise(q * vec2(1.2, 3.4) + uGone.xy * .02), m = noise(q * .5 + 9.); vec3 c = murkAt(d); c *= 1. + (n.r - .5) * .16 * smoothstep(.35, .7, m.r); o = vec4(c, 1.); }` }));
    this.nothing.renderOrder = -50; for (const m of [this.top, this.bed, this.nothing]) { m.layers.set(1); m.frustumCulled = false; this.group.add(m); } place.scene.add(this.group);
  }
  /** What colour it is down here: jade by day, amber over plum while the sun's low, and by night the blue that's left; each with the day's own turn in it, since it's made of the sky's colours. */
  light() {
    const rose = this.place.state?.rising ? 1 : 0, night = U.uNight.value, day = U.uCloudL.value.w, low = Math.max(0, 1 - night - day), of = k => U[k].value.toArray(), Z = of("uZen"), H = of("uHor"), S = of("uShade"), G = of("uGlow");
    const rich = (c, k) => { const l = c[0] * .21 + c[1] * .72 + c[2] * .07; return c.map(v => Math.max(0, l + (v - l) * k)); }, tint = (c, d, l, n) => c.map((v, i) => v * (d[i] * day + l[i] * low + n[i] * night));
    U.uMurkUp.value.set(...tint(rich(Z.map((v, i) => v * .50 + H[i] * .38 + G[i] * .30), 1.25), [.42, .90, .80], rose ? [.66, .88, .86] : [1.08, .72, .40], [.42, .86, 1.10])); U.uMurk.value.set(...tint(rich(S.map((v, i) => v * .8 + H[i] * .15), 1.25), [.11, .37, .41], rose ? [.15, .31, .42] : [.33, .195, .20], [.08, .26, .42]), 0.155);
  }
  /** The world above, as it comes in at the water's surface: only as much of it as whoever's looking has before them. choose: has the trees and grass choose for that eye. */
  look(c, choose) {
    const y = U.uLevel.value, e = this.eye, E = c.position, dirs = [], p = V(), n = 9; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      p.set(i / (n - 1) * 2.1 - 1.05, j / (n - 1) * 2.1 - 1.05, 0.5).unproject(c).sub(E).normalize(); if (p.y < 0.05) continue; const t = (y - E.y) / p.y, k = 1 - N * N * (1 - p.y * p.y); if (t > FAR) continue; const R = p.clone().multiplyScalar(N); R.y = Math.sqrt(Math.max(k, 0.0004)); if (k < 0) { const l = Math.hypot(R.x, R.z); R.x /= l; R.z /= l; }
      dirs.push(R.normalize().multiplyScalar(REACH).add(new THREE.Vector3(p.x, 0, p.z).multiplyScalar(t)).normalize()); }
    this.seen = dirs.length > 0; if (!this.seen) return; const mid = dirs.reduce((s, d) => s.add(d), V()).normalize(); e.position.set(E.x, y + 0.14, E.z); e.up.set(0, 1, 0); if (mid.y > 0.985) e.up.copy(V().set(0, 1, 0).applyQuaternion(c.quaternion)); e.lookAt(V().copy(e.position).add(mid)); e.updateMatrixWorld();
    const q = e.quaternion.clone().invert(), box = [9, -9, 9, -9]; for (const d of dirs) { d.applyQuaternion(q); const w = Math.max(-d.z, 0.05), a = Math.max(-STEEPEST, Math.min(STEEPEST, d.x / w)), b = Math.max(-STEEPEST, Math.min(STEEPEST, d.y / w)); box[0] = Math.min(box[0], a); box[1] = Math.max(box[1], a); box[2] = Math.min(box[2], b); box[3] = Math.max(box[3], b); }
    const near = 0.12, [l, r, b, t] = box.map((v, i) => (v + (i % 2 ? 0.12 : -0.12)) * near); e.projectionMatrix.makePerspective(l, r, t, b, near, 2600); e.projectionMatrixInverse.copy(e.projectionMatrix).invert(); choose(e);
    const w = this.place.water; w.own.uVP.value.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse); const R = w.r, keep = R.getRenderTarget(); R.setRenderTarget(w.map); R.clear(); U.uMurk.value.w = -1; R.render(this.place.scene, e); U.uMurk.value.w = 0; R.setRenderTarget(keep);
  }
  /** Draws what's in the water, with the rest of the world out of the way meanwhile. */
  draw(f, c) {
    const P = this.place, y = U.uLevel.value, away = []; for (const o of this.dry()) if (o?.visible) { o.visible = false; away.push(o); }
    this.group.visible = true; this.top.position.set(c.position.x, y + 0.03 /* over the lotus leaves, which are seen from here themselves */, c.position.z); this.bed.position.set(c.position.x, 0, c.position.z); this.nothing.position.copy(c.position); this.group.updateMatrixWorld(true); const { far } = c; c.far = FAR; c.updateProjectionMatrix(); this.light(); const dims = this.dims();
    try { f(); } finally { dims(); U.uMurk.value.w = 0; this.group.visible = false; for (const o of away) o.visible = true; c.far = far; c.updateProjectionMatrix(); }
  }
  // Whoever's painted by three.js's own lights (the people every phone has, web/people; an oar) knows nothing of the murk, and was as bright down there as ashore, cut out and stuck on. For them it's in the lights and the fog while this is drawn. Gives what puts those back.
  dims() {
    const s = this.place.scene, F = s.fog, lights = s.children.filter(o => o.isLight).map(o => [o, o.color.clone()]); const up = U.uMurkUp.value, most = Math.max(up.x, up.y, up.z, 1e-3), was = [F.color.clone(), F.density];
    for (const [l] of lights) { const { color: c } = l; c.setRGB(c.r * DIM * lerp(.8, up.x / most, .6), c.g * DIM * lerp(.8, up.y / most, .6), c.b * DIM * lerp(.8, up.z / most, .6)); } F.color.setRGB(...murkAlong(.25)); F.density = .125;
    return () => { for (const [l, c] of lights) l.color.copy(c); F.color.copy(was[0]); F.density = was[1]; };
  }
  // What stands over the water, or on land.
  *dry() {
    const P = this.place, S = P.scene; yield* S.children.filter(o => ["land", "sky", "ridges", "lamps along the way"].includes(o.name)); yield* [P.water.mesh, P.rock, P.trees, P.grass, P.town, P.mark, P.cranes, P.airLotus, P.fall, P.papers?.mesh]; yield* P.moving;
    for (const x of [P.gate, P.grotto, P.small, P.arbour, P.round, P.songs, P.songsFar, P.supper, P.teahouse, P.great, P.bloom]) yield x?.group; for (const o of P.pavilion?.raised.children ?? []) if (!["terrace", "skirt", "dish", "carp"].includes(o.name)) yield o;
  }
}
