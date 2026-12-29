// The flowers in the moon gate, for one minute of a hundred, after a painting in the first lake. One mesh and one draw: every petal,
// line, light and character is the same small sheet of 2 by 8, bent by the vertex shader into what it is. All of it is worked out from the clock.
// 
// Numbers in here are the gate's own: out of the wall toward whoever's looking (d), up (u) and to the south (l), from the gate's middle. It turns its face to
// each of us as we go through, so rose is on one's left from the hall and on one's right from the walk.
//   show(list, atOnce)   [{id, t, words, hand}], src/painting.js; those that come while it's there are given a place among the rest
//   tell(now, seconds, {camera, height, people: [[x, z]], hush: 0..1, dt})
import * as THREE from "three";
import { paint, rng, quality } from "../gl.js";
import { MOON_GATE as GATE } from "/shared/shore.js";
import { WORDS } from "/shared/words.js";
import { gateAt, heightOf, comesTo, climbed, MEETS, CLOSES, ROOM } from "/shared/painting.js";

const R = 1.165, MOST = ROOM * 2 + 14, FEW = 7, TAU = Math.PI * 2, FOOT = 0.62, TOP = Math.PI - 0.02;                    // the ring; how many flowers and buds; the fewest on a side; the angles, from straight down, at which it leaves the floor and closes
const KIND = { petal: 0, inner: 1, olive: 2, ghost: 3, line: 4, ring: 5, dot: 6, word: 7, dark: 8, light: 9, hub: 10, tick: 11 };
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, hash = s => { let h = 5381; for (const c of String(s)) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h; };
const upAngle = up => FOOT + (TOP - FOOT) * up;                                                                            // how far round the ring, by how far up

// ---- where each hangs ----

// Kept in the order they were made, from the foot up, and otherwise wherever there's room. Those that have a place keep it.
function hang(all) {
  const n = Math.max(FEW, ...[0, 1].map(s => all.filter(f => f.side === s).length)), size = Math.min(0.285, 0.285 * Math.sqrt(6.2 / n)), fresh = all.filter(f => !f.r), late = fresh.length < all.length;
  for (const s of [0, 1]) {
    const mine = fresh.filter(f => f.side === s); mine.forEach((f, i) => {
      const r = rng(f.seed), rank = (i + 0.5) / mine.length, up = late ? f.up * 0.94 : 0.62 * rank + 0.38 * f.up, a = 0.72 + (TOP - 0.72) * (0.05 + 0.92 * up);
      f.want = a; f.r = (late ? 0.8 : 1) * size * (f.bud ? 0.72 : 0.74 + 0.46 * r() ** 1.4); const q = R * (late ? 0.8 : [0.44, 0.80, 0.62, 0.88][(i + s) % 4] + 0.10 * (r() - 0.5)); f.l = (s ? -1 : 1) * Math.sin(a) * q; f.u = -Math.cos(a) * q;
    });
  }
  for (let k = 0; k < 90; k++) {
    for (const a of fresh) { for (const b of all) { if (a === b) continue; const dl = a.l - b.l, du = a.u - b.u, d = Math.hypot(dl, du) || 0.01, least = (a.r + b.r) * (a.bud || b.bud ? 0.62 : 0.80); if (d < least) { const p = (least - d) / d * 0.32; a.l += dl * p; a.u += du * p; } }
      const s = a.side ? -1 : 1, q = Math.hypot(a.l, a.u), t = Math.atan2(a.l * s, -a.u), back = (a.want - t) * 0.10, c = Math.cos(back), n_ = Math.sin(back) * s; [a.l, a.u] = [a.l * c - a.u * n_, a.u * c + a.l * n_];
      const far = Math.min(1, R * 0.89 / q), near = Math.max(1, (a.r * 0.75 + 0.05) / q); a.l *= far * near; a.u *= far * near; a.l = s * Math.max(a.r * 0.5, a.l * s); }
  }
  for (const f of fresh) { const r = rng(f.seed + 5); f.d = f.bud ? 0.03 + 0.05 * r() : 0.13 + 0.17 * r() * (f.r / size) + 0.06 * (1 - Math.hypot(f.l, f.u) / R); }
  return all;
}

