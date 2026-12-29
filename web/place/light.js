// What the hour, the season and the weather make of the light. Everything here follows from the clock alone.
import * as THREE from "three";
import { clock, sky, weather, heavens, YEAR } from "/shared/clock.js";
import { breath } from "/shared/heard.js";
import { U } from "./gl.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (a, b, c, d, x) => ramp(a, b, x) * (1 - ramp(c, d, x));

// The palette. Linear light. z: overhead, m: halfway down, where it isn't just between them, h: the horizon toward the sun, r: the horizon away from it, g: more toward the sun,
// s: its light on things, a: shade, b: from the ground. Night, dusk and sunset go by the sun's height (EVE), and so does
// sunrise, which is cooler and rosier (DAWN); the day itself goes by the season (DAY), and by what sort of day it is.
const EVE = [
  [-0.80, { z: [.020, .034, .078], h: [.060, .085, .145], r: [.056, .080, .145], g: [.000, .000, .000], s: [0, 0, 0], a: [.070, .098, .178], b: [.040, .050, .078] }],
  [-0.30, { z: [.046, .058, .128], h: [.125, .128, .212], r: [.105, .112, .212], g: [.060, .025, .010], s: [0, 0, 0], a: [.112, .125, .228], b: [.066, .064, .098] }],
  [-0.12, { z: [.205, .165, .285], h: [.480, .310, .360], r: [.385, .245, .390], g: [.420, .150, .060], s: [0, 0, 0], a: [.260, .205, .305], b: [.170, .118, .135] }],
  [-0.01, { z: [.385, .370, .470], h: [.930, .560, .340], r: [.820, .490, .470], m: [.800, .520, .470], g: [.760, .300, .080], s: [.75, .28, .10], a: [.355, .290, .345], b: [.260, .175, .140] }],
  [0.10, { z: [.355, .465, .555], h: [1.02, .760, .400], r: [.950, .690, .530], m: [.900, .720, .560], g: [.560, .300, .060], s: [1.70, .98, .44], a: [.400, .365, .390], b: [.330, .245, .160] }],
], DAWN = [EVE[0],
  [-0.30, { z: [.042, .066, .145], h: [.125, .150, .235], r: [.095, .118, .220], g: [.050, .026, .016], s: [0, 0, 0], a: [.108, .130, .232], b: [.062, .066, .102] }],
  [-0.12, { z: [.185, .225, .345], h: [.560, .400, .390], r: [.360, .310, .440], g: [.330, .140, .080], s: [0, 0, 0], a: [.245, .230, .335], b: [.160, .135, .155] }],
  [-0.01, { z: [.300, .425, .530], h: [.960, .680, .500], r: [.760, .550, .600], m: [.745, .610, .620], g: [.600, .290, .130], s: [.80, .36, .18], a: [.350, .335, .410], b: [.255, .205, .180] }],
  [0.10, { z: [.270, .465, .560], h: [1.00, .815, .560], r: [.900, .710, .670], m: [.800, .770, .680], g: [.430, .260, .100], s: [1.62, 1.06, .60], a: [.395, .395, .440], b: [.330, .275, .200] }],
], DAY = [                                                                                                                  // spring, summer, autumn, winter
  { z: [.190, .440, .545], h: [.985, .845, .640], r: [.945, .745, .680], m: [.635, .800, .735], g: [.170, .120, .050], s: [1.52, 1.27, .94], a: [.390, .430, .475], b: [.345, .320, .235] },
  { z: [.075, .285, .560], h: [.950, .880, .640], r: [.790, .840, .760], m: [.500, .745, .765], g: [.140, .110, .045], s: [1.60, 1.35, .99], a: [.365, .435, .530], b: [.345, .335, .235] },
  { z: [.080, .270, .530], h: [1.02, .840, .500], r: [.960, .790, .640], m: [.560, .725, .715], g: [.230, .150, .040], s: [1.70, 1.31, .80], a: [.385, .420, .510], b: [.395, .310, .190] },
  { z: [.235, .410, .600], h: [.990, .840, .720], r: [.930, .735, .740], m: [.715, .765, .845], g: [.200, .125, .070], s: [1.52, 1.25, .97], a: [.425, .455, .550], b: [.360, .345, .360] },
], DULL = [[.94, 1.03, 1.00], [.86, .98, 1.12], [.97, .99, 1.04], [1.00, .98, 1.07]];                                          // the cast of a covered sky
for (const [, p] of [...EVE, ...DAWN]) p.m ??= p.z.map((v, j) => 0.5 * v + 0.25 * (p.h[j] + p.r[j]));
const blend = (a, b, t) => a.map((v, j) => mix(v, b[j], t)), light = c => c[0] * 0.21 + c[1] * 0.72 + c[2] * 0.07;
const at = (K, h, k) => { let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; return blend(K[i][1][k], K[i + 1][1][k], clamp((h - K[i][0]) / (K[i + 1][0] - K[i][0]))); };
// Two seasons and how far from one to the other: each holds until its last years.
const seasonOf = inC => { const i = Math.floor(inC / 25), f = inC - i * 25; return f > 21 ? [i, (i + 1) % 4, ramp(21, 29, f)] : f < 4 ? [(i + 3) % 4, i, ramp(-4, 4, f)] : [i, i, 0]; };

