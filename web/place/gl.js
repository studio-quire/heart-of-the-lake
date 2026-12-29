// The look, in one idea: the lake is laid on with a brush, and each stroke is one colour. A surface finds which
// stroke it's under and takes its paint AND its light from that stroke's middle, so shadows, reflections and clouds
// all come out in brushwork. Leaves and blades of grass are strokes themselves. (Claude Opus 5.6.)
import { rng } from "/shared/rng.js"; import { own } from "/people/sure.js";
import * as THREE from "three";

// Every uniform the whole place shares: materials hold these same objects, so setting a value here sets it everywhere.
const u = value => ({ value });
/** What's drawn with, for whoever has to work something out on the card (people-new/load.js); Place sets it. */
export const card = { renderer: null };
/** Gives Firefox, which has no KHR_parallel_shader_compile, a way to say when a shader's built. It builds them one after another beside the page, but whoever asks after one stands waiting for all that are in line,
 *  which was five seconds and more without an answer as the page opened. So a worker does the asking (line.js), and the extension is made of what it says. A fence behind each shader says so too, a second late, since that's how often Firefox looks at them:
 *  it shows that things are getting on, and does alone where there's no worker.
 *  True if it has stepped in. Only for Firefox, whose line this was measured on, and known by a name of its engine's own: Firefox on an iPhone is Safari inside, which has the extension, as every Safari with WebGL2 does. */
export function tells(gl) {
  const NAME = "KHR_parallel_shader_compile", DONE = 0x91b1; if (gl.getExtension(NAME) || !("mozInnerScreenX" in globalThis)) return false;
  const { linkProgram, getProgramParameter, getExtension } = gl, waiting = new Map(), numbers = new WeakMap(); let n = 0, worker = null, looked = 0;
  try { worker = new Worker(own("./line.js", import.meta)); worker.onmessage = ({ data }) => { if (data) for (const k of waiting.keys()) if (k <= data) done(k); }; worker.onerror = e => { e.preventDefault(); worker = null; }; } catch { /* the fences, then */ }
  const done = k => { gl.deleteSync(waiting.get(k)); waiting.delete(k); };
  const look = () => { if (performance.now() - looked < 250) return; looked = performance.now(); for (const [k, f] of waiting) { if (f /* none from a card that's gone */ && gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.UNSIGNALED) return; done(k); } }; // the first in the line is through first
  gl.linkProgram = p => { linkProgram.call(gl, p); numbers.set(p, ++n); waiting.set(n, gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); worker?.postMessage(n); };
  gl.getExtension = name => (name === NAME ? { COMPLETION_STATUS_KHR: DONE } : getExtension.call(gl, name));
  gl.getProgramParameter = (p, what) => { if (what !== DONE) return getProgramParameter.call(gl, p, what); look(); return !waiting.has(numbers.get(p)); };
  return true;
}
export const U = {
  uTime: u(0), uSun: u(new THREE.Vector3(0, 1, 0)), uSunC: u(new THREE.Color()), uSunAt: u(new THREE.Vector3(0, 1, 0)),
  uZen: u(new THREE.Color()), uHor: u(new THREE.Color()), uGlow: u(new THREE.Color()), uShade: u(new THREE.Color()), uBounce: u(new THREE.Color()),
  uRose: u(new THREE.Color()),                            // the horizon away from the sun (uHor is toward it)
  uMid: u(new THREE.Vector3()),                           // what's added halfway up, where cream going straight to blue would pass through grey: a painter goes by way of jade, or pearl
  uAir: u(new THREE.Vector4(0.0011, 0, 0, 5)),            // haze per metre, mist, how fast the mist thins upward, how fast the horizon's colour gives way to blue
  uGap: u(0),                                              // metres: how wide the cloud has opened over the lake, for whoever's coming down through it on the tame crane
  uBank: u(new THREE.Vector4(0, 6, 0, 0)),                // mist lying in banks at the mountains' feet: how much, how deep in metres; how far the lake itself is kept clear of it for those above
  uWind: u(new THREE.Vector4(1, 0, 0.3, 0)),              // toward (x, z), strength 0..1, -
  uGone: u(new THREE.Vector4()),                          // the wind added up since we began: its way (x, z), and its way times its strength. Whatever is carried on it goes by this, never by uWind * uTime, which would swing the whole distance round whenever the wind turned
  uCloudL: u(new THREE.Vector4()), uCloudS: u(new THREE.Vector4()), uCloudGo: u(new THREE.Vector4()),  // day clouds: lit side and how far it's day; shaded side and how solid; how far each cloud map has blown since it was drawn, over its height
  uFront: u(new THREE.Vector4(1, 0, 0, 0)), uBow: u(0),   // where the weather comes from (x, z), rain hanging there, rain gone off the other way; the rainbow
  uNight: u(0), uLampOn: u(0), uSnow: u(0), uWet: u(0), uLevel: u(0), uIce: u(0),
  uSeason: u(new THREE.Vector4()),                        // leaf out 0..1, leaf turned 0..1, blossom 0..1, reeds white 0..1
  uGrow: u(new THREE.Vector4()),                          // grass height 0..1, grass dried 0..1, flowers 0..1, fruit 0..1
  uLamps: u(Array.from({ length: 14 }, () => new THREE.Vector4(0, -99, 0, 0))), uLampC: u(new THREE.Color(1, 0.50, 0.22)),
  uCarry: u(new THREE.Vector4(0, -99, 0, 0)),              // the hall as one great lamp, when it's carried about in the dark: where, and how bright. 0 at any other time
  uPaper: u(1),                                           // how much brighter than the rest the paper lanterns are, whose reach is given below nothing: they stay lit when the others are put down (rising.js, lampsLow)
  uNearS: u(null), uFarS: u(null), uNearM: u(new THREE.Matrix4()), uFarM: u(new THREE.Matrix4()), uNearPx: u(0.02), uFarPx: u(0.1),
  uStrokes: u(null), uNoise: u(null), uLand: u(null), uKind: u(null), uClouds: u(null), uClouds2: u(null), uCloudMix: u(0),
  uCover: u(new THREE.Vector4()), uStars: u(new THREE.Matrix3()), uMoon: u(new THREE.Vector3(0, 1, 0)), uAurora: u(0),
  uKey: u(new THREE.Vector3(0, 1, 0)), uKeyC: u(new THREE.Vector3()), uDeep: u(new THREE.Vector3(.46, .42, .50)),   // for people (light.js, `onPeople`): the bright side, its light where the sun itself doesn't reach, and what colour goes down in a fold
  uFlash: u(new THREE.Vector3(0, 0, 1)), uFlashC: u(new THREE.Vector3()),   // a photographer's own lamp, from beside the camera
  uPhoto: u(0), uLotus: u(new THREE.Vector2()),
  uMurk: u(new THREE.Vector4(0, 0, 0, 0)), uMurkUp: u(new THREE.Vector3()),   // under the water (under.js): its colour on every side, and how much of it there is to a metre, nought for everybody above it, and less than that while the world above is drawn to be seen from under it; and its colour toward the light
};