// ---- the characters, a sheet of only those that are wanted ----
async function sheet(words) {
  const zh = [...new Set(words.map(w => WORDS[w]?.zh).filter(Boolean))], n = Math.max(1, Math.ceil(Math.sqrt(zh.length))), px = quality.low ? 72 : 112, font = `${Math.round(px * 0.74)}px "Lake Kai", serif`; await document.fonts?.load(font, zh.join("")).catch(() => {});
  const c = document.createElement("canvas"); c.width = c.height = n * px; const g = c.getContext("2d", { willReadFrequently: true }); g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  zh.forEach((z, i) => g.fillText(z, (i % n + 0.5) * px, (Math.floor(i / n) + 0.53) * px)); const all = g.getImageData(0, 0, c.width, c.width).data, a = new Uint8Array(all.length / 4); for (let i = 0; i < a.length; i++) a[i] = all[i * 4 + 3];
  const t = new THREE.DataTexture(a, c.width, c.width, THREE.RedFormat); t.unpackAlignment = 1; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; c.width = 0;
  return { t, at: w => { const i = zh.indexOf(WORDS[w]?.zh); return i < 0 ? null : [(i % n) / n, Math.floor(i / n) / n, 1 / n]; } };
}

const VERTEX = /* glsl */`
in vec4 aC, aP, aK; uniform vec4 uF[${MOST / 2}]; uniform vec4 uGo[4], uNow, uSee; uniform float uFace;
out vec2 vQ; out vec4 vK, vM; out vec3 vT; out float vA, vPx;
// aC: whose middle (d, u, l) and its number. aP, by kind: petals way, tilt, length, width. aK: kind, chance, side (0 rose, 1 teal), more
// uNow: how far it's opened, how far up the lights are, how still it's being kept, how bright the meeting is. uSee: the picture's size, how much of it a metre fills a metre off, time
const vec3 G = vec3(${GATE.x.toFixed(2)}, ${GATE.y.toFixed(2)}, ${GATE.z.toFixed(2)}); const float R = ${R.toFixed(3)};
vec2 flower(float i) { int k = int(i + .5); vec4 f = uF[k / 2]; return k % 2 == 0 ? f.xy : f.zw; }          // open, and lit
vec3 ringAt(float a, float side) { return vec3(0., -cos(a) * R, (side > .5 ? -1. : 1.) * sin(a) * R); }
// Whoever goes through has it drawn aside for them, as one would a curtain: out to either hand, and up over their heads.
vec3 aside(vec3 p) { for (int i = 0; i < 4; i++) { vec4 w = uGo[i]; if (w.w <= 0.) continue; float dz = p.z - w.y, near = w.w * smoothstep(1.02, .72, p.y - w.z), gap = max(0., .66 - abs(dz)); p.z += (dz < 0. ? -1. : 1.) * near * gap * .92; p.y += near * gap * .30 * smoothstep(-.2, .7, p.y - w.z); p.x += uFace * near * gap * .22; } return p; }
vec3 world(vec3 q) { return aside(G + vec3(q.x * uFace, q.y, q.z)); }
// What hangs from one hand to the other across their way isn't there while they're in it.
float clear_(vec3 q) { float k = 1.; for (int i = 0; i < 4; i++) { vec4 w = uGo[i]; if (w.w > 0.) k *= 1. - sqrt(w.w) * smoothstep(.46, .22, abs(q.z + G.z - w.y)) * smoothstep(1.1, .8, G.y + q.y - w.z); } return k; }
vec3 curve(vec3 a, vec3 b, float bow, float t) { vec3 m = (a + b) * .5, n = vec3(0., b.z - a.z, a.y - b.y); m += n * bow; m.y -= .10 * length(b - a) + .012 * sin(uSee.w * .8 + a.z * 5. + b.y * 7.); return mix(mix(a, m, t), mix(m, b, t), t); }
void main() {
  float kind = aK.x, u = position.x, v = position.y, i = aC.w; vec2 f = i < 0. ? vec2(1., 0.) : flower(i); vec3 P; vQ = position.xy; vK = aK; vT = vec3(0); vA = uNow.x; vM = vec4(f, 0., 0.); vPx = 1.; float s = uSee.z;
  float turn = acos(clamp(uFace, -1., 1.)) + (kind < 3.5 ? aK.w : kind > 6.5 && kind < 7.5 ? aK.y : 0.), c = cos(turn), n = sin(turn);       // each leans a little its own way
  if (kind < 3.5) {
    // A petal, folded up toward whoever's looking and then let down. Each in its own time.
    float b = smoothstep(aK.y * .34, aK.y * .34 + .66, kind > 1.5 ? max(f.x, .40 + .35 * aK.y) : f.x), tilt = mix(1.32, aP.y, b), way = aP.x + (1. - b) * .8 * (aK.y - .3) + .014 * sin(uSee.w * .7 + aK.y * 9. + i), len = aP.z * mix(.40, 1., b), w = aP.w * mix(.45, 1., b);
    float wide = (.10 + .90 * smoothstep(0., kind < 1.5 ? .60 : .46, v)) * sqrt(max(0., 1. - pow(v, kind < 1.5 ? 7. : 2.6))), r = len * v * cos(tilt), up = len * (v * sin(tilt) - (.30 + .34 * aK.y) * v * v * b) + u * u * w * (.20 + .30 * aK.y) * v + .010 * sin(uSee.w * .9 + aK.y * 17. + v * 2.) * v;
    vec2 e = vec2(cos(way), sin(way)), q = e * r + vec2(-e.y, e.x) * u * w * wide; vec3 at = world(aC.xyz); P = at + vec3(up * c + q.x * n, q.y, q.x * c - up * n); vA *= kind < 1.5 ? smoothstep(.02, .30, b) : 1.; vT = vec3(aP.w / aP.z, aK.y, len); vM.z = b; vM.w = up / len + u * .10 * sin(way);
  } else if (kind < 5.5 || kind > 10.5) {
    // A line: out from the middle to a flower, on from it to its year on the ring; or a piece of the ring; or a mark on it. Never thinner than can be drawn.
    vec3 A, B; float bow = aP.z, t = v, thick = .0035; float dt = .02;
    if (kind < 4.5) { vec3 rim = ringAt(aP.x, aK.z); bool on = aP.y > .5; A = on ? aC.xyz : vec3(0); B = on ? rim : aC.xyz; t = v * smoothstep(on ? .45 : .0, on ? 1. : .55, uNow.x); thick = aP.w; vM.z = on ? 1. : 0.; P = world(curve(A, B, bow, t)); vA *= clear_(curve(A, B, bow, t)); vT = world(curve(A, B, bow, t + dt)) - P; }
    else if (kind < 6.) { float a = mix(aP.x, aP.y, v); P = world(ringAt(a, aK.z)); vT = world(ringAt(a + .02, aK.z)) - P; thick = .0055; vM.z = a; }
    else { vec3 q = ringAt(aP.x, aK.z); P = world(q * mix(1. - aP.y, 1. + aP.y * .2, v)); vT = q; vT = vec3(0., q.y, q.z); thick = .005; vM.z = aP.x; }
    vec4 p = projectionMatrix * viewMatrix * vec4(P, 1.), q = projectionMatrix * viewMatrix * vec4(P + normalize(vT) * .02, 1.); vec2 d = (q.xy / q.w - p.xy / p.w) * uSee.xy; float l = length(d); d = l > 1e-5 ? d / l : vec2(1., 0.);
    float px = thick * s * uSee.y / max(p.w, .1), wide = max(px, 1.25); vA *= clamp(px / 1.25, .30, 1.); vPx = wide; p.xy += vec2(-d.y, d.x) * u * wide / uSee.xy * p.w * 2.; gl_Position = p; return;
  } else if (kind < 7.5 && kind > 6.5) {
    // The character, in its flower's heart, square to whoever's looking.
    vec3 at = world(aC.xyz); vec2 q = vec2(-u, v * 2. - 1.) * aP.w * 1.28; { float lean = sin(i * 7.3) * .11; q = mat2(cos(lean), sin(lean), -sin(lean), cos(lean)) * q; } P = at + vec3(aP.y * 1.5 * c + q.x * n, q.y, q.x * c - aP.y * 1.5 * n); vA *= smoothstep(.30, .55, f.x); vT = vec3(aP.x, aK.w, aP.z);
  } else if (kind < 8.5 && kind > 7.5) { P = G + vec3(-.02 * uFace, (v * 2. - 1.) * aP.x, u * aP.x); vQ = vec2(u, v * 2. - 1.); vT = P; }
  else {
    // Round things that face the eye: a year's place on the ring, the two that climb it, the small rings in the middle.
    vec3 at = kind < 6.5 ? ringAt(aP.x, aK.z) : kind < 9.5 ? ringAt(mix(${FOOT.toFixed(3)}, ${TOP.toFixed(3)}, uNow.y), aK.z) : vec3(0); P = world(at); vM.z = kind < 6.5 ? aP.x : 0.; float size = aP.w; if (kind > 8.5 && kind < 9.5) { size *= 1. + .8 * uNow.w; vA *= (1. - uNow.z) * smoothstep(0., .02, uNow.y); } if (kind > 9.5) { size *= .4 + .6 * uNow.x; vA *= clear_(at); }
    vec3 x = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vQ = vec2(u, v * 2. - 1.); P += (x * vQ.x + y * vQ.y) * size; vPx = size * s * uSee.y / max(.1, distance(P, cameraPosition));
  }
  float D = distance(P, cameraPosition); vA *= (kind > 7.5 && kind < 8.5) ? 1. : smoothstep(.16, .55, D); vA *= exp(-D * uAir.y * .5) * smoothstep(120., 70., D);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.);
}`;

