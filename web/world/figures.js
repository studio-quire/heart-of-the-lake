// How people look from a little way off, or for the moment till their whole body's made: figures light enough that a hundred of them cost less than two whole bodies.
//   Every cut of robe, head of hair, beard and figure has been gone round once on the real bodies, by whichever people are drawn (far.bin): how far out they
// are at each place round them and each height, and how much of each dye, of skin and of hair is there. When somebody comes, theirs are laid over one another into one small picture
// in their own colours and one small form (compose, a millisecond), and that's all that's kept of them. Everybody is then the same few hundred points, drawn at once: the shader takes
// each point to where it is on that person, on fourteen bones. The bones go through what a real body did, asked for the same acts, a few times a second (clips).
//   (web/world/far.js is something else: how far people get in opening the page.) (Claude Opus 5.6)
import * as THREE from "three";
import { paint, U } from "/place/gl.js";
import { measure, oldness } from "/people/shape.js";
import { dyes, light } from "/people/dyes.js";
import { layersOf } from "/people/weave.js";
import { fillBuild, choice, hash } from "/shared/body.js";
import { ask } from "/people/sure.js";
import { peg, doll } from "/world/peg.js";

let folk = "old"; // whichever people this page draws: known once there's a page (begin), so that guests can also be reckoned with none
const FILE = { new: "/people-new/far.bin", old: "/people/far.bin" }, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const RIM = 16;                                                      // rows of the picture over the head's, for sleeves
const ROUND = 20, UP = [0, 3, 8, 16, 24, 32, 40, 47, 53, 57, 60, 64, 68, 72, 76, 80, 83, 86, 88, 91, 94, 97, 100, 103, 106, 109, 112, 115, 118, 121, 124, 127]; // the form's points: so many round, and at which of the picture's rows
const DEEP = 0.05;                                                   // metres from the deepest fold a picture can say to the highest
const CHANGE = 0.45;                                                 // seconds one thing done takes to become the next

// ---- what they're made from
let data = null;
/** Fetched once; a promise of { header, plane(name), clips }. */
const things = () => (data ??= (async () => {
  const all = await ask(FILE[folk] ?? FILE.old, async (file) => new Uint8Array(await new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), { tries: 6 }), end = all.indexOf(10), head = JSON.parse(new TextDecoder().decode(all.subarray(0, end))), planes = new Map(); let o = end + 1;
  for (const [name, from, wide, step, n] of head.planes) { const a = all.subarray(o, (o += n)); for (let i = wide; i < n; i++) a[i] += a[i - wide]; for (let i = 0; i < n; i++) a[i] *= step; planes.set(name, Object.assign(a, { from: from * wide, wide })); } // each row was what it adds to the one under it
  const long = 3 + head.joints.length * 4, clips = {}; for (const [name, c] of Object.entries(head.clips)) { const f = new Int8Array(c.n * long); for (let j = 0; j < long; j++) { let was = 0; for (let i = 0; i < c.n; i++) f[i * long + j] = was = (was + all[o++]) << 24 >> 24; } clips[name] = { ...c, frames: f }; }
  return { ...head, planes, clips, long };
})().catch((e) => { data = null; throw e; }));                       // so that it can be asked for again

