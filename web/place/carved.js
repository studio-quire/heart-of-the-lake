// What guests have carved, in their own words, where they stood: let into boards, clay and paving in gold, as the rings of the hall's floor are; on grass and rock, cut in a flat stone; and at the fragrant
// tree on tags of red wood that hang from its boughs. (Claude Opus 5.6.)
// 
// Where one lies: as near as there's room to where it was carved, a little way out from there, since whoever carved it is standing on the spot. Many were carved in the same few places. It's worked out here and
// nothing of it is kept, so it hangs only on what the lake sends everybody: what was carved first has the first choice, and nothing that's measured by a font counts.
import * as THREE from "three";
import { paint, rng, U } from "./gl.js";
import { floorAt, deckAt, canStand, surfaceAt, ground } from "./floor.js";
import { storeyAt, roofAt } from "./pavilion/ground.js";
import { STAGE } from "./pavilion/plan.js";
import { Letters } from "./letters.js";
import { shaped, TALL, LINE } from "/shared/written.js";
import { BOARDS, TERRACE, FACE, TREE, SLEEPER, WITHIN, within, roomWithin, place as placeOf } from "/shared/shore.js";
import { ABOARD } from "/shared/rising.js";
import { CENTURY } from "/shared/clock.js";
import { within as inTime } from "/people/sure.js";

/** About how high whoever left it stood, where another floor or only the hill is under that one: the gallery, the sleeper's balcony, the pine ledge. Without it, what's left there lies on the ground beneath. Undefined anywhere else, and the lowest floor is looked for. */
export const highOf = t => t.y !== undefined ? t.y + 0.3 /* carved out on open ground, perhaps up on a rock */ : (p => (t.kind !== "lantern" && (p?.up || p?.aloft) ? p.y + 0.3 : undefined))(placeOf(t.place));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LIFT = 0.0025;
export const number = id => parseInt(String(id).replace(/\W/g, ""), 36) % 100003 || 7;
/** Its rows, how large its letters are, and how much room it takes. In a picture, which has no words, it takes the room they would (takes, src/left.js), so that it lies where it does for everybody. */
const shape = (t, on) => t.words ? shaped(t.words, on) : t.takes?.[on] ? (([s, w, h]) => ({ rows: [null], s, w, h }))(t.takes[on]) : on === "tag" ? { rows: [null], s: 0.045, w: 0.11, h: 0.24 } : on === "stone" ? { rows: [null], s: 0.085, w: 0.32, h: 0.18 } : { rows: [null], s: 0.1, w: 0.40, h: 0.22 };