// The whole state of the light at a moment. `as` overrides parts of the weather, for pictures and trials.
export function stateAt(now, as = {}) {
  const c = clock(now), k = sky(now), w = { ...weather(now), ...as }, air = { ...heavens(now), ...as.air }, inC = ((c.y % 100) + 100) % 100;
  const summer = 0.5 + 0.5 * Math.cos(((inC - 37.5) / 100) * 2 * Math.PI), round = x => (x < 50 ? x + 100 : x); // round(): so winter runs 80..110 across the turn
  const y2 = round(inC);
  // The northern sun: it comes up in the north-east in summer and the south-east in winter.
  const wide = mix(-0.6, 0.62, summer), up = k.azimuth < Math.PI && k.sun >= 0, t = up ? k.azimuth / Math.PI : (k.azimuth - Math.PI) / Math.PI;
  const az = up ? -wide + t * (Math.PI + 2 * wide) : Math.PI + wide + t * (Math.PI - 2 * wide), h = k.sun * (k.sun > 0 ? 0.80 : 0.6), r = Math.sqrt(1 - h * h);
  const sun = new THREE.Vector3(Math.cos(az) * r, h, Math.sin(az) * r), key = k.sun;
  const moon = new THREE.Vector3(-0.55 + 0.9 * (t - 0.5), 0.52 + 0.1 * Math.sin(t * 3), -0.35 - 0.5 * Math.sin(t * Math.PI)).normalize();
  if (up) moon.set(0, -1, 0);
  const S = { now, clock: c, key, sun, moon, air, summer, rising: up ? t < 0.5 : t > 0.5, night: k.night, light: k.light, weather: w, inC };
  S.snow = Math.max(ramp(76, 81, y2) * (1 - ramp(101, 107, y2)), 0);
  S.ice = ramp(79, 85, y2) * (1 - ramp(100, 105, y2));
  S.level = 0;
  S.leaf = ramp(3, 12, inC) * (1 - ramp(64, 75, inC)); S.turned = ramp(50, 63, inC); S.blossom = bump(2, 7, 25, 33, inC); S.fruit = bump(46, 54, 66, 74, inC);
  S.reeds = Math.max(ramp(91, 99, inC), 1 - ramp(1, 8, inC)); S.dry = Math.max(ramp(54, 72, inC), 1 - ramp(2, 14, inC)); S.grass = mix(0.42, 1, bump(3, 24, 66, 84, inC)); S.flowers = bump(6, 16, 50, 64, inC); S.lotus = bump(20, 29, 46, 58, inC); S.pads = bump(8, 22, 58, 74, inC);
  S.aurora = ramp(66, 76, y2) * (1 - ramp(100, 108, y2)) * k.night * (0.55 + 0.45 * Math.sin(c.y * 1.7)) * (1 - w.cloud * 0.7);
  S.wet = Math.min(1, w.rain * 1.4);
  return S;
}