export const LAND_SIZE = 288;             // metres covered by the land's textures, centred on the lake

export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D;
uniform float uTime, uNight, uLampOn, uSnow, uWet, uLevel, uIce, uNearPx, uFarPx, uCloudMix, uAurora, uPhoto, uBow, uPaper;
uniform vec3 uSun, uSunC, uSunAt, uZen, uHor, uRose, uMid, uGlow, uShade, uBounce, uLampC, uMoon;
uniform vec4 uAir, uWind, uSeason, uGrow, uCover, uBank, uGone, uCloudL, uCloudS, uCloudGo, uFront, uCarry; uniform vec4 uLamps[14]; uniform vec2 uLotus; uniform float uGap; uniform vec4 uMurk; uniform vec3 uMurkUp;
uniform sampler2DShadow uNearS, uFarS; uniform mat4 uNearM, uFarM; uniform mat3 uStars;
uniform sampler2D uStrokes, uNoise, uLand, uKind, uClouds, uClouds2;
float h1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec3 sat3(vec3 c, float k) { return max(vec3(0), mix(vec3(lum(c)), c, k)); }
vec4 noise(vec2 p) { return textureLod(uNoise, p / 64., 0.); }          // four smooth noises, 0..1, a lump a unit wide or so
vec2 landUV(vec2 p) { return p / ${LAND_SIZE.toFixed(1)} + .5; }
float landAt(vec2 p) { return textureLod(uLand, landUV(p), 0.).r; }
vec4 kindAt(vec2 p) { return textureLod(uKind, landUV(p), 0.); }        // path, wood, meadow, orchard/reed ground