// ---- somebody's own picture and form
const SQ = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2), TONE = Uint8Array.from({ length: 4097 }, (_, i) => { const x = (i / 4096) ** 2; return Math.round(255 * (x < 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); }), byte = (x) => TONE[x <= 0 ? 0 : x >= 1 ? 4096 : (Math.sqrt(x) * 4096) | 0], SIN = Float32Array.from({ length: ROUND }, (_, u) => Math.sin((u / ROUND - 0.5) * TAU)), COS = Float32Array.from({ length: ROUND }, (_, u) => Math.cos((u / ROUND - 0.5) * TAU));
const SILVER = [0.80, 0.785, 0.81], out = {};                         // kept from one to the next, so that a crowd's arrival leaves nothing to clear away
function compose(D, { build, wearing }, age, tile, form) {
  const { COLS, ROWS, BODY, HEAD, NECK, TOP, BACK, FAR } = D.size, N = COLS * ROWS, P = (n) => D.planes.get(n), cut = (k) => P(`cut/${build.cut}/${k}`), rgb = (out.rgb ??= new Float32Array(N * 3)), far = (out.far ??= new Float32Array(N)), there = (out.there ??= new Uint8Array(N));
  const { dye, thread } = dyes(wearing), d = dye.map((c) => c.toArray()), t = thread.map((c) => c.toArray()), skinOf = new THREE.Color(choice("skin", build.skin)?.color ?? "#dcb08a"), g0 = light(skinOf), skin = skinOf.lerp(new THREE.Color(g0 * 1.06, g0, g0 * 0.95), folk === "new" ? 0 : 0.2).toArray();
  const grey = build.hairColour === "silver" ? 1 : smooth(33, 84, age), own = new THREE.Color(choice("hairColour", build.hairColour)?.color ?? "#38241b").toArray(), hair = own.map((x, i) => lerp(x, SILVER[i], grey));
  const c0 = [0, 1, 2, 3, 4].map(cut), cs = cut("skin"), cr = [0, 1, 2].map((k) => cut("rest" + k)), cb = cut("brow"), cf = cut("far"), strong = build.bones === "strong" && P(`bones/${build.cut}/far`), hh = P(`hair/${build.hair}/hair`), hf = P(`hair/${build.hair}/far`), bh = P(`beard/${build.beard}/hair`), bf = P(`beard/${build.beard}/far`);
  const as = ["low knot", "crown braid", "long braid", "swept", "cropped", "curls", "bald"].includes(build.hair) ? "low knot" : "half up", O = (k) => P(`ornament/${build.ornament}/${as}/${k}`), oa = O("on"), oc = oa && [0, 1, 2].map((k) => O("rest" + k)), ob = oa && O("ribbon"), of = oa && O("far");
  const figure = P(`figure/${build.figure}/far`), mid = P("figure/middling/far"), layer = wearing.map((w) => layersOf(w)[1]), W = layer.map((l) => { const w = `woven/${D.woven.includes(l) ? l : D.woven[0]}/`; return { dye: P(w + "dye"), thread: P(w + "thread"), r0: P(w + "rest0"), r1: P(w + "rest1"), r2: P(w + "rest2"), gold: !P(w + "rest1") } }), GOLD = [1, 0.66, 0.21];
  /** What of garment i's own weave shows at a place: its dye, its thread, and whatever colour the figure has of its own. */
  const o = [0, 0, 0], weave = (i, at, w) => { const F = W[i], a = F.dye[at] / 255, b = F.thread[at] / 255, D0 = d[i], T0 = t[i], s0 = SQ[F.r0[at]], s1 = F.gold ? s0 * 0.66 : SQ[F.r1[at]], s2 = F.gold ? s0 * 0.21 : SQ[F.r2[at]], k = w / Math.max(0.35, a + b + (s0 + s1 + s2) / (F.gold ? 1.3 : 2.1)); o[0] += (D0[0] * a + T0[0] * b + s0) * k; o[1] += (D0[1] * a + T0[1] * b + s1) * k; o[2] += (D0[2] * a + T0[2] * b + s2) * k; };
  const headWide = Math.pow(D.H / 1.7, -0.45), bodyWide = Math.pow(D.H / 1.7, -0.25);
  const [r0, r1, r2] = cr, [s0, s1, s2] = skin, [h0, h1, h2] = hair, [w0, w1, w2] = own; let r = 0, on = false;
  const lay = (h, f, i, k = 1) => { const v = h[i - h.from] / 170 * k; if (!(v > 0.02)) return; const a = Math.min(1, v * 2.2 / k), b = 1 - a; o[0] = o[0] * b + (h0 * v + 0.012) * a; o[1] = o[1] * b + (h1 * v + 0.012) * a; o[2] = o[2] * b + (h2 * v + 0.012) * a; const q = f[i - f.from]; if (q) { r = Math.max(r, q / 255); on = true; } };
  const long = build.ornament === "ribbons" || build.ornament === "veil" ? 0 : (BODY - 4) * COLS; // the rest are worn no lower than the nape
  for (let y = 0, i = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++, i++) {
    o[0] = SQ[r0[i]]; o[1] = SQ[r1[i]]; o[2] = SQ[r2[i]]; const at = (y > 46 ? y - 38 : Math.max(y, 11)) * COLS + x, woven = y > 10 && y < BODY - 4;
    for (let k = 0; k < 5; k++) { const w = c0[k][i] / 255; if (w < 0.01) continue; if (woven && (k === 0 || k === 4)) weave(k, at, w); else { const q = d[k]; o[0] += q[0] * w; o[1] += q[1] * w; o[2] += q[2] * w; } }
    const s = cs[i] / 255, br = cb[i] / 170; o[0] += s0 * s + w0 * br; o[1] += s1 * s + w1 * br; o[2] += s2 * s + w2 * br; r = cf[i] / 255; on = r > 0;
    if (on && y < BODY + 3) { const f = (y >> 1) * 32 + (x >> 1); if (mid[f] && figure[f]) r += (figure[f] - mid[f]) / 255; if (strong) r += (strong[f] - 128) / 255; if (r < 0.03) r = 0.03; }
    if (hh) lay(hh, hf, i, y < BODY ? 0.8 : 0.52); /* combed hair is darker on a head than its colour by itself: measured beside whole bodies, noon and night */ if (bh) lay(bh, bf, i);
    if (oa && i >= long && oa[i - oa.from] > 20) { const j = i - oa.from, a = oa[j] / 255; for (let c = 0; c < 3; c++) o[c] = lerp(o[c], SQ[oc[c][j]] + d[3][c] * ob[j] / 255, a); if (of[j]) { r = Math.max(r, Math.min(r + 0.05, of[j] / 255)); on = true; } }
    far[i] = r * FAR * (y > BODY ? headWide : bodyWide); there[i] = on ? 1 : 0; rgb[i * 3] = o[0]; rgb[i * 3 + 1] = o[1]; rgb[i * 3 + 2] = o[2];
  }
  // Where nothing was, its neighbours' colour, or an edge would be dark.
  const row = (y) => { let n = 0; for (let x = 0; x < COLS; x++) n += there[y * COLS + x]; return n / COLS; }; let low = 0, high = ROWS - 1; while (low < ROWS && row(low) < 0.4) low++; while (high > low && row(high) < 0.12) high--;
  for (let y = low; y <= high; y++) for (let x = 0; x < COLS; x++) { const i = y * COLS + x; if (there[i]) continue; for (let k = 1; k < COLS / 2; k++) { const a = y * COLS + ((x + k) % COLS), b = y * COLS + ((x - k + COLS) % COLS), q = there[a] === 1 ? a : there[b] === 1 ? b : -1; if (q >= 0) { rgb.copyWithin(i * 3, q * 3, q * 3 + 3); far[i] = y > BODY + 20 ? 0.02 : far[q]; there[i] = 2; break; } } }
  for (let y = 0; y < low; y++) rgb.copyWithin(y * COLS * 3, low * COLS * 3, (low + 1) * COLS * 3); const crown = hh ? hair : skin; for (let i = (high + 1) * COLS; i < N; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = crown[c] * (hh ? 0.5 : 0.95); // the crown of the head is hair, whatever's worn round it
  // Into bytes; and with it how far a fold stands out from what's round it, which a robe's pleats are also painted by, light and dark.
  for (let y = 0, i = 0; y < ROWS; y++) { const at = y * COLS; let m = 0; for (let k = -4; k <= 4; k++) m += far[at + ((k + COLS) % COLS)]; for (let x = 0; x < COLS; x++, i++) { const e = far[i] - m / 9, k = y < BODY - 12 ? clamp(1 + e * 14, 0.62, 1.12) : 1; tile[i * 4] = byte(rgb[i * 3] * k); tile[i * 4 + 1] = byte(rgb[i * 3 + 1] * k); tile[i * 4 + 2] = byte(rgb[i * 3 + 2] * k); tile[i * 4 + 3] = Math.round(clamp(0.5 + e / DEEP) * 255); m += far[at + ((x + 5) % COLS)] - far[at + ((x - 4 + COLS) % COLS)]; } }
  // Sleeves: along the arm, and from its upper side round to the lowest of the hanging part.
  const S = Object.values(D.sleeves).find((s) => s.cuts.includes(build.cut)) ?? Object.values(D.sleeves)[0], sleeve = Object.values(D.sleeves).indexOf(S);
  for (let y = 0; y < RIM; y++) for (let x = 0; x < COLS; x++) { const j = ((ROWS + y) * COLS + x) * 4, v = Math.max(0, y - 1) / (RIM - 2), edge = COLS - 1 - x; o[0] = o[1] = o[2] = 0;
    if (S.bare && x < 15) for (let c = 0; c < 3; c++) o[c] = skin[c]; else if (edge < 1) o[0] = 0.72, o[1] = 0.68, o[2] = 0.60; else if (edge < 6 || S.bare && x < 18) for (let c = 0; c < 3; c++) o[c] = lerp(d[2][c], GOLD[c] * 0.6, 0.28); else weave(1, (13 + ((v * 20) | 0)) * COLS + ((x * 0.36 + 6) | 0), 1);
    if (S.gauze && x > 14 && edge > 5) for (let c = 0; c < 3; c++) o[c] = lerp(o[c], [0.80, 0.75, 0.68][c], S.gauze * (folk !== "new" ? 1 : 1 - 0.8 * smooth(0.3, 0.85, (Math.max(...d[1]) - Math.min(...d[1])) / Math.max(0.02, ...d[1])))); /* a strong dye is read through any gauze */
    const hung = Math.sin(x * 0.42 + v * 2.2 + 1) * smooth(0.25, 0.6, v) * smooth(14, 34, x), fold = 0.95 + 0.09 * hung - 0.10 * smooth(0.6, 1, v); for (let c = 0; c < 3; c++) tile[j + c] = byte(o[c] * fold); tile[j + 3] = Math.round(127 + 34 * hung); } // folds run down from the arm, where there's cloth to hang
  // The form: at each point, how far out, how high, and which way it faces.
  const yOf = (r) => (r < BODY ? ((r + 0.5) / BODY) * NECK : NECK + ((r - BODY + 0.5) / HEAD) * (TOP - NECK)), V = UP.length, R = (out.R ??= new Float32Array(V * ROUND)), Y = (out.Y ??= new Float32Array(V)); let domed = 0;
  for (let v = 0; v < V; v++) { const r = UP[v], q = clamp(r, low, high), off = r > high + 1 || r < low - 1; Y[v] = yOf(q); const over = r > high + 1 ? (++domed, domed) : 0; for (let u = 0; u < ROUND; u++) { let s = 0, n = 0; const x0 = Math.round((u / ROUND) * COLS); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 0; b++) { s += far[clamp(q + b, low, high) * COLS + ((x0 + a + COLS) % COLS)]; n++; } R[v * ROUND + u] = over === 1 ? (s / n) * 0.72 : off ? 0 : s / n; } if (over) Y[v] += (over === 1 ? 0.6 : 1) * 0.018; } // rounded over at the top
  for (let v = 0; v < V; v++) for (let u = 0; u < ROUND; u++) {
    const l = v * ROUND + ((u + ROUND - 1) % ROUND), q = v * ROUND + ((u + 1) % ROUND), lo = Math.max(0, v - 1), hi = Math.min(V - 1, v + 1), a = lo * ROUND + u, b = hi * ROUND + u, ul = (u + ROUND - 1) % ROUND, ur = (u + 1) % ROUND;
    const px = SIN[ur] * R[q] - SIN[ul] * R[l], pz = COS[ur] * R[q] - COS[ul] * R[l], dr = R[b] - R[a], qx = SIN[u] * dr, qy = Y[hi] - Y[lo], qz = COS[u] * dr; let nx = -pz * qy, ny = pz * qx - px * qz, nz = px * qy; // round, then up: their cross
    if (nx * SIN[u] + nz * COS[u] < 0) { nx = -nx; ny = -ny; nz = -nz; } if (v > V - 4) ny = Math.abs(ny); let s = Math.abs(nx) + Math.abs(ny) + Math.abs(nz); if (s < 1e-7) { nx = SIN[u]; ny = v > V / 2 ? 1 : 0; nz = COS[u]; s = Math.abs(nx) + ny + Math.abs(nz); }
    let ox = nx / s, oz = nz / s; if (ny < 0) { const k = ox; ox = (1 - Math.abs(oz)) * (k < 0 ? -1 : 1); oz = (1 - Math.abs(k)) * (oz < 0 ? -1 : 1); }
    const j = (v * ROUND + u) * 4; form[j] = Math.round(clamp(R[v * ROUND + u] / FAR) * 255); form[j + 1] = Math.round(clamp(Y[v] / 2) * 255); form[j + 2] = Math.round((ox * 0.5 + 0.5) * 255); form[j + 3] = Math.round((oz * 0.5 + 0.5) * 255);
  }
  const trousers = build.cut === "short robe and trousers", shoe = build.shoes === "bare" ? skin : [0.147, 0.069, 0.028].map((x, c) => lerp(x, d[2][c] * 0.55, 0.55)); return { skin, shoe, trousers, sleeve };
}

// ---- how they're drawn
const BONES = 14, HUNG = BONES, WHERE = (BONES + 1) * 2, WIDE = WHERE + 5; // a row of numbers for each person: a turn and a place for every bone, and for what hangs straight from the hips; then where they are and who
const VERTEX = (D, kinds) => /* glsl */`
in vec4 aAt; in float aWho; uniform highp sampler2D uBones, uForms; uniform vec2 uSleeves[${kinds * 7}]; uniform float uFine; out vec3 vP, vN; out vec3 vT; out vec4 vFlat; flat out float vFade;
vec4 num(int i) { return texelFetch(uBones, ivec2(i, int(aWho + .5)), 0); }
vec3 turned(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 P, N; void on(int b, float w, vec3 p, vec3 n) { if (w <= 0.) return; vec4 q = num(b * 2); P += w * (turned(q, p) + num(b * 2 + 1).xyz); N += w * turned(q, n); }
vec2 sleeveAt(int kind, int i) { return uSleeves[kind * 7 + i]; }
void main() {
  vec4 at = num(${WHERE}), who = num(${WHERE + 1}), how = num(${WHERE + 2}); int part = int(aAt.x + .5); P = N = vec3(0.); vFlat = vec4(0.); vFade = who.z; float k = who.x; gl_Position = vec4(2., 2., 2., 1.); vP = vN = vec3(0.); vT = vec3(0.);
  if (who.z <= 0.) return;
  #ifndef SHADOW
    if (uFine > -.5) { vec4 m = projectionMatrix * viewMatrix * (modelMatrix * vec4(at.xyz + vec3(0., k * .9, 0.), 1.)); float tall = 1.8 * k * projectionMatrix[1][1] / max(m.w, .01); if (m.w < -1.5 || m.w > 0. && max(abs(m.x), abs(m.y)) > m.w * 1.15 + 1.6 * projectionMatrix[1][1]) return; if ((tall > .15) != (uFine > .5)) return; } // behind us; or it's for the other of the two, the finer near by and the coarser far off
  #endif
  if (part == 0) {
    vec4 s = texelFetch(uForms, ivec2(int(aAt.w + .5), int(aWho + .5)), 0); float a = (aAt.y - .5) * 6.2831853, r = s.r * ${D.size.FAR.toFixed(3)}, y = s.g * 2.; vec3 p = vec3(sin(a) * r, y, cos(a) * r + (${D.size.BACK})), n; vec2 e = s.ba * 2. - 1.; n = vec3(e.x, 1. - abs(e.x) - abs(e.y), e.y); if (n.y < 0.) n.xz = (1. - abs(n.zx)) * vec2(n.x < 0. ? -1. : 1., n.z < 0. ? -1. : 1.); n = normalize(n);
    float legs = smoothstep(.98, .72, y);
    if (legs < 1.) { float u = smoothstep(.98, 1.12, y), v = smoothstep(1.14, 1.27, y), h = smoothstep(1.42, 1.50, y), w = 1. - legs; on(0, w * (1. - u), p, n); on(1, w * u * (1. - v), p, n); on(2, w * u * v * (1. - h), p, n); on(3, w * h, p, n); }
    if (legs > 0.) { p.xz *= 1. - max(.6 * how.w, -.25 * how.w) * smoothstep(.62, .40, y); on(${HUNG}, legs * (1. - who.w), p, n); legs *= who.w; float left = smoothstep(-.55, .55, sin(a)), shin = smoothstep(.54, .41, y) * (how.w < 0. ? .35 : 1.); on(10, legs * left * (1. - shin), p, n); on(11, legs * left * shin, p, n); on(12, legs * (1. - left) * (1. - shin), p, n); on(13, legs * (1. - left) * shin, p, n); }
    if (how.w > 0. && P.y < .02) P.y = .02; vT = vec3(aAt.y, aAt.z, who.y);
  } else if (part < 3) {
    float g = part == 1 ? 1. : -1., t = aAt.z, c = cos(aAt.y), s = sin(aAt.y); int b = part == 1 ? 4 : 7, i = int(aAt.w + .5), kind = int(how.x + .5); vec3 d = vec3(g * ${Math.sin(D.rest.arm.lean).toFixed(4)}, -${Math.cos(D.rest.arm.lean).toFixed(4)}, 0.), root = vec3(g * how.y, ${D.rest.armL[1]}, ${D.rest.armL[2]}); const float L = ${(D.rest.arm.up + D.rest.arm.fore).toFixed(4)}, E = ${(D.rest.arm.up / (D.rest.arm.up + D.rest.arm.fore)).toFixed(4)};
    vec2 cutAt = i < 7 ? sleeveAt(kind, i) : i == 7 ? vec2(.030, 0.) : i == 8 ? vec2(.040, 0.) : i == 9 ? vec2(.036, 0.) : vec2(.008, 0.); cutAt.x *= how.z; float low = smoothstep(E - .10, E + .10, t); vec4 q0 = num(b * 2), q1 = num(b * 2 + 2), q = i > 7 ? num(b * 2 + 4) : q1; vec3 rest = root + d * t * L; P = mix(turned(q0, rest) + num(b * 2 + 1).xyz, i > 7 ? turned(q, rest) + num(b * 2 + 5).xyz : turned(q1, rest) + num(b * 2 + 3).xyz, i > 7 ? 1. : low);
    vec3 D = normalize(mix(turned(q0, d), turned(q, d), low)), under = vec3(0., -1., 0.) + D * D.y; float flat1 = length(under); under = normalize(under + turned(q, vec3(0., 0., -1.)) * .12 + 1e-4); under = normalize(under - D * dot(under, D)); vec3 side = cross(D, under); float hang = cutAt.y * (.30 + .70 * flat1), thin = 1. - .62 * max(0., c) * clamp(cutAt.y * 6., 0., 1.);
    P += under * (c * cutAt.x + pow(max(0., c), .7) * hang) + side * s * cutAt.x * thin; N = normalize(side * s + under * c * mix(1., .35, clamp(cutAt.y * 6., 0., 1.))); vT = vec3(clamp((t + .06) / 1.01, .008, .992), (${D.size.ROWS}.5 + 1. + (1. - abs(aAt.y / 3.14159265 - 1.)) * 14.) / ${D.size.ROWS + RIM}., who.y); if (i > 6) vFlat = vec4(num(${WHERE + 3}).rgb, 1.); // a: 0 underneath
    vT.y = (${D.size.ROWS}.5 + 1. + (.5 + .5 * c) * 14.) / ${D.size.ROWS + RIM}.;
  } else {
    float g = part == 3 ? 1. : -1., c = cos(aAt.y), s = sin(aAt.y); int b = part == 3 ? 10 : 12, i = int(aAt.w + .5); bool all = num(${WHERE + 3}).w > .5; vec4 shoe = num(${WHERE + 4}); vec3 hip = vec3(g * ${D.rest.thighL[0]}, 0., 0.), p, n = vec3(s, 0., c);
    if (i < 4) { float y = aAt.z, r = i == 0 ? .085 : i == 1 ? .080 : i == 2 ? .070 : .048; if (!all) y = min(y, .09), r = min(r, .040); p = hip + vec3(s * r, y, c * r); vFlat = vec4(all && i < 2 ? vec3(.80, .75, .66) * .82 : shoe.rgb, 1.); }
    else { p = hip + vec3(s * (i == 5 ? .030 : .043) + g * (i == 5 ? .012 : 0.), i == 5 ? .022 : .012, i == 5 ? .155 + c * .03 : c * .05 - .02); n = normalize(vec3(s, .6, c)); vFlat = vec4(shoe.rgb, 1.); }
    float shin = smoothstep(.54, .41, p.y); on(b, 1. - shin, p, n); on(b + 1, shin, p, n); P.y = max(P.y, i > 3 ? .012 : .02);
  }
  P *= k; float ca = cos(at.w), sa = sin(at.w); P = vec3(ca * P.x + sa * P.z, P.y, ca * P.z - sa * P.x) + at.xyz; N = vec3(ca * N.x + sa * N.z, N.y, ca * N.z - sa * N.x);
  vec4 w = modelMatrix * vec4(P, 1.); vP = w.xyz; vN = mat3(modelMatrix) * N; gl_Position = projectionMatrix * viewMatrix * w;
}`;
// Lit as whole people are: by the place's own light, and for the people of web/people-new by what a painter would add to it (people-new/light.js), said shortly.
const FRAGMENT = (D) => /* glsl */`
in vec3 vP, vN; in vec3 vT; in vec4 vFlat; flat in float vFade; uniform highp sampler2DArray uTiles; uniform vec3 uKey, uKeyC, uFlash, uFlashC; uniform vec4 uLight;
void main() {
  if (vFade < .999 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) >= vFade) discard;
  float bare = step(.5, vFlat.a); vec3 c = mix(texture(uTiles, vT).rgb, vFlat.rgb, bare), N = normalize(vN);
  { vec2 e = vec2(1. / ${D.size.COLS}., 1. / ${D.size.ROWS + RIM}.); float across = texture(uTiles, vT + vec3(e.x, 0., 0.)).a - texture(uTiles, vT - vec3(e.x, 0., 0.)).a, up = texture(uTiles, vT + vec3(0., e.y, 0.)).a - texture(uTiles, vT - vec3(0., e.y, 0.)).a; vec3 T = normalize(cross(vec3(0., 1., 0.), N) + 1e-4), Bt = cross(N, T); N = normalize(N - (T * across * ${(DEEP / 0.034).toFixed(2)} + Bt * up * ${(DEEP / 0.05).toFixed(2)}) * (1. - bare)); } // folds
  float face = max(bare, step(${D.size.BODY + 1}.5 / ${D.size.ROWS + RIM}., vT.y) * step(vT.y, ${D.size.ROWS}. / ${D.size.ROWS + RIM}.)); N = normalize(N + vec3(0., .55 * face, 0.)); // a face isn't let go dark under its brow, nor is it on whole people
  vec3 V = normalize(cameraPosition - vP); float sun = sunAt(vP + N * .05 + uSun * .22, N) * cloudShade(vP.xz) /* well off itself, as what throws its shadow is coarser than it is */, nl = dot(N, uSun), edge = pow(1. - max(0., dot(N, V)), 3.);
  #ifdef PAINTED
    vec3 to = vec3(0., 4.5, 0.) - vP; float m = dot(to, to); vec3 key = normalize(mix(uKey, to / sqrt(m), uNight)), keyC = uKeyC + uNight * vec3(1., .62, .32) * .62 / (1. + m / 260.); float d = max(0., (dot(N, key) + .3) / 1.3);
    vec3 l = lit(c, vP, N, .2, 1. - .45 * min(1., lum(keyC)), sun) + c * (keyC * d * d * (1. - .6 * sun) + uFlashC * max(0., (dot(N, uFlash) + .4) / 1.4) + skyOn(N) * uNight * .25 + vec3(1., .56, .24) * uNight * .52 * max(0., (dot(N, to) / sqrt(m) + .4) / 1.4) / (1. + m / 260.)) + (c * .5 + .1) * keyC * edge * .5;
  #else
    vec3 sky = skyOn(N); float lay = mix(smoothstep(-.25, 1., nl), smoothstep(-.12, .5, nl), .45); lay = mix(lay, .70, .40 * face); vec3 l = c * (sky * uLight.x + uSunC * (1. - .28 * uCloudL.w) * lay * sun * uLight.y + uFlashC * 1.5 * max(0., dot(N, uFlash))) + c * sky * (.16 + .6 * c) * edge;
  #endif
  o = vec4(airOver(max(l, 0.), vP, cameraPosition), 1.);
}`;
function mesh(fine) { // one body's points: [part, round, up, which]
  const at = [], index = [], grid = (part, n, stations, us, close = true) => { const k = at.length / 4, w = close ? n + 1 : n; stations.forEach(([z, i]) => { for (let u = 0; u < w; u++) at.push(part, us(u), z, typeof i === "function" ? i(u % n) : i); }); for (let v = 0; v < stations.length - 1; v++) for (let u = 0; u < w - 1; u++) { const a = k + v * w + u, b = a + w; index.push(a, a + 1, b, b, a + 1, b + 1); } };
  const step = fine ? 1 : 2, rows = UP.map((r, v) => [r, v]).filter(([, v]) => fine || v % 2 === 0 || v === UP.length - 1), n = ROUND / step, all = UP.at(-1) + 1 + RIM; grid(0, n, rows.map(([r, v]) => [(r + 0.5) / all, (u) => v * ROUND + u * step]), (u) => (u * step) / ROUND);
  const arm = [-0.10, 0.04, 0.35, 0.5, 0.65, 0.82, 0.95, 0.96, 1.08, 1.18, 1.27].map((t, i) => [t, i]).filter(([, i]) => fine || [0, 2, 4, 6, 9].includes(i)), leg = [[0.80, 0], [0.475, 1], [0.27, 2], [0.09, 3], [0.03, 4], [0.03, 5]].filter(([, i]) => fine || i % 2 === 1);
  for (const p of [1, 2]) grid(p, fine ? 8 : 5, arm, (u) => (u / (fine ? 8 : 5)) * TAU); for (const p of [3, 4]) grid(p, fine ? 6 : 4, leg, (u) => (u / (fine ? 6 : 4)) * TAU); return { at: new THREE.Float32BufferAttribute(at, 4), index };
}

/** Everybody who's drawn so, on one lake. */
export class Far {
  /** False on a page that has none (shared/figures.js; main.js sets it before anybody's drawn): then everybody far off is a peg, nothing is asked for, and no paint is made. */
  static on = true;
  static of(place) { return (place.farFigures ??= new Far(place)); }
  constructor(place) { this.place = place; this.room = 0; this.rows = []; this.people = new Set(); this.waiting = []; this.sets = []; this.begin(); }
  /** What they're made from is asked for once the place's own files are in, before those of the people (main.js, later). */
  begin() { if (!Far.on || !this.place.renderer) return void (this.ready = Promise.resolve()); /* a lake that's only reckoned, in a test: pegs */ this.ready = Promise.resolve(this.place.rockIn).catch(() => {}).then(async () => { ({ folk } = await import("/world/folk.js")); return things(); }).then((D) => this.draw(D)).catch((e) => { console.warn("people: far figures haven't come:", e?.message ?? e); this.failed = true; setTimeout(() => this.begin(), 30_000); }); }
  /** For a picture, which can't wait for ever: without what they're made from, they're pegs. */
  soon(ms = 8000) { return Promise.race([this.ready, new Promise((ok) => setTimeout(ok, ms))]); }
  /** Room for so many. The pictures are kept only on the card, so what was there is copied over there; forms and bones are small, and kept here too. */
  grow(n) {
    const { COLS, ROWS } = this.D.size, H = ROWS + RIM, F = ROUND * UP.length, r = this.place.renderer, was = this.room, old = [this.tiles, this.forms, this.bones], forms = new Uint8Array(F * 4 * n), bones = new Float32Array(WIDE * 4 * n);
    this.tiles = Object.assign(new THREE.DataArrayTexture(null, COLS, H, n), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 2, needsUpdate: true }); this.tiles.source.dataReady = false; r.initTexture(this.tiles);
    if (was && this.rows.some(Boolean)) { forms.set(old[1].image.data); bones.set(old[2].image.data); this.copy(old[0], was); } for (const t of old) t?.dispose();
    this.forms = Object.assign(new THREE.DataTexture(forms, F, n), { needsUpdate: true }); this.bones = Object.assign(new THREE.DataTexture(bones, WIDE, n, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true });
    this.one ??= new Uint8Array(COLS * H * 4); this.room = n; while (this.rows.length < n) this.rows.push(null); const u = this.shared; u.uTiles.value = this.tiles; u.uForms.value = this.forms; u.uBones.value = this.bones;
  }
  /** Their paint is built beside the page before anybody's drawn with it: what they're made from may come long after the rest. */
  async draw(D) {
    this.coming = true; this.D = D; const kinds = Object.values(D.sleeves); this.shared = { uTiles: { value: null }, uForms: { value: null }, uBones: { value: null }, uSleeves: { value: kinds.flatMap((s) => s.r.map((r, i) => new THREE.Vector2(i ? r * (i === 1 ? 0.9 : 1) : 0.012, s.hang[i]))) }, uLight: { value: new THREE.Vector4(1, 1, 0, 0) } }; this.grow(Math.max(16, Math.ceil((this.people.size + 4) / 16) * 16)); const sets = [];
    const make = (fine) => paint({ vertex: VERTEX(D, kinds.length), fragment: FRAGMENT(D), uniforms: { ...this.shared, uFine: { value: fine } }, side: THREE.DoubleSide, defines: folk === "new" ? { PAINTED: 1 } : {} }), materials = [make(1), make(0), make(-1)], forms = [mesh(true), mesh(false), mesh(false)];
    for (const home of [this.place.scene, this.place.hall]) { const who = new THREE.InstancedBufferAttribute(new Float32Array(256), 1).setUsage(THREE.DynamicDrawUsage); sets.push({ home, who, all: materials.map((m, i) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute("aAt", forms[i].at); g.setAttribute("position", forms[i].at); g.setAttribute("aWho", who); g.setIndex(forms[i].index); g.instanceCount = 0; const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.layers.set(i < 2 ? 1 : 5); if (i === 2) { q.castShadow = true; q.customDepthMaterial = m.shadow; } return q; }) }); } // the mirror and the shadow maps have the coarser one, whoever it is
    this.D = null; const all = new THREE.Group(); all.children = sets[0].all; if (!["still", "sight"].includes(this.place.level)) await this.place.warm(all, true).catch(() => {}); // before anybody's silk, where one waits for the other: people who look like people at once matter more. (Their parents aren't touched: the group is only a list)
    for (const s of sets) s.home.add(...s.all); this.place.hall.updateMatrixWorld(true); this.sets = sets; this.D = D;
  }
  /** Somebody, as web/people's makePerson gives them but at once. */
  figure({ wearing = [], build = {}, age = 20, name = "" }) { if (!Far.on) return doll(wearing); const p = new Figure(this, { wearing, build: fillBuild(build, name), name }, age); this.people.add(p); this.waiting.push(p); return p; }
  /** A row of the textures for them; one that had them before, if it's still as it was. */
  seat(p) { let i = this.rows.findIndex((r) => r && !r.who && r.key === p.key); if (i < 0) i = this.rows.findIndex((r) => !r); if (i < 0) i = this.rows.findIndex((r) => !r.who); if (i < 0) { this.grow(this.room + 16); i = this.rows.findIndex((r) => !r); } return i; }
  /** Theirs laid together and put on the card, unless a row has them already. */
  dress(p) {
    const D = this.D, F = ROUND * UP.length * 4; if (p.row === undefined) { const i = this.seat(p), r = this.rows[i]; p.row = i; if (r?.key === p.key) { r.who = p; p.look = r.look; return; } }
    D.H = p.H; const i = p.row; p.look = compose(D, p.is, p.age, this.one, this.forms.image.data.subarray(i * F, (i + 1) * F)); this.rows[i] = { who: p, key: p.key, look: p.look }; this.forms.needsUpdate = true; this.lay(i);
  }
  /** One picture onto the card. By hand, as three.js's way of it asks the card five things each time, and an answer waits for everything it was told before: while a page opens, that's every shader being built. */
  lay(i) { const { COLS, ROWS } = this.D.size, r = this.place.renderer, gl = r.getContext(), S = r.state; this.bind(gl, S); for (const [k, v] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_ALIGNMENT, 4], [gl.UNPACK_ROW_LENGTH, 0], [gl.UNPACK_IMAGE_HEIGHT, 0], [gl.UNPACK_SKIP_PIXELS, 0], [gl.UNPACK_SKIP_ROWS, 0], [gl.UNPACK_SKIP_IMAGES, 0]]) (S.pixelStorei ?? gl.pixelStorei.bind(gl))(k, v); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, COLS, ROWS + RIM, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.one); }
  /** The first n pictures of the room before into this one: by hand too, for the same reason (copyTextureToTexture asks five things). three is told of the framebuffer, and has back what it had. */
  copy(from, n) { const { COLS, ROWS } = this.D.size, r = this.place.renderer, gl = r.getContext(), S = r.state, was = r.properties.get(from).__webglTexture, F = gl.createFramebuffer(); this.bind(gl, S); S.bindFramebuffer(gl.FRAMEBUFFER, F); for (let i = 0; i < n; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, was, 0, i); gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 0, 0, COLS, ROWS + RIM); } r.setRenderTarget(r.getRenderTarget()); gl.deleteFramebuffer(F); }
  bind(gl, S) { S.activeTexture(gl.TEXTURE0); S.bindTexture(gl.TEXTURE_2D_ARRAY, this.place.renderer.properties.get(this.tiles).__webglTexture); }
  /** The smaller sizes, for further off, made of all of them at once. */
  smaller() { const gl = this.place.renderer.getContext(); this.bind(gl, this.place.renderer.state); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); }
  /** Once a frame, when everybody's been told where they are. all: dress whoever's waiting however long it takes, for a picture. */
  tell(eye, all = false) {
    if (!Far.on) return;
    if (!this.D) { this.since ??= performance.now(); if (all || this.failed || performance.now() - this.since > (this.coming ? 6000 : 1500)) for (const p of this.people) p.plain(true); return; } if (this.waiting.length) { this.waiting = this.waiting.filter((p) => this.people.has(p)); if (this.waiting.length > 1 && !all) this.waiting.sort((a, b) => a.at.distanceToSquared(eye) - b.at.distanceToSquared(eye)); const need = this.waiting.filter((p) => p.row === undefined).length, free = this.rows.filter((r) => !r?.who).length; if (need > free) this.grow(Math.ceil((this.room + need - free) / 16) * 16); const t = performance.now(); let n = 0; while (this.waiting.length && (all || !n || performance.now() - t < 5)) { const p = this.waiting.shift(); try { this.dress(p); p.write(); p.plain(false); } catch (e) { console.warn("people: somebody can't be drawn from far off:", e?.message ?? e); p.look = null; p.plain(true); } n++; } this.smaller(); }
    for (const s of this.sets) { let n = 0; for (const p of this.people) if (p.look && p.object.parent === s.home && p.object.visible && p.fade > 0) { if (n >= s.who.array.length) { const more = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 1).setUsage(THREE.DynamicDrawUsage); more.array.set(s.who.array); s.who = more; for (const q of s.all) { q.geometry.setAttribute("aWho", more); delete q.geometry._maxInstanceCount; /* or three draws no more than there was room for at first */ } } s.who.array[n++] = p.row; } s.who.needsUpdate = n > 0; for (const q of s.all) { q.geometry.instanceCount = n; q.visible = n > 0; } }
    this.bones.needsUpdate = true;
  }
}