// behind: how far behind their time the stars are, ms.
// dark: how much darker this night is than others (shared/rising.js, moonless): the moon goes down, and what's left is starlight.
// lamps: how far up the lamps are, 1 to 0 (lampsLow): as they go down what they lit by the way, the floor and the people and the near peaks, goes down too, or the dark they leave isn't one.
export function applyLight(S, seconds, dark = 0, behind = 0, lamps = 1) {
  if (dark > 0) { S.moon.y -= 1.1 * dark; S.moon.normalize(); }
  const w = S.weather, y = S.air, h = S.key, wetAir = w.rain + w.snow, dim = 1 - 0.55 * w.cloud * w.cloud - 0.25 * wetAir, grey = clamp(w.cloud * w.cloud * 0.6 + wetAir * 0.4);
  const day = ramp(0.10, mix(0.30, 0.44, S.summer), h), low = ramp(-0.3, -0.05, h) * (1 - day), [s0, s1, st] = seasonOf(S.inC), dull = blend(DULL[s0], DULL[s1], st), sunny = ramp(-0.12, 0.2, h);
  // What colour it is, for each of the palette's letters: the hour, then the season, then the day's own turn, then the cloud over it.
  const now = k => blend(at(S.rising ? DAWN : EVE, h, k), blend(DAY[s0][k], DAY[s1][k], st), day), P = Object.fromEntries([..."zhrmgsab"].map(k => [k, now(k)]));
  const mid = P.m.map((v, j) => v - 0.5 * P.z[j] - 0.25 * (P.h[j] + P.r[j]));
  const silk = [.440, .560, .560], haze = y.haze * (1 - 0.5 * grey); P.z = blend(P.z, blend(P.z, silk, 0.62), day * (1 - y.blue)); P.z = blend(P.z, P.h, 0.26 * haze * day);
  const tint = (k, to, f) => { P[k] = P[k].map((v, j) => v * mix(1, to[j], f)); }, rosy = (y.rose - 0.45) * 2, turn = rosy > 0 ? [1.03, .90, 1.14] : [1.02, 1.03, .80], much = Math.abs(rosy) * (0.35 + 0.65 * day);
  tint("h", turn, much * 0.8); tint("r", rosy > 0 ? [1.04, .90, 1.05] : [1.0, 1.04, .92], much); if (low > 0) { tint("z", turn, much * low * 0.6); tint("g", rosy > 0 ? [1.05, .82, 1.5] : [1, 1.12, .8], much * low); }
  tint("s", [1, .97, .88], haze * day);
  const set = (u, k, f = 1, g = grey) => { const c = P[k], l = light(c) * 1.05; U[u].value.setRGB(...c.map((v, j) => mix(v, l * dull[j], g) * f)); };
  set("uZen", "z", mix(1, mix(1.32, 0.94, wetAir), grey * day), grey * 0.86); set("uHor", "h", mix(1, 0.86, grey), grey * 0.55); set("uRose", "r", mix(1, 0.88, grey), grey * 0.65); U.uMid.value.set(...mid).multiplyScalar(4 * (1 - grey) * (1 - 0.35 * haze * day)); set("uGlow", "g", dim * dim, grey * 0.4); set("uShade", "a", mix(1, 1.10, grey * sunny), grey * 0.45); set("uBounce", "b");
  if (S.snow > 0) { const b = U.uBounce.value, a = U.uShade.value; b.lerp(a, 0.55 * S.snow); }
  // One light casts the shadows: the sun, then after it's gone the moon. Both are nothing at the change.
  U.uSunAt.value.copy(S.sun);
  if (h > -0.035) { U.uSun.value.copy(S.sun); if (S.sun.y < 0.045) { U.uSun.value.y = 0.045; U.uSun.value.normalize(); } set("uSunC", "s", dim * ramp(-0.035, 0.02, h), 0.1 * grey); }
  else { const m = ramp(-0.05, -0.16, h) * (1 - 0.7 * w.cloud); U.uSun.value.copy(S.moon); U.uSunC.value.setRGB(0.17 * m, 0.24 * m, 0.44 * m).multiplyScalar(1 - 0.9 * dark); if (dark > 0) U.uSun.value.setY(Math.max(U.uSun.value.y, 0.3)).normalize(); }
  if (dark > 0) for (const [k, f] of [["uZen", .50], ["uHor", .46], ["uRose", .46], ["uShade", .42], ["uBounce", .42]]) U[k].value.multiplyScalar((1 - (1 - f) * dark) * (1 - (f < 0.45 ? 0.55 : 0.34) * dark * (1 - lamps)));
  U.uMoon.value.copy(S.moon); U.uNight.value = ramp(-0.10, -0.26, h); U.uLampOn.value = 0.16 + ramp(0.16, -0.08, h) * 0.78 + 0.06 * grey;                      // the lanterns are never quite out
  onPeople(S, dim);
  U.uTime.value = seconds; U.uSnow.value = S.snow; U.uWet.value = S.wet; U.uLevel.value = S.level; U.uIce.value = S.ice; U.uAurora.value = Math.max(0, S.aurora);
  U.uSeason.value.set(S.leaf, S.turned, S.blossom, S.reeds); U.uGrow.value.set(S.grass, S.dry, S.flowers, S.fruit); U.uLotus.value.set(S.pads, S.lotus);
  const a = w.wind.toward; U.uWind.value.set(Math.cos(a), Math.sin(a), clamp(w.wind.speed / 9 * (0.6 + 0.45 * breath(S.now))), 0);
  U.uCover.value.set(clamp(w.cloud * 1.1), 0, 0, 0);
  // Clouds by day: cream where the sun is on them, blue and lilac underneath, slate when there's rain in them.
  const Z = U.uZen.value, H = U.uHor.value, R = U.uRose.value, heavy = clamp(w.cloud * 0.35 + wetAir * 0.65); { const f = mix(1.0, 0.72, heavy); U.uCloudL.value.set(mix(1.10, H.r, 0.35) * f, mix(1.03, H.g, 0.35) * f, mix(0.92, H.b, 0.30) * f, day);
    const g = mix(1.0, 0.80, heavy); U.uCloudS.value.set((Z.r * 0.50 + R.r * 0.30 + 0.05) * g, (Z.g * 0.55 + R.g * 0.32 + 0.07) * g, (Z.b * 0.55 + R.b * 0.30 + 0.17) * g, mix(0.90, 0.82, heavy)); }
  U.uFront.value.set(-Math.cos(a), -Math.sin(a), clamp(y.ahead.wet - wetAir) * sunny, clamp(y.behind.wet - wetAir) * sunny); U.uBow.value = y.bow * ramp(0.02, 0.10, h);
  U.uAir.value.set(mix(0.00042, 0.00125, mix(0.5, haze, sunny)) + 0.0014 * wetAir + 0.0003 * w.cloud, 0.0012 + 0.0075 * w.mist + 0.002 * wetAir, mix(0.42, 0.14, wetAir), mix(5.2, mix(4.7, 2.3, haze), day) - 0.6 * grey);
  U.uBank.value.set(clamp(w.mist * 1.15 + 0.34 * wetAir + 0.45 * y.washed * sunny + 0.20 * haze * (1 - w.wind.speed / 14)), mix(5, 15, w.mist) + 6 * y.washed, 0, 0);
  // Stars turn round a pole 61 degrees up in the north.
  const pole = new THREE.Vector3(0, Math.sin(1.065), -Math.cos(1.065)), turned = -(((S.clock.y - behind / YEAR) / 12.5) % 1) * Math.PI * 2;
  const q = new THREE.Quaternion().setFromUnitVectors(pole, new THREE.Vector3(0, 1, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turned));
  U.uStars.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));
}
// The light a painter would give people at this moment. They mostly stand by the pavilion, and so in its shade whenever the sun's low, where the place's own light comes from
// everywhere and has no side; but a whole bright side of the sky does, and that's the light everybody looks best in. So: toward which side (uKey), what it gives in
// shade (uKeyC), and how deep folds go (uDeep): ochre and brown while the sun's low, cooler by day, blue under snow and by night.
function onPeople(S, dim) {
  const sun = U.uSunC.value, glow = U.uGlow.value, up = ramp(-0.035, 0.02, S.key), low = ramp(0.62, 0.18, S.sun.y) * ramp(-0.30, -0.04, S.key), night = U.uNight.value, side = Math.hypot(S.sun.x, S.sun.z) || 1, high = mix(0.40, 0.85, 1 - low), flat = Math.sqrt(1 - high * high);
  const key = U.uKey.value.set(S.sun.x / side * flat, high, S.sun.z / side * flat); if (night > 0) key.lerp(S.moon, night).normalize();
  const direct = up * mix(0.13, 0.40, low), sky = 0.55 * low; const c = [sun.r * direct + glow.r * sky, sun.g * direct + glow.g * sky, sun.b * direct + glow.b * sky], l = light(c); U.uKeyC.value.set(...blend(c, blend([l * 1.16, l, l * 0.76], [l * 0.96, l, l * 1.06], S.snow), 0.74 + 0.2 * S.snow)); /* gold, but white silk in it is still white */ if (night > 0) U.uKeyC.value.addScaledVector(new THREE.Vector3(0.05, 0.075, 0.14), night * dim);
  const deep = blend(blend([.42, .37, .38], [.50, .325, .215], low), [.38, .38, .54], night); U.uDeep.value.set(...blend(deep, [.46, .47, .56], 0.7 * S.snow * (1 - low * 0.5)));
}
// How far the sky has blown since the century began, metres: so everyone looking up at one moment, or at a photograph of it, sees the same clouds.
export const skySpeed = wind => wind.speed * 9 + 15;
export function skyBlown(now) {
  const from = now - (((clock(now).y % 100) + 100) % 100) * YEAR, step = 10_000; let x = 0, z = 0;
  for (let t = from; t < now; t += step) { const { wind } = weather(t), d = Math.min(step, now - t) / 1000 * skySpeed(wind); x += Math.cos(wind.toward) * d; z += Math.sin(wind.toward) * d; } return [x, z];
}
// What the clouds are made from: how much here, upwind and downwind, so that weather is seen coming and going.
const some = c => clamp(0.24 + c * 0.76);
export const cloudState = (S, blown) => ({ cloud: some(S.weather.cloud), ahead: some(S.air.ahead.cloud), behind: some(S.air.behind.cloud), from: S.weather.wind.toward + Math.PI, heavy: S.weather.rain, level: S.air.level, high: S.air.high, ripple: S.air.ripple, blown: blown.clone(), toSun: S.key > -0.12 ? S.sun.clone().setY(Math.max(S.sun.y, 0.03)).normalize() : S.moon });

