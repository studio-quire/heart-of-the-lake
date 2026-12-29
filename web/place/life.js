// What moves and what was left: rain, snow, petals and leaves on the wind, chimney smoke, birds; the sail, the writing
// table's papers, carved slips, flowers, lanterns let go on the water. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng, U } from "./gl.js";
import { Kit, builtMaterial, paperLantern } from "./built.js";
import { floorAt, ground } from "./floor.js";
import { ABOARD } from "/shared/rising.js";
import { heightAt } from "./land.js";
import { Carved, highOf, number } from "./carved.js";
import { bunch } from "./bunch.js";
export { highOf };
import { GOODBYE, FRAME, TABLE } from "/shared/shore.js";
import { WORDS } from "/shared/words.js";
import { TEAHOUSE_OPEN, HOUSE, DRY } from "/shared/teahouse.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), KITE = [[-1, 0], [0, -1], [1, 0], [0, 1]];

// ---- in the air ----
const num = x => x.toFixed(4), INTEA = TEAHOUSE_OPEN ? `if (a < .92 && p.x < -56. && p.z < -72. && p.y < ${num(HOUSE.y + DRY.top)}) { vec2 q = p.xz - vec2(${num(HOUSE.x)}, ${num(HOUSE.z)}); q = vec2(dot(q, vec2(${num(Math.cos(HOUSE.facing))}, ${num(-Math.sin(HOUSE.facing))})), dot(q, vec2(${num(Math.sin(HOUSE.facing))}, ${num(Math.cos(HOUSE.facing))}))); if (abs(q.x) < ${num(DRY.w)} && q.y > ${num(DRY.back)} && q.y < ${num(DRY.front)}) on = false; }   // and in the tea house` : "";
export function air() {
  const n = 5200, r = rng(12), pos = [], e = [], id = []; for (let i = 0; i < n; i++) { const p = [r(), r(), r()], a = i / n, b = r(); KITE.forEach(q => { pos.push(...p); e.push(a, b, ...q); }); const o = i * 4; id.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e, 4)); g.setIndex(id);
  const own = { uFall: { value: new THREE.Vector4() }, uMotes: { value: 0 } };
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: own,
    vertex: /* glsl */`in vec4 aE; uniform vec4 uFall; uniform float uMotes; out vec4 vC;                       // rain, snow, petals, leaves
      void main() {
        float a = aE.x, r = aE.y, t = uTime; vec3 box = vec3(34., 20., 34.), v, c; float len, wid, al; vec3 ax = vec3(0, 1, 0); vec2 w = uWind.xy * uWind.z, gone = vec2(0); bool on = false; vec3 sway = vec3(0);
        if (a < .62) { if (uSnow > .5 || uFall.y > uFall.x) { on = a / .62 < uFall.y; v = vec3(0., -1.0 - .6 * r, 0.); gone = uGone.zw * 2.6; len = .012 + .014 * r; wid = len; c = vec3(.92, .95, 1.); al = .92; sway = vec3(sin(t * (1. + r) + r * 40.), 0, cos(t * (1.2 + r) + r * 60.)) * .35; }
          else { on = a / .62 < uFall.x; v = vec3(0., -9.5 - 2. * r, 0.); gone = uGone.zw * 5.; len = .16 + .14 * r; wid = .0035; c = uHor * 1.15 + .12; al = .42; ax = normalize(vec3(-w.x * 5., -v.y, -w.y * 5.)); } }
        else if (a < .80) { on = (a - .62) / .18 < uFall.z; v = vec3(.2, -.42 - .35 * r, 0.); gone = uGone.zw * 2.8; len = .022; wid = .017; c = mix(vec3(.95, .80, .84), vec3(.92, .60, .68), r); al = 1.; sway = vec3(sin(t * 1.7 + r * 40.), sin(t * 2.3 + r * 70.) * .3, cos(t * 1.4 + r * 60.)) * .5; ax = vec3(sin(t * 3. + r * 99.), cos(t * 2.2 + r * 50.), .4); }
        else if (a < .92) { on = (a - .80) / .12 < uFall.w; v = vec3(.2, -.75 - .4 * r, 0.); gone = uGone.zw * 3.4; len = .045; wid = .032; c = mix(vec3(.82, .52, .05), vec3(.70, .28, .03), r); al = 1.; sway = vec3(sin(t * 1.5 + r * 40.), sin(t * 2.1 + r * 70.) * .3, cos(t * 1.2 + r * 60.)) * .8; ax = vec3(sin(t * 2.6 + r * 99.), cos(t * 1.9 + r * 50.), .4); }
        else { on = (a - .92) / .08 < uMotes; v = vec3(.05, .03, 0.); gone = uGone.zw * 1.2; len = .006 + .004 * r; wid = len; c = vec3(1., .93, .72); al = .8; sway = vec3(sin(t * .7 + r * 40.), sin(t * .5 + r * 70.), cos(t * .6 + r * 60.)) * .5; }
        vec3 p = position * box + v * t + sway + vec3(gone.x, 0., gone.y); p = mod(p - cameraPosition + box * vec3(.5, .4, .5), box) - box * vec3(.5, .4, .5) + cameraPosition;
        if (p.x > -11. && p.x < -2.8 && abs(p.z) < 12.4 && p.y < 7.6) on = false;                                                              // dry under the hall's roof
        if (a < .92 && p.x > 72.3 && length(p.xz - vec2(74.7, 13.7)) < 2.6 && p.y < 5.5) on = false;                                                        // and in the grotto (shared/shore.js), but for the motes
        if (a < .92 && p.z < -104.3 && p.z > -113.4 && abs(p.x) < 5.3 && p.y < 9.) on = false;                                                               // and behind the sleeper's doors
        ${INTEA}
        vec3 to = normalize(cameraPosition - p), ay = normalize(ax), ab = normalize(cross(ay, to)); float D = distance(p, cameraPosition); if (D < .5 || p.y < max(landAt(p.xz), uLevel) - .02) on = false; /* the whole of it or none: a drop with one end put away is a long white wedge */ wid = max(wid, D * .0009);
        p += ay * aE.z * len + ab * aE.w * wid; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1); if (!on) gl_Position = vec4(2, 2, 2, 1);
        #ifndef SHADOW
        float s = a < .62 && uFall.x >= uFall.y ? .3 : sunAt(p, vec3(0, 1, 0)); vec3 l = a < .62 && uFall.x >= uFall.y ? c : c * (skyOn(vec3(0, 1, 0)) + uSunC * s * .8 + lampsOn(p, to, 1.) * .8); vC = vec4(airOver(l, p, cameraPosition), al * smoothstep(17., 13., D) * smoothstep(.8, 2.2, D));
        #endif
      }`,
    fragment: "in vec4 vC; void main() { o = vC; }" })); m.frustumCulled = false; m.renderOrder = 40; m.layers.set(1);
  m.userData.tell = S => { const w = S.weather, calm = 1 - Math.max(w.rain, w.snow); own.uFall.value.set(w.rain, w.snow, 0, 0); const y = S.inC; own.uFall.value.z = y > 19 && y < 27 ? (1 - Math.abs(y - 23) / 4) * 0.8 : 0; own.uFall.value.w = y > 62 && y < 76 ? Math.min(1, (y - 62) / 4, (76 - y) / 4) * 0.55 : 0; own.uMotes.value = y > 14 && y < 58 ? calm * 0.6 : 0; };
  return m;
}