const FRAGMENT = /* glsl */`
in vec2 vQ; in vec4 vK, vM; in vec3 vT; in float vA, vPx; uniform vec4 uNow, uSee, uGo[4]; uniform sampler2D uWords;
const vec3 ROSE = vec3(.235, .050, .066), ROSE2 = vec3(.56, .225, .185), TEAL = vec3(.020, .110, .115), TEAL2 = vec3(.135, .37, .345), CREAM = vec3(1.0, .90, .74);
vec4 noiseAt(vec2 p) { return texture(uNoise, p / 64.); }
void main() {
  float kind = vK.x, side = vK.z, still = 1. - .45 * uNow.z; vec3 c; float a;
  if (kind < 3.5) {
    // Paper: torn along its edge, laid on in strokes that run out from the heart, thin enough to see the one behind.
    float v = vQ.y, u = vQ.x, seed = vK.y * 37. + side * 11.; vec2 q = vec2(u * vT.x, v) * 9.; vec4 n = noiseAt(q * vec2(2.6, 1.1) + seed); float torn = noiseAt(vec2(u * 9. + seed * 3., v * 7. + seed)).g, wide = 1. - abs(u);
    float tooth = noiseAt(vec2(u * 26. + seed * 3., v * 3. + seed)).b; float edge = min(wide * 1.5 * vT.x, (1. - v)) - .10 * torn * smoothstep(.35, .8, v) - .085 * tooth * smoothstep(.40, .85, v) - .012, fw = fwidth(edge); a = smoothstep(-fw, fw, edge); if (a <= .003) discard;
    float hair = sin(u * 15. + n.r * 7. + seed) * .5 + sin(u * 37. + n.g * 5.) * .5, near = clamp(1.4 - fw * 40., 0., 1.), rim = smoothstep(.085, .0, edge);
    #ifndef LOW
      Dab d = dabAt(vec2(v, u * vT.x) * vT.z + seed, .055); n.b = mix(n.b, d.id, .6); hair += (d.bristle - .5) * 2.2;
    #endif
    vec3 deep = side < .5 ? ROSE : TEAL, pale = side < .5 ? ROSE2 : TEAL2; if (kind > 2.5) { deep = vec3(.050, .066, .088); pale = vec3(.135, .175, .210); } else if (kind > 1.5) { deep = vec3(.085, .072, .018); pale = vec3(.245, .205, .065); }
    c = mix(deep, pale, smoothstep(.15, 1.05, v + (n.b - .5) * .55)); c *= 1. + hair * .15 * near + (n.a - .5) * .45; c *= mix(.20, 1., smoothstep(.0, .62, v)) * (1. + 1.5 * clamp(vM.w, -.28, .28)) * (1. - .22 * smoothstep(.10, .0, abs(u)) * near);          // lit from before it, darker where it turns away, and along its fold if (kind > .5 && kind < 1.5) c = mix(c, deep, .35) * .95;
    c = mix(c, pale * 1.30 + .035, rim * .60); c += vec3(.5, .47, .42) * smoothstep(.80, .90, noiseAt(q * 9. + seed).r) * smoothstep(.35, .95, v) * .55 * near;                                    // and flecks in it
    a *= kind < 1.5 ? .60 + .22 * rim : kind < 2.5 ? .58 : .36; c *= 1. + vM.y * vec3(1.25, 1.05, .80) * (1.15 - .6 * v);
  } else if (kind < 5.5 || kind > 10.5) {
    vec3 warm = vec3(.86, .56, .36), cool = vec3(.30, .62, .58), mid = vec3(.86, .74, .52); c = side < .5 ? warm : cool; a = .72; float e = 1. - smoothstep(max(.0, 1. - 1.6 / vPx), 1., abs(vQ.x)); a *= max(e, .35);
    if (kind < 4.5) { c = mix(mid, c, vM.z > .5 ? 1. : smoothstep(0., .5, vQ.y)); a *= .34 + .66 * vM.x + vM.y; if (vM.z < .5) a *= .30 + .70 * smoothstep(.02, .42, vQ.y);          // many meet in the middle, and would be a glare there
      c *= .62 + .48 * vM.x + 1.6 * vM.y + .8 * uNow.w; }
    else { float up = (vM.z - ${FOOT.toFixed(3)}) / ${(TOP - FOOT).toFixed(3)}, past = smoothstep(.01, -.01, up - uNow.y); a *= mix(.70, 1.25, past); c *= .95 + .45 * past + (1. - uNow.z) * (1.8 * exp(-pow((up - uNow.y) * 26., 2.)) + .55 * past * exp((up - uNow.y) * 9.)) + 1.1 * uNow.w; }
  } else if (kind < 7.5 && kind > 6.5) {
    vec2 uv = vec2(vT.x, vT.y) + vec2(vQ.x * .5 + .5, 1. - vQ.y) * vT.z, in_ = step(abs(vec2(vQ.x, vQ.y * 2. - 1.)), vec2(.97)); vec4 dry = noiseAt(vec2(uv.x * 150. + uv.y * 30., uv.y * 520. - uv.x * 60.)); float t = texture(uWords, uv).r, round_ = smoothstep(1., .1, length(vec2(vQ.x, vQ.y * 2. - 1.))), dark = .55 * round_ * round_; float soft = clamp(fwidth(vQ.x) * 66., 0., 1.), done = smoothstep(.45, 1., vM.x) * 1.5; t = smoothstep(.34, .60, t * mix(.86 + .36 * dry.r, 1., soft)) * in_.x * in_.y * smoothstep(0., .14, done - (vQ.y * -.62 + .62 + (vQ.x * .5 + .5) * .3)) * (1. - (1. - soft) * .30 * smoothstep(.60, .74, dry.g));      // written, from the top, with a brush that was running dry
    a = max(t, dark); c = mix(vec3(.030, .014, .022), CREAM * (.90 + .16 * dry.b + .8 * vM.y), t / max(a, .001));
  } else if (kind < 8.5 && kind > 7.5) {
    // The dark it's painted on: a wash of ink in the round of the gate, that lets the lake through, and stands back from whoever's in it.
    float r = length(vQ), n = noiseAt(vQ * 5. + 3.).r * .6 + noiseAt(vQ * 13.).g * .4; a = .84 * smoothstep(1.0, .80, r + (n - .5) * .10) * (.86 + .28 * n) * smoothstep(0., .8, vA); c = mix(vec3(.030, .012, .018), vec3(.007, .020, .028), smoothstep(-.7, .7, -vQ.x)) + vec3(.022, .014, .030) * n;
    for (int i = 0; i < 4; i++) if (uGo[i].w > 0.) a *= 1. - uGo[i].w * smoothstep(.75, .30, abs(vT.z - uGo[i].y)) * smoothstep(.9, .5, vT.y - uGo[i].z);
  } else {
    float r = length(vQ), fw = 1.4 / max(vPx, 1.); vec3 hue = side < .5 ? vec3(1., .66, .40) : vec3(.45, .92, .84);
    if (kind < 6.5) { float up = (vM.z - ${FOOT.toFixed(3)}) / ${(TOP - FOOT).toFixed(3)}, lit_ = smoothstep(.0, .02, uNow.y - up); a = smoothstep(1., 1. - fw, r * 1.05) * mix(.5, 1., lit_); c = hue * mix(.35, .85, lit_) * (1. + vM.y); }
    else if (kind < 9.5) { float core = smoothstep(.17, .10, r), halo = pow(max(0., 1. - r), 2.6); a = max(core, halo * .10); c = (hue * halo * .9 + (hue * .45 + .75) * core * 1.5) / max(a, .02); c = min(c, vec3(6.)); }
    else { float w = max(.028, fw), k = max(max(smoothstep(w, 0., abs(r - .9)), smoothstep(w, 0., abs(r - .52)) * .8), smoothstep(.16, .08, r) * .8); a = k * .62; c = mix(vec3(.45, .92, .84), vec3(1., .74, .46), smoothstep(-.4, .4, vQ.x * uSee.z * 0. + vQ.x)) * (.70 + 1.3 * uNow.w); }
  }
  a *= vA; o = vec4(c * a * still, a);
}`;

