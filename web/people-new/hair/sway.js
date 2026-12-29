// Locks let go by the face hang from the head and swing after it, and a little in the wind: all of one person's from one weight on a spring.
import { B } from "../shape.js";
import { wind } from "../cloth.js";

/** For one person: call it each frame, and it puts into `out` how far the end of a lock is from where it hangs at rest, m. t: where in the breeze they begin. */
export function sways(rig, t = 0) {
  let at = null, v = [0, 0, 0], was = null;
  return (dt, still, out) => {
    const R = rig.R[B.head], P = rig.P[B.head], to = [0, 1, 2].map((i) => P[i] - R[i * 3 + 1] * 0.05 + R[i * 3 + 2] * 0.08); // before the face, so that turning the head swings them too
    if (still || !at || Math.hypot(to[0] - at[0], to[1] - at[1], to[2] - at[2]) > 0.6) { at = to; v = [0, 0, 0]; was = to; }
    t += dt; const n = Math.max(1, Math.min(6, Math.ceil(dt * 60))), h = Math.min(dt, 0.1) / n, breeze = (0.6 + 0.4 * Math.sin(t * 1.7) + 0.25 * Math.sin(t * 4.1)) * 0.9;
    const go = to.map((x, i) => (x - was[i]) / Math.max(dt, 1e-3)); was = to; // it's held back a little by the air, and more by its own hair
    for (let q = 0; q < n; q++) for (let i = 0; i < 3; i++) { v[i] += ((to[i] - at[i]) * 70 - v[i] * 1.8 - (v[i] - go[i]) * 2.4 + (i === 1 ? 0 : wind[i ? "z" : "x"] * breeze)) * h; at[i] += v[i] * h; }
    const d = [at[0] - to[0], at[1] - to[1], at[2] - to[2]], far = Math.hypot(...d), k = far > 0.09 ? 0.09 / far : 1; out.set(d[0] * k, d[1] * k * 0.4, d[2] * k);
  };
}