// Turns as four numbers, worked out in place: this is done for everybody, every frame.
const PARENT = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 0, 12], AT = new Float64Array(BONES * 3), v3 = new Float64Array(3), c4 = new Float64Array(4), n4 = new Float64Array(4), q4 = new Float64Array(4), b4 = new Float64Array(4), bend = (a) => { b4[0] = Math.sin(a / 2); b4[1] = b4[2] = 0; b4[3] = Math.cos(a / 2); return b4; };
function times(o, k, a, i, b, j) { const x = a[i], y = a[i + 1], z = a[i + 2], w = a[i + 3], X = b[j], Y = b[j + 1], Z = b[j + 2], W = b[j + 3]; o[k] = w * X + x * W + y * Z - z * Y; o[k + 1] = w * Y - x * Z + y * W + z * X; o[k + 2] = w * Z + x * Y - y * X + z * W; o[k + 3] = w * W - x * X - y * Y - z * Z; }
function turn(q, i, vx, vy, vz) { const x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3], cx = y * vz - z * vy + w * vx, cy = z * vx - x * vz + w * vy, cz = x * vy - y * vx + w * vz; v3[0] = vx + 2 * (y * cz - z * cy); v3[1] = vy + 2 * (z * cx - x * cz); v3[2] = vz + 2 * (x * cy - y * cx); }