export function painting() {
  const base = new THREE.PlaneGeometry(2, 1, 2, 8); base.translate(0, 0.5, 0);
  const own = { uF: { value: Array.from({ length: MOST / 2 }, () => new THREE.Vector4()) }, uGo: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uNow: { value: new THREE.Vector4() }, uSee: { value: new THREE.Vector4(1, 1, 1, 0) }, uFace: { value: 1 }, uWords: { value: null } };
  const mat = paint({ side: THREE.DoubleSide, uniforms: own, vertex: VERTEX, fragment: FRAGMENT, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(new THREE.InstancedBufferGeometry(), mat); mesh.name = "painting"; mesh.frustumCulled = true; mesh.layers.set(1); mesh.renderOrder = 33; /* after the lake, before anybody's gauze */ mesh.visible = false; mesh.position.set(0, 0, 0);
  let flowers = [], from = 0, words = null, list_ = [], making = 0;
  const people = Array.from({ length: 4 }, () => ({ w: 0, x: 0, z: 0 }));

  // Every sheet there is, from the back to the front, which is one order for everybody, since it faces whoever looks.
  function build() {
    const C = [], P = [], K = [], add = (kind, at, i, p, chance = 0, side = 0, more = 0) => { C.push(...at, i); P.push(...p); K.push(kind, chance, side, more); }, low = quality.low, lines = [], dots = [];
    add(KIND.dark, [0, 0, 0], -1, [R * 1.03, 0, 0, 0]);
    flowers.forEach((f, i) => {
      const r = rng(f.seed + 11), at = [f.d, f.u, f.l], a = f.rim, bow = (r() - 0.5) * 0.30 + (f.side ? 0.14 : -0.14);
      lines.push([0, bow, a, i, f, at], [1, (r() - 0.5) * 0.35, a, i, f, at]); if (r() < 0.6 && !low) lines.push([0, bow - 0.22 * (0.4 + r()), a, i, f, at]); dots.push([f, a, i]);
    });
    for (const s of [0, 1]) { const n = low ? 9 : 14; for (let j = 0; j < n; j++) add(KIND.ring, [0, 0, 0], -1, [FOOT + (Math.PI - FOOT) * j / n, FOOT + (Math.PI - FOOT) * (j + 1) / n, 0, 0], 0, s); for (let j = 0; j <= 10; j++) add(KIND.tick, [0, 0, 0], -1, [upAngle(j / 10), j % 5 ? 0.028 : 0.050, 0, 0], 0, s); }
    for (const [on, bow, a, i, f, at] of lines) add(KIND.line, at, i, [a, on, bow, 0.0026], 0, f.side);
    for (const [f, a, i] of dots) add(KIND.dot, [0, 0, 0], i, [a, 0, 0, f.bud ? 0.009 : 0.015], 0, f.side);
    add(KIND.hub, [0, 0, 0], -1, [0, 0, 0, 0.050]);
    flowers.map((f, i) => [f, i]).sort((p, q) => p[0].d - q[0].d).forEach(([f, i]) => {
      const r = rng(f.seed), at = [f.d, f.u, f.l], out = Math.atan2(f.u, f.l), turn = r() * TAU, k = f.r;
      const lean = (r() - 0.5) * 0.75, leaf = (kind, way, long, wide, tilt) => add(kind, at, i, [way, tilt, long, wide], r(), f.side, lean);
      if (f.bud) { for (const w of [0.2, 2.2, 4.1].slice(0, low ? 2 : 3)) leaf(w > 4 ? KIND.olive : KIND.ghost, out + w + r() * 0.8, k * (1.0 + 0.5 * r()), k * 0.36, 0.10 + 0.2 * r()); leaf(f.side ? KIND.ghost : KIND.petal, out + 3 + r(), k * 0.8, k * 0.38, 0.4); return; }
      leaf(KIND.ghost, out + 1.6 + r() * 1.2, k * 1.62, k * 0.36, 0.04); if (!low) leaf(KIND.ghost, out - 1.4 - r() * 1.2, k * 1.55, k * 0.34, 0.05); leaf(KIND.olive, out + (r() - 0.5) * 1.6 + (r() < 0.5 ? 0 : 2.6), k * 1.60, k * 0.27, 0.06);
      const n = 6 + (r() < 0.4 ? 1 : 0), m = low ? 4 : 5; for (let j = 0; j < n; j++) leaf(KIND.petal, turn + (j + 0.36 * (r() - 0.5)) / n * TAU, k * (0.92 + 0.44 * r()), k * (0.34 + 0.10 * r()), 0.10 + 0.20 * r());
      for (let j = 0; j < m; j++) leaf(KIND.inner, turn + 0.4 + (j + 0.4 * (r() - 0.5)) / m * TAU, k * (0.58 + 0.12 * r()), k * 0.24, 0.40 + 0.24 * r());
      const w = words?.at(f.word); if (w) add(KIND.word, at, i, [w[0], k * 0.20, w[2], k * 0.47], lean, f.side, w[1]);
    });
    for (const s of [0, 1]) add(KIND.light, [0, 0, 0], -1, [0, 0, 0, 0.115], 0, s);
    const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute("position", base.attributes.position); for (const [name, a] of [["aC", C], ["aP", P], ["aK", K]]) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = K.length / 4;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(GATE.x, GATE.y, GATE.z), R + 0.7); mesh.geometry.dispose(); mesh.geometry = g;
  }

  const it = {
    group: mesh, lamps: [], get flowers() { return flowers; }, yours: new Set(),
    async show({ from: f, list }) {
      const turn = ++making, gate = { from: f, since: f - 99 * 60_000 }; if (f !== from) { flowers = []; from = f; } list_ = list;
      const had = new Map(flowers.map(x => [x.key, x])), next = []; let k = 0;
      for (const x of list.slice(-ROOM)) x.words.forEach((word, i) => { const key = x.id + i, was = had.get(key), up = heightOf(x.t, gate); next.push(Object.assign(was ?? { key, id: x.id, word, side: (i + (hash(x.id) % 2) * 0) % 2, seed: hash(key), up, rim: upAngle(up) }, { hand: x.hand ?? (x.t >= f ? x.t : null) /* made while it was there, it opens then and there */ })); });
      // Too few to make a painting of: buds, that nobody has written anything in, at years when nobody promised anything.
      for (const s of [0, 1]) for (let i = next.filter(x => x.side === s).length; i < FEW; i++) { const key = `bud ${s} ${k++}`, r = rng(hash(key + f)); next.push(had.get(key) ?? { key, bud: true, side: s, seed: hash(key + f), up: 0.06 + 0.9 * ((k * 0.382 + r() * 0.2) % 1), rim: 0 }); }
      for (const x of next) if (x.bud) x.rim = upAngle(x.up); next.sort((a, b) => a.up - b.up); flowers = hang(next);
      const s = await sheet(flowers.map(x => x.word).filter(Boolean)); if (turn !== making) return s.t.dispose(); own.uWords.value?.dispose(); words = s; own.uWords.value = s.t; build();
    },
    /** Somebody has put a hand to one, or a new one has come. */
    async touched({ id, t, words: w, hand, again }) { const mine = flowers.filter(f => f.id === id); if (!mine.length) return it.show({ from, list: [...list_, { id, t, words: w, hand, fresh: true }] }); for (const f of mine) { f.hand ??= hand; f.stirred = again ?? hand; } },
    /** Which is under a ray from the eye. */
    under(ray) { if (!mesh.visible) return null; const face = own.uFace.value, p = new THREE.Vector3(); let best = null; for (const f of flowers) { if (f.bud || !f.at) continue; p.set(GATE.x + f.d * face, GATE.y + f.u, GATE.z + f.l); const d = ray.distanceToPoint(p) / (f.r * 0.8); if (d < 1 && (!best || d < best.d)) best = { d, f }; } return best?.f ?? null; },
    tell(now, seconds, { camera, height = 720, width = 1280, goers = [], hush = 0, dt = 0 } = {}) {
      const g = gateAt(now), ms = now - g.from; mesh.visible = g.on && g.from === from && !!words; if (!mesh.visible) return false;
      const open = ease(ms / 5000) * (1 - ease((ms - CLOSES) / (59_600 - CLOSES))), shut = ease((ms - CLOSES + 1500) / 3600), up = climbed(ms), met = ms > MEETS ? Math.exp(-(ms - MEETS) / 3800) * ease((ms - MEETS) / 500) : 0; own.uNow.value.set(open, up, hush, met * (1 - hush));
      flowers.forEach((f, i) => { const at = comesTo(f.up), b = Math.max(ease((ms - at + 500) / 6800), f.hand ? ease((now - f.hand) / 2600) : 0) * (f.bud ? 0 : 1) * (1 - shut), k = Math.floor(i / 2), v = own.uF.value[k], since = ms - at, stir = f.stirred ? now - f.stirred : -1; f.at = b > 0.02 || true;
        const lit = (1 - hush) * ((since > 0 ? 0.55 * Math.exp(-since / 2600) : 0) + 0.16 * met + (it.yours.has(f.id) ? 0.26 + 0.16 * Math.sin(seconds * 2.1) : 0) + (stir >= 0 ? 0.9 * ease(stir / 500) * Math.exp(-stir / 3500) : 0)); if (i % 2) { v.z = b; v.w = lit; } else { v.x = b; v.y = lit; } });
      const cam = camera?.position, dx = cam ? cam.x - GATE.x : 9; own.uFace.value = Math.max(-1, Math.min(1, dx / 0.55)) || 0.02; own.uSee.value.set(width, height, camera ? 0.5 / Math.tan(camera.fov * Math.PI / 360) : 1, seconds % 3600);
      // Whoever's going through, and the eye itself.
      const near = [...goers, ...(cam && Math.abs(dx) < 1.3 && Math.abs(cam.z - GATE.z) < 1.3 ? [[cam.x, cam.z, cam.y - 1.5]] : [])].filter(p => Math.abs(p[0] - GATE.x) < 3.2 && Math.abs(p[1] - GATE.z) < 1.15).sort((a, b) => Math.abs(a[0] - GATE.x) - Math.abs(b[0] - GATE.x)).slice(0, 4);
      people.forEach((q, i) => {
        const p = near[i]; let want = 0; if (p) { if (q.w < 0.02 && !q.on) { q.x = p[0]; q.z = p[1]; q.go = 0; } if (dt) q.go += ((p[0] - (q.was ?? p[0])) / dt - q.go) * Math.min(1, dt * 8); q.was = p[0]; const k = dt ? Math.min(1, dt * 9) : 1; q.x += (p[0] - q.x) * k; q.z += (p[1] - q.z) * k; q.y = p[2];
          // It begins to open for somebody three steps off who's on their way, and not for whoever's only standing before it.
          const d = p[0] - GATE.x, go = Math.max(-3, Math.min(3, q.go)), off = d * (d + go) <= 0 ? 0 : Math.min(Math.abs(d), Math.abs(d + go)); want = 1 - ease((off - 0.35) / 0.55); } else q.was = null; q.on = !!p;
        q.w += (want - q.w) * (dt ? Math.min(1, dt * (want > q.w ? 5 : 1.7)) : 1); own.uGo.value[i].set(q.x, q.z, (q.y ?? 0.76) + 1.05, q.w < 0.01 ? 0 : q.w);
      });
      return true;
    },
    dispose() { making++; mesh.removeFromParent(); mesh.geometry.dispose(); base.dispose(); mat.dispose(); mat.shadow?.dispose(); own.uWords.value?.dispose(); },
  };
  return it;
}
