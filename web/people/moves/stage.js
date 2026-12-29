// For the opera, and anybody who joins it: a boat that's only an oar and how people move, and the dance the words tell you.
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { between, bodyOf, handsOf, sided } from "./figures.js";
import { ACTS as LOW } from "./low.js";
import { keys, move, nudge } from "./time.js";
import * as v from "../vec.js";

const frac = (x) => x - Math.floor(x);

// Standing at the stern with the long oar. The push comes up from the back foot and the pull is a sitting back against it:
// hips first, ribs after, the arms only the last of it. more: beat (seconds for a push and a pull), phase, side ("L" or
// "R", where the oar goes past the shoulder). Where the oar is, in the world: p.oar = {from, to}.
function stroke(c) { const u = frac(c.tau / (c.more.beat ?? 2.8) + (c.more.phase ?? 0)), at = (late) => { const x = frac(u - late); return keys(x, [[0, 0], [0.45, 1], [0.53, 1], [1, 0]]); }; return { u, hips: at(0), ribs: at(0.05), arms: at(0.10), big: lerp(1, 0.55, c.old), w: move(c.tau, 0, 0.9) * (c.T === null ? 1 : 1 - move(c.tau, c.T - 0.9, 0.9)) }; }
const shaft = (c, q) => { const g = c.more.side === "R" ? -1 : 1, k = c.k, out = (q.arms - 0.5) * q.big; return { from: [g * 0.17 * k, (1.17 + 0.035 * out) * k, (0.42 + 0.30 * out) * k], to: [g * (0.86 - 0.22 * out), -0.25, -2.35 * k] }; };
const scull = {
  carried: true, looks: true, gaze: 0.6, ease: 5, feet: (c) => ({ L: { z: (c.more.side === "R" ? -0.22 : 0.20) * c.k, yaw: 0.25 }, R: { z: (c.more.side === "R" ? 0.20 : -0.22) * c.k, yaw: -0.25 } }),
  body(c, set) {
    const q = (c.q = stroke(c)), g = c.more.side === "R" ? -1 : 1, x = (q.hips - 0.5) * 2 * q.big * q.w, y = (q.ribs - 0.5) * 2 * q.big * q.w; c.rest = 0;
    c.add({ pz: 0.125 * x * c.k, py: (-0.045 - 0.022 * Math.sin(q.u * TAU * 2 - 0.6)) * q.w * c.k, ppitch: 0.07 * x + 0.03 * q.w, pitch: 0.20 * y + 0.05 * q.w, yaw: g * (0.10 - 0.09 * y) * q.w, pyaw: g * 0.07 * q.w, roll: g * -0.04 * y, proll: g * 0.03 * x, nod: -0.20 * y - 0.03, shrugL: 0.05 * (1 - q.arms) * q.w, shrugR: 0.05 * (1 - q.arms) * q.w }); set({ smile: 0.2 });
  },
  hands(c) {
    const q = c.q, s = shaft(c, q), d = v.unit(v.sub(s.to, s.from)), g = c.more.side === "R" ? -1 : 1, near = g > 0 ? "L" : "R", far = g > 0 ? "R" : "L", roll = 0.35 * Math.cos(q.u * TAU); // the wrists turn the blade over at each end
    c.hand(far, v.add(v.mad(s.from, d, 0.05), [-g * 0.045, 0.030, -0.055]), { frame: "body", elbow: [-g, -0.55, -0.5], dir: [g * 0.75, -0.05 + 0.2 * roll, 0.65], palm: [0, -1, 0.35 + roll], hold: "grip", w: q.w }); c.hand(near, v.add(v.mad(s.from, d, 0.30), [g * 0.040, 0.032, -0.050]), { frame: "body", elbow: [g, -0.45, -0.7], dir: [-g * 0.55, -0.05 + 0.2 * roll, 0.80], palm: [0, -1, 0.35 + roll], hold: "grip", w: q.w });
  },
  oar(c) { if (!c.q || c.q.w < 0.6) return null; const s = shaft(c, c.q); return { from: c.me.fromBody(s.from), to: c.me.fromBody(s.to) }; },
};

