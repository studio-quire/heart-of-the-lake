// What comes out of the great face's mouth: petals, on its breath; and what burns behind its doors, a lamp for every two who've opened
// them together. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng } from "../gl.js";
import { FACE, WALL, HOLLOW, Y, Z } from "./plan.js";
const FLOOR = Y + 0.13; // WITHIN.y, not asked for by name: a page open since before an update may have the old shore.js

const KITE = [[-1, 0], [0, -1], [1, 0], [0, 1]];
export function breath() {
  const N = 170, r = rng(31), pos = [], e = [], id = []; for (let i = 0; i < N; i++) { const p = [r(), r(), r()], a = r(), b = i / N; KITE.forEach(q => { pos.push(...p); e.push(a, b, ...q); }); const o = i * 4; id.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e, 4)); g.setIndex(id); const own = { uMuch: { value: 0.5 } };
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: own,
    vertex: /* glsl */`in vec4 aE; uniform float uMuch; out vec3 vC; out vec2 vQ;
      void main() { float a = aE.x, i = aE.y, len = 13. + 9. * a, t = fract(uTime / len + i * 7.31), s = t * len;                                       // each goes its own way and begins again
        vec3 p = vec3((position.x - .5) * 5., 1.3 + position.y * 4.6, ${(WALL.z - Z + 0.4).toFixed(2)});                                               // out of the doors, slower as they go, and then down and about on whatever wind there is
        float out2 = 26. * (1. - exp(-s * .22)) * (.55 + .7 * position.z); p += vec3((position.x - .5) * out2 * .9, .9 * sin(s * .5 + a * 40.) * min(1., s * .3) + 1.6 * exp(-(s - 5.) * (s - 5.) * .06) - .045 * s * s * (.55 + .5 * a), out2);
        p += vec3(sin(s * 1.3 + a * 50.), sin(s * 1.9 + a * 70.) * .4, cos(s * 1.1 + a * 30.)) * .42 + vec3(uWind.x, 0., uWind.y) * uWind.z * .22 * s; p += vec3(${FACE.x}., ${Y}, ${Z.toFixed(2)});
        float floorY = length(p.xz - vec2(${FACE.court.x}., ${FACE.court.z})) < ${FACE.court.r}. ? ${(Y + 0.03).toFixed(2)} : uLevel + .02; bool down = p.y < floorY; p.y = max(p.y, floorY);
        vec3 ax = down ? vec3(sin(a * 90.), 0., cos(a * 90.)) : normalize(vec3(sin(s * 2.6 + a * 99.), cos(s * 1.9 + a * 50.), .4)), to = down ? vec3(0., 1., 0.) : normalize(cameraPosition - p), ab = normalize(cross(ax, to)); float D = distance(p, cameraPosition), size = (.026 + .020 * a) * smoothstep(0., .04, t) * smoothstep(1., .93, t); bool on = position.z * .3 + i * .7 < uMuch; size = max(size, D * .0008 * step(.001, size)); vQ = aE.zw;
        vec3 q = p + (ax * aE.z * 1.5 + ab * aE.w) * size; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (!on || D < .3) gl_Position = vec4(2., 2., 2., 1.);
        #ifndef SHADOW
        vec3 c = i < .7 ? mix(vec3(.80, .22, .22), vec3(.93, .52, .46), a) : mix(vec3(.96, .78, .70), vec3(.95, .66, .42), a); vec3 l = c * (skyOn(vec3(0, 1, 0)) + uSunC * sunAt(p, vec3(0, 1, 0)) * .8 + lampsOn(p, to, 1.)) + c * uLampC * uLampOn * exp(-s * .5) * 1.2; vC = airOver(l, p, cameraPosition);
        #endif
      }`, fragment: "in vec3 vC; in vec2 vQ; void main() { vec2 p = vQ; float w = .72 * sqrt(max(0., 1. - p.x * p.x)) * (.62 + .38 * p.x); if (abs(p.x) + abs(p.y) > .96 || abs(p.y) > w) discard; o = vec4(vC * (.82 + .26 * p.x), 1); }" }));
  m.frustumCulled = false; m.layers.set(1); m.castShadow = false; m.userData.tell = (S, open) => { own.uMuch.value = Math.min(1, 0.42 + 0.6 * open) * (1 - 0.6 * Math.max(S.weather.rain, S.weather.snow)); }; return m;
}

