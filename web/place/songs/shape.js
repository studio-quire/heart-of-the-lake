// What the song stage and what stands for it from far off (far.js) are both made with. (Claude Opus 5.6.)
import { V } from "../small/kit.js";
import { STAGE as S, RIBS, STEP, dome, at } from "/shared/songstage.js";

export const mix = (a, b, t) => a + (b - a) * t;
/** A point of the dome in the world, so far outside its shape and over it. */
export const on = (a, k, out = 0, up = 0) => { const [r, h] = dome(k), [x, z] = at(a, r + out); return V(x, S.y + h + up, z); };
export const COLOURS = { PALE: [.80, .755, .725], LIP: [.70, .62, .56], STONE: [.60, .575, .53], ROSE: [.80, .47, .42], JADE: [.115, .29, .235], TEAL: [.075, .165, .225], GOLD: [.74, .50, .19], IVORY: [.86, .82, .73], RED: [.46, .075, .05] };
/** How far round from its rib a stem is, t of the way up: s -1 or 1. The two at the way in keep out of it, and all come in behind their ribs at the top, to a point. */
export const lean = (i, s, t) => s * STEP * (.10 + (i === (s > 0 ? RIBS - 1 : 0) ? .16 : .34) * (1 - Math.sin(Math.min(1, t * 1.12) * Math.PI)) ** 1.5) * Math.min(1, (1 - t) * 4.5);
// A band laid along a line on the dome: broad across, thick through, its face carved. line(t) gives [round, up]; wide(t) metres either way.
export function band(k, line, wide, thick, n, { col, kind = 1, long = 1, face = 0, edge = 2 }) {
  const P = Array.from({ length: n + 1 }, (_, i) => { const [a, u] = line(i / n); return on(a, u, typeof face === "function" ? face(i / n) : face); }), up = i => P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  const out = i => { const t = up(i), r = P[i].clone().sub(V(S.x, S.y + 1.6, S.z)); return r.addScaledVector(t, -r.dot(t)).normalize(); }, corner = (i, s, d) => P[i].clone().addScaledVector(V().crossVectors(up(i), out(i)), s * wide(i / n)).addScaledVector(out(i), d * thick / 2);
  const side = (A, B, nrm, carved) => { const o = k.p.length / 3; for (let i = 0; i <= n; i++) for (const [f, v] of [[A, 0], [B, 1]]) { const p = corner(i, ...f), N = nrm(i); k.p.push(p.x, p.y, p.z); k.n.push(N.x, N.y, N.z); carved ? k.u.push(L[i] * long, v) : k.u.push(L[i], v * thick); k.c.push(...col); k.m.push(carved ? kind : edge, 1); } for (let i = 0; i < n; i++) { const a = o + i * 2; k.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  const across = i => V().crossVectors(up(i), out(i)); side([-1, 1], [1, 1], out, true); side([1, -1], [-1, -1], i => out(i).negate(), true); side([1, 1], [1, -1], across, false); side([-1, -1], [-1, 1], i => across(i).negate(), false);
}