// ---- smoke: soft dabs that climb and lean and thin out; and steam, which is the same but small and always there. big: 1 for a chimney's ----
export function smoke(chimneys, { big = 1, always = 0 } = {}) {
  const N = 26, pos = [], e = [], id = []; chimneys.forEach((c, k) => { for (let i = 0; i < N; i++) { const o = pos.length / 3; KITE.forEach(q => { pos.push(c.x, c.y, c.z); e.push(i / N, k, ...q); }); id.push(o, o + 1, o + 2, o, o + 2, o + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e, 4)); g.setIndex(id); const own = { uFire: { value: always }, uBig: { value: big } };
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: own,
    vertex: /* glsl */`in vec4 aE; uniform float uFire, uBig; out vec4 vC; out vec2 vQ;
      void main() { float t = fract(aE.x + uTime * .045 / sqrt(uBig)), r = h1(aE.x * 31. + aE.y * 7.); vec3 p = position; float w = uWind.z; vec3 d = vec3(0, t * mix(5.5, 3.4, w) + t * .3 * sin(r * 40.), 0); d.xz = uWind.xy * (w * 4.5 + .4) * pow(t, 1.4) + vec2(sin(t * 7. + aE.y * 3. + uTime * .2), cos(t * 5. + aE.y + uTime * .17)) * .35 * t; p += d * uBig; float s = (.10 + .75 * t) * uBig;
        vec3 to = normalize(cameraPosition - p), a = normalize(cross(vec3(0, 1, 0), to)), b = cross(to, a); float k = r * 6.28 + uTime * .1; vec2 q = mat2(cos(k), sin(k), -sin(k), cos(k)) * aE.zw; vQ = aE.zw; p += (a * q.x + b * q.y) * s; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1);
        #ifndef SHADOW
        vec3 l = mix(vec3(.80, .82, .87), mix(vec3(.11, .14, .21), vec3(.52, .62, .85), uNight), step(1., uBig)) /* bluer than steam, or it was lost against the pale crag */ * (skyOn(vec3(0, 1, 0)) * 1.05 + uSunC * .42); vC = vec4(airOver(l, p, cameraPosition), uFire * .42 * smoothstep(0., .06, t) * pow(1. - t, 1.5));
        #endif
      }`, fragment: "in vec4 vC; in vec2 vQ; void main() { float d = abs(vQ.x) + abs(vQ.y); o = vec4(vC.rgb, vC.a * smoothstep(1., .35, d)); }" })); m.renderOrder = 41; m.layers.set(1); g.computeBoundingSphere(); g.boundingSphere.radius += 13 * big;
  m.userData.tell = S => { own.uFire.value = always || Math.min(1.7, 1.3 + 0.4 * Math.max(S.night, S.snow, S.weather.rain)); }; return m;
}

