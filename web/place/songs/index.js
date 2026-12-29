// The song stage: a pale floor under an open dome, by the west water. The song that's being made hangs in it as silk, a cloth for every four beats, in the colours of whoever
// played them and with their notes woven in; the sun comes through them onto the floor. Where nobody has played yet there's sky. (Claude Opus 5.6.)
//   show(cloths)    [{key, wearing, notes: [[at, long, place]...]} | null] six, in the order they were made: places in a half, 0 to 48 twelfths of a beat
//   sound(i, t, k)  cloth i is sounding at t (0 to 48), k how much of it's in front
import * as THREE from "three";
import { paint, U } from "../gl.js";
import { Bench, V } from "../small/kit.js";
import { family } from "../arbour/index.js";
import { STAGE as S, RIBS, STEP, TAU, STANDS, dome, at, rib, hang } from "/shared/songstage.js";
import { stand } from "./instruments.js";
import { mix, on, band, lean, COLOURS } from "./shape.js";

const { PALE, LIP, STONE, ROSE, JADE, TEAL, GOLD, IVORY, RED } = COLOURS;

const HEM = 0.47, HIGH = 0.955;       // how far down a cloth comes and where it's tied, as the dome counts

// Everything that stands: kinds 0 stone and pale plaster, 1 painted and carved (its uv in metres along, and 0 to 1 across), 2 painted, 3 gilt, 4 lit from within, 5 wood, 6 the floor itself.
const GLSL = /* glsl */`in vec3 vP, vN, vC; in vec2 vU, vM; uniform sampler2D tCut, tNotes; uniform vec3 uDye[30]; uniform vec4 uHow[6]; uniform vec3 uMidst; uniform float uOut;
  // What the light has come through on its way to P: the dome taken as an egg, and which cloth is there. As if the sun stood higher than it does: at its own height the colours would fall outside on the grass, but for an hour in a summer.
  vec4 through(vec3 P) { vec3 d = normalize(vec3(uSun.x * .42, max(uSun.y, .3), uSun.z * .42)), e = vec3(${(1 / 5.0).toFixed(4)}, ${(1 / 5.95).toFixed(4)}, ${(1 / 5.0).toFixed(4)}), p = (P - uMidst) * e, q = d * e; float A = dot(q, q), B = dot(p, q), C = dot(p, p) - 1., D = B * B - A * C; if (D < 0. || uSun.y < .02) return vec4(1., 1., 1., 0.);
    vec3 h = P - uMidst + d * ((-B + sqrt(D)) / A); float a = mod(atan(h.z, h.x) - uOut, 6.28319) / ${STEP.toFixed(5)}, s = fract(a), t = 1. - h.y / 5.95; int i = int(a); vec4 w = uHow[i]; float in_ = smoothstep(.0, .05, s) * smoothstep(1., .95, s) * smoothstep(.012, .04, t) * smoothstep(.36, .33, t + .10 * s * (1. - s)) * w.x; if (in_ <= 0.) return vec4(1., 1., 1., 0.);
    float g = clamp(t / .34, 0., .999) * 4.; int j = int(g); vec3 c = mix(uDye[i * 5 + j], uDye[min(i * 5 + j + 1, i * 5 + 4)], fract(g)); return vec4(c, in_); }
  void main() {
    float kind = floor(vM.x + .5); vec3 st; Dab b = dabOn(kind == 1. ? vec2(vU.x, vU.y * .5) : vU, vP, kind == 6. ? 1.1 : kind == 0. ? .24 : .13, st); st *= kind == 6. ? .45 : .8; vec3 P = vP + st, N = normalize(vN), c = vC; vec2 q = vU + b.off;
    if (kind == 4.) { vec3 g = uLampC * (1.6 + 1.1 * b.id) * (.22 + uLampOn * 1.7); o = vec4(airOver(mix(c * uShade, g, .15 + .85 * uLampOn), vP, cameraPosition), 1); return; }
    if (kind == 1.) { vec2 k = vec2(vU.x / .92, vU.y); vec4 m = texture(tCut, k), up = texture(tCut, k + vec2(0., .02)); c *= .90 + .16 * b.id; float dark = smoothstep(.40, .22, lum(vC)); c = mix(c, c * mix(vec3(.62, .52, .50), vec3(.42), dark), m.r * .85); c = mix(c, mix(c * vec3(1.16, 1.12, 1.02) + .03, c * vec3(1.9, 1.7, 1.5) + vec3(.055, .045, .02), dark), m.g * .8); c *= 1. + (up.g - m.g) * .5; float e = smoothstep(.09, .05, min(vU.y, 1. - vU.y)); c = mix(c, c * .52, e); }
    else if (kind == 5.) { float g = noise(vec2(q.x * .8, q.y * 22.)).r; c *= .78 + .44 * g; }
    else if (kind == 0.) { vec4 n = noise(q * 2.1); c *= .82 + .30 * n.r; c = mix(c, vec3(.20, .25, .12), smoothstep(.62, .95, n.b * .6 + smoothstep(1.2, .7, P.y) * .5) * .4); }
    else if (kind == 6.) { vec4 n = noise(q * .9), f = noise(q * 5.); c *= .93 + .09 * n.r + .05 * f.g; c = mix(c, c * vec3(1.04, .955, .985), smoothstep(.35, .7, n.b)); }
    else c *= .88 + .24 * b.id;
    float wetl = smoothstep(.22, .02, P.y - uLevel - noise(P.xz * 3.).r * .10); c = mix(c, c * vec3(.42, .46, .44), wetl); N = normalize(N + wob(b.id) * (kind == 6. ? .05 : .14));
    float s = snowOn(N, P.xz, b.id) * smoothstep(.55, .8, N.y) * (kind == 6. ? smoothstep(2.4, 4.4, distance(P.xz, uMidst.xz)) : 1.); c = mix(c, vec3(.86, .90, .96), s); c *= mix(1., .80, uWet * (1. - s) * smoothstep(.2, .8, N.y));
    float sun = kind == 6. ? 0. : sunAt(P, N) * cloudShade(P.xz); vec3 l;
    // What the ribs keep off the floor is soft and light on it: the floor's for the colours.
    if (kind == 6.) {
      #ifdef LOW
        sun = .5 * (sunAt(vP + vec3(.16, 0., .07), N) + sunAt(vP - vec3(.16, 0., .07), N));
      #else
        sun = .2 * (sunAt(P + vec3(.23, 0., .07), N) + sunAt(P + vec3(.0, 0., .24), N) + sunAt(P + vec3(-.23, 0., .08), N) + sunAt(P + vec3(-.14, 0., -.19), N) + sunAt(P + vec3(.14, 0., -.19), N));
      #endif
      sun = mix(.62, 1., sun) * cloudShade(P.xz); vec4 g = through(vP + st * .4); vec3 dyed = pow(max(g.rgb, 0.), vec3(.62)) * 1.05; l = lit(c, P, N, 0., 1., 0.); l += c * uSunC * max(0., dot(N, uSun)) * sun; l = mix(l, l * dyed * 1.10 + c * g.rgb * uSunC * .16, g.a * .82);
      // and what's sounding lights the floor under it
      vec2 d = vP.xz - uMidst.xz; float a = mod(atan(d.y, d.x) - uOut, 6.28319) / ${STEP.toFixed(5)}, r = length(d); for (int i = 0; i < 6; i++) { if (uHow[i].z <= 0.) continue; float w = abs(mod(a - float(i) - .5 + 3., 6.) - 3.); l += c * uDye[i * 5 + 2] * uHow[i].z * exp(-w * w * 1.6) * smoothstep(.4, 2.4, r) * (.16 + .20 * uNight) * (1. + uSunC); } }
    else l = lit(c, P, N, 0., 1., sun);
    if (kind == 3.) { vec3 v = normalize(cameraPosition - vP), h = reflect(-v, N); l += vec3(1., .82, .46) * (bareSky(h) * .34 + uSunC * sun * pow(max(0., dot(h, uSun)), 24.) * .9) * vC.r; }
    if (P.y < 3.4 && landAt(P.xz) < -.1) { float r = pow(max(0., 1. - abs(noise(P.xz * 1.6 + P.y * 1.1 + uTime * .16).r - noise(P.xz * 1.4 - uTime * .13 + 9.).g) * 1.7), 10.) * max(0., .55 - N.y * .45) * smoothstep(3.4, .4, P.y); l += c * (uSunC * .5 * max(0., uSun.y) + uGlow * .10) * r * (1. - uIce); }
    o = vec4(airOver(l, vP, cameraPosition), 1); }`;
