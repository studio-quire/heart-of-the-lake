// How high the land is, for the page that draws it (web/place/land.js) and for the lake, which has to know where somebody by air comes down. (Out of web/place/land.js, 25 December 2026. Claude Opus 5.6.)
import { shoreline, PLACES, BRIDGE, TERRACE, FAR_PAVILION, DOME, FACE, FALL, ARBOUR, SLEEPER } from "./shore.js";
import { rng } from "./rng.js";

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const G = (() => { const r = rng(99); return Float32Array.from({ length: 65536 }, r); })();
const val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), g = (a, b) => G[((b & 255) << 8) | (a & 255)]; return mix(mix(g(i, j), g(i + 1, j), u), mix(g(i, j + 1), g(i + 1, j + 1), u), v); };
export const lumps = (x, y, o = 3) => { let v = 0, a = 0.5, w = 0; for (let i = 0; i < o; i++) { v += a * val(x, y); w += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return v / w; };

const TAU = Math.PI * 2, GROUND_PLACES = PLACES.filter(p => ["tree", "willows", "far-pavilion"].includes(p.id));
// Metres from the water's edge: above 0 on land.
export function shoreAt(x, z) {
  const a = Math.atan2(z, x), r = Math.hypot(x, z), k = smooth(3, 12, Math.hypot(x - BRIDGE.line.at(-1)[0], z - BRIDGE.line.at(-1)[1])) * smooth(4, 13, Math.hypot(x - FAR_PAVILION.x + 3, z - FAR_PAVILION.z));
  return (r - shoreline(a)) * 0.94 + ((lumps(x * 0.06, z * 0.06) - 0.5) * 7 + (lumps(x * 0.21 + 7, z * 0.21) - 0.5) * 2.2) * k;
}
// How far this side is hill country (1) rather than the foot of the mountains (0).
export const hills = (x, z) => { const a = (Math.atan2(z, x) + TAU) % TAU; return Math.max(smooth(6.05, 6.28, a), 1 - smooth(2.2, 2.75, a)); };
export function heightAt(x, z) {
  const d = shoreAt(x, z), r = Math.hypot(x, z), H = hills(x, z); let h;
  if (d > 0) {
    h = 0.05 + 0.10 * d * smooth(0, 5, d);
    const roll = lumps(x * 0.021 + 3, z * 0.021 + 8), knoll = lumps(x * 0.055 + 40, z * 0.055);
    h += H * (Math.max(0, roll - 0.36) * 30 * smooth(5, 34, d) + (knoll - 0.4) * 5 * smooth(4, 20, d)) + (1 - H) * (0.05 * d + (knoll - 0.45) * 5 * smooth(3, 16, d));
    h = Math.max(h, 0.05 + 0.03 * d);
  } else h = 0.05 + Math.max(-5.5, 0.10 * d - 0.012 * d * d);
  for (const p of GROUND_PLACES) { const k = 1 - smooth(p.id === "willows" ? 5 : 3.5, 14, Math.hypot(x - p.x, z - p.z)); if (k > 0) h = mix(h, p.y, k * smooth(-2, 3, d)); }
  if (x > 50 && x < 78) h -= 0.30 * (1 - smooth(3.8, 7.5, Math.hypot(x - FAR_PAVILION.x, z - FAR_PAVILION.z)));        // the far pavilion's floor stands two steps out of the ground: at one height they fought, grass and clay in long wedges
  { const k = 1 - smooth(DOME.r, DOME.r + 9, Math.hypot(x - DOME.x, z - DOME.z)); if (k > 0) h = mix(h, DOME.y, k * smooth(-3, 2, d)); }
  { const k = 1 - smooth(27, 40, Math.hypot(x - FACE.court.x, z - FACE.court.z)); if (SLEEPER && k > 0 && d > -2) h = mix(h, Math.min(h, 0.55 + 0.02 * Math.max(0, d)), k); }        // low ground beside the great face's court
  { const k = 1 - smooth(7, 13, Math.hypot(x - ARBOUR.x - Math.cos(ARBOUR.out) * 2, z - ARBOUR.z - Math.sin(ARBOUR.out) * 2)); if (k > 0) h = mix(h, ARBOUR.ground, k * smooth(-0.6, 2.2, d)); }        // level where people sit at the arbour
  // the waterfall's pool, and the runnel that takes it down to the lake
  if (x > 62 && x < 78 && z > -3 && z < 22) { const q = Math.hypot(x - FALL.x, z - FALL.z), into = Math.hypot(Math.max(0, x - FALL.x - 4.6, FALL.x - x), z - FALL.z) /* the hollow too */; h = mix(h, FALL.y - 0.02, 1 - smooth(2.0, 5, into)); h -= 0.45 * (1 - smooth(0.7, FALL.r + 0.1, q)); if (q > FALL.r - 0.2) { let n = 9; const L = FALL.run; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], dx = L[i][0] - ax, dz = L[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); n = Math.min(n, Math.hypot(ax + dx * t - x, az + dz * t - z)); } h -= 0.10 * (1 - smooth(0.15, 0.55, n)); } }
  // a shelf round the terrace, to stand in the water on the open sides
  const a = Math.atan2(z, x), side = smooth(-0.75, -0.45, a) * smooth(2.0, 1.75, a), shelf = (1 - smooth(TERRACE.r + 5.5, TERRACE.r + 13, r)) * side; if (shelf > 0) h = Math.max(h, mix(-5, -0.36 - 0.05 * lumps(x * 0.5, z * 0.5), smooth(0, 1, shelf)));
  // A trough across the middle, beyond the terrace's step, deeper than anybody goes: the rope goes down into it, out of sight (web/place/rope.js).
  if (h < -3 && x > 24 && x < 58) { const [ax, az, bx, bz] = TROUGH, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), t = ((x - ax) * dx + (z - az) * dz) / l, w = Math.abs(((z - az) * dx - (x - ax) * dz) / l); h -= 9.5 * smooth(6.5, 1.5, w) * smooth(0, 5, t) * smooth(l, l - 5, t); }
  return h;
}
/** Its two ends, across the way the rope goes: x, z, x, z. */
export const TROUGH = [44, -6, 34, 30];