// ---- a loose ring of brushmarks on the ground, where you'd walk to ----
export function groundMark() {
  const N = 9, pos = [], e = [], id = []; for (let i = 0; i < N; i++) for (let k = 0; k <= 4; k++) for (const s of [-1, 1]) { pos.push(0, 0, 0); e.push(i / N, k / 4, s); if (k < 4 && s > 0) { const o = pos.length / 3 - 2; id.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e, 3)); g.setIndex(id); const own = { uShow: { value: 0 }, uGoing: { value: 0 }, uTilt: { value: new THREE.Vector2() } };
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: own, vertex: /* glsl */`in vec3 aE; uniform float uShow, uGoing; uniform vec2 uTilt; out float vA;
      void main() { float a = (aE.x + aE.y * .078 + uTime * .02 * (1. + uGoing * 3.)) * 6.2832, r = .27 + .02 * sin(aE.x * 40.) + (1. - uShow) * .12 + aE.z * .017 * sin(aE.y * 3.1416 + .25); vec3 p = modelMatrix[3].xyz + vec3(cos(a) * r, 0., sin(a) * r); p.y += dot(vec2(cos(a), sin(a)) * r, uTilt) + .035; vA = uShow; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1); gl_Position.z -= .0006 * gl_Position.w; }`,
    fragment: "in float vA; void main() { o = vec4(vec3(.95, .97, .95) * mix(1.05, .62, uNight), vA * .82); }" })); m.frustumCulled = false; m.renderOrder = 45; m.layers.set(1); m.visible = false; let show = 0;
  m.userData.show = (at, floor, going, dt) => { show += ((at ? 1 : 0) - show) * Math.min(1, dt * 12); if (at) { const [x, z] = at, y = floor(x, z), e = 0.2; m.position.set(x, Math.max(y, U.uLevel.value), z); own.uTilt.value.set(y > U.uLevel.value ? Math.max(-1, Math.min(1, (floor(x + e, z) - floor(x - e, z)) / (2 * e))) : 0, y > U.uLevel.value ? Math.max(-1, Math.min(1, (floor(x, z + e) - floor(x, z - e)) / (2 * e))) : 0); } own.uShow.value = show; own.uGoing.value = going ? 1 : 0; m.visible = show > 0.02; };
  return m;
}