// The sky without its clouds, in any direction.
vec3 bareSky(vec3 d) {
  float up = max(d.y, 0.), e = exp(-uAir.w * up);
  vec2 a = normalize(d.xz + 1e-5), s = normalize(uSunAt.xz + 1e-5);
  float side = .5 + .5 * dot(a, s), cs = max(0., dot(d, uSunAt));
  vec3 c = mix(uZen, mix(uRose, uHor, smoothstep(0., .85, side)), e) + uMid * (e - e * e);
  c += uGlow * (pow(side, 3.) * exp(-7. * up) * .85 + pow(cs, 9.) * .28 + pow(cs, 90.) * .35);
  return c;
}
// How much of something that thins out upward (a: per metre) lies between two heights, on average along the way.
float between(float a, float y0, float y1) { float d = (y1 - y0) * a; return abs(d) < .02 ? exp(-a * y0) : (exp(-a * y0) - exp(-a * y1)) / d; }
float hazeTo(float far, float y0, float y1) { return 1. - exp(-far * uAir.x * 2.2 * between(.028, max(y0, 0.), max(y1, 0.))); }
// Banks of mist: along the shores and between the mountains, leaving the middle of the lake open to those who are down on it.
float bankAt(vec3 P, float far, float eyeY) {
  if (uBank.x <= .01 || far < 12. || P.y > uBank.y * 2.6) return 0.; float out2 = mix(smoothstep(58., 112., length(P.xz)), 1., .8 * smoothstep(9., 34., eyeY) * (1. - uBank.z)); if (out2 <= 0.) return 0.;
  float n = noise(P.xz * .075 - uGone.xy * .012).r * .7 + noise(P.xz * .19 - uGone.xy * .02 + 9.).g * .3, top = uBank.y * (.45 + 1.3 * n);
  return uBank.x * out2 * smoothstep(top * 1.5, top * .15, max(P.y, 0.)) * smoothstep(.24, .60, n + uBank.x * .16) * smoothstep(12., 55., far); }
// What of the hall's light gets as far as P, and what of it hangs in the air on the way there: a round of brightness about it, for those who aren't on it.
float hallTo(vec3 P) { float D = distance(P, uCarry.xyz); return uCarry.w * smoothstep(15., 25., D) * smoothstep(120., 40., D) * 800. / (D * D + 420.); }
vec3 halo(vec3 P, vec3 eye) { if (uCarry.w <= 0.) return vec3(0); vec3 v = P - eye, q = uCarry.xyz - eye; float far = length(v), away = smoothstep(17., 44., length(q)); if (away <= 0.) return vec3(0); vec3 d = v / far; float b = dot(q, d), h = max(9., length(q - d * b)); return uLampC * uCarry.w * away * (atan((far - b) / h) + atan(b / h)) / h * smoothstep(75., 5., h) * (.05 + 3. * min(uAir.y, .012) + .05 * uBank.x); }
// A sea of cloud, as it lies under whoever's high above it on the night a century turns (uBank.w): billows, blue in their hollows, with the hall's light on the near side of each.
vec3 sea(vec3 c, vec3 P, vec3 eye) {
  if (uBank.w <= 0. || eye.y < 22. || P.y > 27.) return c; vec3 v = P - eye; float t = clamp((eye.y - 18.) / max(-v.y, 1e-3), 0., 1.); vec2 q = eye.xz + v.xz * t, g = uGone.xy * .03, to = normalize(uCarry.xz - q + 1e-3);
  #ifdef LOW
    vec2 bend = vec2(0.); float a = noise(q * .055 - g * .055).r, e = noise((q + to * 5.) * .055 - g * .055).r, fine = noise(q * .33 - g * .33).b; a = mix(a, fine, .25);
  #else
  vec2 bend = noise(q * .035 + g * .4).gb * 1.6; float a = noise(q * .045 + bend - g * .045).r * .62 + noise(q * .13 + bend * 1.7 - g * .13).g * .38, e = noise((q + to * 5.) * .045 + bend - g * .045).r * .62 + noise((q + to * 2.) * .13 + bend * 1.7 - g * .13).g * .38, fine = noise(q * .5 - g * .5).b;
  #endif
  float k = uBank.w * smoothstep(22., 36., eye.y) * smoothstep(19. + 8. * a, 11. + 7. * a, P.y) * (uGap > 0. ? mix(1., smoothstep(uGap - 9., uGap + 11., length(q) + 26. * (a - .5)), smoothstep(0., 9., uGap)) : 1.), high = smoothstep(.25, .75, a + (fine - .5) * .12), side = clamp(.5 + (a - e) * 3.2, 0., 1.); vec3 l = mix(uZen * .9 + uShade * .10, uHor * .95 + uShade * .45, high) + uGlow * .22 * high;
  float D = distance(vec3(q.x, 18., q.y), uCarry.xyz); l += uLampC * uCarry.w * vec3(1., .92, .85) * side * (.35 + .65 * high) * 1150. / (D * D + 500.) * smoothstep(150., 30., D); return mix(c, l, k); }