// ---- where there's room ----
// On the round floors it goes round with them, to be read coming in from the edge, which is how most people come and how the page's own views look; anywhere else it's square with the lake, read coming from the middle of it, or whichever way there's room for it.
const ROUNDS = [{ x: STAGE.x, z: STAGE.z, on: (x, z) => x > BOARDS.x0 && x < BOARDS.x1 && Math.abs(z) < BOARDS.z1, keep: [[3.52, 4.28], [7.68, 7.72]] }, { x: 0, z: 0, on: (x, z) => Math.hypot(x, z) < TERRACE.r, keep: [[TERRACE.r - 0.72, 99]] }, { x: FACE.ring.x, z: FACE.ring.z, on: (x, z) => Math.hypot(x - FACE.ring.x, z - FACE.ring.z) < FACE.ring.r + 0.25, up: 0.014 /* the black stone lies on the paving (gate/build.js) */, keep: [[0, 1.24], [3.08, 3.12], [4.72, 5.08], [5.93, 5.97], [6.78, 99]] }], TIGHT = 1.9;
const roundAt = (x, z, hers) => ROUNDS.find((r, i) => (hers ? i < 2 : i === 2) && r.on(x, z));
/** The way across it, how it bends, and points along it. */
function lie(x, z, S, hers, turned) {
  const c = roundAt(x, z, hers), R = c && Math.hypot(x - c.x, z - c.z); let a = c && R > 0.3 ? Math.atan2(z - c.z, x - c.x) : Math.atan2(z, x); if (!c || R <= TIGHT) a = c ? Math.PI /* the hall's back wall */ : Math.round(a / (Math.PI / 2)) * (Math.PI / 2) + turned; const L = { x, z, a, c: c && R > TIGHT ? c : null, R };
  const at = (u, v) => { if (!L.c) return [x - Math.sin(a) * u + Math.cos(a) * v, z + Math.cos(a) * u + Math.sin(a) * v]; const q = a - u / R; return [c.x + Math.cos(q) * (R - v), c.z + Math.sin(q) * (R - v)]; }; L.at = at; /* which way its letters' heads point */ L.up = u => (L.c ? a - u / R + Math.PI : a); const n = Math.max(1, Math.ceil(S.w / Math.max(0.12, S.h))); L.along = Array.from({ length: n + 1 }, (_, i) => at((i / n - 0.5) * Math.max(0, S.w - S.h * 0.5), 0)); L.r = S.h / 2 + 0.07; return L;
}
/** How much room there is between two of them, metres; less than nought if they're on one another. */
const between = (p, q) => { if (Math.abs(p.x - q.x) > 2.6 || Math.abs(p.z - q.z) > 2.6) return 9; let least = 9; for (const [a, b] of p.along) for (const [c, d] of q.along) least = Math.min(least, (a - c) ** 2 + (b - d) ** 2); return Math.sqrt(least) - p.r - q.r; };
// Behind the sleeper's doors one can't stand while they're shut, but what's been carved in there is there all the same.
const inside = (x, z, y) => SLEEPER && y < WITHIN.y + 1 && within(x, z), stands = (x, z, y) => (inside(x, z, y) ? roomWithin(x, z) : canStand(x, z, y));
function level(L, S, y, high, hers) {
  const c = roundAt(L.x, L.z, hers); for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) for (const v of [-0.5, 0.5]) { const [x, z] = L.at(u * (S.w + 0.1), v * (S.h + 0.06)); if (Math.abs(floorAt(x, z, high) - y) > 0.012) return false; if (hers && surfaceAt(x, z, high) === "boards" && y < 2 && (BOARDS.x1 - x < 0.26 || BOARDS.z1 - Math.abs(z) < 0.26 || x - BOARDS.x0 < 0.3)) return false; if (c !== roundAt(x, z, hers)) return false; if (c) { const r = Math.hypot(x - c.x, z - c.z); if (v > 0 /* the end nearer the middle */ && c.keep.some(([a, b]) => r < b && r + S.h + 0.06 > a)) return false; } }
  return L.along.every(([x, z]) => stands(x, z, y));
}
/** Half a stone's length and breadth, for so much writing; and which way is up where it lies. */
const slab = S => [S.w * 0.64 + 0.07, S.h * 0.72 + 0.07], upAt = (x, z, high) => { const e = 0.3, f = (p, q) => floorAt(p, q, high); return V(f(x - e, z) - f(x + e, z), 2 * e, f(x, z - e) - f(x, z + e)).normalize(); };
/** Whether a stone lies well there, the whole of it, corners and edges: on no floor's base nor under one, and with the ground neither over its writing nor falling away from under it. */
function bedded(L, S, y, high) {
  if (!L.along.every(([a, b]) => stands(a, b, y))) return false; const [A, B] = slab(S), n = upAt(L.x, L.z, high), c = Math.cos(L.a), s = Math.sin(L.a);
  for (const u of [-1.08, -0.72, -0.36, 0, 0.36, 0.72, 1.08]) for (const v of [-1.08, -0.6, 0, 0.6, 1.08]) { const dx = -s * u * A + c * v * B, dz = c * u * A + s * v * B, x = L.x + dx, z = L.z + dz; if (deckAt(x, z, high) !== null) return false; const over = floorAt(x, z, high) - (y - (dx * n.x + dz * n.z) / n.y); if (over > 0.035 || over < -0.16) return false; }
  return true;
}
// Chance, the same in every browser: 0 to 1.
const chance = (n, i = 0) => { let h = Math.imul(n + 1, 2654435761) ^ Math.imul(i + 1, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const RINGS = [[0, 1], [0.3, 6], [0.6, 8], [0.9, 10], [1.25, 12], [1.6, 14], [2, 16], [2.5, 18], [3.1, 20]], FURTHER = [[3.8, 22], [4.6, 26], [5.6, 30], [6.8, 34], [8.2, 40]];
/** Where whoever carved it was, on the floor they were on: carved in the air by a ledge or a balcony, it's brought in to it. */
function footing(t, high) { let { x, z } = t; const p = placeOf(t.place); if (high !== undefined && p) for (let i = 0; i < 60 && floorAt(x, z, high) < high - 1.5; i++) { const d = Math.hypot(p.x - x, p.z - z); if (d < 0.2) break; x += (p.x - x) / d * 0.3; z += (p.z - z) / d * 0.3; } return [x, z]; }
/** A place for it, on the ground it was carved on. others: what's there before it. There's always one: smaller, then further off, then where it's in the way of the others least, and at the very last on a stone of its own right on the spot. */
function room(t, hers, high, others) {
  const [tx, tz] = footing(t, high), out = Math.atan2(tz, tx), c = roundAt(tx, tz, hers), o = c ? Math.atan2(tz - c.z, tx - c.x) : Math.round(out / (Math.PI / 2)) * (Math.PI / 2), x0 = tx + Math.cos(o) * 0.5, z0 = tz + Math.sin(o) * 0.5, from = floorAt(tx, tz, high), sizes = {}, own = chance(number(t.id)) * 2 * Math.PI /* each looks round it from a side of its own, or whatever one gives up goes from hand to hand */;
  const fit = (x, z, less) => { const y = floorAt(x, z, high), deck = deckAt(x, z, high); if (y < -0.2 && from > -0.2 || Math.abs(y - from) > 1.1) return null; const on = deck !== null && Math.abs(deck - y) < 0.02 ? "floor" : "stone", S = { ...(sizes[on] ??= shape(t, on)) }; for (const k of ["s", "w", "h"]) S[k] *= less; return { on, y, S }; };
  const lies = (f, x, z, turned) => lie(x, z, f.on === "stone" ? { w: f.S.w * 1.3 + 0.1, h: f.S.h * 1.45 + 0.1 } : f.S, hers, turned), good = (f, L) => (f.on === "floor" ? level(L, f.S, f.y, high, hers) : bedded(L, f.S, f.y, high));
  const seek = (rings, less, most) => { let best = null; for (const [d, n] of rings) for (let i = 0; i < n; i++) { const q = (d ? own : 0) + i / n * 2 * Math.PI, x = x0 + Math.cos(q) * d, z = z0 + Math.sin(q) * d, f = fit(x, z, less); if (!f) continue;
    for (const turned of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const L = lies(f, x, z, turned); if (turned && L.c) break; let free = 9; for (const p of others) if ((free = Math.min(free, between(L, p))) < (best?.free ?? (most ? -99 : 0))) break; if (free < 0 && !most || best && free <= best.free || !good(f, L)) continue; best = { free, lies: { on: f.on, y: f.y, ...f.S, ...L } }; if (!most || free >= 0) return best.lies; } } return best?.lies ?? null; };
  for (const less of [1, 0.8, 0.62]) { const L = seek(RINGS, less); if (L) return L; } const L = seek(FURTHER, 0.62) ?? seek(RINGS, 0.5, true); if (L) return L;
  const S = shape(t, "stone"); for (const k of ["s", "w", "h"]) S[k] *= 0.62; return { on: "stone", y: from, ...S, ...lie(tx, tz, { w: S.w * 1.3 + 0.1, h: S.h * 1.45 + 0.1 }, hers, 0) };
}

// ---- how they're painted ----
// One gold, the same as the rings in the floors. ink: how much of a letter is here; the cut's edge is dark all round it, and that's what makes it out from a red floor; where feet have gone for forty centuries (worn: 1) the gold is thin, and out of a good part of it, and the cut it lay in is still there to read.
const GOLD = /* glsl */`
uniform sampler2D uWords; uniform vec2 uSheet;
vec4 gilt(vec2 u, vec3 P, vec3 N, vec3 U, vec3 W, float worn, float open, float fade, out float cover) {
  vec2 px = u * uSheet, dx = dFdx(px), dy = dFdy(px); float t = sqrt(max(length(dx) * length(dy), 1e-6)), e = clamp(t * .5, .06, .5), a = texture(uWords, u).r, ink = smoothstep(.5 - e, .5 + e, min(1., a * mix(1., 1.35, smoothstep(.8, 3., t))));
  float round_ = max(textureLod(uWords, u, 2.).r, textureLod(uWords, u + vec2(.0, 1.6) / uSheet, 1.).r); cover = max(ink, smoothstep(.02, .55, round_) * .58) * fade; if (cover < .004) return vec4(0);
  #ifndef LOW
  vec2 q = 1.2 / uSheet; float gx = texture(uWords, u + vec2(q.x, 0.)).r - texture(uWords, u - vec2(q.x, 0.)).r, gy = texture(uWords, u + vec2(0., q.y)).r - texture(uWords, u - vec2(0., q.y)).r; N = normalize(N + (U * gx + W * gy) * .55 * smoothstep(3., .6, t));
  #endif
  vec4 n = noise(P.xz * 5.3 + P.y * 9.), m = noise(P.xz * 23. + P.y * 31.); float rub = n.r * .55 + m.g * .45, thin = smoothstep(.30, .66, rub) * worn, lost = smoothstep(.44, .60, rub) * smoothstep(.15, 1., worn) * .62, gold = ink * (1. - lost);
  vec3 c = mix(vec3(.040, .014, .010), mix(mix(vec3(.80, .43, .105), vec3(.98, .60, .17), uNight), vec3(.52, .23, .07), thin * .8) * (.86 + .28 * m.r), gold), V = normalize(cameraPosition - P); float sun = sunAt(P, N) * mix(1., cloudShade(P.xz), step(.8, open)); vec3 l = lit(c, P, N, 0., open, sun); if (open < .8) l += c * (uLampC * uLampOn * .30 + (uShade * .55 + uSunC * vec3(.105, .095, .08) + uGlow * .06) * .8);
  vec3 R = reflect(-V, normalize(N + vec3(m.b - .5, 0., m.a - .5) * .16)); float s = max(0., dot(R, uSun)), F = gold * (1. - .7 * thin); l += c * F * (bareSky(vec3(R.x, max(R.y, .05), R.z)) * .85 * open + uSunC * sun * (pow(s, 30.) * 1.6 + pow(s, 5.) * .16)) + F * c * (uNight * vec3(.05, .055, .08) + uLampC * uLampOn * .40);
  #ifndef LOW
  for (int i = 0; i < 14; i++) { vec4 L = uLamps[i]; if (L.w == 0.) continue; vec3 d = L.xyz - P; float k = dot(d, d); if (k > L.w * L.w) continue; l += c * F * uLampC * uLampOn * pow(max(0., dot(R, d) / sqrt(k)), 14.) * (1. - k / (L.w * L.w)) * 1.1; }
  #endif
  return vec4(l, ink); }
`;
const letteredPaint = words => paint({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { uWords: { value: words.texture }, uSheet: { value: new THREE.Vector2(...words.size) }, uFar: words.far },
  vertex: /* glsl */`in vec3 aU; in vec2 aHow; out vec3 vP, vN, vU3; out vec2 vU, vH; void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; vN = mat3(modelMatrix) * normal; vU3 = mat3(modelMatrix) * aU; vU = uv; vH = aHow; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: GOLD + /* glsl */`in vec3 vP, vN, vU3; in vec2 vU, vH; uniform float uFar;
    void main() { float D = distance(vP, cameraPosition), fade = smoothstep(uFar, uFar * .62, D); if (vH.y > .9) fade *= 1. - .85 * smoothstep(.15, .6, uSnow); if (fade <= 0.) discard; vec3 N = normalize(vN), U = normalize(vU3); float cover; vec4 c = gilt(vU, vP, N, U, cross(N, U), vH.x, vH.y, fade, cover); if (cover < .004) discard; o = vec4(airOver(c.rgb, vP, cameraPosition), cover); }` });
// A tag, its cord and its tail of silk: they swing from the bough, and turn a little one way and the other. aHang: where from; aSway: its own number, how loose this point is, how it faces, and what it is (0 wood, 1 silk or cord, 2 letters).
const tagPaint = words => paint({ transparent: true, side: THREE.DoubleSide, uniforms: { uWords: { value: words.texture }, uSheet: { value: new THREE.Vector2(...words.size) }, uFar: words.far },
  vertex: /* glsl */`in vec3 aHang, aCol; in vec4 aSway; out vec3 vP, vN, vU3, vC; out vec2 vU; flat out float vK;
    void main() { float id = aSway.x, w = uWind.z, t = uTime; float turn = aSway.z + (.30 + .35 * w) * sin(t * (.45 + .3 * h1(id)) + id) + .12 * sin(t * 1.7 + id * 3.), lean = (.02 + .12 * w) * (1. + .8 * sin(t * 1.25 + id * 1.7 + dot(aHang.xz, uWind.xy) * .6)); vec3 p = position, n = normal, u = vec3(1., 0., 0.);
      if (aSway.y > 0.) { p.z += aSway.y * aSway.y * .10 * (.35 + 1.6 * w) * sin(t * 2.6 + id + aSway.y * 3.); p.x += aSway.y * aSway.y * .05 * sin(t * 1.9 + id * 2. + aSway.y * 2.); }
      float c = cos(turn), s = sin(turn); mat3 R = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vec3 q = R * p; n = R * n; u = R * u; q.xz += uWind.xy * -q.y * lean; vP = aHang + q; vN = n; vU3 = u; vU = uv; vC = aCol; vK = aSway.w; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }`,
  fragment: GOLD + /* glsl */`in vec3 vP, vN, vU3, vC; in vec2 vU; flat in float vK; uniform float uFar;
    void main() { vec3 N = normalize(vN), V = normalize(cameraPosition - vP); if (vK > 1.5) { float cover; if (dot(N, V) < 0.) discard; float D = distance(vP, cameraPosition), fade = smoothstep(uFar, uFar * .7, D); if (fade <= 0.) discard; vec4 c = gilt(vU, vP, N, normalize(vU3), vec3(0., 1., 0.), vC.x, 1., fade, cover); if (cover < .02) discard; o = vec4(airOver(c.rgb, vP, cameraPosition), cover); return; }
      if (dot(N, V) < 0.) N = -N; float g = noise(vec2(vU.x * 90., vU.y * 5.)).r; vec3 c = vC * (vK < .5 ? .72 + .5 * g : .9 + .2 * g); float s = sunAt(vP + N * .02, N); vec3 l = lit(c, vP, N, vK < .5 ? 0. : .8, .9, s); if (vK < .5) l += (bareSky(reflect(-V, N) * vec3(1., .6, 1.) + vec3(0., .1, 0.)) * .035 + uSunC * s * pow(max(0., dot(reflect(-V, N), uSun)), 24.) * .25); o = vec4(airOver(l, vP, cameraPosition), 1); }` });

// What's there instead of words, in photographs, which are kept longer than words may be: a spray of blossom, in the same gold. (g, a letter's height in pixels) => how wide it is.
const spray = kind => (g, P) => {
  const W = P * 2.7, r = rng(90 + kind), flower = (x, y, s, a) => { for (let i = 0; i < 5; i++) { const q = a + i * 1.2566; g.beginPath(); g.ellipse(x + Math.cos(q) * s * 0.62, y + Math.sin(q) * s * 0.62, s * 0.52, s * 0.42, q, 0, 7); g.fill(); } g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(x, y, s * 0.24, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(x, y, s * 0.11, 0, 7); g.fill(); }; g.lineCap = "round"; g.translate(W / 2, 0);
  const s = kind % 2 ? -1 : 1; g.scale(s, 1); g.lineWidth = P * 0.055; g.beginPath(); g.moveTo(-1.2 * P, 0.34 * P); g.bezierCurveTo(-0.5 * P, 0.30 * P, 0.1 * P, 0.1 * P, 1.18 * P, -0.30 * P); g.stroke(); g.lineWidth = P * 0.04; for (const [x, y, a, b] of [[-0.55, 0.25, -0.35, -0.18], [0.45, -0.02, 0.62, 0.34]]) { g.beginPath(); g.moveTo(x * P, y * P); g.quadraticCurveTo((x + 0.02) * P, (y + b) / 2 * P, a * P, b * P); g.stroke(); }
  flower(0.02 * P, 0.03 * P, P * (0.30 + 0.05 * (kind >> 1)), r() * 6); flower(-0.36 * P, -0.24 * P, P * 0.19, r() * 6); flower(0.72 * P, 0.30 * P, P * 0.21, r() * 6); for (const [x, y, q] of [[1.18, -0.32, 0.085], [-0.92, 0.18, 0.07], [0.86, -0.36, 0.06]]) { g.beginPath(); g.arc(x * P, y * P, q * P, 0, 7); g.fill(); } return W;
}, SPRAYS = [0, 1, 2, 3].map(spray);

const agedBy = (t, now) => clamp((now - t.t) / (CENTURY * 40), 0.05, 1);

class Net { // points, however many attributes they have, and the mesh of them
  constructor(home, material, sizes) { this.m = new THREE.Mesh(new THREE.BufferGeometry(), material); this.m.visible = false; this.sizes = sizes; home.add(this.m); this.begin(); }
  begin() { this.a = Object.fromEntries(Object.keys(this.sizes).map(k => [k, []])); this.i = []; }
  get n() { return this.a.position.length / 3; }
  end() { const g = new THREE.BufferGeometry(); for (const k in this.a) g.setAttribute(k, new THREE.Float32BufferAttribute(this.a[k], this.sizes[k])); g.setIndex(this.i); this.m.geometry.dispose(); this.m.geometry = g; if (this.ball) g.boundingSphere = this.ball; this.m.visible = this.i.length > 0; this.begin(); return g; }
}

export class Carved {
  /** lake, hall: the groups for what lies on each ground; stone: what the stones are painted with (built.js). */
  constructor(place, lake, hall, stone) {
    this.place = place; this.homes = { lake, hall }; this.items = new Map(); this.waiting = new Set(); this.hides = () => false; this.boughs = null; this.stones = false; this.changed = true; this.eye = V(0, -99, 0); this.next = 0;
    const small = place.level === "low", still = ["still", "sight"].includes(place.level), L = (this.letters = new Letters(place.renderer, small ? { size: [2048, 1536], px: 26, frugal: true } : { size: [2048, 2048], px: 36 })); L.far = { value: small ? 12 : still ? 20 : 17 }; this.most = L.far.value;
    const ink = letteredPaint(L), sizes = { position: 3, normal: 3, uv: 2, aU: 3, aHow: 2 }; this.nets = Object.fromEntries(Object.entries(this.homes).map(([k, home]) => { const n = new Net(home, ink, sizes); n.m.layers.set(1); n.m.renderOrder = -2; n.m.name = "carved"; return [k, n]; }));
    this.slabs = new Net(lake, stone, { position: 3, uv: 2, aCol: 3, aM: 2 }); this.slabs.m.castShadow = true; this.slabs.m.customDepthMaterial = stone.shadow;
  }
  /** What the tags are drawn with, made with the tree and not before: nothing of them is seen from the hall. */
  tagged() { const tag = tagPaint(this.letters), n = (this.tags = new Net(this.homes.lake, tag, { position: 3, normal: 3, uv: 2, aHang: 3, aCol: 3, aSway: 4 })); n.ball = new THREE.Sphere(V(TREE.x, TREE.y + 2.5, TREE.z), 8); Object.assign(n.m, { castShadow: true, customDepthMaterial: tag.shadow, renderOrder: -3 }); n.m.layers.set(1); n.m.layers.enable(3); return n.m; }
  put(t) {
    const g = new THREE.Object3D(), hers = ABOARD.has(t.place) && Math.hypot(t.x, t.z) < TERRACE.r + 1.6; const x = { t, g, hers, high: highOf(t) }; g.userData.t = t; g.position.set(t.x, ground.as(hers ? "hall" : "lake", () => floorAt(t.x, t.z, x.high)), t.z); (hers ? this.homes.hall : this.homes.lake).add(g); this.items.set(t.id, x); this.waiting.add(x); this.changed = true; return g;
  }
  again(t) { const x = this.items.get(t.id); if (!x || (x.t.words ?? null) === (t.words ?? null)) return; this.forget(x); x.t = x.g.userData.t = t; x.lies = null; this.waiting.add(x); this.changed = true; }
  drop(id) { const x = this.items.get(id); if (!x) return; this.forget(x); x.g.removeFromParent(); this.items.delete(id); this.waiting.delete(x); this.changed = true; if (x.lies?.on === "stone") this.stones = false; }
  forget(x) { for (const k of x.keys ?? []) this.letters.drop(k); x.keys = []; }
  /** The tree's boughs, once it's grown: [x, y, z], points a cord could be tied to. Of those it keeps some that are far enough from one another for any two tags, so that where one hangs asks only whether anybody has that twig. */
  hang(boughs) { const APART = 0.28, twigs = []; for (const i of boughs.map((_, i) => i).sort((a, b) => chance(a) - chance(b))) { const p = boughs[i]; if (twigs.every(q => Math.hypot(p[0] - q[0], p[2] - q[2]) > APART)) twigs.push(p); } boughs = twigs; this.boughs = boughs; for (const x of this.items.values()) if (!x.lies) this.waiting.add(x); this.changed = true; }
  // Whatever's come since has its place found for it: what the lake sends to everybody before what it sends to one, and the oldest first.
  // It may take a few pictures (ms: how long there is); whoever draws only one has it all at once.
  settle(ms = Infinity) {
    if (!this.waiting.size) return; const t0 = performance.now(); const by = {}; for (const x of [...this.items.values()].sort((a, b) => b.t.t - a.t.t)) x.rank = (by[x.t.place] = (by[x.t.place] ?? 0) + 1) > (x.t.place === "tree" ? 60 : 24) ? 1 : 0;
    const list = [...this.waiting].sort((a, b) => a.rank - b.rank || a.t.t - b.t.t || (a.t.id < b.t.id ? -1 : 1)); this.waiting.clear();
    for (const x of list) { if (performance.now() - t0 > ms) { this.waiting.add(x); continue; } const { t, g } = x, tree = !x.hers && Math.hypot(t.x - TREE.x, t.z - TREE.z) < 7.5; if (tree && !this.boughs) { x.lies = null; continue; } x.lies = tree && this.bough(x) || ground.as(x.hers ? "hall" : "lake", () => room(t, x.hers, x.high, [...this.items.values()].filter(o => o !== x && o.lies && o.hers === x.hers && o.lies.on !== "tag").map(o => o.lies))); const L = x.lies; if (L.on === "floor") L.lift = roundAt(L.x, L.z, x.hers)?.up ?? 0; g.position.set(L.x, L.y, L.z); g.userData.hung = L.on === "tag"; g.userData.along = L.on === "tag" ? [[L.x, L.z]] : L.along; if (L.on === "stone") this.stones = false; else if (L.on === "floor") L.open = this.covered(L, x.hers) || inside(L.x, L.z, L.y) ? 0.42 : 1; }
  }
  /** Whether a ray, in the numbers of whoever's looking, falls on the writing itself: {p, d: how far from its middle, 1 at its edge}, or null. Nothing round it counts, or a tap on the floor, to walk there, would keep opening one. */
  pressed(id, ray) {
    const x = this.items.get(id), L = x?.lies, P = this.place; if (!L || P.apart && x.hers !== (P.side === "hall")) return null; if (L.on === "tag") { const p = V(L.x, L.y, L.z), far = p.distanceTo(ray.origin), d = ray.distanceToPoint(p) / (0.16 + far * 0.008); return d < 1 ? { p, d } : null; }
    const o = ray.origin, way = ray.direction, k = (L.y + (L.on === "stone" ? 0.05 : 0) - o.y) / way.y; if (!(k > 0)) return null; const p = o.clone().addScaledVector(way, k), slack = 0.02 + k * 0.006, dx = p.x - L.x, dz = p.z - L.z; if (dx * dx + dz * dz > 6) return null;
    let u = -Math.sin(L.a) * dx + Math.cos(L.a) * dz, v = Math.cos(L.a) * dx + Math.sin(L.a) * dz; if (L.c) { const q = L.a - Math.atan2(p.z - L.c.z, p.x - L.c.x); u = Math.atan2(Math.sin(q), Math.cos(q)) * L.R; v = L.R - Math.hypot(p.x - L.c.x, p.z - L.c.z); }
    const d = Math.max(Math.abs(u) / (L.w / 2 + slack), Math.abs(v) / (L.h / 2 + slack)); return d < 1 ? { p, d } : null;
  }
  /** Where flowers lie that were left here: off anybody's words, if there's room near by. */
  beside(t, hers) { const near = [...this.items.values()].filter(x => x.hers === hers && x.lies && x.lies.on !== "tag" && Math.hypot(x.lies.x - t.x, x.lies.z - t.z) < 4), high = highOf(t), f = (x, z) => ground.as(hers ? "hall" : "lake", () => (stands(x, z, floorAt(x, z, high)) ? floorAt(x, z, high) : -99)), y = f(t.x, t.z), n = number(t.id); for (let i = 0; i < 40; i++) { const d = i ? 0.25 + 0.16 * Math.floor((i - 1) / 8) : 0, a = (i + n) * 0.785 + Math.floor(i / 8) * 0.4, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; if ((i === 0 || Math.abs(f(x, z) - y) < 0.05) && near.every(o => o.lies.along.every(([p, q]) => Math.hypot(p - x, q - z) > o.lies.r + 0.16))) return [x, z]; } return [t.x, t.z]; }
  covered(L, hers) { return ground.as(hers ? "hall" : "lake", () => storeyAt(L.x, L.y, L.z) > 0 || (roofAt(L.x, L.z) ?? -9) > L.y + 1); }
  bough(x) {
    const { t } = x, S = shape(t, "tag"), up = [...this.items.values()].filter(o => o !== x && o.lies?.on === "tag").map(o => o.lies), n = number(t.id), bent = TREE.y + 2.4; let best = null, low_ = n % 6 === 0 && S.h < 0.36 /* one of the few by the bent bough */;
    const had = new Set(up.map(o => o.twig)), pick = down => this.boughs.forEach(([bx, by, bz], i) => { if (by < bent !== down || had.has(i)) return; const d = Math.hypot(bx - t.x, bz - t.z) + 3 * chance(n, i) /* a twig of its own, not the nearest: with everybody after the same one, a tag that went had a third of the tree changing places */; if (!best || d < best.d) best = { d, i, at: [bx, by, bz] }; }); if (low_) pick(true); if (!best || best.d > 6) { best = null; low_ = false; pick(false); } if (!best) return null;
    const [bx, by, bz] = best.at, soil = floorAt(bx, bz, undefined), low = soil + 1.98 + 0.27 /* over people's heads, tail and all */, r = n % 13 / 13, top = low_ ? by - 0.28 - r * 0.12 : Math.min(by - 0.10, low + S.h + (n % 5 < 2 ? 0.75 + r * 0.9 /* up among the leaves */ : r * 0.8)); return { ...S, on: "tag", twig: best.i, x: bx, z: bz, y: top - S.h / 2, top, by, r: 0, along: [[bx, bz]], turn: Math.atan2(t.x - bx, t.z - bz) + ((n % 11) / 11 - 0.5) * 1.2 };
  }
  /** Before every picture: which of them can be made out from here, and their letters. eye: in the lake's own numbers. whole: all of it now, for a picture that waits for nothing. */
  look(eye, seconds, whole = false) {
    for (const w of this.letters.late) for (const x of this.items.values()) if (x.t.words === w) this.forget(x); this.letters.late.clear();
    if (this.waiting.size) { this.settle(whole ? Infinity : 4); if (!this.waiting.size) this.place.left.tidy(); } if (this.waiting.size) return; if (!this.stones) this.lay(); const L = this.letters, wrote = this.place.building ? false : L.write(); if (!whole && !this.changed && (!wrote || L.wants.length) /* all that's coming at once, and not a few letters at a time */ && seconds < this.next && seconds > this.next - 2 && this.eye.distanceToSquared(eye) < 0.5) return; this.next = seconds + 0.4; this.eye.copy(eye);
    const p = V(); if (whole) L.far.value = this.most; for (let round = 0; ; round++) { const far = L.far.value + 1, last = !whole || round > 30;
      const near = []; for (const x of this.items.values()) { if (!x.lies) continue; const d = p.copy(x.g.position).applyMatrix4(x.g.parent.matrixWorld).distanceTo(eye) - x.lies.w / 2; if (d < far) near.push([d, x]); } near.sort((a, b) => a[0] - b[0]); let sum = "", shown = []; const kept = new Set();
      for (const [, x] of near) { const f = x.t.words && !this.hides(x.t) ? L.ready(x.t.words) : null, words = f && (!f.done || f.can), rows = words ? x.lies.rows.map((r, i) => { const k = `${x.t.id} ${i}`; kept.add(k); (x.keys ??= []).includes(k) || x.keys.push(k); return L.at(k, r, x.lies.down ? "down" : null, x.t.words); }) : [L.at(`spray ${number(x.t.id) % 4}`, null, SPRAYS[number(x.t.id) % 4])]; if (rows.some(r => !r)) continue; shown.push([x, rows, !words]); sum += x.t.id + (words ? "w" : "s") + rows.map(r => r[0]).join(); }
      if (L.full) { L.full = false; let some = 0; for (const x of this.items.values()) for (const k of [...x.keys ?? []]) if (!kept.has(k)) { L.drop(k); x.keys.splice(x.keys.indexOf(k), 1); some++; } if (!some) { L.far.value *= 0.9; const [, x] = near.at(-1) ?? []; if (x) this.forget(x); } L.wants.length = 0; if (!last) continue; /* there's room now, or it's to be made: a picture drawn once would go without them, and have tags in it with nothing on them */ }
      else if (!whole && L.far.value < this.most && L.used(kept) < 0.6) L.far.value = Math.min(this.most, L.far.value * 1.06); /* room again: a little further each time */
      if (this.changed || sum !== this.sum) { this.sum = sum; this.changed = false; this.write(shown); } if (last || !L.wants.length || !L.write(true) && !L.full) break;
    }
  }
  /** What it's written in, fetched, or as much of it as comes in three seconds: for a picture that's drawn once. p: only what's about there, {x, z}. */
  async lettered(p) { await inTime(Promise.all([...this.items.values()].filter(x => x.t.words && !(p && Math.hypot(x.t.x - p.x, x.t.z - p.z) > 24)).map(x => this.letters.ready(x.t.words).all)), 3); }
  write(shown) {
    const now = this.place.now ?? 0; for (const [x, rows, bare] of shown) { const S = x.lies; if (S.on !== "tag") this.inlay(this.nets[x.hers ? "hall" : "lake"], S, rows, bare, agedBy(x.t, now)); }
    for (const n of Object.values(this.nets)) n.end(); if (!this.boughs) return; const on = new Map(shown.map(q => [q[0], q])); for (const x of this.items.values()) if (x.lies?.on === "tag") this.tag(x, on.get(x)); this.tags.end();
  }
  inlay(net, S, rows, bare, worn) {
    const { a, i } = net, s = bare ? clamp(Math.min((S.h + 0.08) / 1.6, (S.w + 0.1) / 2.7), 0.07, S.on === "stone" ? 0.12 : 0.15) : S.s, line = s * LINE * TALL, n = V(...(S.n ?? [0, 1, 0])), up = S.on === "stone" ? 0.004 : LIFT; rows.forEach((r, k) => {
      const w = Math.min(r[4] * s, S.w * 1.12), h = s * 1.44 * TALL, v = ((rows.length - 1) / 2 - k) * line, bits = S.c ? Math.max(1, Math.ceil(w / 0.22)) : 1; for (let q = 0; q <= bits; q++) { const u = (q / bits - 0.5) * w, b = net.n; for (const e of [-0.5, 0.5]) { const [x, z] = S.at(u, v + e * h), A = S.up(u); a.position.push(x, S.y + up + (S.lift ?? 0) - ((x - S.x) * n.x + (z - S.z) * n.z) / n.y, z); a.normal.push(n.x, n.y, n.z); a.aU.push(-Math.sin(A), 0, Math.cos(A)); a.uv.push(r[0] + (r[2] - r[0]) * q / bits, e < 0 ? r[1] : r[3]); a.aHow.push(worn, S.open ?? 1); } if (q < bits) i.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
    });
  }
  tag(x, seen) {
    const net = this.tags, { a, i } = net, S = x.lies, n = number(x.t.id), id = n % 997 * 0.37, hang = [S.x, S.by, S.z], y1 = S.top - S.by, y0 = y1 - S.h, w = S.w / 2, d = 0.005, c = Math.min(0.022, w * 0.4), red = [[.36, .035, .022], [.42, .055, .03], [.30, .028, .022]][n % 3];
    const quad = (P, N, col, how, uv = P.map(p => [p[0], p[1]]), loose = [0, 0, 0, 0]) => { const b = net.n; P.forEach((p, k) => { a.position.push(...p); a.normal.push(...N); a.uv.push(...uv[k]); a.aHang.push(...hang); a.aCol.push(...col); a.aSway.push(id, loose[k], S.turn, how); }); i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (const f of [1, -1]) { quad([[-w + c, y0, f * d], [w - c, y0, f * d], [w - c, y1, f * d], [-w + c, y1, f * d]], [0, 0, f], red, 0); for (const s of [-1, 1]) quad([[s * (w - c), y0, f * d], [s * w, y0 + c, f * d], [s * w, y1 - c, f * d], [s * (w - c), y1, f * d]], [0, 0, f], red, 0); }
    const rim = [[-w + c, y0], [w - c, y0], [w, y0 + c], [w, y1 - c], [w - c, y1], [-w + c, y1], [-w, y1 - c], [-w, y0 + c]]; rim.forEach((p, k) => { const q = rim[(k + 1) % 8], N = [q[1] - p[1], p[0] - q[0], 0], l = Math.hypot(...N); quad([[...p, -d], [...q, -d], [...q, d], [...p, d]], N.map(v => v / l), [.62, .33, .10], 0); });
    for (const [ax, az] of [[0.0022, 0], [0, 0.0022]]) quad([[-ax, y1 - 0.004, -az], [ax, y1 - 0.004, az], [ax, 0.03, az], [-ax, 0.03, -az]], [az ? 1 : 0, 0, ax ? 1 : 0], [.45, .03, .02], 1);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const L = 0.25 + (n % 5) * 0.012, e = q => [s * (0.004 + 0.012 * q), y0 - L * q, s * 0.004], p = e(k / 5), q = e((k + 1) / 5), h = 0.009; quad([[p[0] - h, p[1], p[2]], [p[0] + h, p[1], p[2]], [q[0] + h, q[1], q[2]], [q[0] - h, q[1], q[2]]], [0, 0, 1], [.58, .035, .03], 1, undefined, [k / 5, k / 5, (k + 1) / 5, (k + 1) / 5]); }
    if (!seen) return; const old = [agedBy(x.t, this.place.now ?? 0) * 0.45, 0, 0] /* no feet up there, only weather */, [, rows, bare] = seen, s = bare ? Math.min(0.05, (S.w - 0.02) / 2.7) : S.s, my = (y0 + y1) / 2; rows.forEach((r, k) => {
      const long = Math.min(r[4] * s, S.down && !bare ? S.h - 0.03 : S.w - 0.012) / 2, h = s * 1.44 / 2; for (const f of [1, -1]) { if (S.down && !bare) { const X = f * ((rows.length - 1) / 2 - k) * s * 1.25; quad([[X - f * h, my + long, f * (d + .0015)], [X - f * h, my - long, f * (d + .0015)], [X + f * h, my - long, f * (d + .0015)], [X + f * h, my + long, f * (d + .0015)]], [0, 0, f], old, 2, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); }
        else { const Y = my + ((rows.length - 1) / 2 - k) * s * LINE; quad([[-f * long, Y - h, f * (d + .0015)], [f * long, Y - h, f * (d + .0015)], [f * long, Y + h, f * (d + .0015)], [-f * long, Y + h, f * (d + .0015)]], [0, 0, f], old, 2, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); } } });
  }
  // The stones: worn flat by water, no two alike, sunk a little where they lie and with its slope.
  lay() {
    this.stones = true; const net = this.slabs, { a, i } = net; for (const x of this.items.values()) { const S = x.lies; if (S?.on !== "stone") continue; const r = rng(number(x.t.id) + 3), n = upAt(S.x, S.z, x.high), [A, B] = slab(S), H = 0.045 + 0.02 * r(), N = 26, ph = [r() * 6, r() * 6, r() * 6], tone = 0.85 + 0.3 * r(), b0 = net.n; S.n = n.toArray(); S.lift = H;
      const rings = [[1.02, -0.09], [1.07, H * 0.35], [1.03, H * 0.8], [0.93, H], [0, H]]; rings.forEach(([k, y], j) => { for (let q = 0; q < N; q++) { const w = q / N * 6.2832, c = Math.cos(w), s = Math.sin(w), R = (Math.abs(c) ** 2.5 + Math.abs(s) ** 2.5) ** (-1 / 2.5) * (1 + 0.05 * Math.sin(w * 2 + ph[0]) + 0.035 * Math.sin(w * 3 + ph[1]) + 0.018 * Math.sin(w * 7 + ph[2])) * k, u = c * A * R, v = s * B * R, px = S.x - Math.sin(S.a) * u + Math.cos(S.a) * v, pz = S.z + Math.cos(S.a) * u + Math.sin(S.a) * v; a.position.push(px, S.y + y - ((px - S.x) * n.x + (pz - S.z) * n.z) / n.y, pz); a.uv.push(u + y * 0.8 + ph[0], v + y * 0.8 + ph[1]); a.aCol.push(.235 * tone, .245 * tone, .275 * tone); a.aM.push(2, 1); if (j && q < N) { const p = b0 + (j - 1) * N, o = b0 + j * N, z = (q + 1) % N; i.push(p + q, p + z, o + q, p + z, o + z, o + q); } } }); }
    net.end().computeVertexNormals(); this.changed = true;
  }
}
