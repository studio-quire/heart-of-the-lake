// Sat cross-legged in a ring, on a cushion on the floor, singing: hands on the knees, or clapping, or at a drum, or one of them held out to
// whoever's being asked. For the round boat. more:
//   seat    how high the cushion is (m)
//   hits    seconds a pair of hands meets, in the act's own time, or null; next(tau): {to, since}, seconds to the next and from the last
//   drum    the same for a drum across the lap: strike(tau, "L" | "R"): {to, since}
//   asks    asks(tau): 0 to 1, how far a hand's held out
import { clamp, lerp, smooth } from "../maths.js";
import { chance, choices, drift, keys, move } from "./time.js";

const both = fn => { fn("L", 1); fn("R", -1); }, OFF = { L: "R", R: "L" };
/** How far apart two things are that meet at a moment: 0 there, 1 well before and after. They come together faster than they part. */
const apart = ({ to, since }, from = 0.13, back = 0.20) => Math.min(smooth(0, from, to), smooth(0, back, since));
/** How near a clap is, 0 to 1. Hands go wide only for one: between them they come in and down, and wait. Held out wide the whole time, everybody looked frozen. */
const ready = ({ to, since }) => Math.max(1 - smooth(0.20, 0.50, to), 1 - smooth(0.16, 0.62, since));
const NEVER = { to: 9, since: 9 };

export const ACTS = {
  round: { // not `ring`, which is one given to somebody at a wedding: called so, it took that one's place, and couples sat down on the floor
    out: 1.25, gaze: 0.9, carried: true, feet: () => ({ wide: 0.9 }),
    body(c, set) {
      const t = c.tau / c.slow, e = c.out > 0 ? c.out / c.slow : 0, k = c.k, m = c.m, seat = c.more.seat ?? 0.13;
      const a = (c.a = keys(t, [[0.1, 0], [0.5, 0.32], [1.25, 1]]) * (1 - keys(e, [[0.15, 0], [0.55, 0.55], [1.15, 1]]))), over = keys(t, [[0.05, 0], [0.6, 1], [1.3, 0]]) * 0.7 + keys(e, [[0, 0], [0.35, 1], [1.15, 0]]);
      c.clap = c.more.hits && t > 1.2 ? c.more.next(c.tau + 0.045 * (chance(3, c.seed + 21) - 0.5)) : null; /* together, and nobody to the very moment */ c.high = seat;
      c.add({ py: (seat + 0.115 * k - 0.93 * k) * a, pz: -0.10 * k * a, ppitch: 0.10 * a + 0.4 * over, pitch: 0.42 * over + 0.05 * a, nod: -0.3 * over });
      for (const [s, g] of [["L", 1], ["R", -1]]) {              // the left shin in front of the right
        const first = s === "L" ? 1 : 0; c.set({ ["f" + s]: smooth(0, 0.18, a), ["fx" + s]: lerp(g * m.joints["foot" + s][0], -g * 0.10 * k, a), ["fy" + s]: lerp(m.ankle, 0.085 * k, a) + 0.05 * Math.sin(Math.PI * a), ["fz" + s]: lerp(m.joints["foot" + s][2], (first ? 0.30 : 0.19) * k, a), ["fyaw" + s]: g * lerp(0.12, -1.15, a), ["fpitch" + s]: -0.55 * a, ["kx" + s]: lerp(0.10, 1.12, a) });
      }
      // They sway with it, each in their own time, and a clap goes through the shoulders.
      const beat = c.clap ? 1 - apart(c.clap, 0.16, 0.3) : 0, lean = choices(c.t, c.seed + 3, 9, 1.8, i => chance(i, c.seed + 8) * 2 - 1);
      // Who's singing sways to it, all to their own left and then their right, each as much as they do and a little before or after.
      const sway = (c.more.sway?.(c.tau + 0.16 * (chance(7, c.seed + 4) - 0.5)) ?? 0) * (0.7 + 0.6 * chance(8, c.seed + 4)) * a; c.add({ roll: 0.062 * sway, tilt: -0.034 * sway, yaw: 0.03 * sway, px: 0.010 * sway });
      c.add({ roll: (0.080 * drift(c.t / 2.4, c.seed) + 0.065 * lean) * a, tilt: -0.05 * drift(c.t / 2.4, c.seed) * a, yaw: 0.07 * lean * a, nod: 0.10 * beat * a, py: -0.006 * beat * a, shrugL: 0.08 * beat * a, shrugR: 0.08 * beat * a }); const warm = c.more.warm?.(c.tau) ?? 0; set({ smile: 0.34 + 0.26 * warm, glad: 0.5 * warm, brows: 0.4 * warm }); c.look = c.more.look?.(c.tau);
    },
    hands(c) {
      const { k, a } = c, w = move(c.tau / c.slow, 0.6, 0.8) * (c.out > 0 ? 1 - smooth(0, 0.35, c.out) : 1), y = c.high + 0.115 * k, f = c.m.girth(1.15 * k).f; if (w <= 0) return;
      if (c.more.strike) return both((s, g) => { const q = apart(c.more.strike(c.tau, s) ?? NEVER, 0.10, 0.16); c.hand(s, [g * (0.335 + 0.11 * q), y + 0.235 * k + 0.09 * q, 0.35 * k], { frame: "body", elbow: [g, -0.35, -0.55], dir: [-g * 0.35, -0.10 - 0.35 * q, 0.9], palm: [-g, -0.12, 0], hold: "flat", w }); });
      const claps = c.clap ? move(c.tau, 1.2, 0.5) * (1 - smooth(1.1, 1.7, Math.min(c.clap.to, c.clap.since))) : 0, soon = c.clap ? ready(c.clap) : 1, part = c.clap ? apart(c.clap) * (0.30 + (0.62 + 0.16 * chance(5, c.seed + 9)) * soon) : 0.5, open = 0.012 + 0.22 * part, asks = clamp(c.more.asks?.(c.tau) ?? 0) * (1 - claps), main = c.main;
      both((s, g) => {
        const rest = [g * 0.30 * k, y + 0.035, 0.27 * k], met = [g * (0.026 + open), y + (0.38 - 0.07 * part - 0.12 * (1 - soon)) * k, f + 0.22 - 0.03 * part - 0.03 * (1 - soon)], q = s === main ? asks : 0, held = [g * 0.20 * k, y + 0.33 * k, f + 0.36], mix = (p, r, x) => p.map((v, i) => lerp(v, r[i], x));
        c.hand(s, mix(mix(rest, met, claps), held, q), { frame: "body", elbow: mix([g, -0.5, -0.4], [g * 0.4, -1, 0], q), dir: mix(mix([g * 0.35, -0.55, 0.8], [-g * (0.15 - 0.35 * part), 0.55, 0.8], claps), [g * 0.1, 0.12, 1], q), palm: mix(mix([-g * 0.2, -1, -0.2], [-g, 0, 0.1], claps), [-g * 0.15, 1, 0], q), hold: claps > 0.5 ? "flat" : q > 0.5 ? "easy" : "cup", w });
      });
    },
  },
};
void OFF;
