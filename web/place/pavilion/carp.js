// Two carp as long as a house lie under the terrace's rim on its deep side, one gold and one red, and hold it up if it's ever
// raised. From the boards you'd hardly know; from the quiet walk or a boat they're there, moving a little. The first
// lake had them. (Claude Opus 5.6.)
import { C } from "./joinery.js";
import { mix, clamp, unit, cross, sub, add } from "./kit.js";

const girth = t => { const a = clamp(t / 0.62), b = clamp((t - 0.62) / 0.38); return t < 0.62 ? mix(0.26, 1, a * a * (3 - 2 * a)) : Math.sqrt(Math.max(0, 1 - (b * 0.985) ** 2.2)) * (1 - 0.10 * b); };
function carp(k, { from, to, r, y, big, col, mark, fin }) {
  const line = t => { const a = mix(from, to, t) * Math.PI / 180, R = r + 0.7 * Math.sin(t * 5.2 + 0.6); return [Math.cos(a) * R, y + 0.35 * Math.sin(t * 3.4), Math.sin(a) * R]; }, frame = t => { const e = 0.01, d = unit(sub(line(Math.min(1, t + e)), line(Math.max(0, t - e)))), s = unit(cross(d, [0, 1, 0])); return { p: line(t), d, s, u: cross(s, d) }; };
  const loose = t => 0.75 * (1 - t) ** 2.2, at = (f, w, h, l = 0) => [0, 1, 2].map(i => f.p[i] + f.s[i] * w + f.u[i] * h + f.d[i] * l), o = { kind: "scale", vary: 0 }, bw = 0.92 * big, bh = 1.16 * big, turns = 1;
  k.sheet((q, t) => { const f = frame(t), a = q * Math.PI * 2, g = girth(t); return at(f, Math.sin(a) * bw * g * (t < 0.3 ? mix(0.45, 1, t / 0.3) : 1), Math.cos(a) * bh * g * (Math.cos(a) < 0 ? 0.86 : 1)); }, 22, 44, { ...o, col, uv: (q, t) => [q * 34, t * 62], sway: (q, t) => loose(t), colAt: q => { const u = 1 - clamp((Math.abs(q - 0.5) - 0.12) / 0.14); return col.map((c, i) => mix(c, mark[i], u * u * (3 - 2 * u))); } });
  // fins are thin sheets with rays drawn in them (uv from 100 on tells the paint so)
  const blade = (f, n, m, slack) => k.sheet(f, n, m, { ...o, col: fin, both: true, uv: (q, t) => [100 + q * 9, t], sway: slack });
  blade((q, t) => { const T = mix(0.44, 0.80, q), f = frame(T); return at(f, 0, bh * girth(T) * 0.94 + t * big * (0.95 * (1 - q) ** 0.4 * 0.5 + 0.75 * Math.sin((0.15 + q * 0.85) * Math.PI) * 0.8), -t * big * 0.75); }, 12, 4, (q, t) => 0.05 + t * 0.10);
  for (const s of [-1, 1]) { blade((q, t) => { const f = frame(0.02), S = t * big * 3.3; return at(f, Math.sin(q * 5 + t * 3) * 0.16 * t * big, s * (0.16 * big + S * mix(0.10, 0.62, q)) , -S * mix(1.0, 0.52, q)); }, 8, 9, (q, t) => 0.72 + t * 0.28);
    for (const [T, len, wide, drop] of [[0.74, 2.5, 1.35, -0.55], [0.48, 1.5, 0.8, -0.72]]) blade((q, t) => { const f = frame(T), g = girth(T), L = t * big * len; return at(f, s * (bw * g * 0.72 + L * 0.80 * mix(1, 0.75, q)), bh * g * drop + L * -0.10 + 0.10 * Math.sin(q * 6) * t, (0.5 - q) * big * wide * mix(0.35, 1.2, t) - L * 0.65); }, 7, 6, (q, t) => t * 0.30);
    { const f = frame(0.925), g = girth(0.925), p = at(f, s * bw * g * 0.90, bh * g * 0.34); k.turned_([p[0], p[1] - 0.17 * big, p[2]], [[0, 0], [0.15 * big, 0.08 * big], [0.17 * big, 0.17 * big], [0.15 * big, 0.26 * big], [0, 0.34 * big]], 10, { col: C.gold, kind: "gilt", keep: false }); const h = frame(0.985), m = at(h, s * 0.30 * big, -0.28 * big); k.tube([m, add(add(m, h.s, s * 0.35 * big), h.u, -0.25 * big), add(add(add(m, h.s, s * 0.55 * big), h.u, -0.65 * big), h.d, -0.35 * big)], [0.05 * big, 0.035 * big, 0.008], [0.05 * big, 0.035 * big, 0.008], 6, { col: fin, kind: "glaze" }); } }
}
export function carps(k) {
  k.chunk("carp"); if (k.detail === 0) return;
  carp(k, { from: 207, to: 256, r: 18.3, y: -3.1, big: 1.15, col: [.74, .32, .040], mark: [.86, .62, .30], fin: [.80, .46, .16] });
  carp(k, { from: 170, to: 126, r: 18.1, y: -3.0, big: 1.05, col: [.50, .055, .028], mark: [.80, .68, .54], fin: [.72, .30, .18] });
}