// ---- birds: swallows low over the water in summer, a line of geese in spring and autumn ----
export function birds() {
  const pos = [], id = [], N = 20; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const o = pos.length / 3; pos.push(i, 0, s, i, 1, s, i, 2, s, i, 3, s); id.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); const own = { uFlock: { value: new THREE.Vector4() } };
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: own,
    vertex: /* glsl */`uniform vec4 uFlock; out vec3 vC;                     // how many swallows, geese crossing 0..1, their way, -
      vec3 path(float i, float t) { float a = t * (.32 + .05 * h1(i)) + i * 2.1, b = t * .21 * (1. + .3 * h1(i + 9.)) + i; return vec3(sin(a) * 34. + sin(b * 2.3) * 9., .7 + 2.8 * pow(.5 + .5 * sin(a * 1.7 + i), 2.) + 1.2 * sin(b) * sin(b), cos(a * .83 + i) * 22. + cos(b * 1.9) * 6.); }
      void main() { float i = position.x, k = position.y, s = position.z; vec3 p, f; float span, flap; bool on;
        if (i < 9.) { on = i < uFlock.x; p = path(i, uTime); f = normalize(path(i, uTime + .05) - p); span = .15; float g = fract(uTime * .23 + h1(i)); flap = g < .55 ? sin(uTime * 26. + i * 5.) * .8 : .12; }
        else { float j = i - 9., row = floor((j + 1.) * .5), sd = mod(j, 2.) * 2. - 1.; on = uFlock.y > 0. && uFlock.y < 1.; f = vec3(cos(uFlock.z), 0, sin(uFlock.z)); vec3 r = vec3(-f.z, 0, f.x); p = f * (uFlock.y * 520. - 260. - row * 2.6) + r * sd * row * 2.1 + vec3(0, 34. + .5 * sin(uTime + j), -30.); span = .78; flap = sin(uTime * 6.5 - row * .7) * .55; }
        vec3 rt = normalize(cross(f, vec3(0, 1, 0))), up = normalize(cross(rt, f)); float chord = span * .42; vec3 tip = rt * s * cos(flap) + up * sin(flap); vec3 q = k < .5 ? p + f * chord * 1.3 : k < 1.5 ? p + tip * span * .55 + f * chord * .55 : k < 2.5 ? p + tip * span * 1.15 - f * chord * .5 : p - f * chord * 1.5;
        gl_Position = projectionMatrix * viewMatrix * vec4(q, 1); if (!on) gl_Position = vec4(2, 2, 2, 1);
        #ifndef SHADOW
        vec3 c = i < 9. ? vec3(.035, .045, .09) : vec3(.17, .16, .16); vC = airOver(c * (skyOn(up) + uSunC * .4), p, cameraPosition);
        #endif
      }`, fragment: "in vec3 vC; void main() { o = vec4(vC, 1); }" })); m.frustumCulled = false;
  m.userData.tell = S => { const y = S.inC, fair = S.weather.rain < 0.3 && S.key > -0.05, k = Math.floor(y); own.uFlock.value.set(fair && y > 16 && y < 58 ? 9 : 0, ((y > 4 && y < 20) || (y > 52 && y < 74)) && S.key > -0.1 && k % 3 === 0 ? y - k : 0, y < 30 ? -1.2 : 1.9, 0); }; return m;
}

