// The tailor: ways of laying cloth on one person that every cut is made with. Skirts and sleeves are sheets on the nets that hang (cloth.js, silk.js),
// their folds drawn once, in folds.webp, and pushed in and out here. What lies on the body goes over form.js's shape of it.
import { B } from "../shape.js";
import { SKIRT } from "../nets.js";
import { clamp, lerp, smooth, through, TAU } from "../../people/maths.js";
import { mad, unit, cross, sub, dist } from "../../people/vec.js";
import { KIND, NET } from "../kinds.js";

/** cut: { waist, of 1.70 m; flare; long: of the way to the floor; widths: how many of the figure's pictures go round; high: tied under the arms }. */
export function tailor(mesh, m, form, hand, cut) {
  const k = m.k, waist = cut.waist * k, long = waist * (cut.long ?? 0.992), last = SKIRT.rows - 1, row = long / last, flare = 0.235 * k * m.falls(cut, 0.38), box = hand.box;
  const skirt = { waist, long, high: !!cut.high, flare, cut: { trousers: !!cut.trousers } }, hip = m.girth(0.9 * k), round = TAU * ((hip.w + (hip.f + hip.b) / 2) / 2 + flare * 0.8), widths = cut.widths ?? 3, wide = round / widths; // how many times the figure's picture goes round, and how wide that makes it
  // ---- which bones cloth at a height goes with; near the arms some of it goes with them, and at the throat with the neck
  const spine = (y) => { const u = smooth(0.98 * k, 1.12 * k, y), v = smooth(1.14 * k, 1.27 * k, y); return [[B.pelvis, 1 - u], [B.spine, u * (1 - v)], [B.chest, u * v]]; };
  const over = (y, a) => { const b = spine(y), x = Math.abs(Math.sin(a)), s = Math.sin(a) > 0 ? "L" : "R", w = smooth(1.26 * k, 1.35 * k, y) * (1 - smooth(1.385 * k, 1.42 * k, y)) * smooth(0.7, 1, x) * 0.55; return w > 0.01 ? [...b.map(([i, q]) => [i, q * (1 - w)]), [B["clav" + s], w * 0.6], [B["arm" + s], w * 0.4]] : b; };
  const neckly = (y, a) => { const up = smooth(1.40 * k, 1.47 * k, y) * 0.5; return [...over(y, a).map(([i, q]) => [i, q * (1 - up)]), [B.neck, up]]; };

  // ---- skirts: u round the net, v down it, off in metres. Every layer has the same folds, so none shows through another.
  const sheet = (kind, U, v0, v1, off, { cols = 96, rows = 22, deep = 0.046, shade = () => 1, tex, hem = 0, steps = [[1, 1], [2, 2], [5, 5]] } = {}) => {
    const closed = U === null; mesh.grid(rows, cols + 1, (r, c) => {
      const t = r / (rows - 1), v = lerp(v0, v1, t), [a, b] = closed ? [0, 16] : U(v), u = lerp(a, b, c / cols), side = closed ? 1 : (Math.min(c, cols - c) / cols) * ((b - a) / 16) * round * lerp(0.45, 1, v / 6), o = typeof off === "function" ? off(u, v) : off;
      const wavy = hem ? hem * (0.5 - 0.5 * Math.cos(u * 2.2 + 1)) * smooth(0.55, 1, t) : 0;
      return { net: NET.skirt, kind, p: [u, v - wavy, o], n: [0, 0, 1], more: [deep, 0, 0], tex: tex ? tex(u, v, t, c / cols) : [(u / 16) * widths, ((last - v) * row) / wide, Math.min((1 - t) * (v1 - v0) * row, side), shade(u, v)] };
    }, { flip: true, steps });
  };

  const shell = (kind, a0, y0, y1, out, { rows = 14, cols = 64, tex, steps = [[1, 1], [2, 2], [5, 4]] } = {}) => mesh.grid(rows, cols + 1, (r, c) => {
    const y = lerp(y0, y1, r / (rows - 1)), o = a0 ? a0(y) : 0, a = lerp(o, TAU - o, c / cols), q = typeof out === "function" ? out(y, a) : out; return { p: m.body(y, a, q), bones: over(y, a), kind, tex: tex(a, y, r / (rows - 1)) };
  }, { flip: true, steps });
  /** A painted piece from bits.webp, w metres wide, laid flat on the front of them. */
  const card = (piece, at, w, cols, dome) => { const [x0, y0, x1, y1] = box[piece], h = (w * (y1 - y0) * 0.667) / (x1 - x0); mesh.grid(cols + 1, cols + 1, (r, c) => { const X = (c / cols) * 2 - 1, Y = 1 - (r / cols) * 2, z = dome * w * (1 - 0.5 * (X * X + Y * Y)); return { p: [at[0] + (X * w) / 2, at[1] + (Y * h) / 2, at[2] + z], n: unit([X * dome * 1.5, Y * dome * 1.5, 1]), bones: spine(at[1]), kind: KIND.card, tex: [lerp(x0, x1, (X + 1) / 2), lerp(y0, y1, (1 - Y) / 2) * 0.667, 0, 0] }; }, { flip: true, steps: [[1, 1], [2, 2], [cols, cols]] }); };

  /** A strip laid along a line over the body: stops [a, y (of 1.70 m), out], given for their left. w0 (by its length, if it likes) to w1: how far it reaches either side, down and
   *  outward from the line positive. */
  function strip(kind, line, w0, w1, lift, { g = 1, rows = 40, cols = 4, bow = 0.003, tex, steps = [[1, 1], [3, 2], [13, 4]] } = {}) {
    mesh.grid(rows, cols + 1, (r, c) => {
      const d = (r / (rows - 1)) * line.far, x = c / cols, { p, w } = line.at(d), q = mad(p, w, lerp(w0.call ? w0(d / line.far) : w0, w1, x) * k), y = Math.min(q[1], 1.50 * k), a = form.angle(q), s = form.at(y, a, line.out(d) + lift + bow * Math.sin(Math.PI * x)), b = neckly(y, a * g);
      return { p: [s[0] * g, s[1], s[2]], bones: b, kind, tex: tex(d, x) };
    }, { flip: g > 0, steps });
  }
  function lineOf(stops) {
    const curve = through(stops.map(([a, y, o = 0], i) => [i, a, y * k, o])), pts = [], n = 160; let far = 0; for (let i = 0; i <= n; i++) { const [a, y, o] = curve((i / n) * (stops.length - 1)), p = form.at(y, a, o); if (i) far += dist(p, pts[i - 1].p); pts.push({ p, a, y, o, d: far }); }
    // which way is outward from the line along the cloth, evened out so that an edge runs true over a hollow at the throat
    const raw = pts.map((q, i) => { const e = pts[Math.min(n, i + 3)].p, b = pts[Math.max(0, i - 3)].p; return unit(cross(form.way(q.y, q.a), unit(sub(e, b)))); }); pts.forEach((q, i) => { let w = [0, 0, 0]; for (let j = -14; j <= 14; j++) w = mad(w, raw[clamp(i + j, 0, n)], 15 - Math.abs(j)); q.w = unit(w); });
    const table = through(pts.filter((q, i) => !i || q.d > pts[i - 1].d + 1e-6).map((q) => [q.d, ...q.p, ...q.w, q.o])), at = (d) => { const q = table(d); return { p: q.slice(0, 3), w: unit(q.slice(3, 6)) }; };
    return { far, at, out: (d) => table(d)[6], pts };
  }

  /** Silk worn open in front: over the shoulders and down either side of `line`, a border along its edge. */
  function openRobe(stops, { from = 1.4515, lining = [-0.006, 0.042], linen = null } = {}) {
    const end = waist / k - 0.02, line = lineOf([...stops, [stops.at(-1)[0] - 0.02, end, stops.at(-1)[2]]]), side = through(line.pts.slice().reverse().filter((q, i, l) => !i || q.y > l[i - 1].y + 1e-6).map((q) => [q.y, q.a, q.o]));
    flatCut(24, 73, (r, c) => { const y = lerp(from, end, (r / 23) ** 1.25) * k, [o, off] = side(y), a = lerp(o, TAU - o, c / 72); return { a, y, out: off + 0.003 * smooth(0, 0.3, Math.min(a - o, TAU - o - a)) - 0.001 }; }, KIND.over, 0.95);
    for (const g of [1, -1]) { if (linen) strip(KIND.linen, line, ...linen, -0.002, { g, tex: (d) => [d, 0.5, 0, 0.93] }); strip(KIND.lining, line, ...lining, 0.004, { g, tex: (d, x) => [d, x, 0, 1] }); }
    return line;
  }
  /** Cloth over the body with what's woven in it lying as if it had been cut flat: across by the angle, down by how far it is along the cloth. */
  function flatCut(rows, cols, where, kind, shade, steps = [[1, 1], [2, 2], [6, 4]]) {
    const pts = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => { const q = where(r, c); return { ...q, p: form.at(q.y, q.a, q.out) }; })), run = Array.from({ length: cols }, () => 0), down = pts.map(() => null); for (let r = rows - 1; r >= 0; r--) { if (r < rows - 1) pts[r].forEach((q, c) => { run[c] += dist(q.p, pts[r + 1][c].p); }); down[r] = run.slice(); }
    mesh.grid(rows, cols, (r, c) => { const { a, y, p } = pts[r][c]; return { p, bones: neckly(y, a), kind, tex: [(a - Math.PI) * 0.155, down[r][c] / k, 1, typeof shade === "function" ? shade(r / (rows - 1)) : shade] }; }, { flip: true, steps });
  }
  /** Skin on the breast, since the shared skin stops short of some necklines; or with `round`, of breast, shoulders and back alike. */
  const breast = ({ round = false } = {}) => { const [y0, y1, far, cols] = round ? [1.415, 1.225, Math.PI, 48] : [1.365, 1.235, 1.05, 16], rows = round ? 12 : 6; mesh.grid(rows, cols + 1, (r, c) => { const y = lerp(y0, y1, r / (rows - 1)) * k, a = lerp(-far, far, c / cols); return { p: form.at(y, a, -0.003 - 0.008 * smooth(1.33, 1.36, y / k) - (round ? 0.010 * smooth(1.39, 1.42, y / k) : 0)), bones: over(y, a), kind: KIND.skin, tex: [0.5 + Math.sin(a) * 0.12, 0.765, 0, 1] }; }, { flip: true, steps: [[1, 1], [2, 2], [rows - 1, 4]] }); };
  /** A sash round the waist, `out` metres off them, and a clasp on it. */
  const sash = (out) => { const mid = waist / k + 0.001; shell(KIND.sash, null, (mid + 0.036) * k, (mid - 0.036) * k, (y) => out + 0.003 * Math.cos((y / k - mid) * 170), { rows: 9, cols: 56, tex: (a, y, t) => [a * 0.155, t * 0.072, Math.min(t, 1 - t) * 0.072, 0.9] }); card("clasp", m.body(mid * k, 0, out + 0.006), 0.074 * k, 4, 0.10); };
  return { mesh, m, form, k, cut, waist, long, last, row, widths, wide, box, rim: hand.rim, hip, round, skirt, spine, over, neckly, sheet, shell, card, strip, lineOf, openRobe, flatCut, breast, sash };
}
