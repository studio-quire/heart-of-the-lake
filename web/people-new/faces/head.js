// The shared skin, with somebody's own face on it.
import { B } from "../shape.js";
import { unit } from "../../people/vec.js";
import { smooth } from "../../people/maths.js";

/** Which way the skin faces, as a young cheek does: the fold from nose to mouth and the hollow under the cheekbone, carved in every head by whoever drew it at thirty, evened out. What the years
 *  turn (load.js, `turned`) is added to it, so they come. Once a face. */
function young(face, head) {
  if (face.young) return face.young; const S = 0.02, n = head.points, out = Float32Array.from(face.normal, (v) => v / 127), at = (i, k) => face.position[i * 3 + k] * S, z0 = face.mouth[0][1], half = face.mouth.at(-1)[0] + 3, near = [];
  const much = (i) => { const x = Math.abs(at(i, 0)), z = at(i, 2), lips = Math.hypot(x / half, (z - z0) / 12), wing = smooth(22, 28, x) + smooth(z0 + 14, z0 + 7, z); return head.more[i * 3 + 2] !== 0 || at(i, 1) > 25 ? 0 : smooth(9, 16, x) * smooth(66, 50, x) * smooth(z0 - 24, z0 - 12, z) * smooth(-14, -26, z) * smooth(1.0, 1.35, lips) * Math.min(1, wing); };
  for (let i = 0; i < n; i++) if (head.more[i * 3 + 2] === 0 && at(i, 1) < 35 && at(i, 2) > z0 - 45 && at(i, 2) < 5) near.push(i);
  for (const i of near) { const w = 0.85 * much(i); if (w < 0.02) continue; const m = [0, 0, 0]; for (const j of near) { const d = (at(i, 0) - at(j, 0)) ** 2 + (at(i, 1) - at(j, 1)) ** 2 + (at(i, 2) - at(j, 2)) ** 2; if (d < 900 && Math.hypot(at(j, 0) / 21, (at(j, 2) + 38) / 22) > 1) { const g = Math.exp(-d / 260); for (let k = 0; k < 3; k++) m[k] += (face.normal[j * 3 + k] / 127) * g; } } const u = unit(m); for (let k = 0; k < 3; k++) out[i * 3 + k] += (u[k] - out[i * 3 + k]) * w; }
  return (face.young = out);
}