// Two shadow maps: one close about where we're looking, every frame; one over the whole lake, now and then.
export class Shadows {
  constructor(renderer, scene, size) {
    const make = (half, layer, n) => { const l = new THREE.DirectionalLight(); l.castShadow = true; l.shadow.mapSize.set(n, n); const c = l.shadow.camera; c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = half * 2 + 320; l.shadow.bias = 0; l.half = half; l.eye = new THREE.PerspectiveCamera(); l.eye.layers.set(0); if (layer) l.eye.layers.enable(layer); l.eye.layers.enable(5); l.eye.layers.enable(layer === 3 ? 7 : 8); return l; };
    this.r = renderer; this.scene = scene; this.near = make(19, 3, size); scene.add(this.near, this.near.target); this.near.intensity = Math.PI;            // also three's own sun, for anything drawn with its ordinary materials
    this.far = make(125, 4, size); this.n = 0; renderer.shadowMap.enabled = true;
    // three only draws shadow maps in the middle of drawing something: so draw a speck, and do it from there.
    this.speck = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), new THREE.MeshBasicMaterial()); this.speck.frustumCulled = false; this.speck.onBeforeRender = () => this.job?.(); this.stand = new THREE.Scene(); this.stand.add(this.speck); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1); this.bin = new THREE.WebGLRenderTarget(4, 4); renderer.shadowMap.autoUpdate = false;
  }
  /** Maps of another size, from the next drawing on. */
  resize(n) { for (const l of [this.near, this.far]) if (l.shadow.mapSize.x !== n) { l.shadow.mapSize.set(n, n); l.shadow.map?.dispose(); l.shadow.map = null; } this.n = 0; }
  one(l, at) {
    const n = l.shadow.mapSize.x, px = l.half * 2 / n, s = U.uSun.value;
    // Hold the map to whole texels so still things have still shadows.
    const m = new THREE.Matrix4().lookAt(s, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), p = at.clone().applyMatrix4(m.clone().invert()); p.x = Math.round(p.x / px) * px; p.y = Math.round(p.y / px) * px; const o = p.applyMatrix4(m);
    l.target.position.copy(o); l.position.copy(o).addScaledVector(s, l.half + 200); l.updateMatrixWorld(); l.target.updateMatrixWorld();
    this.job = () => { this.r.shadowMap.needsUpdate = true; this.r.shadowMap.render([l], this.scene, l.eye); this.r.shadowMap.needsUpdate = false; };
    const keep = this.r.getRenderTarget(); this.r.setRenderTarget(this.bin); this.r.render(this.stand, this.cam); this.r.setRenderTarget(keep); this.job = null;
    return px;
  }
  draw(focus, all = false) {
    U.uNearPx.value = this.one(this.near, focus); U.uNearM.value.copy(this.near.shadow.matrix); this.near.color.copy(U.uSunC.value); this.near.intensity = Math.PI * (1 - 0.28 * U.uCloudL.value.w);                  // people wear a good deal of white, and full sun left no folds in it
    U.uNearS.value = this.near.shadow.map.depthTexture;
    if (all || this.n++ % 20 === 0) { U.uFarPx.value = this.one(this.far, new THREE.Vector3(10, 10, 0)); U.uFarM.value.copy(this.far.shadow.matrix); U.uFarS.value = this.far.shadow.map.depthTexture; }
  }
}