// ---- cloth sewn from squares: each square five bands of someone's five colours ----
const lin = hex => new THREE.Color(hex);
function quilt() { const c = document.createElement("canvas"); c.width = 960; c.height = 800; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t }; }
function drawWeave(g, x, y, w, h, word) {
  const W = WORDS[word]; if (!W) return; g.fillStyle = W.colour; g.fillRect(x, y, w, h); const c = lin(W.colour), l = c.r * 0.2 + c.g * 0.7 + c.b * 0.1; g.fillStyle = g.strokeStyle = l > 0.32 ? "rgba(30,35,60,.30)" : "rgba(255,250,235,.38)"; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = 2;
  const each = (dx, dy, f) => { for (let b = y; b < y + h + dy; b += dy) for (let a = x; a < x + w + dx; a += dx) f(a, b, Math.round((a - x) / dx) + Math.round((b - y) / dy)); };
  if (W.weave === "stripe") for (let a = x + 3; a < x + w; a += 9) g.fillRect(a, y, 3, h); else if (W.weave === "check") each(9, 9, (a, b, k) => k % 2 && g.fillRect(a, b, 9, 9)); else if (W.weave === "seed") each(12, 10, (a, b, k) => g.fillRect(a + (k % 2) * 5, b, 3, 3));
  else if (W.weave === "twill") for (let a = x - h; a < x + w; a += 8) { g.beginPath(); g.moveTo(a, y + h); g.lineTo(a + h, y); g.stroke(); } else if (W.weave === "wave" || W.weave === "chevron") for (let b = y + 4; b < y + h; b += 9) { g.beginPath(); for (let a = 0; a <= w; a += 2) { const v = W.weave === "wave" ? Math.sin(a / 5) * 2.5 : Math.abs((a % 14) - 7) - 3; a ? g.lineTo(x + a, b + v) : g.moveTo(x, b + v); } g.stroke(); }
  else if (W.weave === "leaf") each(14, 13, (a, b, k) => { g.beginPath(); g.ellipse(a + (k % 2) * 6, b + 4, 4.5, 2, 0.7, 0, 7); g.fill(); }); g.restore();
}
function sewInto({ c, t }, sail) {
  const g = c.getContext("2d"), cols = sail?.cols ?? 6, rows = sail?.rows ?? 5, w = c.width / cols, h = c.height / rows; g.fillStyle = "#e6dcc6"; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = "rgba(90,80,70,.20)"; g.lineWidth = 2; g.setLineDash([7, 6]); for (let i = 1; i < cols; i++) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w, c.height); g.stroke(); } for (let j = 1; j < rows; j++) { g.beginPath(); g.moveTo(0, j * h); g.lineTo(c.width, j * h); g.stroke(); }
  for (const s of sail?.squares ?? []) { const x = s.c * w, y = s.r * h; s.words.forEach((q, i) => drawWeave(g, x + 2, y + 2 + (h - 4) * i / 5, w - 4, (h - 4) / 5 + 0.5, q)); g.strokeStyle = "rgba(250,246,235,.95)"; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.strokeRect(x + 5, y + 5, w - 10, h - 10); }
  g.setLineDash([]); t.needsUpdate = true;
}
const clothMaterial = (t, blow) => paint({ side: THREE.DoubleSide, uniforms: { uCloth: { value: t }, uBlow: { value: blow }, uHalf: { value: 1 } },
  vertex: /* glsl */`uniform float uBlow; out vec3 vP, vN; out vec2 vU; vec3 at(vec3 p, vec2 u) { float b = sin(clamp(u.x, 0., 1.) * 3.1416) * sin(clamp(u.y * .92 + .08, 0., 1.) * 3.1416); p.y += uBlow * b * (.02 + .10 * uWind.z) * sin(uTime * 1.7 + u.x * 7. - u.y * 4.); return p; }
    void main() { vec4 w = modelMatrix * vec4(at(position, uv), 1); vP = w.xyz; vN = mat3(modelMatrix) * normal; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: /* glsl */`in vec3 vP, vN; in vec2 vU; uniform sampler2D uCloth; uniform float uBlow;
    void main() { vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(N, cameraPosition - vP) < 0.) N = -N; N = normalize(N + (noise(vU * 9.).rgb - .5) * .35); vec3 c = texture(uCloth, vU).rgb; float th = noise(vU * vec2(300., 260.)).r; c *= .90 + .16 * th; float sun = sunAt(vP, N); o = vec4(airOver(lit(c, vP, N, uBlow != 0. ? .8 : 0., uBlow != 0. ? 1. : .72, sun) + (uBlow == 0. ? c * uLampC * uLampOn * .25 : vec3(0)), vP, cameraPosition), 1); }` });

const place_table = p => p.pavilion?.table ?? { x: TABLE.x, z: TABLE.z, top: TABLE.y + 0.76 };
export class Left {                                                            // what guests have left about the place
  constructor(place) {
    this.place = place; this.group = new THREE.Group(); this.mat = builtMaterial(); this.items = new Map(); this.loose = new Set(); this.a = quilt(); this.b = quilt(); sewInto(this.a, null); sewInto(this.b, null);
    const G = (p, uv, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const cloth = (nx, ny, at) => { const p = [], uv = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { p.push(...at(i / nx, j / ny)); uv.push(i / nx, 1 - j / ny); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } return G(p, uv, ix); };
    const F = place.pavilion?.cloth ?? { x: FRAME.x, z: FRAME.z, y: FRAME.y + 0.74, w: FRAME.w - 0.3, d: FRAME.d - 0.3 };                       // stretched on its frame, the long way north to south
    this.aboard = new THREE.Group();                                         // and what's on the hall, which goes where it goes
    this.floor = new THREE.Mesh(cloth(16, 14, (u, v) => [F.x + (v - 0.5) * F.w, F.y - 0.05 * Math.sin(u * 3.1416) * Math.sin(v * 3.1416), F.z + (0.5 - u) * F.d]), clothMaterial(this.a.t, 0)); this.aboard.add(this.floor);
    const C = place.pavilion?.awning ?? [[-1.05, 2.0, -2.0], [1.05, 2.0, -2.0], [1.05, 2.0, 1.6], [-1.05, 2.0, 1.6]], L = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);                             // the finished one, over the boat
    this.sail = new THREE.Mesh(cloth(16, 12, (u, v) => { const q = L(L(C[0], C[3], u), L(C[1], C[2], u), v); q[1] += 0.34 * Math.sin(v * 3.1416) - 0.05 * Math.sin(u * 3.1416); return q; }), clothMaterial(this.b.t, 1)); this.sail.castShadow = true; this.sail.customDepthMaterial = this.sail.material.shadow; this.sail.frustumCulled = false; place.built.boat.add(this.sail);
    this.papers = new THREE.Group(); this.aboard.add(this.papers);
    this.carved = new Carved(place, this.group, this.aboard, this.mat);
    // lanterns share one shape
    const kl = new Kit(6); paperLantern(kl, 0, 0, 0, 3, 1.25); this.lanternG = kl.geometry();
  }
  sew(making) { sewInto(this.a, making); } fly(done) { sewInto(this.b, done); }
  // Papers on the writing table, one for each line waiting there.
  table(lines) { this.papers.clear(); const k = new Kit(31), T = place_table(this.place), r = rng(8); k.frame(V(T.x, 0, T.z), V(0, 0, 1), V(-1, 0, 0)); (lines ?? []).slice(0, 12).forEach((l, i) => { const a = -0.55 + (i % 6) * 0.19 + r() * 0.03, b = -0.16 + (i / 6 | 0) * 0.24 + r() * 0.03, w = r() * 0.5 - 0.25, y = T.top + 0.004 + i * 0.0012, c = Math.cos(w), s = Math.sin(w); k.box(k.w(a, y, b), k.x.clone().multiplyScalar(c * 0.075).addScaledVector(k.z, s * 0.075), k.z.clone().multiplyScalar(c * 0.105).addScaledVector(k.x, -s * 0.105), V(0, 0.0005, 0), { col: [.86, .83, .74], kind: 1, open: 0.8, vary: 0.05 }); for (let j = 0; j < (l.answers?.length ? 5 : 3); j++) k.box(k.w(a - 0.0 + s * -0.05 * 0, y + 0.0011, b - 0.06 + j * 0.026), k.x.clone().multiplyScalar(0.05 - 0.014 * r()), k.z.clone().multiplyScalar(0.0022), V(0, 0.0003, 0), { col: [.03, .06, .16], kind: 1 }); }); if (lines?.length) { const m = new THREE.Mesh(k.geometry(), this.mat); m.frustumCulled = false; this.papers.add(m); } }
  put(t) {
    this.drop(t.id); if (t.kind === "sky") return; /* those are paper/index.js's */ let g; if (t.kind === "carving") { g = this.carved.put(t); this.items.set(t.id, g); return g; } const n = number(t.id), hers = ABOARD.has(t.place) && t.kind !== "lantern", high = highOf(t);
    if (t.kind === "lantern") { g = new THREE.Mesh(this.lanternG, this.mat); g.userData.lamp = { at: V(), reach: 5 }; this.place.lampList.push(g.userData.lamp); g.frustumCulled = false; }
    else { g = new THREE.Mesh(bunch(n), this.mat); g.position.set(t.x, ground.as(hers ? "hall" : "lake", () => floorAt(t.x, t.z, high)), t.z); g.rotation.y = t.facing ?? (n % 63) / 10; this.loose.add(g); }
    g.castShadow = true; g.customDepthMaterial = this.mat.shadow; g.userData.t = t; this.items.set(t.id, g); (hers ? this.aboard : this.group).add(g); return g;
  }
  /** Flowers that were laid on somebody's words, or have words where they lay, a little to one side (carved.js calls it when the words have their places). */
  tidy() { for (const g of this.loose) { const t = g.userData.t, hers = g.parent === this.aboard, [x, z] = this.carved.beside(t, hers); g.position.set(x, ground.as(hers ? "hall" : "lake", () => floorAt(x, z, highOf(t))), z); } this.loose.clear(); }
  /** What's there now, and nothing else: only what's changed is made again. */
  keep(traces) { const now = new Set(traces.map(t => t.id)); for (const k of [...this.items.keys()]) if (!now.has(k)) this.drop(k); for (const t of traces) if (!this.items.has(t.id)) this.put(t); else if (t.kind === "carving") this.carved.again(t); }
  drop(id) { const g = this.items.get(id); if (!g) return; if (g.userData.t.kind === "carving") { this.carved.drop(id); this.items.delete(id); return; } if (g.userData.lamp) this.place.lampList = this.place.lampList.filter(l => l !== g.userData.lamp); g.removeFromParent(); this.loose.delete(g); this.items.delete(id); }
  // Lanterns ride the water: out from where they were let go, slowly, toward the middle, keeping clear of one another.
  tell(now, seconds) { const y = U.uLevel.value; for (const g of this.items.values()) { const t = g.userData.t; if (t.kind !== "lantern") continue; const age = Math.max(0, (now - t.t) / 1000), p = lanternAt(t, age); g.position.set(p[0], y + 0.005 + Math.sin(seconds * 1.1 + p[0]) * 0.012, p[1]); g.rotation.set(Math.sin(seconds * 0.9 + p[1]) * 0.03, seconds * 0.05 + p[0], Math.cos(seconds * 0.8 + p[0]) * 0.03); g.userData.lamp.at.set(p[0], y + 0.3, p[1]); } }
}
export function lanternAt(t, age) {
  const h = String(t.id).split("").reduce((a, c) => (a * 33 + c.charCodeAt(0)) | 0, 7), a = ((h >>> 3) % 628) / 100, r = 4 + ((h >>> 9) % 100) / 100 * 13, e = 1 - Math.exp(-age / 240), end = [-46 + Math.cos(a + age * 0.0011) * r * 1.3, -6 + Math.sin(a + age * 0.0011) * r * 1.5];
  let sx = t.x, sz = t.z; if (Math.hypot(sx - GOODBYE.x, sz - GOODBYE.z) < 4) { sx = GOODBYE.x - 2.9; sz = GOODBYE.z + 0.6; } else if (heightAt(sx, sz) > -0.2) { const k = 0.8; for (let i = 0; i < 40 && heightAt(sx, sz) > -0.25; i++) { sx *= 0.985; sz *= 0.985; } sx += (Math.cos(a) - 0.5) * k; }
  return [sx + (end[0] - sx) * e, sz + (end[1] - sz) * e];
}