const MIRROR = [0, 1, 2, 3, 7, 8, 9, 4, 5, 6, 12, 13, 10, 11];
/** Acts that far figures do as another one: whatever else is in people/moves/acts.js has to have a clip of its own in far.bin. */
export const AS = { recite: "sing", opera: "perform", lift: "hang", lamp: "offer", ride: "sit" };
class Figure {
  constructor(far, is, age) {
    this.far = far; this.is = is; this.age = age; this.key = JSON.stringify([is, Math.round(age / 6)]); this.stand = true; this.object = new THREE.Group(); this.at = this.object.position; this.fade = 1; this.seed = hash(is.name) >>> 0; const m = measure(is.build, is.name); this.H = m.H; this.k = m.H / 1.7; this.old = oldness(age); this.limb = Math.sqrt(m.f.limb); this.going = 0;
    this.to = new Float32Array(3 + BONES * 4); this.since = 0; this.act = "stand"; this.more = {}; this.heading = 0;
  }
  set({ wearing, age, build }) { let again = false; if (wearing && wearing.join() !== this.is.wearing.join()) { this.is = { ...this.is, wearing }; again = true; } if (build) { this.is = { ...this.is, build: fillBuild(build, this.is.name) }; again = true; } if (age !== undefined) { this.old = oldness(age); if (Math.abs(age - this.age) > 6) { this.age = age; again = true; } } if (again) { this.key = JSON.stringify([this.is, Math.round(this.age / 6)]); if (!this.far.waiting.includes(this)) this.far.waiting.push(this); } }
  /** As a peg, or not: when what they're made from isn't here, or can't make them. */
  plain(on) { if (on && !this.peg) { this.peg = peg(this.is.wearing); this.object.add(this.peg); this.object.updateMatrixWorld(true); this.pose(); } else if (!on && this.peg) { this.peg.removeFromParent(); this.peg.geometry.dispose(); this.peg = null; } }
  pose() { const m = this.peg; m.rotation.y = this.heading; m.scale.y = { sit: 0.74, row: 0.74, kneel: 0.74, round: 0.58 }[this.act] ?? 1; m.visible = this.fade > 0.5; }
  play(act, more = {}) { this.act = act; this.more = more; this.asked = true; }
  /** Whether whoever's flying or swimming is on their way somewhere, by where they'll be: they lie along it then, and otherwise hang there upright. */
  bound({ where, speed }) { if (where) { const a = where(0), b = where(0.3); speed = Math.hypot(b.x - a.x, b.z - a.z) / 0.3; } return speed > (this.on ? 0.3 : 0.6); }
  clip(D) { const a = this.act, C = D.clips; if (this.on && C[a + "On"]) return a + "On"; if (a === "stand" || !C[a] && !C[AS[a]]) return a === "stand" || !AS[a] ? ["stand", "stand2", "stand3"][this.seed % 3] : AS[a]; if (a === "sit" && this.more.seat !== undefined && this.more.seat < 0.3) return "low"; return C[a] ? a : AS[a]; }
  update(t, given) {
    const { position, heading, speed = 0, still = false, every = 0 } = given;
    const D = this.far.D, dt = this.time === undefined ? 0 : clamp(t - this.time, 0, 0.5); this.time = t; this.at.copy(position); this.heading = heading; if (this.peg) this.pose(); if (!D || !this.look) return;
    if (every && !still && !this.asked && !this.was && t >= this.posed && t - this.posed < every) { this.going += this.pace ? (speed / this.pace / this.k) * dt : 0; return this.place(); } this.posed = t; this.on = (this.act === "fly" || this.act === "swim") && this.bound(given); const name = this.clip(D), c = D.clips[name]; this.pace = c.speed;
    if (name !== this.name || this.asked) { if (still) this.was = null; else if (this.name && name !== this.name) { (this.was ??= new Float32Array(this.to.length)).set(this.to); this.since = t; } this.name = name; this.asked = false; this.from = t - (this.more.elapsed ?? 0); }
    this.going += c.speed ? (speed / c.speed / this.k) * dt : 0; const T = this.more.seconds ?? c.seconds, on = t - this.from; let s = c.speed ? this.going : c.once ? (on < 0 ? 0 : (Math.min(on, T) / T) * (c.n - 1.001) / c.fps) : name === "dance" ? t : t + (this.seed % 97); const loop = name === "dance" ? Math.floor(t / c.seconds) % 2 : 0;
    const { long } = D, f = c.frames, round = c.speed || name === "dance", v = round ? ((((s / c.seconds) % 1) + 1) % 1) * c.n : s * c.fps, u = round || c.once ? v : Math.abs(v % (2 * c.n - 2) - (c.n - 1)), i = Math.floor(u) % c.n, j = round ? (i + 1) % c.n : Math.min(i + 1, c.n - 1) /* what doesn't come round by itself goes there and back */, w = u - Math.floor(u), to = this.to;
    for (let q = 0; q < 3; q++) to[q] = lerp(f[i * long + q], f[j * long + q], w) / 100 + (q === 1 ? 0.9 : 0); if (this.act === "swim" && given.water) to[1] += given.water / this.k - 1.2; /* the depth it was gone through in */ for (let b = 0; b < BONES; b++) { const a = i * long + 3 + b * 4, e = j * long + 3 + b * 4; let dot = 0; for (let q = 0; q < 4; q++) dot += f[a + q] * f[e + q]; const g = dot < 0 ? -w : w; let l = 0; for (let q = 0; q < 4; q++) { const x = f[a + q] * (1 - w) + f[e + q] * g; to[3 + b * 4 + q] = x; l += x * x; } l = 1 / Math.sqrt(l || 1); for (let q = 0; q < 4; q++) to[3 + b * 4 + q] *= l; }
    if (loop) { const o = (this.flip ??= new Float32Array(to.length)); o.set(to); to[0] = -o[0]; for (let b = 0; b < BONES; b++) { const a = 3 + MIRROR[b] * 4, e = 3 + b * 4; to[e] = o[a]; to[e + 1] = -o[a + 1]; to[e + 2] = -o[a + 2]; to[e + 3] = o[a + 3]; } }
    const e = this.was ? smooth(0, CHANGE, t - this.since) : 1; if (e < 1) { const o = this.was; for (let q = 0; q < 3; q++) to[q] = lerp(o[q], to[q], e); for (let b = 0; b < BONES; b++) { const a = 3 + b * 4; let dot = 0, l = 0; for (let q = 0; q < 4; q++) dot += o[a + q] * to[a + q]; for (let q = 0; q < 4; q++) { to[a + q] = lerp(dot < 0 ? -o[a + q] : o[a + q], to[a + q], e); l += to[a + q] ** 2; } l = 1 / Math.sqrt(l || 1); for (let q = 0; q < 4; q++) to[a + q] *= l; } } else this.was = null;
    this.write();
  }
  /** Bones into the row that's theirs: each one's turn, and where it takes the middle of the world. */
  write() {
    if (!this.look || this.row === undefined) return; const D = this.far.D, B = this.far.bones.image.data, o = this.row * WIDE * 4, { rest, joints: J } = D, to = this.to, old = this.old; if (!this.name) { to.fill(0); to[1] = rest.pelvis[1]; for (let b = 0; b < BONES; b++) to[6 + b * 4] = 1; }
    const wide = (this.wide = ((this.is.build.bones === "strong" ? D.shStrong : D.sh)[this.is.build.figure] ?? 0.16) - Math.abs(rest.armL[0]));
    if (old > 0.01) { c4.set(to.subarray(11, 15)); times(n4, 0, c4, 0, bend(0.30 * old), 0); c4[0] *= -1; c4[1] *= -1; c4[2] *= -1; times(q4, 0, n4, 0, c4, 0); } // age settles in the upper back, and the head comes up out of it (people/rig.js)
    for (let b = 0; b < BONES; b++) {
      const a = o + b * 8, p = PARENT[b], m = rest[J[b]], arm = b > 3 && b < 10 ? (b < 7 ? wide : -wide) : 0, mx = m[0] + arm; for (let c = 0; c < 4; c++) B[a + c] = to[3 + b * 4 + c]; if (old > 0.01 && b > 1 && b < 10) { times(n4, 0, q4, 0, B, a); if (b === 3) times(n4, 0, n4, 0, bend(-0.22 * old), 0); B.set(n4, a); }
      if (p < 0) { AT[0] = to[0]; AT[1] = to[1] - 0.018 * old; AT[2] = to[2] - 0.02 * old; } else { const n = rest[J[p]], off = p > 3 && p < 10 ? arm : 0; turn(B, o + p * 8, mx - n[0] - off, m[1] - n[1], m[2] - n[2]); for (let c = 0; c < 3; c++) AT[b * 3 + c] = AT[p * 3 + c] + v3[c]; }
      turn(B, a, mx, m[1], m[2]); for (let c = 0; c < 3; c++) B[a + 4 + c] = AT[b * 3 + c] - v3[c];
    }
    // A robe hangs straight from the hips, and goes with the legs as far as they're bent or going somewhere.
    const y = Math.atan2(2 * (to[4] * to[6] + to[3] * to[5]), 1 - 2 * (to[3] ** 2 + to[4] ** 2)), h = o + HUNG * 8, m = rest.pelvis; B[h] = B[h + 2] = 0; B[h + 1] = Math.sin(y / 2); B[h + 3] = Math.cos(y / 2); turn(B, h, m[0], m[1], m[2]); for (let c = 0; c < 3; c++) B[h + 4 + c] = AT[c] - v3[c];
    const bent = (b) => 2 * (to[3 + b * 4] ** 2 + to[5 + b * 4] ** 2), legs = clamp(0.12 + 2.6 * Math.max(bent(10), bent(12)) + bent(0) * 2), L = this.look, w = o + WHERE * 4;
    this.place(); B[w + 4] = this.k; B[w + 5] = this.row; B[w + 7] = legs; B[w + 8] = L.sleeve; B[w + 9] = Math.abs(rest.armL[0]) + wide; B[w + 10] = this.limb; B[w + 11] = this.act === "fly" || this.act === "swim" ? -1 /* the shins trail, and cloth hardly goes with them */ : smooth(0.35, 0.9, Math.max(bent(11), bent(13))); /* kneeling, a robe is tucked in under the shins */ for (let c = 0; c < 3; c++) { B[w + 12 + c] = L.skin[c]; B[w + 16 + c] = L.shoe[c]; } B[w + 15] = L.trousers ? 1 : 0;
  }
  /** Only where they are, between one pose and the next. */
  place() { const B = this.far.bones.image.data, w = (this.row * WIDE + WHERE) * 4; B[w] = this.at.x; B[w + 1] = this.at.y; B[w + 2] = this.at.z; B[w + 3] = this.heading; B[w + 6] = this.fade; }
  /** Where a joint of theirs is, in the numbers of what they stand on: `at("handL")`, as a whole body's rig has it, for what's tied to a wrist or hangs from a hand. Null as a peg. */
  get bones() { return this.look && this.name && this.row !== undefined ? (this.asRig ??= { at: (n) => this.joint(n) }) : null; }
  joint(n) {
    const D = this.far.D, B = this.far.bones.image.data, b = D.joints.indexOf(n), a = this.row * WIDE * 4 + b * 8, m = D.rest[n], arm = b > 3 && b < 10 ? (b < 7 ? this.wide : -this.wide) : 0, c = Math.cos(this.heading), s = Math.sin(this.heading), k = this.k;
    turn(B, a, m[0] + arm, m[1], m[2]); const x = (v3[0] + B[a + 4]) * k, y = (v3[1] + B[a + 5]) * k, z = (v3[2] + B[a + 6]) * k; return [this.at.x + c * x + s * z, this.at.y + y, this.at.z + c * z - s * x];
  }
  headPosition() { return this.at.clone().add(new THREE.Vector3(0, (1.58 + (this.name ? this.to[1] - 0.92 : 0)) * this.k, 0)); }
  dispose() { this.plain(false); this.object.removeFromParent(); this.far.people.delete(this); const r = this.far.rows[this.row]; if (r?.who === this) r.who = null; this.row = undefined; this.look = null; }
}
