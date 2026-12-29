// A long gauze veil pinned at the crown: it lies on the hair behind, and falls down the back on the hair's net.
import { lerp, smooth, TAU } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { KIND, NET } from "../kinds.js";
import { HAIR } from "../nets.js";

export default function veil(S) {
  const { mesh, m, seat, L, card } = S, k = seat.knot, up = k && k.N[2] > 0.3, c = (HAIR.cols - 1) / 2, wide = L.falls ? 5.8 : 5.4, cols = 24, head = 9, rows = 14, last = (HAIR.rows - 1) * 1.12, off = L.falls ? 72 : 14, first = mesh.n;
  // over the head: from a line across the crown (behind a knot that stands there), each point on the hair and a little off it, to the net's top
  const from = (x) => { const a = x * 1.5; return up ? [Math.sin(a), 0.62 + 0.10 * Math.cos(a), 0.72 * Math.cos(a) + 0.12] : [Math.sin(a), 0.16 - 0.42 * Math.cos(a), Math.cos(a)]; }, top = (x) => { const p = L.on(L.top((x * wide) / 5)); const o = L.out(p); return v.mad(p, v.unit([o[0] * 0.8, Math.max(0.2, o[1]), 0]), off); }, to = (x) => v.sub(top(x), L.mid); // where the net has it begin
  const fold = (x) => 5 * Math.sin(x * 16) + 3 * Math.sin(x * 29 + 1);
  for (let i = 0; i <= head + rows; i++) for (let j = 0; j <= cols; j++) { const x = (j / cols) * 2 - 1, edge = Math.min((1 - Math.abs(x)) * 150, i * 12, (head + rows - i) * 30);
    if (i <= head) { const s = i / head, d = v.unit(v.mix(v.unit(from(-x)), v.unit(to(x)), s)), q = seat.on(d, lerp(7, off, s ** 1.5) + fold(x) * s * 0.6); mesh.put({ kind: KIND.veil, p: m.face(v.mix(q.p, top(x), smooth(0.55, 1, s))), n: m.way(q.n), tex: [x * 150, i * 12, edge, 0], bones: [[4, 1]] }); }
    else { const s = (i - head) / rows, r = lerp(0.0, last, s); mesh.put({ kind: KIND.veil, net: NET.hair, p: [c + x * wide, r, (off + fold(x)) * 1.07e-3], n: v.unit([-0.35 * Math.cos(x * 16), 0, 1]), tex: [x * 150, head * 12 + r * 118, edge, 0] }); } }
  const id = (i, j) => first + i * (cols + 1) + j; [[1, 1], [2, 2], [4, 4], [3, 3]].forEach(([a, b], l) => { for (let i = 0; i < head + rows; i += a) for (let j = 0; j < cols; j += b) { const e = Math.min(head + rows, i + a), f = Math.min(cols, j + b); mesh.sheer[l].push(id(i, j), id(e, j), id(e, f), id(i, j), id(e, f), id(i, f)); } });
  const q = seat.on(up ? [0, 0.66, 0.80] : [0, -0.26, 1], 6); card("tiara", q.p, v.unit(v.add(q.n, [0, up ? 0.8 : -0.9, 0])), 58, { dome: 0.25 });
}
