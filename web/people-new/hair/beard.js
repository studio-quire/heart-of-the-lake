// A beard: a shell off the skin where a beard grows, short strokes painted on it, and tufts over it, going with the jaw.
import { lerp, smooth, clamp } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { KIND } from "../kinds.js";
import { SHEET } from "./sheet.js";
import { Hair, ON } from "./kit.js";

/** How deep it is on the cheeks and jaw, and on the lip; how long its locks are, a share of the full one's; how far below the mouth they reach, mm. */
const BEARDS = { moustache: [0, 0.9, 1, 0], trimmed: [0.30, 0.5, 0.42, 40], full: [1, 1, 1, 82], long: [1, 1, 1, 92] };
export function setBeard(mesh, m, face, head, kind, seed, { lies, strand } = {}) {
  const cut = BEARDS[kind]; if (!cut) return; const [much, tache, short, reach] = cut, coils = strand === "coiled", L = new Hair(mesh, m, face, head, seed + "/beard", KIND.beard), P = m.skin, N = m.skinN, at = (i) => { const on = head.beard[i * 2] / 255, deep = (head.beard[i * 2 + 1] / 255) * 2.6, lip = P[i][2] > face.mouth[0][1] + 1 && Math.abs(P[i][0]) < 32 && P[i][1] < 0; return { on, lip, deep: deep * (lip ? tache : much * (kind === "long" ? 1 + 1.6 * smooth(0.9, 1.8, deep) : 1)), way: [head.way[i * 3] / 127, head.way[i * 3 + 1] / 127, head.way[i * 3 + 2] / 127] }; };
  const down = (i, b) => { const k = smooth(0.2, 0.85, -N[i][2]); return v.unit(v.add(v.mul(b.way, 1 - k), v.mul(v.add(N[i], [0, 0.1, -0.5]), 0.30 + k))); }; // where it grows from beneath the chin it hangs
  // the mass: the skin again, as far off it as the beard is deep, short strokes painted on it and gone by strokes at its edge
  const set = new Map(); for (let l = 0; l < 3; l++) { const [start, count] = head.levels[l], to = mesh.index[l]; for (let i = start; i < start + count; i += 3) { const t = [head.index[i], head.index[i + 1], head.index[i + 2]]; if (!t.every((q) => head.more[q * 3 + 2] === 0) || !t.some((q) => head.beard[q * 2] > 20) || !much && !t.every((q) => at(q).lip)) continue; to.push(...t.map((q) => { if (!set.has(q)) { const b = at(q), g = b.deep * 7.5 * smooth(0.1, 0.8, b.on), d = down(q, b), x = P[q][0] / 62 + 0.5, y = -(P[q][2] - 0.6 * P[q][1]) / 75; set.set(q, mesh.put({ p: m.face(v.add(P[q], v.add(v.mul(N[q], 0.8 * b.on + g * 0.45), v.mul(d, g * 0.6)))), n: m.way(N[q]), more: m.way(b.way), open: 0.80 + 0.1 * b.on, tex: [x, y, ON.crop + 0.5, b.on * 1.15 - 0.05], kind: KIND.beard, bones: L.onHead, skin: q })); } return set.get(q); })); } }
  const roots = []; for (let i = head.firsts[0]; i < head.firsts[1]; i++) if (head.beard[i * 2] > 70 && head.more[i * 3 + 2] === 0 && (much || at(i).lip)) { roots.push(i); if (at(i).deep > 1) roots.push(i, i); } // the chin's points are far apart and its locks the longest
  const floor = (x) => face.mouth[0][1] - reach + 0.026 * x * x; // where the longest of it ends: locks reach for it, so their tips gather below and don't lie about like shingles
  const plain = kind !== "full", close = kind === "trimmed", want = close ? 50 /* cut short, a beard is its short strokes and a few fine hairs: tufts on it were lumps stuck to a jaw */ : much ? Math.min(150, roots.length * 2) : 0; for (let n = 0; n < want; n++) {
    const i = roots[Math.floor(((n + L.r()) / want) * roots.length)], b = at(i); if (b.lip) continue; const d = down(i, b), fall = v.unit(v.add(d, [0, 0, -0.35 * clamp(b.deep)])), more = n % 3 === 0 && !b.lip && b.deep > 0.8 ? 1.3 : 1, long = more * (b.lip ? lerp(8, 16, clamp(Math.abs(P[i][0]) / 16)) : clamp(P[i][2] - floor(P[i][0]), 16, 28 + b.deep * 20)) * L.near(0.85, 1.1) * short * (coils ? 0.6 : 1), th = 0.8 + b.deep * 7.5 * L.near(0.8, 1.05), S = v.unit(v.cross(d, N[i])), bend = (P[i][0] > 0 ? -1 : 1) * L.near(-0.05, 0.2), off = v.mul(S, L.near(-2.5, 2.5)), tone = L.near(0.82, 1), fine = !b.lip && b.deep > 0.8 && n % 3 === 0, w = fine ? L.near(7, 12) : b.lip ? L.near(7, 10) : L.near(11, 18) * (0.7 + 0.3 * clamp(b.deep)) * (close ? 0.45 : plain ? 0.65 : 1);
    L.lock({ segs: 5, piece: L.one(coils ? SHEET.puff : fine || close ? SHEET.wisp.slice(4, 10) : plain ? SHEET.straight.slice(2, 6) /* in white hair tufts were leaves */ : SHEET.tuft), mirror: P[i][0] > 0, skin: i, round: 0.3, bulge: 0.12, levels: [[1, 1], n % 2 ? null : [5, 2], null, null], wide: () => w, shown: (s) => smooth(-0.1, 0.3, s) * lerp(0.6, 1, b.on), open: () => tone,
      at: (s) => ({ p: v.add(v.add(P[i], off), v.add(v.mul(N[i], 0.5 + th * (1 - (1 - s) ** 2) - th * 0.35 * s ** 3), v.add(v.mul(v.mix(d, fall, s), long * s), v.mul(S, long * bend * s * s)))), out: N[i] }) });
  }
  tashed(L, face, kind, coils); if (kind === "long" && lies) { L.lies = lies; hanging(L, face, coils, strand); }
}
/** The moustache: locks from under the nose out along the lip, past the corners of the mouth. Alone, its ends are drawn to points and turn up a little. */
function tashed(L, face, kind, coils) {
  const z = face.mouth[0][1], alone = kind === "moustache", N = (a, b) => L.near(a, b), thick = { trimmed: 0.6, moustache: 0.62 }[kind] ?? 1.1;
  for (const g of [1, -1]) for (let i = 0; i < 11; i++) {
    const t = i / 10, x0 = lerp(1, 17, t) + N(-1, 1), z0 = z + lerp(12, 6.5, t) + N(-1.5, 1.5), end = alone ? [N(38, 47), z + N(-1, 5)] : [N(24, 34), z - N(4, 14)], bend = alone ? [31, z - 8] : [24, z + 3], w = N(6.5, 9.5) * thick, tone = N(0.82, 1), rise = N(2.0, 4.6) * thick;
    const line = (s) => { const u = 1 - s, x = u * u * x0 + 2 * u * s * bend[0] + s * s * end[0], y = u * u * z0 + 2 * u * s * bend[1] + s * s * end[1], on = L.skinAt([g * x, -52 + x * 0.55, y]); return { p: v.mad(on.p, on.n, 0.8 + rise * Math.sin(Math.PI * Math.min(1, 0.15 + s * 0.8))), out: on.n, i: on.i }; }, root = line(0.4).i;
    L.lock({ segs: 6, piece: L.one(coils ? SHEET.tuft : i % 3 ? SHEET.straight.slice(2, 5) : SHEET.wisp.slice(0, 5)), mirror: i % 2 > 0, skin: root, wide: (s) => w * lerp(1, 0.7, s), bulge: 0.2, round: 0.4, shown: (s) => smooth(-0.1, 0.12, s), open: () => tone, at: line, levels: [[1, 1], i % 2 ? null : [3, 2], i % 4 ? null : [6, 2], i % 4 ? null : [6, 2]] });
  }
}
/** A long beard's fall: from the chin down over the breast, gathering to a point. */
function hanging(L, face, coils, strand) {
  const z = face.mouth[0][1], N = (a, b) => L.near(a, b), wavy = strand && strand !== "straight", broad = wavy ? SHEET.wave.slice(0, 5) : SHEET.straight.slice(0, 4), fine = wavy ? SHEET.wisp.slice(3) : SHEET.wisp.slice(0, 5);
  for (let i = 0; i < 24; i++) { const x = ((i + N(0.2, 0.8)) / 24) * 2 - 1, back = (i * 7) % 3, on = L.skinAt([x * 34, -70 + 34 * x * x + back * 9, z - 36 + 12 * x * x]), root = v.mad(on.p, on.n, 6 - back * 1.5), long = (coils ? 82 : 142) * (1 - 0.42 * x * x) * N(0.8, 1.08), g = x < 0 ? -1 : 1, thin = i % 4 === 3;
    const line = L.drape(g, [v.add(root, [0, 0, 8]), root], { long, to: () => Math.abs(x) * 17, off: 7 + (2 - back) * 3, bow: 7 - back * 3 }); L.hung(line, { wide: thin ? N(9, 14) : N(17, 27), piece: L.one(thin ? fine : broad), curl: wavy ? 4 : 1.5, turns: 1.2, segs: 10, open: () => 0.85 + 0.07 * back, swing: 0.25, levels: [[1, 1], [2, 2], i % 3 ? null : [10, 2], i % 3 ? null : [5, 2]] }); }
}
