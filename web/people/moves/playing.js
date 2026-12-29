// Playing one of the song stage's seven instruments. act: {name: "play", inst, parts: [[from, to]...]}, the seconds of the act in which they play; in between they
// hold it, and listen. The hands go as hands do on it and not note for note: from where anybody stands nobody can tell, and every page has them the same. (Claude Opus 5.6.)
import { lerp, smooth, TAU } from "../maths.js";
import { chance, drift, move, there } from "./time.js";
import * as v from "../vec.js";

const lift = (c) => move(c.tau, 0.1, 1.2) * (c.T ? 1 - move(c.tau, c.T - 1.1, 1.0) : 1);
/** How much they're playing just now, 0 to 1, coming in a little before the first note, as breath does. */
const plays = (c) => { const ps = c.more.parts; if (!ps) return 1; let k = 0; for (const [a, b] of ps) k = Math.max(k, smooth(a - 0.45, a, c.tau) * (1 - smooth(b - 0.1, b + 0.5, c.tau))); return k; };
// A finger or a stroke about twice a second, some of them left out.
const stroke = (c, every, k = 0) => { const x = c.t / every, i = Math.floor(x), u = x - i; return chance(i, c.seed + k) > 0.28 ? Math.sin(Math.min(1, u * 2.2) * Math.PI) : 0; };
const slide = (c, every, k = 0) => { const x = c.t / every, i = Math.floor(x), e = smooth(0, 0.35, x - i); return lerp(chance(i - 1, c.seed + k), chance(i, c.seed + k), e); };

// Where it's held, in metres before somebody of 1.70, floor up: foot, the way up it, the way it faces; and the hands on it.
const HOLDS = {
  xiao: { from: [0.0, 0.80, 0.42], to: [0.0, 1.475, 0.125], face: [0, 0.3, 1], hands: (c, p) => ({ L: { at: [0.055, 1.235 + 0.004 * stroke(c, 0.5) * p, 0.215], dir: [-0.75, 0.25, 0.35], palm: [-0.35, 0, -1], elbow: [1, -0.75, -0.1], hold: "easy" }, R: { at: [-0.055, 1.045, 0.300 + 0.004 * stroke(c, 0.5, 3) * p], dir: [0.75, 0.2, 0.35], palm: [0.35, 0, -1], elbow: [-1, -0.85, -0.1], hold: "easy" } }), nod: 0.10 },
  dizi: { from: [-0.235, 1.448, 0.170], to: [-0.555, 1.426, 0.205], face: [0, 0.3, 1], hands: (c, p) => ({ L: { at: [-0.10, 1.40, 0.245], dir: [-0.5, 0.75, -0.55], palm: [-0.2, 0.2, -1], elbow: [0.7, -0.9, 0.35], hold: "easy" }, R: { at: [-0.36, 1.350 + 0.004 * stroke(c, 0.42) * p, 0.225], dir: [0.35, 0.85, 0.15], palm: [0.3, 0.1, -1], elbow: [-1, -0.45, -0.2], hold: "easy" } }), turn: 0.16, tilt: -0.07 },
  sheng: { from: [0.01, 1.285, 0.255], to: [-0.14, 1.75, 0.31], face: [0, 0, -1], hands: (c, p) => ({ L: { at: [0.115, 1.265, 0.215], dir: [-0.35, 0.75, 0.6], palm: [-1, 0.1, 0.1], elbow: [0.9, -0.9, -0.1], hold: "cup" }, R: { at: [-0.115, 1.265 + 0.003 * stroke(c, 0.6) * p, 0.215], dir: [0.35, 0.75, 0.6], palm: [1, 0.1, 0.1], elbow: [-0.9, -0.9, -0.1], hold: "cup" } }), nod: 0.05 },
  pipa: { from: [-0.13, 0.85, 0.215], to: [0.275, 1.515, 0.195], face: [-0.15, 0.1, 1], hands: (c, p) => { const s = slide(c, 1.1) * p; return { L: { at: [0.265 - 0.085 * s, 1.385 - 0.14 * s, 0.205], dir: [-0.80, 0.50, 0.35], palm: [-0.4, 0.1, -1], elbow: [0.9, -1, 0.1], hold: "clasp" }, R: { at: [-0.205 - 0.012 * stroke(c, 0.26) * p, 1.115 - 0.035 * stroke(c, 0.26) * p, 0.285], dir: [0.8, -0.35, 0.1], palm: [0.15, -0.3, -1], elbow: [-1, -0.25, -0.35], hold: "pinch" } }; }, tilt: 0.06 },
  erhu: { from: [0.115, 0.90, 0.225], to: [0.115, 1.70, 0.245], face: [0, 0, 1], hands: (c, p) => { const s = slide(c, 0.9) * p, b = Math.sin(c.t / 2.2 * TAU) * (0.75 + 0.25 * drift(c.t, c.seed)) * p; c.bow = b; return { L: { at: [0.165, 1.40 - 0.13 * s, 0.205], dir: [-0.8, 0.15, 0.55], palm: [-0.55, 0, 0.6], elbow: [1, -0.95, -0.1], hold: "grip" }, R: { at: [-0.155 - 0.125 * b, 0.985, 0.30], dir: [0.95, -0.12, 0.25], palm: [0.1, 0.85, -0.5], elbow: [-1, -0.7, -0.3], hold: "pinch" } }; }, turn: -0.05 },
};
// The two that lie on their stands: hands over the strings, one plucking near the end, the other pressing and sliding along.
const LYING = { qin: { h: 0.825, z: 0.47, L: 0.22, R: -0.26 }, zheng: { h: 0.895, z: 0.47, L: 0.26, R: -0.30 } };

