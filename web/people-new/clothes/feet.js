// What's on the feet.
import { B } from "../shape.js";
import { lerp, smooth, TAU } from "../../people/maths.js";
import { KIND } from "../kinds.js";

/** Cloth shoes, their toes just turned up; mostly what shows under a hem as she walks. */
export function slippers({ mesh, m }) {
  const k = Math.pow(m.k, 0.75); for (const s of ["L", "R"]) { const f = m.joints["foot" + s], t = m.joints["toe" + s], x0 = f[0]; mesh.grid(12, 13, (r, c) => { const u = r / 11, z = lerp(-0.062, 0.182, u) * k, a = c / 12 * TAU, w = 0.040 * k * Math.pow(Math.sin(Math.PI * lerp(0.10, 0.955, u)), 0.55), h = lerp(0.052, 0.024, smooth(0.25, 0.8, u)) * Math.pow(Math.sin(Math.PI * lerp(0.16, 0.97, u)), 0.4), y = h * (0.5 + 0.5 * Math.cos(a)) + 0.004 + 0.022 * smooth(0.82, 1, u); const toe = smooth(0.55, 0.72, u); return { p: [x0 + Math.sin(a) * w, y, z], bones: [[B["foot" + s], 1 - toe], [B["toe" + s], toe]], kind: KIND.shoe, tex: [a, u, 1, 1] }; }, { steps: [[1, 1], [2, 3], [11, 4]] }); }
}
