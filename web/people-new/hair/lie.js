// What hair lies on: how far out somebody comes before and behind, with everything they have on, looked at in the body that's just been made. So a cape,
// a thick collar or a broad back needs nobody to say how far off it hair must keep. Seen square on: x to their left, y up, in metres at rest.
import { lerp, clamp, smooth } from "../../people/maths.js";
import { B } from "../shape.js";
import { KIND } from "../kinds.js";

const X0 = -0.30, DX = 0.02, COLS = 31, DY = 0.02, ROWS = 36, NONE = -9;
const TRUNK = new Set([B.pelvis, B.spine, B.chest, B.neck, B.clavL, B.clavR]);

/** { back, front, low }: how far behind and before the middle the surface is at each place, or NONE where there's nobody (past the shoulders). */
export function surface(mesh, m) {
  const low = 0.80 * m.k, back = new Float32Array(COLS * ROWS).fill(NONE), front = new Float32Array(COLS * ROWS).fill(NONE), { p, b, w, s } = mesh;
  const trunk = (i) => { if (s[i * 2] >= 64) return false; let most = 0, at = 0, sum = 0; for (let k = 0; k < 4; k++) { const q = w[i * 4 + k]; if (TRUNK.has(b[i * 4 + k])) sum += q; if (q > most) { most = q; at = b[i * 4 + k]; } } return sum > 140 && at !== B.head; };
  for (const list of [mesh.index[0], mesh.sheer[0]]) for (let t = 0; t < list.length; t += 3) {
    const [a, c, d] = [list[t], list[t + 1], list[t + 2]]; if (!trunk(a) || !trunk(c) || !trunk(d)) continue;
    const n = Math.min(6, 1 + Math.ceil(Math.max(Math.abs(p[a * 3] - p[c * 3]), Math.abs(p[a * 3] - p[d * 3]), Math.abs(p[a * 3 + 1] - p[c * 3 + 1]), Math.abs(p[a * 3 + 1] - p[d * 3 + 1])) / (DX * 0.6)));
    for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const f = u / n, g = v / n, h = 1 - f - g, q = (k) => p[a * 3 + k] * h + p[c * 3 + k] * f + p[d * 3 + k] * g, i = Math.round((q(0) - X0) / DX), j = Math.round((q(1) - low) / DY); if (i < 0 || i >= COLS || j < 0 || j >= ROWS) continue; const o = j * COLS + i, z = q(2); if (-z > back[o]) back[o] = -z; if (z > front[o]) front[o] = z; }
  }
  // Below the waist only a net of silk hangs: the hips stand in for it. Then holes are filled, and small hollows, which hair would bridge.
  for (const [T, side] of [[back, "b"], [front, "f"]]) {
    for (let j = 0; j < ROWS; j++) { const y = low + j * DY, g = m.girth(y); if (y > 1.16 * m.k) break; for (let i = 0; i < COLS; i++) { const e = (X0 + i * DX) / (g.w + 0.02); if (Math.abs(e) < 1) T[j * COLS + i] = Math.max(T[j * COLS + i], (g[side] + 0.02) * Math.sqrt(1 - e * e)); } }
    for (let n = 0; n < 2; n++) { const was = T.slice(); for (let j = 1; j < ROWS - 1; j++) for (let i = 1; i < COLS - 1; i++) { const o = j * COLS + i, near = [was[o - 1], was[o + 1], was[o - COLS], was[o + COLS]].filter((z) => z > NONE); if (was[o] <= NONE) { if (near.length > 1) T[o] = near.reduce((x, y) => x + y) / near.length; } else if (near.length === 4) T[o] = Math.max(was[o], (near[0] + near[1]) / 2, (near[2] + near[3]) / 2); } }
  }
  return { back, front, low };
}
/** How far out it is at a place (metres, positive), or NONE. */
export function out(T, low, x, y) {
  const u = clamp((x - X0) / DX, 0, COLS - 1.001), v = clamp((y - low) / DY, 0, ROWS - 1.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, o = j * COLS + i, a = T[o], b = T[o + 1], c = T[o + COLS], d = T[o + COLS + 1];
  if (a <= NONE || b <= NONE || c <= NONE || d <= NONE) return Math.max(a, b, c, d); return lerp(lerp(a, b, s), lerp(c, d, s), t);
}
/** Which of the trunk's bones a height goes with, as cloth on it does (clothes/tailor.js): shares of [pelvis, spine, chest]. */
export function shares(y, k) { const u = smooth(0.98 * k, 1.12 * k, y), v = smooth(1.14 * k, 1.27 * k, y); return [1 - u, u * (1 - v), u * v]; }
/** The same picture of a cloak as it hangs this moment: net its points, C where the chest is, turned by `heading`, y0 its height at rest. Written into T. */
export function overCloak(T, { p, cols, rows }, C, heading, y0, low) {
  T.fill(NONE); const s = Math.sin(heading), c = Math.cos(heading); for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) for (let u = 0; u < 5; u++) for (let v = 0; v < 6; v++) {
    const f = u / 4, g = v / 5, a = (j * cols + i) * 3, b = a + 3, d = a + cols * 3, e = d + 3, q = (k) => (p[a + k] * (1 - f) + p[b + k] * f) * (1 - g) + (p[d + k] * (1 - f) + p[e + k] * f) * g, X = q(0) - C[0], Z = q(2) - C[2], x = c * X - s * Z, z = s * X + c * Z, m = Math.round((x - X0) / DX), n = Math.round((q(1) - C[1] + y0 - low) / DY); if (m < 0 || m >= COLS || n < 0 || n >= ROWS || z > 0.02) continue; const o = n * COLS + m; if (-z > T[o]) T[o] = -z; }
  for (let j = 1; j < ROWS - 1; j++) for (let i = 1; i < COLS - 1; i++) { const o = j * COLS + i; if (T[o] <= NONE) { const near = Math.max(T[o - 1], T[o + 1], T[o - COLS], T[o + COLS]); if (near > NONE) T[o] = near; } }
  return T;
}
export const blank = () => new Float32Array(COLS * ROWS).fill(NONE);
export { NONE };