// Under the water: what colour it is that way, and what becomes of something seen through it. Red goes first, then green; what's between one and the light is dark; and it goes in patches, as a wash runs out on silk.
vec3 murkAt(vec3 d) { float up = smoothstep(-.35, 1., d.y); return mix(uMurk.rgb, uMurkUp, up * up) * mix(.62, 1., smoothstep(-1., -.1, d.y)); }
vec3 murky(vec3 c, vec3 P, float far, vec3 d) { float top = P.y < uLevel + .028 ? smoothstep(-1., -.2, P.y - uLevel) : 0., t = far * uMurk.w * (1. + .5 * max(0., -6.5 - P.y)) * (1. - .26 * top); /* what hangs from the top of the water, a hull, a leaf, stays dark against it */
  float k = (1. - exp(-t * t * sqrt(t) * (.55 + .9 * noise(P.xz * .8 + P.y * 1.7).r))); if (P.y < uLevel + .028) c *= mix(vec3(.80), uMurkUp / max(max(uMurkUp.r, uMurkUp.g), max(uMurkUp.b, 1e-3)), .45) * mix(1., .28, smoothstep(-.25, .55, d.y)) * mix(.50, 1., smoothstep(-.2, -2.6, P.y - uLevel));
  return mix(c * exp(-far * vec3(.13, .030, .045)), murkAt(vec3(d.x, mix(d.y, -.8, top), d.z)), k); }
