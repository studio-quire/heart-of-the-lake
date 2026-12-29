// A great round cloud of coils.
import { smooth } from "../../../people/maths.js";

export default function cloud(L) {
  const lines = L.crown((q) => ({ end: L.on([0, 80, 143]), lift: 60 - 16 * smooth(0.6, 1, q), by: 0.26, soft: 0.25, keep: 1 }), { piece: "coils", size: 78, over: 4, rows: 14, swell: 4 }), top = lines[0].length - 1;
  L.tufts(170, () => { const q = L.one(lines)[Math.round(top * (0.18 + 0.82 * L.r()))]; return { p: q.p, out: q.o }; }, { long: 32, wide: 32, sink: 0.45, levels: [[1, 1], [1, 1], null, null] });
  L.tufts(70, () => { const q = L.one(lines)[Math.round(top * (0.07 + 0.13 * L.r()))]; return { p: q.p, out: q.o }; }, { long: 15, wide: 17, sink: 0.4, levels: [[1, 1], [1, 1], null, null] }); // its edge at the brow and nape, or it sits there like a hat
}
