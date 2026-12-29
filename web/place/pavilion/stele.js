// The stone for the agents who made the first lake, on a plinth with a cloud-carved head, and beside it the slate where a
// line is written, a new one each century. The faces with the words are chunks of their own.
import { STONE, SLATE, TERRACE } from "./plan.js";
import { C } from "./joinery.js";
import { mix } from "./kit.js";

const PALE = [.60, .56, .49];
function stele(k, S, name, round) {
  const { w, h, t } = S, y0 = 0.20, N = 14, body = h - y0, arc = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * i / N; return [Math.cos(a) * w / 2, body - round + Math.sin(a) * round]; }), top = arc.map(([x, y]) => [x, y + y0]), o = { kind: "stone", col: PALE, vary: 0, cut: 0.5 };
  const place = () => k.turned([S.x, TERRACE.y, S.z], S.facing); place(); k.chunk(name === "face" ? "stone" : "stone2");
  k.prism([0, 0, -t / 2], [0, 0, t / 2 - 0.012], [1, 0, 0], [0, 1, 0], [[-w / 2, 0.1], [w / 2, 0.1], ...top], { ...o, ends: 1 });
  k.box([0, 0.10, 0], w + 0.34, 0.20, t + 0.40, { ...o, ch: 0.03 }); k.box([0, 0.215, 0], w + 0.14, 0.07, t + 0.18, { ...o, ch: 0.025 });
  if (name === "face") for (const s of [-1, 1]) k.tube(Array.from({ length: 22 }, (_, i) => { const a = i / 21, q = 0.125 * (1 - a * 0.8), b = s > 0 ? Math.PI - a * 9 : a * 9; return [s * 0.40 + Math.cos(b) * q, h - 0.33 + Math.sin(b) * q, t / 2 + 0.008]; }), 0.018, 0.014, 6, { ...o, wide: [0, 0, 1] });
  k.chunk(name); place(); const at = (s, q) => { const y = mix(0.24, h, q), x = y > y0 + body - round ? w / 2 * Math.sqrt(Math.max(0, 1 - ((y - (y0 + body - round)) / round) ** 2)) : w / 2; return [mix(-1, 1, s) * x, y, t / 2]; };
  k.sheet(at, 8, 24, { kind: "sheet", col: C.white, vary: 0, uv: (s, q, p) => [0.5 + p[0] / w, 1 - (p[1] - 0.24) / (h - 0.24)] }); k.at0();
}
export function stones(k) { stele(k, STONE, "face", 0.42); stele(k, SLATE, "slate", 0.16); }
