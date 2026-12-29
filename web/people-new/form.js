// The shape clothes are cut to: how far out somebody comes at each height and angle, from their body's measures and, at the neck, from the skin
// they really have (a heavy throat, a long one). at(y, a, out) is a point `out` metres off it, a from the front toward their left.
import { lerp, smooth, clamp, TAU } from "../people/maths.js";
import { unit, cross, sub, mad } from "../people/vec.js";

const ROWS = 64, COLS = 72;
export function form(mesh, m, head) {
  const k = m.k, low = 0.92 * k, high = 1.52 * k, step = (high - low) / (ROWS - 1), mid = (y) => -0.034 * k * smooth(1.18 * k, 1.36 * k, y), R = new Float32Array(ROWS * COLS), wrap = (i) => ((i % COLS) + COLS) % COLS;
  for (let r = 0; r < ROWS; r++) { // the body, as radii round one line
    const y = low + r * step, z = mid(y), pts = []; for (let i = 0; i <= 200; i++) { const p = m.body(y, (i / 200) * Math.PI, 0); pts.push([Math.atan2(p[0], p[2] - z), Math.hypot(p[0], p[2] - z)]); }
    let j = 0; for (let c = 0; c <= COLS / 2; c++) { const a = (c / COLS) * TAU; while (j < 199 && pts[j + 1][0] < a) j++; const t = clamp((a - pts[j][0]) / Math.max(1e-6, pts[j + 1][0] - pts[j][0])), q = lerp(pts[j][1], pts[j + 1][1], t); R[r * COLS + c] = q; R[r * COLS + wrap(-c)] = q; }
  }
  // the throat and shoulders as they are: every small triangle of the skin that goes more with neck and chest than with the head
  const skin = new Float32Array(ROWS * COLS), [start, count] = head.levels[0], P = mesh.p, N = 5;
  for (let i = start; i < start + count; i += 3) {
    const t = [0, 1, 2].map((q) => head.index[i + q]); if (t.some((q) => head.more[q * 3 + 2] !== 0 || head.more[q * 3] > 190)) continue; const [a, b, c] = t.map((q) => (m.first + q) * 3); if (Math.max(P[a + 1], P[b + 1], P[c + 1]) < 1.34 * k) continue;
    for (let u = 0; u <= N; u++) for (let v = 0; v <= N - u; v++) { const w = N - u - v, q = [0, 1, 2].map((o) => (P[a + o] * u + P[b + o] * v + P[c + o] * w) / N), z = q[2] - mid(q[1]), r = Math.round((q[1] - low) / step), s = wrap(Math.round((Math.atan2(q[0], z) / TAU) * COLS)); if (r >= 0 && r < ROWS) skin[r * COLS + s] = Math.max(skin[r * COLS + s], Math.hypot(q[0], z)); }
  }
  for (let pass = 0; pass < 6; pass++) { const was = skin.slice(); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) if (!was[r * COLS + c]) { let s = 0, n = 0; for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const q = was[(r + i) * COLS + wrap(c + j)]; if (q) { s += q; n++; } } if (n > 1) skin[r * COLS + c] = s / n; } }
  for (let r = 0; r < ROWS; r++) { const y = (low + r * step) / k, w = smooth(1.36, 1.40, y); for (let c = 0; c < COLS; c++) { const o = r * COLS + c; if (skin[o]) R[o] = lerp(Math.max(R[o], skin[o] * (y > 1.34 ? 1 : 0)), skin[o], w); } }
  for (let pass = 0; pass < 4; pass++) { const was = R.slice(); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) R[r * COLS + c] = was[r * COLS + c] * 0.4 + (was[r * COLS + wrap(c + 1)] + was[r * COLS + wrap(c - 1)] + was[(r + 1) * COLS + c] + was[(r - 1) * COLS + c]) * 0.15; }
  const radius = (y, a) => { const v = clamp((y - low) / step, 0, ROWS - 1.001), r = Math.floor(v), t = v - r, u = (a / TAU) * COLS, c = Math.floor(u), s = u - c, q = (i, j) => R[(r + i) * COLS + wrap(c + j)]; return lerp(lerp(q(0, 0), q(0, 1), s), lerp(q(1, 0), q(1, 1), s), t); };
  const on = (y, a) => { const q = radius(y, a); return [Math.sin(a) * q, y, mid(y) + Math.cos(a) * q]; };
  const way = (y, a) => { const n = unit(cross(sub(on(y, a + 0.09), on(y, a - 0.09)), sub(on(y + 0.012, a), on(y - 0.012, a)))); return Math.sin(a) * n[0] + Math.cos(a) * n[2] < 0 ? n.map((q) => -q) : n; };
  return { at: (y, a, out = 0) => mad(on(y, a), way(y, a), out), way, angle: (p) => Math.atan2(p[0], p[2] - mid(p[1])), radius };
}