/** The shared skin set on somebody, with their face, as full or as spare as their figure (head.full: what flesh does to a face); spare: how much of its flesh a face goes without, whoever has it (faces/index.js); below the neck it lies on their own chest. */
export function setHead(mesh, m, face, head, under = 0.002, spare = 0) {
  const S = 0.02, stout = m.f.face, full = !head.full ? 0 : (stout > 0 ? stout * 1.12 : stout * 0.28) - spare * (1 - 0.8 * Math.max(0, Math.min(1, stout))), first = mesh.n, fair = young(face, head), P = (m.skin = []), N = (m.skinN = []); m.first = first; // P, N: where each point of the skin is on them, mm, for whatever grows there
  for (let i = 0; i < head.points; i++) {
    const q = [face.position[i * 3] * S, face.position[i * 3 + 1] * S, face.position[i * 3 + 2] * S], n = [fair[i * 3], fair[i * 3 + 1], fair[i * 3 + 2]], wh = head.more[i * 3] / 255, wc = head.more[i * 3 + 1] / 255, part = head.more[i * 3 + 2]; if (full) for (let k = 0; k < 3; k++) { q[k] += head.full[i * 3 + k] * 0.1 * full; n[k] += (head.rounder[i * 3 + k] / 64) * full; } P.push(q); { const wn = 0.88 * Math.max(0, 1 - wh - wc), r = Math.hypot(q[0], q[1] - 62) || 1; if (wn > 0.01) { n[0] += (q[0] / r - n[0]) * wn; n[1] += ((q[1] - 62) / r - n[1]) * wn; } } /* a neck is lit as the round thing it is, and its cords only a little: carved, everybody was straining */ N.push(unit(n));
    let p = m.face(q); if (wc > 0.02) { const y = Math.max(1.27 * m.k, Math.min(p[1], 1.445 * m.k)), a = Math.atan2(p[0], p[2] + 0.034 * m.k), b = m.body(y, a, 0), w = Math.min(1, wc * 1.6); p = [p[0] + (b[0] - p[0]) * w, p[1] + (y - p[1]) * w, p[2] + (b[2] - p[2]) * w]; if (under < 0) p = [p[0] * (1 + under * 6 * w), p[1], p[2] + Math.sign(-p[2] - 0.034) * -under * w]; }
    mesh.put({ p, n: m.way(N[i]), tex: [head.uv[i * 2] / 65535, head.uv[i * 2 + 1] / 65535, face.lid[i] / 100, 1 - wh], bones: [[B.head, wh], [B.neck, 1 - wh - wc], [B.chest, wc]], kind: part, skin: i });
  }
  // Down the middle of the back the painting's two edges meet, in one row of points that are on its left edge only: what joins them to the right had all of the face between, squeezed into a finger's breadth. So for those they're there twice (`m.seam`).
  const u = (i) => head.uv[i * 2] / 65535, twins = new Map(), twin = (i) => { if (!twins.has(i)) { const o = first + i; twins.set(i, mesh.put({ p: mesh.p.slice(o * 3, o * 3 + 3), tex: [1 - u(i), ...mesh.t.slice(o * 4 + 1, o * 4 + 4)], kind: head.more[i * 3 + 2], skin: i })); } return twins.get(i); };
  head.levels.forEach(([start, count], l) => { const to = mesh.index[l]; for (let t = start; t < start + count; t += 3) { const id = [0, 1, 2].map((k) => head.index[t + k]), low = id.some((i) => u(i) < 0.1); for (const i of id) to.push(low && u(i) > 0.97 && !head.more[i * 3 + 2] ? twin(i) : first + i); } });
  // At the very top the head was never closed: five millimetres by eight, seen into from above on whoever's bald, and lit wrongly all round. A lid at each distance, and its rim faces up as the crown does.
  const top = (i) => head.uv[i * 2 + 1] < 164 && !head.more[i * 3 + 2]; head.levels.forEach(([start, count], l) => {
    const open = new Map(); for (let t = start; t < start + count; t += 3) for (let k = 0; k < 3; k++) { const a = head.index[t + k], b = head.index[t + (k + 1) % 3]; if (top(a) && top(b)) open.delete(b * 65536 + a) || open.set(a * 65536 + b, [a, b]); }
    const rim = [...open.values()]; if (rim.length < 3) return; const at = [0, 1, 2].map((k) => rim.reduce((t, [i]) => t + mesh.p[(first + i) * 3 + k], 0) / rim.length), up = [0, 1, 2].map(() => 0);
    for (let i = 0; i < head.points; i++) if (top(i)) { const o = (first + i) * 3, d = Math.hypot(mesh.p[o] - at[0], mesh.p[o + 1] - at[1], mesh.p[o + 2] - at[2]); if (d > 0.006 && d < 0.02) for (let k = 0; k < 3; k++) up[k] += mesh.q[o + k]; }
    const n = unit(up), i0 = rim[0][0], lid = mesh.put({ p: at, n, tex: [0.5, ...mesh.t.slice((first + i0) * 4 + 1, (first + i0) * 4 + 4)], bones: [[B.head, 1]], kind: 0, skin: i0 }); for (const [a, b] of rim) { mesh.q.set(n, (first + a) * 3); mesh.index[l].push(first + b, first + a, lid); }
  });
  m.seam = [...twins].map(([i, to]) => [first + i, to]); for (const [from, to] of m.seam) { mesh.q.copyWithin(to * 3, from * 3, from * 3 + 3); for (const k of ["b", "w"]) mesh[k].copyWithin(to * 4, from * 4, from * 4 + 4); }
}

/** The shared skin faces, on the breast, the way the breast does. */
export function settle(mesh, m, head, form) {
  for (let i = 0; i < head.points; i++) { const w = Math.min(1, (head.more[i * 3 + 1] / 255) * 2.2), o = (m.first + i) * 3; if (w < 0.02) continue; const p = [mesh.p[o], mesh.p[o + 1], mesh.p[o + 2]], n = form.way(p[1], form.angle(p)); mesh.q.set(unit([0, 1, 2].map((k) => mesh.q[o + k] * (1 - w) + n[k] * w)), o); }
  for (const [from, to] of m.seam) mesh.q.copyWithin(to * 3, from * 3, from * 3 + 3);
}