// In the boat with her: the same rocking, half a beat late. more: beat, phase, and seat if they're sitting.
const rides = (c) => { const u = c.tau / (c.more.beat ?? 2.8) + (c.more.phase ?? 0) - 0.125; return { fore: Math.sin(u * TAU - 1.2), side: Math.sin(u * TAU * 0.5) }; };
const aboard = {
  carried: true, ease: 5, gaze: 0.8, get out() { return 0; }, feet: (c) => ({ wide: c.more.seat ? 0.9 : 1.25, L: { z: 0.05 }, R: { z: -0.05 } }),
  body(c, set) { if (c.more.seat) LOW.sit.body(c, set); const r = rides(c), k = c.more.seat ? 0.6 : 1; c.add({ pz: 0.036 * r.fore * k, pitch: -0.080 * r.fore * k, nod: 0.050 * r.fore * k, px: c.more.seat ? 0 : 0.034 * r.side, roll: 0.075 * r.side * k, tilt: -0.055 * r.side * k, py: c.more.seat ? 0 : -0.022 - 0.010 * r.fore }); set({ smile: 0.24 }); },
  hands(c) { if (c.more.seat) return LOW.sit.hands(c); const r = rides(c); for (const [s, g] of [["L", 1], ["R", -1]]) c.arm(s, [g * (0.30 + 0.07 * r.side * g), -0.93, 0.10 - 0.05 * r.fore], [g * (0.26 + 0.09 * r.side * g), -0.86, 0.36], { dir: [g * 0.2, -0.75, 0.5], palm: [-g * 0.5, -0.8, 0], hold: "easy", w: 0.8 * move(c.tau, 0, 0.8) }); },
};

// Left, two, three; right, two, three. The boat's tipping, arms out, don't be afraid. Forward; back. And over: a turn on
// the spot, sleeves in the air, everybody wet. Thirty-two beats, and round again. more.beat: seconds to a beat; a foot
// comes down on each beat it says. elapsed is counted from the first.
const LINES = [[0, "banner", "L"], [4, "banner", "R"], [8, "crane", "L"], [10, "crane", "R"], [12, "crane", "L"], [14, "crane", "R"], [16, "point", "R"], [20, "trail", "R"], [24, "thrown", "L"], [29, "gather", "R"]];
const beats = (c) => (c.tau ?? 0) / (c.more.beat ?? 0.55);
const three = (b) => [0, 1, 2].reduce((s, i) => s + move(b, i - 0.72, 0.85), 0) / 3; // three steps' worth of going, in three pushes
const steps = {
  ease: 7, gaze: 0.35, small: 0.8, silk: () => ({ out: 1, supple: 1 }), feet: () => ({ wide: 0.95 }),
  place(c, r) { const b = beats(c), n = Math.floor((b + 0.9) / 32), u = b - n * 32, far = 0.66 * lerp(1, 0.7, c.old), x = far * (three(u) - three(u - 4)), z = far * 0.9 * (three(u - 16) - three(u - 20)), H = r.heading, turn = TAU * (n + move(u, 23.8, 4.4)); return { at: [r.at[0] + Math.cos(H) * x + Math.sin(H) * z, r.at[1], r.at[2] - Math.sin(H) * x + Math.cos(H) * z], heading: H + (b > -1 ? turn : 0) }; },
  beat(c) { // a foot down on the beat: left first going left, right first going right, and little ones through the turn
    const b = beats(c), u = ((b % 32) + 32) % 32, h = u % 4, often = 1 / (c.more.beat ?? 0.55); if (b < -0.7 || (c.T !== null && c.tau > c.T - 0.3)) return null; const line = Math.floor(((u + 0.65) % 32) / 8), second = ((u + 0.65) % 8) >= 4;
    if (line === 1) return null; if (h > 2.05 && h < 3.35 && !(line === 3 && !second)) return null; return { at: b + (second ? 1 : 0), often };
  },
  body(c, set) {
    const b = beats(c), u = ((b % 32) + 32) % 32, big = lerp(0.9, 0.55, c.old); let i = LINES.length - 1; while (i > 0 && u < LINES[i][0] - 0.5) i--; if (u >= 31.5) i = 0; const from = LINES[(i + LINES.length - 1) % LINES.length], to = LINES[i], x = (u >= 31.5 ? u - 32 : u) - to[0] + 0.5, tips = u > 7.5 && u < 16 ? smooth(7.5, 8.5, u) * (1 - smooth(15.2, 16, u)) : 0;
    c.w = move(c.tau, 0, 0.7) * (c.T === null ? 1 : 1 - move(c.tau, c.T - 0.9, 0.9)); c.o = between(sided(from[1], from[2]), sided(to[1], to[2]), Math.min(1, x / 2.1), big); const o = { ...c.o, back: 0, cross: 0, tip: 0, rest: 0 }; bodyOf(c, o, c.w);
    const tip = Math.sin(((u - 7.5) / 2) * Math.PI) * tips * c.w, down = nudge(frac(u), 0, 0.9, 0.3) * (u < 28.5 ? 1 : 0) * c.w; c.rest = 0.95 * tip; // over she goes, and back
    c.add({ roll: 0.17 * tip * big, px: 0.035 * tip, tilt: -0.10 * tip, proll: -0.05 * tip, py: -0.022 * down - 0.03 * Math.abs(tip) }); set({ smile: 0.6, open: 0.18 * tips + 0.3 * nudge(u, 24, 28) });
  },
  hands(c) { handsOf(c, c.o, c.w); },
};
void clamp;
export const ACTS = { scull, aboard, steps };