export const ACTS = {
  play: {
    out: 0.9, looks: false,
    body(c, set) {
      const w = (c.w = lift(c)), p = (c.p = plays(c)), H = HOLDS[c.more.inst], sway = drift(c.t / 3.2, c.seed + 2); c.rest = 0.25; const blows = ["xiao", "dizi", "sheng"].includes(c.more.inst);
      c.add({ roll: 0.028 * sway * w * (0.35 + 0.65 * p), pitch: (H ? 0.03 : 0.20) * w + 0.016 * p * Math.sin(c.t * 1.5), yaw: (H?.turn ?? 0) * 0.5 * w + 0.03 * sway * p * w, nod: w * ((H ? H.nod ?? 0.10 : 0.26) + 0.035 * p * Math.sin(c.t * 1.5 - 0.6)), tilt: w * ((H?.tilt ?? 0) + 0.05 * sway * p) });
      set({ lids: 1 - w * lerp(0.18, 0.62, p), smile: lerp(0.22, blows ? 0 : 0.14, p * w), ...(blows && { pucker: 0.5 * p * w }) });
    },
    hands(c) {
      const { w, p, k } = c, H = HOLDS[c.more.inst], up = (q) => [q[0] * k, q[1] * k, q[2] * k]; if (w <= 0) return;
      if (H) { const hs = H.hands(c, p); for (const s of ["L", "R"]) { const h = hs[s]; c.hand(s, up(h.at), { frame: "body", elbow: h.elbow, dir: h.dir, palm: h.palm, hold: h.hold, w }); } return; }
      const B = LYING[c.more.inst] ?? LYING.qin, s = slide(c, 1.3) * p, q = stroke(c, 0.52) * p, r = stroke(c, 1.3, 5) * p;
      c.hand("R", [B.R - 0.03 * slide(c, 0.52, 4) * p, B.h + 0.045 + 0.03 * q, B.z - 0.05 + 0.05 * slide(c, 0.52, 7) * p], { frame: "body", elbow: [-1, -0.35, -0.3], dir: [0.35, -0.45, 1], palm: [0.1, -1, 0], hold: q > 0.4 ? "pinch" : "easy", w }); c.hand("L", [B.L - 0.26 * s, B.h + 0.030 + 0.045 * r, B.z], { frame: "body", elbow: [1, -0.35, -0.3], dir: [-0.35, -0.35, 1], palm: [-0.1, -1, 0], hold: "easy", w });
    },
    props(c) {
      const H = HOLDS[c.more.inst]; if (!H || !(c.w > 0.45)) return []; const at = (q) => c.me.fromBody([q[0] * c.k, q[1] * c.k, q[2] * c.k]), turn = (d) => v.mv(v.ry(c.me.heading), d), out = [{ kind: c.more.inst, from: at(H.from), along: v.unit(v.sub(at(H.to), at(H.from))), face: turn(H.face) }];
      if (c.more.inst === "erhu") { const x = -0.20 - 0.125 * (c.bow ?? 0); out.push({ kind: "erhubow", from: at([x, 0.985, 0.315]), along: turn([1, 0.02, 0]), face: turn([0, 1, 0]) }); } return out;
    },
  },
};