// Air between here and there: things far off go toward the sky behind them, and mist lies on the water.
vec3 airOver(vec3 c, vec3 P, vec3 eye) {
  vec3 v = P - eye; float far = length(v); vec3 d = v / far; if (uMurk.w > 0.) c = murky(c, P, far, d); else {
  float k = hazeTo(far, eye.y, P.y), m = 1. - exp(-far * uAir.y * between(uAir.z, max(eye.y - .2, 0.), max(P.y - .2, 0.))), b = bankAt(P, far, eye.y);
  vec3 sky = bareSky(normalize(vec3(d.x, max(d.y, .02) + .03, d.z)));
  c = mix(c, sky * vec3(.98, .985, .98), k);
  c = mix(c, mix(sky, uHor + uGlow * .25, .5) + uLampC * hallTo(P) * .20, 1. - (1. - m) * (1. - b)); c = sea(c, P, eye); if (uCarry.w > 0.) c += halo(P, eye); }
  return c;
}
// A rainbow, as a painter would wash it in: rose, gold, jade, azure, and a little light inside it.
vec3 bowIn(vec3 d) { float a = acos(clamp(-dot(d, uSunAt), -1., 1.)), t = (a - .690) / .062; vec3 k = vec3(t - .84, t - .50, t - .18) / vec3(.30, .30, .26); vec3 c = exp(-k * k) * vec3(.34, .24, .32); float u = (.885 - a) / .09; k = vec3(u - .84, u - .50, u - .18) / .34; c += exp(-k * k) * vec3(.07, .055, .07); return (c + .035 * smoothstep(.71, .60, a)) * uBow; }
`;

// Which stroke is this under? uv in metres (u along the brush), size: the length of a stroke near by. Strokes grow with
// distance so they stay brushwork on screen, and melt into smooth paint when they'd be too fine to see.
export const STROKES = /* glsl */`
struct Dab { vec2 off; float id, bristle; };
vec3 wob(float id) { return vec3(cos(id * 6.283), sin(id * 9.4), sin(id * 6.283)) * .5; }      // a lean for a stroke, from its number
Dab dabG(vec2 uv, vec2 dx, vec2 dy, float size) {
  float fw = sqrt(max(length(dx) * length(dy), 1e-9));
  float l = max(0., log2(fw * 46. / size)), a = floor(l);
  #ifdef LOW
    float f = smoothstep(.38, .62, l - a);
  #else
    float f = smoothstep(.15, .85, l - a);
  #endif
 
  float sa = size * exp2(a), sb = sa * 2.; const float T = 7.;             // strokes along a tile
  vec4 A = vec4(0), B = A; if (f < 1.) A = textureGrad(uStrokes, uv / (sa * T) + a * .37, dx / (sa * T), dy / (sa * T));
  if (f > 0.) B = textureGrad(uStrokes, uv / (sb * T) + (a + 1.) * .37, dx / (sb * T), dy / (sb * T));
  vec2 oa = (A.rg - .50196) * 2. * sa, ob = (B.rg - .50196) * 2. * sb;
  return Dab(mix(oa, ob, f), mix(A.b, B.b, f), mix(A.a, B.a, f));
}
Dab dabAt(vec2 uv, float size) { return dabG(uv, dFdx(uv), dFdy(uv), size); }
// The same on any surface: steps from this point to the stroke's middle in the world.
Dab dabOn(vec2 uv, vec3 P, float size, out vec3 step3) {
  Dab b = dabAt(uv, size); vec3 px = dFdx(P), py = dFdy(P); vec2 ux = dFdx(uv), uy = dFdy(uv);
  float det = ux.x * uy.y - uy.x * ux.y;
  if (abs(det) < 1e-14) { step3 = vec3(0); return b; }
  vec3 Pu = (px * uy.y - py * ux.y) / det, Pv = (py * ux.x - px * uy.x) / det;
  step3 = Pu * b.off.x + Pv * b.off.y; float m = length(step3); if (m > size * 40.) step3 *= size * 40. / m;
  return b;
}
// On a rounded thing: laid along whichever way it mostly faces. The slopes come from P itself, so there's no seam where that changes.
Dab dabRound(vec3 P, vec3 N, float size, out vec3 step3) {
  vec3 w = abs(N) + (noise(P.xz * 2.3 + P.y * 3.1).rgb - .5) * .35, px = dFdx(P), py = dFdy(P); Dab b;
  if (w.y > .62) { b = dabG(P.xz, px.xz, py.xz, size); step3 = vec3(b.off.x, 0., b.off.y); }
  else if (w.x > w.z) { b = dabG(P.zy, px.zy, py.zy, size); step3 = vec3(0., b.off.y, b.off.x); }
  else { b = dabG(P.xy, px.xy, py.xy, size); step3 = vec3(b.off, 0.); }
  return b;
}
`;

// Light. uSun is whichever of sun and moon is casting shadows; shade is coloured, never grey.
export const LIGHT = /* glsl */`
float tap4(sampler2DShadow m, vec3 q, float px) {
  vec2 t = px / vec2(textureSize(m, 0));
  #ifdef LOW
    return .5 * (texture(m, q + vec3(t.x * .7, t.y * .5, 0)) + texture(m, q - vec3(t.x * .7, t.y * .5, 0)));
  #endif
  return .25 * (texture(m, q + vec3(t.x, t.y * .4, 0)) + texture(m, q + vec3(-t.x, -t.y * .4, 0)) + texture(m, q + vec3(-t.x * .4, t.y, 0)) + texture(m, q + vec3(t.x * .4, -t.y, 0)));
}
// How much of the sun reaches P (0..1). N: the side it's lit from. Clouds passing over dim it too.
float sunAt(vec3 P, vec3 N) {
  vec3 q = (uNearM * vec4(P + N * (uNearPx * 1.8) + uSun * .01, 1)).xyz; vec2 e = abs(q.xy - .5);
  float near = max(e.x, e.y), k = smoothstep(.49, .44, near), s = 0., f = 1.;
  if (k > 0.) s = tap4(uNearS, q, 1.1);
  if (k < 1.) { vec3 r = (uFarM * vec4(P + N * (uFarPx * 1.6) + uSun * .05, 1)).xyz; vec2 g = abs(r.xy - .5); f = max(g.x, g.y) < .495 && r.z < 1. ? tap4(uFarS, r, 1.) : 1.; }
  return mix(f, s, k);
}
float cloudShade(vec2 p) {
  vec2 q = (p + uSun.xz / max(uSun.y, .25) * 90.) / 46. - (uGone.xy * .10 + uGone.zw * .54);
  float n = noise(q).r * .65 + noise(q * 2.3 + 7.).g * .35;
  return 1. - uCover.x * .75 * smoothstep(.62 - uCover.x * .3, .78 - uCover.x * .3, n);
}
vec3 skyOn(vec3 N) {                                                    // what the open sky and the lit ground give a surface
  vec3 up = mix(uBounce, uShade, smoothstep(-.7, .6, N.y));
  vec2 s = normalize(uSunAt.xz + 1e-5); return up + uGlow * .16 * max(0., dot(N, normalize(vec3(s.x, .35, s.y))));
}
vec3 lampsOn(vec3 P, vec3 N, float wrap) {
  if (uLampOn <= .001) return vec3(0); vec3 r = vec3(0);
  #ifdef LOW
    const int LAMPS = 7;
  #else
    const int LAMPS = 14;
  #endif
  for (int i = 0; i < LAMPS; i++) { vec4 L = uLamps[i]; if (L.w == 0.) continue; vec3 d = L.xyz - P; float m = dot(d, d), R = L.w * L.w; if (m > R) continue;
    float f = 1. - m / R; r += uLampC * (L.w < 0. ? uPaper : 1.) * f * f / (m + .5) * max(0., (dot(N, d) / sqrt(m) + wrap) / (1. + wrap)); }
  return r * uLampOn * 3.2;
}
// Paint in this light. thin: how much sun comes through from behind (leaves, cloth). open: how much sky it sees.
vec3 lit(vec3 paint, vec3 P, vec3 N, float thin, float open, float sun) {
  float d = dot(N, uSun); vec3 s = paint * max(0., d) * (1. - thin * .35);
  s += thin * pow(max(paint, 0.), vec3(1.15)) * max(0., -d * .75 + .12) * vec3(1.08, 1.02, .85);
  return s * uSunC * sun + paint * (skyOn(N) * open + lampsOn(P, N, max(.25, thin * .8)) + (uCarry.w > 0. ? uLampC * hallTo(P) * max(0., dot(N, normalize(uCarry.xyz - P)) * .8 + .2) : vec3(0)));
}
`;

// Snow lies on what faces up.
export const SNOW = /* glsl */`
float snowOn(vec3 N, vec2 p, float jit) { return uSnow <= 0. ? 0. : smoothstep(.0, .22, uSnow * 1.25 - .55 + smoothstep(.15, .85, N.y) * .7 + (jit - .5) * .3 - 0.45) * smoothstep(.1, .45, N.y); }
`;

export const all = COMMON + STROKES + LIGHT + SNOW;

// A material made of these pieces, and its twin for shadow maps. `vertex` and `fragment` are bodies that follow the shared code;
// in the shadow twin SHADOW is defined and the fragment is empty.
// The plainer sums for small graphics (LOW in the shaders). Set before anything's made; Place.repaint goes from one to the other afterwards, of whatever says it has both (`userData.both`).
export const quality = { low: false };
const how = defines => (quality.low ? { ...defines, LOW: 1 } : defines);
export function paint({ vertex, fragment, uniforms = {}, side = THREE.FrontSide, ...rest }) {
  const share = { ...U, ...uniforms };
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: share, side, vertexShader: COMMON + LIGHT + vertex, fragmentShader: all + "out vec4 o;\n" + fragment, ...rest, defines: how(rest.defines ?? {}) });
  m.userData.both = true; m.shadow = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: share, side: THREE.DoubleSide, defines: { ...rest.defines, SHADOW: 1 }, vertexShader: COMMON + LIGHT + vertex, fragmentShader: "out vec4 o; void main() { o = vec4(1); }" });
  return m;
}

export { rng };

/** For a group in which nothing ever moves: where its things are is worked out when some are added, and not for each of thousands in every picture. */
export function stays(group) { let had = -1; group.updateMatrixWorld = function () { if (this.children.length === had) return; had = this.children.length; THREE.Object3D.prototype.updateMatrixWorld.call(this, true); }; return group; }

// The sheet of brushstrokes, drawn once: for each texel, the way to the middle of the stroke that's on top (r, g), that
// stroke's own number (b), and the ridges the bristles left (a). It repeats.
export function strokeSheet(renderer, n = 1024) {
  const r = rng(41), T = 7, L = 1 / T, NX = 9, NY = 26, order = [], pos = [], A = [], B = [], id = [];                          // lengths in sheets; L: a stroke's length
  for (let k = 0; k < 3; k++) for (let i = 0; i < NX * NY; i++) order.push([k, i, r()]);
  order.sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  for (const [k, i] of order) {
    const cx = (((i % NX) + 0.5 + (r() - 0.5) * 1.1 + k * 0.37) / NX + 1) % 1, cy = ((((i / NX) | 0) + 0.5 + (r() - 0.5) * 1.2 + k * 0.5) / NY + 1) % 1;
    const len = L * (0.36 + 0.2 * r()), wid = L * (0.105 + 0.055 * r()), tilt = (r() - 0.5) * 0.42, bend = (r() - 0.5) * 0.25 / L, no = r(), ph = r() * 99, cut = 0.7 + r() * 0.3, R = len + wid;
    for (const ox of [-1, 0, 1]) for (const oy of [-1, 0, 1]) { const x = cx + ox, y = cy + oy; if (x + R < 0 || x - R > 1 || y + R < 0 || y - R > 1) continue; const o = pos.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push((x + a * R) * 2 - 1, (y + b * R) * 2 - 1, 0); A.push(a * R / L, b * R / L, len / L, wid / L); B.push(tilt, bend * L, no, ph + Math.floor(cut * 100) * 100); } id.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aA", new THREE.Float32BufferAttribute(A, 4)); g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 4)); g.setIndex(id);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, side: THREE.DoubleSide,
    vertexShader: "in vec4 aA, aB; out vec2 q; flat out vec2 vL; flat out vec4 vB; void main() { q = aA.xy; vL = aA.zw; vB = aB; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: /* glsl */`precision highp float; in vec2 q; flat in vec2 vL; flat in vec4 vB; out vec4 o;
      void main() { float cut = floor(vB.w / 100.) / 100., ph = mod(vB.w, 100.), c = cos(vB.x), s = sin(vB.x), a = (q.x * c + q.y * s) / vL.x, b = (-q.x * s + q.y * c + vB.y * q.x * q.x) / vL.y;
        float hair = sin(b * 9. + ph) * .5 + sin(b * 23. + ph * 3.) * .3 + sin(b * 41. + ph * 7.) * .2, end = a > 0. ? cut + hair * .16 : 1. - .18 * b * b + hair * .05;        // it lands round and leaves ragged
        if (abs(b) > 1. - .12 * max(0., a) || abs(a) > end) discard;
        o = vec4(.50196 - q * .49804, vB.z, .5 + hair * .18 + (abs(b) > .8 ? .157 : 0.)); }` }));
  m.frustumCulled = false; const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: quality.low ? 1 : 4 });
  const keep = renderer.getClearColor(new THREE.Color()).clone(), alpha = renderer.getClearAlpha(), scene = new THREE.Scene(); scene.add(m); renderer.setRenderTarget(t); renderer.setClearColor(new THREE.Color(0.50196, 0.50196, 0.5), 0.5); renderer.clear(); renderer.render(scene, new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1)); renderer.setRenderTarget(null); renderer.setClearColor(keep, alpha); g.dispose(); return t.texture;
}

// Four independent smooth noises that repeat every 64 units.
export function noiseSheet(n = 256, cells = 64) {
  const r = rng(7), g = Array.from({ length: 4 }, () => Float32Array.from({ length: cells * cells }, r)), d = new Uint8Array(n * n * 4);
  const s = t => t * t * (3 - 2 * t);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let k = 0; k < 4; k++) {
    let v = 0, w = 0;
    for (let o = 0, per = cells / 4, a = 1; o < 3; o++, per *= 2, a *= 0.5) {
      const fx = x / n * per, fy = y / n * per, i = Math.floor(fx), j = Math.floor(fy), tx = s(fx - i), ty = s(fy - j), at = (p, q) => g[k][((q % per) + o * 17) % cells * cells + ((p % per) + o * 29) % cells];
      v += a * ((at(i, j) * (1 - tx) + at(i + 1, j) * tx) * (1 - ty) + (at(i, j + 1) * (1 - tx) + at(i + 1, j + 1) * tx) * ty); w += a;
    }
    d[(y * n + x) * 4 + k] = Math.max(0, Math.min(255, ((v / w - 0.5) * 1.5 + 0.5) * 255));
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
