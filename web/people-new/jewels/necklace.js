// A string of beads round the foot of the neck, coral, jade, pearl and gold, dipping to a drop. It lies on their skin inside whatever collar they wear.
import { B } from "../shape.js";
import { KIND } from "../kinds.js";
import { lerp, TAU } from "../../people/maths.js";

const STRING = [KIND.gem, KIND.jade, KIND.pearl, KIND.jade, KIND.gold];
export default function necklace({ mesh, m }, { form }) {
  const k = m.k, size = Math.sqrt(k) * 1e-3, half = 23;
  const bead = (at, bones, kind, r, tall = 1) => { for (const [level, R, N] of [[0, 5, 8], [1, 2, 4]]) { const ids = []; for (let i = 0; i <= R; i++) for (let c = 0; c < N; c++) { const f = (i / R) * Math.PI, a = (c / N) * TAU, d = [Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)]; ids.push(mesh.put({ p: [at[0] + d[0] * r * size, at[1] + d[1] * r * size * tall, at[2] + d[2] * r * size], n: d, kind, bones })); } for (let i = 0; i < R; i++) for (let c = 0; c < N; c++) { const e = (c + 1) % N; mesh.index[level].push(ids[i * N + c], ids[(i + 1) * N + e], ids[(i + 1) * N + c], ids[i * N + c], ids[i * N + e], ids[(i + 1) * N + e]); } } };
  for (let i = -half; i <= half; i++) { const a = (i / half) * 2.5, low = Math.max(0, Math.cos(a * 0.62)) ** 2, y = lerp(1.448, 1.376, low) * k, r = lerp(3.0, 4.4, low), at = form.at(y, a, (r + 0.6) * size), bones = [[B.chest, 0.45 + 0.5 * low], [B.neck, 0.55 - 0.5 * low]];
    bead(at, bones, i ? STRING[Math.abs(i) % 5] : KIND.gold, i ? r : 5.4);
    if (!i) { const on = (down, out) => form.at(y - down * size, 0, out * size), chest = [[B.chest, 1]]; bead(on(10, 4), chest, KIND.pearl, 3.4); bead(on(16, 3), chest, KIND.gold, 2.2); bead(on(26, 6), chest, KIND.jade, 5.6, 1.55); } }
}