const built = own => paint({ uniforms: own, vertex: /* glsl */`in vec3 aCol; in vec2 aM; out vec3 vP, vN, vC; out vec2 vU, vM; void main() { vP = position; vN = normal; vC = aCol; vU = uv; vM = aM; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1); }`, fragment: GLSL });

// What's cut in the ribs: a stem that goes from side to side with a flower in every bend. r: the line round it, g: the flower and leaf themselves.
function carving() {
  const W = 512, H = 128, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); const y = x => H / 2 + Math.sin(x / W * TAU) * 24;
  const shape = (draw, fill = "#0f0") => { g.lineWidth = 6; g.lineJoin = "round"; g.strokeStyle = "#f00"; draw(); g.stroke(); g.fillStyle = fill; g.fill(); };
  for (const x0 of [-W, 0, W]) {
    g.lineWidth = 8; g.strokeStyle = "#f00"; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x0 + x, y(x)); g.stroke(); g.lineWidth = 3; g.strokeStyle = "#0c0"; g.stroke();
    for (const [x, s, turn] of [[40, 1, .5], [92, -1, -.7], [168, 1, .9], [216, -1, -.4], [296, -1, -.6], [348, 1, .8], [424, -1, -.9], [472, 1, .4]]) shape(() => { const X = x0 + x, Y = y(x), a = turn + (s > 0 ? .9 : -.9); g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X + Math.cos(a - .6) * 26, Y + Math.sin(a - .6) * 26, X + Math.cos(a - .1) * 36, Y + Math.sin(a - .1) * 36, X + Math.cos(a) * 42, Y + Math.sin(a) * 42); g.bezierCurveTo(X + Math.cos(a + .3) * 34, Y + Math.sin(a + .3) * 34, X + Math.cos(a + .7) * 20, Y + Math.sin(a + .7) * 20, X, Y); });
    for (const [x, Y, n] of [[128, 50, 5], [384, 78, 6]]) { for (let i = 0; i < n; i++) { const a = i / n * TAU; shape(() => { g.beginPath(); g.ellipse(x0 + x + Math.cos(a) * 19, Y + Math.sin(a) * 19, 16, 10.500, a, 0, TAU); }); } shape(() => { g.beginPath(); g.arc(x0 + x, Y, 7, 0, TAU); }, "#0a0"); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// The notes, as they're woven: a row for each cloth, time along it and high notes toward the crown.
class Notes {
  constructor() { this.canvas = document.createElement("canvas"); this.canvas.width = 512; this.canvas.height = 768; this.g = this.canvas.getContext("2d"); this.tex = new THREE.CanvasTexture(this.canvas); this.tex.flipY = false; this.tex.anisotropy = 4; }
  show(cloths) { const g = this.g; g.fillStyle = "#000"; g.fillRect(0, 0, 512, 768); g.lineCap = "round"; cloths.forEach((c, i) => { for (const [a, d, p, m = ""] of c?.notes ?? []) { const x = 44 + a / 48 * 424, w = d / 48 * 424, y = i * 128 + 116 - p * 11.4; g.strokeStyle = "#fff"; g.lineWidth = m.includes("!") ? 13 : 9.500; g.beginPath(); g.moveTo(x + 7, y); m.includes("~") ? g.quadraticCurveTo(x + w * .5, y - 16, x + Math.max(8, w - 9), y) : g.lineTo(x + Math.max(8, w - 9), y); g.stroke(); } }); this.tex.needsUpdate = true; }
}

export function songs({ level }) {
  const low = level === "low", group = new THREE.Group(); group.name = "the song stage"; const n = low ? 0.55 : 1, own = { tCut: { value: carving() }, tNotes: { value: null }, uDye: { value: Array.from({ length: 30 }, () => new THREE.Vector3(.8, .75, .7)) }, uHow: { value: Array.from({ length: RIBS }, () => new THREE.Vector4()) }, uMidst: { value: V(S.x, S.y, S.z) }, uOut: { value: hang(0) }, uSounds: { value: new THREE.Vector4() } }, notes = new Notes(); own.tNotes.value = notes.tex;       // uHow: how far a cloth has come down, how far along it's sounding, how brightly, and how stirred
  const mat = built(own), add = (k, name, shade = true) => { const m = new THREE.Mesh(k.geometry(), mat); m.castShadow = shade; m.customDepthMaterial = mat.shadow; m.name = name; group.add(m); return m; };

  // ---- the floor, two steps up ----
  const f = new Bench(3), N = low ? 48 : 72, ring = (q0, y0, q1, y1, col, kind) => f.grid((s, t) => { const [x, z] = at(s * TAU, mix(q0, q1, t)); return [x, mix(y0, y1, t), z]; }, N, 1, { col, kind, round: true, flip: true }), flat = (q0, q1, y, col, kind, m = 1) => f.grid((s, t) => { const [x, z] = at(s * TAU, mix(q0, q1, t)); return [x, y, z]; }, N, m, { col, kind, flat: true, round: true });
  ring(S.wide - .05, -2.2, S.wide - .05, S.step - .10, STONE, 0); f.grid((s, t) => { const [x, z] = at(s * TAU, S.wide - .05 + .05 * Math.sin(t * Math.PI)); return [x, S.step - .10 + .10 * t, z]; }, N, 4, { col: IVORY, kind: 0, round: true, flip: true }); flat(S.r, S.wide - .05, S.step, [.66, .65, .615], 0, 2);
  ring(S.r, S.step, S.r, S.y - .11, LIP, 0); ring(S.r + .05, S.y - .11, S.r + .07, S.y - .035, IVORY, 0); ring(S.r + .07, S.y - .035, S.r + .02, S.y, IVORY, 0); f.grid((s, t) => { const [x, z] = at(s * TAU, mix(S.r, S.r + .05, t)); return [x, S.y - .11, z]; }, N, 1, { col: LIP, kind: 0, round: true }); flat(0, S.r + .02, S.y, PALE, 6, low ? 4 : 8);
  for (const [q, w] of [[S.r - .20, .030], [S.r - .27, .012], [1.32, .018]]) f.grid((s, t) => { const [x, z] = at(s * TAU, q + t * w); return [x, S.y + .004, z]; }, N, 1, { col: [.62, .43, .33], kind: 6, flat: true, round: true });
  // the step at the way in
  { const D = S.door, arc = (q0, y0, q1, y1, n) => f.grid((s, t) => { const [x, z] = at(S.out + (1 - 2 * s) * D.half, mix(q0, q1, t)); return [x, mix(y0, y1, t), z]; }, 8, n, { col: y0 === y1 ? [.70, .685, .64] : STONE, kind: 0, flat: y0 === y1 }); arc(D.out, D.y, S.wide, D.y, 1); arc(D.out, .4, D.out, D.y, 1); for (const e of [-1, 1]) { const a = S.out + e * D.half, [x, z] = at(a, S.wide), [u, w] = at(a, D.out), q = [[x, .4, z], [u, .4, w], [u, D.y, w], [x, D.y, z]].map(p => V(...p)); f.quad(...(e > 0 ? q.reverse() : q), { col: STONE, kind: 0 }); } }
  add(f, "song floor");

  // ---- the dome: six carved ribs, and between them stems that lean apart and come together again ----
  const d = new Bench(4);
  for (let i = 0; i < RIBS; i++) { const a = rib(i);
    band(d, t => [a, t], t => mix(.36, .17, t ** .7), .14, low ? 16 : 28, { col: ROSE });
    for (const s of [-1, 1]) { const to = t => lean(i, s, t); band(d, t => [a + to(t), t * .93], t => (.17 + .06 * Math.sin(t * Math.PI)) * (1 - .3 * t) * Math.min(1, .12 + (1 - t) * 4), .08, low ? 18 : 34, { col: s > 0 ? JADE : TEAL, face: t => mix(-.10 - .05 * s, .05 + .03 * s, Math.max(0, t * 4 - 3)) });      // each comes in behind its rib at the top, to a point
      // gold and pearls, hung from it
      if (!low) { const p = on(a + to(.46), .46 * .93, -.24), n = 15; for (let j = 0; j < n; j++) { const big = j % 5 === 4, y = p.y - .10 - j * .083; d.ball([p.x, y, p.z], big ? [.044, .060, .044] : [.026, .036, .026], big ? 7 : 5, 3, { col: big ? GOLD : IVORY, kind: big ? 3 : 2 }); } d.cord([[p.x, p.y + .12, p.z], [p.x, p.y - .10 - n * .083, p.z]], .006, GOLD, { n: 2, sides: 3, kind: 2 }); d.turned([p.x, p.y - .30 - n * .083, p.z], [[.030, 0], [.026, .12], [.012, .19]], 6, { col: s > 0 ? RED : JADE, kind: 2 }); } }
    // where a rib is footed, and a string of beads down the inside of it
    const [x, z] = at(a, S.foot); d.turned([x, S.step, z], [[.40, 0], [.40, .07], [.30, .12], [.27, .20]], low ? 10 : 16, { col: IVORY, kind: 0 }); const B = low ? 22 : 34; for (let j = 0; j < B; j++) { const t = .30 + .66 * j / B, p = on(a, t, -.17), big = j % 6 === 0; d.ball([p.x, p.y, p.z], big ? [.062, .052, .062] : [.030, .040, .030], big ? 7 : 5, 3, { col: big ? GOLD : IVORY, kind: big ? 3 : 2 }); } }
  // the ring they're gathered into, and its lamp
  const top = S.y + S.top; d.grid((s, t) => { const a = t * TAU, [x, z] = at(s * TAU, S.eye + Math.cos(a) * .13); return [x, top + Math.sin(a) * .11, z]; }, low ? 20 : 32, 8, { col: GOLD, kind: 3, round: true }); d.turned([S.x, top - .72, S.z], [[.02, -.02], [.17, .0], [.25, .10], [.26, .26], [.19, .40], [.06, .44]], 14, { col: [.95, .72, .42], kind: 4 }); d.turned([S.x, top - .29, S.z], [[.10, 0], [.12, .03], [.03, .08], [.012, .30]], 8, { col: GOLD, kind: 3 }); for (let i = 0; i < 3; i++) { const [x, z] = at(i * TAU / 3, S.eye); d.cord([[S.x, top, S.z], [x, top, z]], .012, GOLD, { n: 2, sides: 4, kind: 3 }); }
  // paper lanterns at the corners of the silk: by the way in, and across from it
  const LAMPS = [0, 2, 3, 5].map(i => on(rib(i), .40, -.34, -.30)); LAMPS.forEach((p, j) => { const i = [0, 2, 3, 5][j], from = on(rib(i), .47, -.12); d.cord([from, [p.x, p.y + .17, p.z]], .008, GOLD, { n: 2, sides: 3, kind: 3 }); d.ball([p.x, p.y, p.z], [.125, .155, .125], low ? 8 : 12, 6, { col: [.95, .66, .34], kind: 4 }); for (const e of [-1, 1]) d.turned([p.x, p.y + e * .145, p.z], [[0, -.012], [.06, -.012], [.06, .012], [0, .012]], 8, { col: GOLD, kind: 3 }); d.cord([[p.x, p.y - .15, p.z], [p.x, p.y - .36, p.z]], .012, RED, { n: 2, sides: 4, kind: 2 }); });
  add(d, "song dome");
  const own_ = {}; for (const s of STANDS) { const w = new Bench(5); stand(w, s, { S, low }); own_[s.inst] = add(w, `song ${s.inst}`); }

  // ---- the silk ----
  const G = { p: [], q: [], i: [] }, A = low ? 10 : 18, B = low ? 8 : 14; for (let i = 0; i < RIBS; i++) { const o = G.p.length / 3; for (let v = 0; v <= B; v++) for (let u = 0; u <= A; u++) { G.p.push(0, 0, 0); G.q.push(i, u / A, v / B); } for (let v = 0; v < B; v++) for (let u = 0; u < A; u++) { const a = o + v * (A + 1) + u, b = a + A + 1; G.i.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute("aQ", new THREE.Float32BufferAttribute(G.q, 3)); g.setIndex(G.i); g.boundingSphere = new THREE.Sphere(V(S.x, S.y + 4, S.z), 6);
  const silk = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, transparent: true, uniforms: own, vertex: /* glsl */`in vec3 aQ; uniform vec4 uHow[6]; uniform float uOut; out vec3 vP, vN; out vec3 vQ;
      vec3 put(float i, float s, float t) { vec4 w = uHow[int(i)]; float e = s * (1. - s) * 4., down = t * w.x, k = mix(${HIGH}, ${HEM} + .055 * e, down), a = uOut + (i + mix(.035, .965, s)) * ${STEP.toFixed(5)}, q = k * 1.5708, r = ${S.eye} + ${(S.foot - S.eye).toFixed(3)} * pow(max(0., cos(q)), .72), h = ${(S.step - S.y).toFixed(3)} + ${(S.top - S.step + S.y).toFixed(3)} * pow(sin(q), .98);
        float sag = e * down * (1.15 - .4 * down), wind = uWind.z * (.4 + .6 * sin(uTime * .8 - dot(vec2(cos(a), sin(a)), uWind.xy) * 2. + i)), stir_ = e * down * (.05 + .10 * wind + .05 * w.w * sin(uTime * 7. - t * 9. + s * 5.)); r -= .16 + sag * .34 - stir_; h -= .10 + sag * .20; r += .018 * sin(s * 44. + i) * (1. - down) * w.x; return vec3(${S.x.toFixed(2)} + cos(a) * r, ${S.y.toFixed(2)} + h, ${S.z.toFixed(2)} + sin(a) * r); }
      void main() { vP = put(aQ.x, aQ.y, aQ.z); vec3 a = put(aQ.x, aQ.y + .01, aQ.z) - put(aQ.x, aQ.y - .01, aQ.z), b = put(aQ.x, aQ.y, aQ.z + .01) - put(aQ.x, aQ.y, aQ.z - .01); vN = normalize(cross(a, b) + vec3(0., 1e-6, 0.)); vQ = aQ; gl_Position = uHow[int(aQ.x)].x <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(vP, 1); }`,
    fragment: /* glsl */`in vec3 vP, vN, vQ; uniform vec3 uDye[30]; uniform vec4 uHow[6]; uniform sampler2D tNotes; void main() { int i = int(vQ.x + .5); float s = vQ.y, t = vQ.z; vec4 w = uHow[i]; vec3 st; Dab b = dabOn(vec2(s * 4.4, t * 3.4), vP, .22, st); vec3 P = vP + st * .7, N = normalize(vN); if (dot(N, cameraPosition - vP) < 0.) N = -N;
      float g = clamp(t + (b.id - .5) * .10, 0., .999) * 4.; int j = int(g); vec3 c = mix(uDye[i * 5 + j], uDye[min(i * 5 + j + 1, i * 5 + 4)], smoothstep(.15, .85, fract(g))); c *= .92 + .16 * b.id; float hem = smoothstep(.945, .955, t), side = smoothstep(.022, .016, min(s, 1. - s)); c = mix(c, vec3(.78, .56, .24), max(hem, side) * .85);
      // the notes, in pale gold thread, or in dark red on a pale cloth; the one that's sounding is alight
      float n = textureGrad(tNotes, (vec2(s, float(i)) + vec2(0., clamp((t - .16) / .76, .01, .99))) * vec2(1., 1. / 6.), dFdx(vec2(s, t / 6.)), dFdy(vec2(s, t / 6.))).r * step(.16, t) * step(t, .92); c = mix(c, mix(vec3(.96, .84, .54), vec3(.44, .12, .07), smoothstep(.36, .50, lum(c))), smoothstep(.3, .7, n) * .92);
      float now = (w.y / 48. * 424. + 44.) / 512., near = exp(-pow((s - now) * 9., 2.)) * w.z, all_ = w.z; float sun = mix(.5, 1., sunAt(P, N)) * cloudShade(P.xz); vec3 l = lit(c, P, N, .85, .9, sun); l += c * mix(uLampC, vec3(.95, .80, .66), .55) * uLampOn * 1.05 * exp(-t * .9);      // the lamp in the crown comes through it: by night it's what's seen from across the lake
      l += c * (uShade * .5 + .10) * all_ * .8 + mix(c, vec3(1., .86, .58), .5) * near * (.35 + .9 * smoothstep(.3, .7, n)) * (.7 + .6 * uNight);
      float away = smoothstep(.5, 1.6, distance(vP, cameraPosition)); o = vec4(airOver(l, vP, cameraPosition), mix(.86, .97, max(max(hem, side), smoothstep(.3, .7, n))) * away); }` }));
  silk.layers.set(1); silk.name = "song silk"; silk.renderOrder = 4; group.add(silk);

  const dye = (i, words) => family(words).forEach((c, j) => own.uDye.value[i * 5 + j].set(c.r, c.g, c.b)), have = Array(RIBS).fill(null); const shine = { at: V(S.x, S.y + 1, S.z), reach: 0, goal: 0 }; let began = false, shown = null;
  return { group, rest() { notes.tex.dispose(); own.tCut.value.dispose(); for (const m of group.children) m.geometry.dispose(); },
    lamps: [...[0, 1, 2, 3].map(i => { const [x, z] = at(S.out + (i + .5) * TAU / 4, 1.7); return { at: V(x, S.y + 2.15, z), reach: 7.5 }; })          /* the crown's and the silk's, counted as four and lower than they hang, or whoever stands under it would be in the dark */, ...LAMPS.map(at => ({ at, reach: 7 })), shine], how: own.uHow.value,
    show(cloths) { for (let i = 0; i < RIBS; i++) { const c = cloths[i] ?? null, h = own.uHow.value[i]; if (c?.key !== have[i]?.key && c) { dye(i, c.wearing); if (began) h.x = 0; } have[i] = c; } if (JSON.stringify(have.map(c => c?.key)) !== shown) { shown = JSON.stringify(have.map(c => c?.key)); notes.show(have); } if (!began) have.forEach((c, i) => (own.uHow.value[i].x = c ? 1 : 0)); began = true; },
    /** Whose instrument is in front just now: a little light on it. */
    strike(inst) { const s = STANDS.find(s => s.inst === inst); shine.goal = s ? 2.6 : 0; if (s) { const [x, z] = at(s.a, s.r - .1); shine.at.set(x, S.y + 1.15, z); } },
    /** Which of them are in somebody's hands. */
    taken(insts) { for (const k of ["xiao", "dizi", "sheng", "pipa", "erhu"]) own_[k].visible = !insts.has(k); },
    sound(i, t, k) { const h = own.uHow.value[i]; h.y = t; h.goal = k; },
    tell(state, seconds, dt = 0) { shine.reach += (shine.goal - shine.reach) * Math.min(1, (dt || 1) * 5); own.uHow.value.forEach((h, i) => { const want = have[i] ? 1 : 0; h.x += Math.sign(want - h.x) * Math.min(Math.abs(want - h.x), dt ? dt / 3.5 : 1); const k = h.goal ?? 0; h.z += (k - h.z) * (dt ? Math.min(1, dt * 6) : 1); h.w = h.z; }); } };
}
