// A little open jacket, and the cape cut like clouds that goes over it.
import { B } from "../shape.js";
import { clamp, lerp, smooth, through, TAU } from "../../people/maths.js";
import { mad, unit, dist } from "../../people/vec.js";
import { KIND } from "../kinds.js";

/** Open in front over a high skirt. Gives the line of its edge, which a cape hangs from. */
export function jacket(T) {
  return T.openRobe([[Math.PI, 1.452, 0.014], [2.4, 1.447, 0.014], [1.95, 1.437, 0.014], [1.62, 1.420, 0.015], [1.34, 1.394, 0.016], [1.10, 1.356, 0.018], [0.90, 1.305, 0.020], [0.76, 1.25, 0.022], [0.68, 1.19, 0.024]], { from: 1.40, lining: [0, 0.034], linen: [-0.011, 0.012] });
}
/** A circle of cloth with a round hole, laid over the shoulders along `line`. d: metres from the neck along the cloth. */
export function cape(T, { pts }, kind = KIND.cape) {
  const { mesh, m, form, k, rim: collar } = T;
  const fall = through([[1.412, 0.066, 0.034, 0.110], [1.402, 0.092, 0.048, 0.122], [1.390, 0.134, 0.066, 0.133], [1.374, 0.176, 0.086, 0.145], [1.345, 0.206, 0.108, 0.152], [1.30, 0.226, 0.126, 0.158], [1.25, 0.238, 0.134, 0.162], [1.18, 0.250, 0.138, 0.164], [1.08, 0.262, 0.140, 0.166]].map(([y, w, f, b]) => [-y, w * m.f.sh + 0.022 * smooth(1.405, 1.35, y), f * m.f.deep + 0.010 * m.f.bust + 0.030 * smooth(1.41, 1.36, y), b * m.f.deep + 0.026 * smooth(1.41, 1.36, y)]));
  const hem = pts.map((q) => { const e = mad(q.p, q.w, 0.030 * k), y = Math.min(e[1], 1.5 * k), a = form.angle(e); return { a, p: form.at(y, a, q.o + 0.003) }; }), edge = through(hem.filter((q, i) => i && q.a > 0).reverse().filter((q, i, l) => !i || q.a > l[i - 1].a + 1e-6).map((q) => [q.a, ...q.p])), rim = (a) => { const e = collar, n = e.length, x = ((((a / TAU + 0.5) % 1) + 1) % 1) * n, i = Math.floor(x); return lerp(e[i % n], e[(i + 1) % n], x - i); };
  const ROWS = 13, COLS = 121, first = 0.66, wide = 0.300 * k, art = (a) => TAU / 16 + ((a - first) * ((TAU * 14) / 16)) / (TAU - 2 * first);
  const columns = Array.from({ length: COLS }, (_, c) => { // straight down the cloth from the neck at each angle, begun where the lining's edge crosses it
    const a = lerp(first, TAU - first, c / (COLS - 1)), s = Math.sin(a), co = Math.cos(a), g = Math.sign(s) || 1, b = art(a), end = ((rim(b) + 0.004 - 0.27) / 0.73) * wide * (1 - 0.16 * Math.max(0, co)) + 0.010, way = unit([s, 0.2, co]), pts = [];
    const at = (y) => { const [w, f, z] = fall(-y); return [g * Math.abs(s) ** 0.86 * w * k, y * k, (co > 0 ? f : z) * Math.sign(co) * Math.abs(co) ** 0.86 * k]; }; for (let y = 1.412, d = 0, p = at(y); d < end + 0.01; y -= 0.004) { pts.push([d, ...p]); const q = at(y - 0.004); d += dist(p, q); p = q; }
    const down = (d) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] < d) i++; const t = clamp((d - pts[i][0]) / Math.max(1e-6, pts[i + 1][0] - pts[i][0])); return [1, 2, 3].map((o) => lerp(pts[i][o], pts[i + 1][o], t)); };
    const e = edge(Math.acos(clamp(co, -1, 1))), root = [e[0] * g, e[1], e[2]]; let d0 = 0, near = 9; for (const [d, ...p] of pts) { const q = dist(p, root); if (q < near) { near = q; d0 = d; } } return { a, b, s, co, end, way, down, root, d0: Math.min(d0, end) };
  });
  mesh.grid(ROWS, COLS, (r, c) => {
    const { a, b, s, co, end, way, down, root, d0 } = columns[c], d = lerp(d0, end, r / (ROWS - 1)), R = 0.27 + ((d - 0.010) / (wide * (1 - 0.16 * Math.max(0, co)))) * 0.73, on = smooth(0, 0.05, d - d0), side = s > 0 ? "L" : "R", arm = smooth(0.45, 0.95, Math.abs(s)) * smooth(0.05, 0.20, d), lift = (0.010 * Math.sin(a * 9 + 1) * smooth(0.10, 0.25, d) + 0.016 * smooth(0.6, 1, Math.abs(s)) * smooth(0.02, 0.09, d) * smooth(0.30, 0.16, d)) * on, p = down(d);
    p[1] += 0.018 * k * smooth(0.45, 0.85, Math.abs(s)) * smooth(0, 0.035, d) * smooth(0.46, 0.30, d); // along the top of a shoulder it needs room upward: out from the neck was no help, and what's beneath came through
    return { p: mad(root.map((q, i) => lerp(q, p[i], on)), way, lift), bones: [[B.chest, 1 - arm * 0.80], [B["clav" + side], arm * 0.34], [B["arm" + side], arm * 0.46]], kind, tex: [(b / TAU) * 4 - 0.5, ((rim(b) - R) / 0.73) * 0.64, ((rim(b) - R) * 0.41) , 1] };
  }, { flip: true, steps: [[1, 1], [2, 2], [6, 6]] });
}