// Paper lanterns, red and orange and gold (never white, which is for mourning), one for each lamp, hung at every height in the dark behind the doors, the first of them where they're seen at once. One can come down on its string to somebody's
// hand (web/world/sleeper.js), a little larger there and turning, and brighter if it's their own. And they all lie in the floor, as in still water.
export function hearth() {
  const MOST = 420, r = rng(17), { z0, z1, half: R, h } = HOLLOW, at = [], pos = [], e = [], id = [], nth = [];
  for (let i = 0; i < MOST; i++) { let best = null; for (let k = 0; k < 14; k++) { const a = r() * Math.PI, w = Math.sqrt(r()) * 0.9, deep = Math.min(1, 0.35 + i / 60), p = [-Math.cos(a) * R * w * (i < 40 ? 0.62 : 0.95), Y + 2.15 + r() * (i < 40 ? 4.2 : h * 0.88) /* over people's heads */, z0 - 0.9 - Math.sin(a) * (z0 - z1 - 1.4) * w * deep], d = Math.min(9, ...at.map(q => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 0.8, q[2] - p[2]))); if (!best || d > best.d) best = { d, p }; } at.push(best.p); }
  at.forEach((p, i) => { const c = r(), s = 0.15 + 0.10 * r(); for (const part of [0, 1]) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => { pos.push(...p); e.push(c, s, ...q, part); nth.push(i); }); const o = pos.length / 3 - 4; id.push(o, o + 1, o + 2, o, o + 2, o + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e.filter((_, i) => i % 5 < 4), 4)); g.setAttribute("aPart", new THREE.Float32BufferAttribute(e.filter((_, i) => i % 5 === 4), 1)); g.setAttribute("aNth", new THREE.Float32BufferAttribute(nth, 1)); g.setIndex(id); g.setDrawRange(0, 0);
  const own = { uWho: { value: new THREE.Vector4(-1, -1, -1, -1) }, uOwn: { value: new THREE.Vector4() }, uCome: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) } }, F = (FLOOR + 0.012).toFixed(3);
  const come = /* glsl */`in vec4 aE; in float aPart, aNth; uniform vec4 uWho, uOwn, uCome[4]; float own; vec3 hangs(out float s) { vec3 p = position; s = aE.y; own = 0.; for (int i = 0; i < 4; i++) if (abs(aNth - uWho[i]) < .5) { p = mix(p, uCome[i].xyz, uCome[i].w); s = mix(s, .17, uCome[i].w); own = uCome[i].w * (1. + uOwn[i]); } return p; }`;
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: own, vertex: come + /* glsl */`out vec4 vK; out float vOwn; void main() { float s; vec3 h = hangs(s), v = cameraPosition - h, a = normalize(vec3(v.z, 0., -v.x)); float sway = sin(uTime * (.6 + aE.x * .5) + aE.x * 50.) * .05 * (1. - .8 * min(own, 1.)); vOwn = own; vec3 p = h + a * sway; p += aPart < .5 ? a * aE.z * s + vec3(0., (aE.w - .45) * s * 1.25, 0.) : a * (aE.z * .004 - sway * (aE.w * .5 + .5)) + vec3(0., s * .85 + (aE.w * .5 + .5) * (3.2 + (position.y - h.y)), 0.); vK = vec4(aE.zw, aE.x, aPart); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1); }`,
    fragment: /* glsl */`in vec4 vK; in float vOwn; void main() { if (vK.w > .5) { o = vec4(vec3(.16, .07, .03), 1); return; } vec2 p = vK.xy; p.y = (p.y - .28) / .72; float r = length(p * vec2(1., 1.02)); bool tail = vK.y < -.40 && abs(vK.x) < .07 && vK.y > -.98; if (r > 1. && !tail) discard; float id = vK.z;
      vec3 k = id < .34 ? vec3(1., .16, .05) : id < .58 ? vec3(1., .40, .07) : id < .78 ? vec3(1., .66, .20) : id < .92 ? vec3(1., .24, .22) : vec3(1., .52, .12); float z = sqrt(max(0., 1. - r * r)), rib = abs(fract((asin(clamp(p.x / max(.05, sqrt(1. - min(.98, p.y * p.y))), -1., 1.)) / 3.1416 + .5) * 7. + uTime * .35 * step(.01, vOwn)) - .5) * 2.; vec3 c = mix(k * .40, k * 1.30 + vec3(.16, .07, .01), pow(z, 1.5)); c *= mix(1., .72, smoothstep(.86, 1., rib) * .8); c *= .92 + .10 * sin(uTime * 5. + id * 60.); c *= 1. + .30 * vOwn; if (abs(p.y) > .93 || r > 1.) c = vec3(.50, .16, .04); o = vec4(c, 1); }` }));
  m.frustumCulled = false; m.layers.set(1); // In the floor: each where it would lie if that were water, drawn on the floor itself along the same line of sight, so that whoever stands there is before it.
  const w = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: own, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertex: come + /* glsl */`out vec3 vK; void main() { float s; vec3 h = hangs(s), p = vec3(h.x, 2. * ${F} - h.y, h.z), v = cameraPosition - p, a = normalize(vec3(v.z, 0., -v.x)); float d = h.y - ${F}; s *= 1.5 + .10 * d; p += a * (aE.z * s + sin(uTime * .9 + aE.x * 40.) * .03) + vec3(0., aE.w * s * 1.7, 0.); vec3 q = cameraPosition + (p - cameraPosition) * (cameraPosition.y - ${F}) / max(.01, cameraPosition.y - p.y);
      vK = vec3(aE.zw, aE.x); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (aPart > .5 || cameraPosition.y < ${F} + .05 || q.z > ${(HOLLOW.z0 + 0.05).toFixed(2)}) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragment: /* glsl */`in vec3 vK; void main() { float r = dot(vK.xy, vK.xy), id = vK.z; if (r > 1.) discard; vec3 k = id < .34 ? vec3(1., .16, .05) : id < .58 ? vec3(1., .40, .07) : id < .78 ? vec3(1., .66, .20) : id < .92 ? vec3(1., .24, .22) : vec3(1., .52, .12); float a = 1. - r; o = vec4(k * a * a * .42, 1); }` }));
  w.frustumCulled = false; w.layers.set(1); w.renderOrder = 2; w.name = "in the floor";
  const group = new THREE.Group(), lights = [[-2.2, 2.9, -7.6], [2.3, 3.1, -6.4], [0, 2.7, -10.2]].map(([x, y, z]) => ({ at: new THREE.Vector3(x, Y + y, Z + z), reach: 0, far: 5.2 }));
  group.add(m, w); return { group, lights, count: n => g.setDrawRange(0, Math.min(MOST, n) * 12), down(list) { for (let i = 0; i < 4; i++) { const d = list[i]; own.uWho.value.setComponent(i, d ? d.i : -1); own.uOwn.value.setComponent(i, d?.own ? 1 : 0); if (d) own.uCome.value[i].set(d.x, FLOOR + 1.36, d.z, d.k); } } };
}
