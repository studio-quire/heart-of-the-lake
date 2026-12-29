// What stands on the slatted tray by the stove (shared/tea.js): small things of clay from the grotto, drawn as they are there (place/grotto/things.js), dark and shining where there's tea on them, and
// with the shine that years of it have given them. Fetched when there's first anything on it. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint } from "../gl.js";
import { smoke } from "../life.js";
import { HOUSE, LAMP, STOVE, out } from "/shared/teahouse.js";
import { DRIES, SIZE, STEAMS, spotOn } from "/shared/tea.js";
import { thing } from "../grotto/things.js";

const at = ([x, y, z]) => { const [a, b] = out(x, z); return new THREE.Vector3(a, HOUSE.y + y, b); }, POUR = 3.6;                         // seconds from the first drop to when it's wet from end to end
const material = () => paint({ side: THREE.DoubleSide, uniforms: { uTold: { value: new THREE.Vector4() }, uLong: { value: new THREE.Vector2(0, 1) }, uHangs: { value: at(LAMP) }, uFire: { value: at([STOVE.x + 0.1, 0.62, STOVE.z]) }, uDoor: { value: new THREE.Vector3(Math.sin(HOUSE.facing), 0.25, Math.cos(HOUSE.facing)).normalize() } },
  vertex: "in vec3 aCol; in vec2 aM; out vec3 vP, vN, vC, vL; void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; vL = position; vN = mat3(modelMatrix) * normal; vC = aCol; gl_Position = projectionMatrix * viewMatrix * w; }",
  // uTold: how wet, how far along the tea has run, its shine, and whether it's running now. uLong: from which end to which, along it.
  fragment: /* glsl */`in vec3 vP, vN, vC, vL; uniform vec4 uTold; uniform vec2 uLong; uniform vec3 uHangs, uFire, uDoor;
    float gleam(vec3 N, vec3 v, vec3 l, float how) { return pow(max(0., dot(N, normalize(l + v))), how); }
    void main() { vec3 N = normalize(vN); vec3 v = normalize(cameraPosition - vP); if (dot(N, v) < 0.) N = -N; vec4 n = noise(vL.xy * 23. + vL.z * 17.);
      float along = (vL.x - uLong.x) / (uLong.y - uLong.x), ran = smoothstep(.06, -.04, along - uTold.y * 1.12 + (n.r - .5) * .14), patch_ = smoothstep(uTold.x * 1.25 - .25, uTold.x * 1.25 + .05, 1. - (n.g * .55 + .45 * (.5 - .5 * N.y))), wet = ran * uTold.x * (1. - .6 * patch_), s = uTold.z;
      vec3 c = vC * (.90 + .20 * n.b); c = mix(c, c * vec3(.80, .70, .62) + vec3(.012, .004, .0), s * .75); c *= mix(1., .44, wet);
      vec3 l = lit(c, vP, N, 0., .55, 0.), a = uHangs - vP, f = uFire - vP; float on = .25 + .75 * uLampOn; l += c * uLampC * (1.3 * on * (.25 + .75 * max(0., dot(normalize(a), N))) / (1. + dot(a, a) * .55) + .55 * (.3 + .7 * max(0., dot(normalize(f), N))) / (1. + dot(f, f) * 2.6));
      float polish = max(wet * .36, s * s * .72 + s * .12), how = mix(8., 64., max(wet * .32, s)), rim = pow(1. - max(0., dot(N, v)), 4.); vec3 sky = uShade * 1.5 + uSunC * .10 + uGlow * .2;
      l += polish * (sky * (gleam(N, v, uDoor, how) * 1.5 + rim * .28) + uLampC * on * gleam(N, v, normalize(a), how) * .9 + uLampC * gleam(N, v, normalize(f), how * .6) * .5);
      o = vec4(airOver(l, vP, cameraPosition), 1); }` });

export function pets() {
  const group = new THREE.Group(), all = new Map(), steam = Array.from({ length: 3 }, (_, i) => { const [x, y, z] = spotOn(i), m = smoke([{ x, y: y + 0.07, z }], { big: 0.055, always: 0.001 }); m.visible = false; group.add(m); return m; }); group.name = "tea pets";
  return { group,
    /** list: onTray (shared/tea.js); now: the lake's clock. */
    show(list, now) {
      const seen = new Set(), hot = [0, 0, 0]; for (const p of list) {
        const key = `${p.id} ${p.place} ${JSON.stringify(p.look)}`; seen.add(key); let m = all.get(key);
        if (!m) { const g = thing(p.look).geometry(); g.computeBoundingBox(); const b = g.boundingBox, [x, y, z] = spotOn(p.place), turn = ((p.look.seed * 7919) % 100 / 100 - 0.5) * 0.5; m = new THREE.Mesh(g, material()); m.material.uniforms.uLong.value.set(b.min.x, b.max.x); m.position.set(x, y - b.min.y * SIZE, z); m.rotation.y = HOUSE.facing + turn; m.scale.setScalar(Math.min(SIZE, 0.19 / (b.max.x - b.min.x), 0.17 / (b.max.y - b.min.y))); m.layers.set(1); m.updateMatrixWorld(true); all.set(key, m); group.add(m); }
        const since = p.tea?.t ? now - p.tea.t : Infinity, left = since < 0 ? 0 : Math.max(0, 1 - since / DRIES); m.material.uniforms.uTold.value.set(Math.min(1, left * 1.4), Math.min(1, Math.max(0, since / 1000 / POUR)), p.tea?.s ?? 0, 0); if (since > 800) hot[p.place] = Math.max(0, 1 - since / STEAMS);
      }
      for (const [key, m] of all) if (!seen.has(key)) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); all.delete(key); }
      steam.forEach((m, i) => { m.visible = hot[i] > 0; m.material.uniforms.uFire.value = 0.9 * hot[i]; });
    },
    rest() { for (const m of all.values()) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } all.clear(); } };
}
