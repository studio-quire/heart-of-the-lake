// What the hall has only while it's off the lake: the two great carp it rides on, the lotus carved under its dish, and
// the water it sheds. Fetched when a flight is near, so nobody else pays for it. All of it is in the hall's own numbers and hangs in
// place.hall. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, U } from "../gl.js";
import { TERRACE } from "../pavilion/plan.js";
import { carp, carpMaterial } from "./carp.js";

const RIM = TERRACE.steps[1][0] + 0.10;
// The dish: a lotus open on the water, seen from below. Three rounds of petals, and in the middle the pod.
function dish() {
  const P = [[0, -5.2], [3, -5.12], [6, -4.86], [9, -4.32], [11.5, -3.6], [13.4, -2.8], [15, -1.85], [16.1, -0.95], [RIM - 0.12, -0.35], [RIM, 0], [RIM - 0.02, 0.16]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(P, 96), m = paint({ side: THREE.DoubleSide,
    vertex: "out vec3 vP, vN, vL; void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; vL = position; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragment: /* glsl */`in vec3 vP, vN, vL; uniform mat4 modelMatrix;
      // One round of n petals from r0 out to r1: x how far across a petal (0 its vein, 1 its edge), y how far along; x > 1 is outside.
      vec2 petal(float r, float a, float n, float turn, float r0, float r1) { float k = 3.14159265 / n, t = (r - r0) / (r1 - r0), c = abs(mod(a + turn * k + k, 2. * k) - k) / k; if (t < 0. || t > 1.) return vec2(9., t); float w = 1.02 * sqrt(max(0., 1. - pow(t, 3.2))) * (1. - .10 * (1. - t)); return vec2(c / max(w, .001), t); }
      void main() {
        vec3 F = normalize(vN); if (dot(F, cameraPosition - vP) < 0.) F = -F; float r = length(vL.xz), a = atan(vL.z, vL.x); vec2 rad = vL.xz / max(r, .01); Dab b = dabG(vL.xz, dFdx(vL.xz), dFdy(vL.xz), .5); vec2 q = vL.xz + b.off * .12; float R = length(q), A = atan(q.y, q.x), px = fwidth(r);
        vec4 n = noise(q * .5), n2 = noise(q * 2.1); vec3 c = vec3(.30, .085, .045), tilt = vec3(0); float gold = 0., deep = 1.;
        vec3 one = vec3(.62, .20, .13), two = vec3(.10, .27, .26), three = vec3(.60, .40, .20);
        for (int i = 0; i < 3; i++) { vec4 s = i == 0 ? vec4(28., 0., 11.0, 16.6) : i == 1 ? vec4(20., 1., 7.2, 12.6) : vec4(12., 0., 3.1, 8.4); vec2 p = petal(R, A, s.x, s.y, s.z, s.w); if (p.x > 1.) { deep *= mix(1., .55, smoothstep(1.35, 1., p.x) * step(0., p.y) * step(p.y, 1.)); continue; }
          vec3 col = i == 0 ? one : i == 1 ? two : one; float e = 1. - p.x; c = mix(col * .62, col * 1.25, smoothstep(0., .8, e)) ; c = mix(c, three, smoothstep(.55, 1., p.y) * .55); deep = .72 + .42 * smoothstep(0., 1., p.y);
          float wide = 3.14 / s.x * R; gold = max(smoothstep(.075 + px, .03, e * wide) , smoothstep(.030 + px, .008, p.x * wide) * step(.08, p.y) * step(p.y, .8) * .7); float in2 = abs(p.x - .62); gold = max(gold, smoothstep(.022 + px, .006, in2 * wide) * step(p.y, .86) * .6);
          float side = sign(mod(A + s.y * 3.14159265 / s.x + 3.14159265 / s.x, 6.2831853 / s.x) - 3.14159265 / s.x); tilt = vec3(-rad.y, 0., rad.x) * side * p.x * .55 - vec3(rad.x, 0., rad.y) * .25 * (1. - p.y); }
        if (R < 3.25) { c = vec3(.60, .40, .18) * (.8 + .3 * n.r); gold = max(gold, smoothstep(.09, .04, abs(R - 3.15))); for (int i = 0; i < 7; i++) { float w = float(i) * 1.0472; vec2 o = i == 6 ? vec2(0) : vec2(cos(w), sin(w)) * 1.8; float d = length(q - o); c = mix(c, vec3(.13, .20, .14), smoothstep(.58, .52, d)); gold = max(gold, smoothstep(.07, .03, abs(d - .58))); } }
        c *= (.80 + .30 * n.r + .14 * n2.g) * deep; c = mix(c, vec3(.42, .22, .12), smoothstep(.62, .85, n2.b) * .35); c = mix(c, vec3(.95, .55, .15), gold * (.75 + .25 * n.g)); c *= .92 + .16 * b.id;
        vec3 N = normalize(F + mat3(modelMatrix) * tilt * step(vL.y, -.3)); float sun = sunAt(vP, F); vec3 l = lit(c, vP, N, 0., 1., sun);
        /* what the lit lake throws up at it, moving while it's low */
        float low = smoothstep(26., 2., vP.y), k = pow(max(0., 1. - abs(noise(vP.xz * .8 + uTime * .16).r - noise(vP.xz * .7 - uTime * .13 + 9.).g) * 1.7), 9.); l += c * (uShade * .35 + uSunC * max(0., uSun.y) * .22 + uGlow * .08) * max(0., -N.y + .2); l += c * uSunC * k * low * .45 * max(0., uSun.y + .1); l += gold * uLampC * uLampOn * .05;
        o = vec4(airOver(l, vP, cameraPosition), 1); }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = "lotus dish"; mesh.layers.set(1); return mesh;
}
// Water coming off the rim in a curtain as it lifts, thinning to threads, and white water where it broke out.
function shed() {
  const own = { uDrop: { value: 0 }, uMuch: { value: 0 } }, white = { value: 0 }, g = new THREE.CylinderGeometry(RIM - 0.05, RIM - 0.05, 1, 128, 24, true); g.translate(0, -0.5, 0);
  const falls = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: own,
    vertex: "uniform float uDrop; out vec3 vP; out vec2 vF; void main() { vec3 p = position; float far = -p.y * uDrop; p.xz *= 1. + .012 * sqrt(far); p.y = -far; vec4 w = modelMatrix * vec4(p, 1); w.xz += uWind.xy * uWind.z * far * far * .004; vP = w.xyz; vF = vec2(atan(position.z, position.x), far); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragment: /* glsl */`in vec3 vP; in vec2 vF; uniform float uDrop, uMuch; void main() { float t = sqrt(vF.y * .204) - uTime, x = vF.x * 34.; x += (noise(vec2(x * .7, t * 2.2)).b - .5) * .9 * smoothstep(0., 2.5, vF.y); float wide = noise(vec2(x * .16, 3.)).r, a = noise(vec2(x * 1.1, t * 1.3)).r * .45 + noise(vec2(x * 3.1 + 7., t * 4.1)).g * .55, k = smoothstep(1. - uMuch * .75, 1.35 - uMuch * .75, a + (wide - .5) * .7) * smoothstep(0., .4, vF.y);
      float s = noise(vec2(x * 4.6, t * 6.)).r * .5 + noise(vec2(x * 11., t * 15.)).g * .5; k *= mix(1., smoothstep(.30, .62, s), .45 + .5 * smoothstep(.3, 4., vF.y)); /* threads, that come down it at the pace things fall */ k *= mix(1., .35, smoothstep(6., 26., vF.y)); float end = uDrop - vF.y; k *= mix(1., .35 + .9 * noise(vec2(x * 1.7, uTime * 2.)).b, smoothstep(1.8, .0, end)); if (k < .02) discard;
      vec3 l = vec3(.86, .92, .92) * (skyOn(vec3(0, 1, 0)) + uSunC * .45 * sunAt(vP, vec3(0, 1, 0))); l *= .86 + .3 * s; o = vec4(airOver(l, vP, cameraPosition), k * .78); }` }));
  const ring = new THREE.RingGeometry(9, 27, 128, 1); ring.rotateX(-Math.PI / 2); const foam = new THREE.Mesh(ring, paint({ transparent: true, depthWrite: false, uniforms: { uMuch: white },
    vertex: "out vec3 vP; void main() { vec4 w = vec4(position.x, uLevel + .025, position.z, 1); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragment: /* glsl */`in vec3 vP; uniform float uMuch; void main() { float r = length(vP.xz), t = uTime; vec2 d = vP.xz / r; float n = noise(vP.xz * 1.1 - d * t * .5).r * .6 + noise(vP.xz * 3.3 - d * t * 1.1 + 5.).g * .4, band = exp(-pow((r - 17.2) / 2.6, 2.)) + .45 * exp(-pow((r - 21.) / 3.5, 2.)), k = smoothstep(1.02 - .75 * uMuch * band, 1.12 - .62 * uMuch * band, n + .22) * uMuch; if (k < .02) discard; vec3 l = vec3(.88, .92, .92) * (skyOn(vec3(0, 1, 0)) + uSunC * .5 * sunAt(vP, vec3(0, 1, 0)) + lampsOn(vP, vec3(0, 1, 0), .6)); o = vec4(airOver(l, vP, cameraPosition), k * .8); }` }));
  for (const m of [falls, foam]) { m.frustumCulled = false; m.layers.set(1); m.renderOrder = 34; } return { falls, foam, own, white };
}

/** {group, tell(hall, seconds, dt)}: what hangs in the hall's frame. */
export function rising(place) {
  const group = new THREE.Group(), swim = { value: 0 }, effort = { value: 0 }, mat = carpMaterial(swim, effort), silk = carpMaterial(swim, effort, true), pair = [
    carp({ side: -1, col: [.80, .36, .045], back: [.90, .55, .16], mark: [.93, .70, .36], fin: [.88, .52, .18], seed: 3 }),
    carp({ side: 1, col: [.52, .050, .030], back: [.62, .075, .035], mark: [.92, .82, .68], fin: [.78, .34, .22], seed: 8 })].map(two => two.map((g, i) => { const m = new THREE.Mesh(g, i ? silk : mat); m.castShadow = true; m.customDepthMaterial = m.material.shadow; m.name = i ? "great carp's fins" : "great carp"; m.renderOrder = i ? 32 : 0; m.frustumCulled = false; group.add(m); return m; }));
  const under = dish(), { falls, foam, own, white } = shed(); group.add(under, falls); place.scene.add(foam); let swum = 0, rings = 0;
  return { group, pair, get much() { return own.uMuch.value; },
    tell(h, now, dt) {
      const f = h.flight, out = h.y > 0.5; group.visible = out; if (place.pavilion?.parts.dish && out) place.pavilion.parts.dish.visible = false; place.pavilion?.small(!out);
      const hard = !h.up || !f ? 0.4 : now < f.aloft ? 1 : now > f.face && now < f.leaves ? 0.12 : 0.45; effort.value += (hard - effort.value) * (dt > 0.2 ? 1 : Math.min(1, Math.abs(dt) * 0.5)); swum += dt * (0.38 + 0.42 * effort.value); swim.value = swum;
      // as long as a street: nothing they do is quick, but the climb is work
      // Off the rim it pours, then drips; round about the lake is white for as long as the hall's near it.
      const s = f && h.up ? (now - f.lifts) / 1000 : -1, wet = s < 0 ? 0 : Math.exp(-Math.max(0, s - 24) / 16) * Math.min(1, Math.max(0, (52 - s) / 14)), near = Math.max(0, 1 - h.y / 15); own.uDrop.value = Math.max(0.01, h.y - U.uLevel.value + 0.1); own.uMuch.value = h.up ? (s < 60 ? Math.max(wet * Math.min(1, h.y / 0.8), 0) : 0) : 0; falls.visible = own.uMuch.value > 0.03; foam.visible = h.stir > 0.02 && h.y < 15;
      white.value = Math.max(h.stir, wet * 0.8) * near; if (h.stir > 0.05 && h.y < 7 && (rings -= dt) < 0) { rings = 0.32; const a = Math.random() * 6.283; place.water.ring(Math.cos(a) * 17.5, Math.sin(a) * 17.5, 0.6 + h.stir); }
    } };
}
