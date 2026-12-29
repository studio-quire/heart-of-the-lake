// Where things sit in hair: the outside of the hair somebody has just been given, looked at all round their head, so that a pin or a flower goes on what's
// really there, and a little way in. Directions are in the head's own mm (x to their left, y back, z up), from the middle of the skull.
import { lerp, clamp, TAU } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { KIND, NET } from "../kinds.js";

const UP = 36, ROUND = 72;
/** L: their Hair (hair/kit.js), with whatever knot or tie its style told of. */
export function seats(mesh, L) {
  const far = new Float32Array(UP * ROUND), { mid } = L, S = mesh.s, P = mesh.p, T = mesh.t, list = mesh.index[0], got = new Map();
  const at = (i) => got.get(i) ?? (got.set(i, v.sub(L.mm([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), mid)), got.get(i));
  for (let t = 0; t < list.length; t += 3) { const [a, b, c] = [list[t], list[t + 1], list[t + 2]]; if (S[a * 2] !== KIND.hair || T[a * 4 + 2] < 1 || Math.min(T[a * 4 + 3], T[b * 4 + 3], T[c * 4 + 3]) < 0.5) continue; // the forms, not the loose locks over them, nor what hangs
    const [p, q, r] = [at(a), at(b), at(c)], n = clamp(Math.ceil(Math.max(v.dist(p, q), v.dist(p, r)) / 5), 1, 8); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const f = i / n, g = j / n, h = 1 - f - g, w = [0, 1, 2].map((k) => p[k] * h + q[k] * f + r[k] * g), l = v.len(w), u = Math.min(UP - 1, Math.floor((Math.acos(clamp(w[2] / l, -1, 1)) / Math.PI) * UP)), s = Math.floor(((Math.atan2(w[0], -w[1]) / TAU + 1) % 1) * ROUND) % ROUND, o = u * ROUND + s; if (l > far[o]) far[o] = l; } }
  const look = (d) => { const u = clamp((Math.acos(clamp(d[2], -1, 1)) / Math.PI) * UP - 0.5, 0, UP - 1.001), s = ((Math.atan2(d[0], -d[1]) / TAU + 1) % 1) * ROUND - 0.5 + ROUND, i = Math.floor(u), j = Math.floor(s), f = u - i, g = s - j, q = (a, b) => far[(i + a) * ROUND + ((j + b) % ROUND)] || L.reach(d) + 3; return lerp(lerp(q(0, 0), q(0, 1), g), lerp(q(1, 0), q(1, 1), g), f); };
  /** Where the hair's outside is, that way from the middle of the head, `off` mm out; and which way it faces. */
  const on = (way, off = 0) => { const d = v.unit(way), X = v.unit(v.cross(Math.abs(d[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], d)), Y = v.cross(d, X), at = (a, b) => { const q = v.unit(v.add(d, v.add(v.mul(X, a), v.mul(Y, b)))); return v.mul(q, look(q)); }, w = 0.16, n0 = v.unit(v.cross(v.sub(at(w, 0), at(-w, 0)), v.sub(at(0, w), at(0, -w)))), n = v.unit(v.add(v.dot(n0, d) < 0 ? v.mul(n0, -1) : n0, v.mul(d, 0.6))); return { p: v.add(mid, v.mad(at(0, 0), n, off)), n }; };
  return { on, look, knot: L.knot ?? null, tie: L.tie ?? null, ends: L.ends ?? [], falls: !!L.falls };
}
