// Things one person does on their feet. How an act is written: acts.js.
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { chance, choices, drift, keys, move, nudge, ring, there } from "./time.js";
import { landmark, pinch } from "./touch.js";
import * as v from "../vec.js";

const both = (fn) => { fn("L", 1); fn("R", -1); };
const G = (c) => (c.main === "L" ? 1 : -1), OFF = { L: "R", R: "L" };
const lasts = (c, usual) => (c.T ?? usual) / c.slow;

/** Hands held out in front, palms up. up: 0 to 1. */
export function heldOut(c, up) {
  if (up <= 0.001) return; const { k, m, t } = c, g = m.girth(1.05 * k).f, breath = 0.006 * Math.sin(t * 1.5);
  both((s, d) => { c.hand(s, [d * 0.13 * k, (0.80 + 0.255 * up) * k + breath, lerp(0.14, 0.27, up) * k + g], { frame: "body", elbow: [d * 0.6, -1, -0.5], dir: [-d * 0.05, lerp(-0.7, 0.10, up), 1], palm: [-d * lerp(0.9, 0.18, up), 1, 0.1], hold: "cup", w: smooth(0, 0.35, up) }); });
}

export const ACTS = {
  // A hand laid flat on a door that's as warm as somebody, and kept there. side: 0 the west door, 1 the east, and so which hand.
  door: { holds: 24, looks: false,
    body(c, set) { const w = move(c.tau, 0.1, 1.1), s = c.more.side ? 1 : -1, breath = Math.sin(c.t * 0.9); c.rest = 0; c.add({ pitch: 0.07 * w + 0.008 * breath, yaw: -0.10 * s * w, tilt: 0.09 * s * w, nod: 0.04 * w }); set({ lids: 1 - 0.35 * w, smile: 0.16 * w, inner: 0.25 * w }); },
    hands(c) { const s = c.more.side ? "R" : "L", g = c.more.side ? -1 : 1, w = move(c.tau, 0.1, 1.0), k = c.k; c.hand(s, [g * 0.13, 0.055 * k, 0.50 * k], { elbow: [g * 0.7, -1, -0.1], dir: [0, 1, 0.12], palm: [0, 0, 1], hold: "flat", w }); },
  },
  // One hand up for a paper lamp that's coming down on its string: the eyes follow it down, and stay on it.
  lamp: { looks: false,
    body(c, set) { const t = c.tau / c.slow, T = lasts(c, 14), w = there(t, 0.1, 0.9, T - 1.4, 1.1), up = 1 - move(t, 0.9, 1.7); c.rest = 0; c.add({ pitch: (0.03 - 0.07 * up) * w, nod: (0.05 - 0.34 * up) * w, tilt: 0.06 * move(t, 2.4, 1.2) * w }); set({ smile: 0.55 * move(t, 1.8, 1.0) * w, brows: 0.5 * up * w, lids: 1 }); },
    hands(c) { const t = c.tau / c.slow, T = lasts(c, 14), w = there(t, 0.15, 1.1, T - 1.4, 1.1), k = c.k, g = G(c); if (w > 0) c.hand(c.main, [g * 0.06, (-0.09 + 0.012 * Math.sin(t * 1.3)) * k, 0.40 * k], { elbow: [g * 0.7, -1, -0.2], dir: [-g * 0.1, 0.25, 1], palm: [0, 1, -0.15], hold: "cup", w }); },
  },
  // Something put on a ledge at the height of the chest, or taken from one: carried up in both hands, set down, and let go of a finger at a time, with a look at it after.
  shelve: { looks: false,
    body(c, set) { const t = c.tau / c.slow, T = lasts(c, 5), w = there(t, 0.15, 1.0, T - 1.9, 1.1); c.rest = 0; c.add({ pitch: 0.11 * w, py: -0.006 * w, nod: 0.10 * w, tilt: 0.07 * move(t, T - 1.6, 0.8) * (1 - move(t, T - 0.5, 0.5)) }); set({ lids: 1 - 0.15 * w, smile: 0.25 * move(t, T - 1.6, 0.7) }); },
    hands(c) { const t = c.tau / c.slow, T = lasts(c, 5), w = there(t, 0.15, 1.0, T - 1.9, 1.1), k = c.k; if (w <= 0) return; for (const [s, g] of [["L", 1], ["R", -1]]) c.hand(s, [g * lerp(0.075, 0.12, move(t, T - 2.3, 0.4)), lerp(-0.12, 0.03, move(t, 0.3, 1.0)) * k, lerp(0.32, 0.47, move(t, 0.5, 1.1)) * k], { elbow: [g * 0.7, -1, -0.2], dir: [-g * 0.25, 0.25, 1], palm: [-g, 0.35, 0], hold: "easy", w }); },
  },
  // The whole arm goes up, and it's the forearm that waves; the hand and the sleeve are late to it. For somebody far off, higher and slower.
  wave: {
    body(c, set) {
      const t = c.tau / c.slow, T = lasts(c, 4), w = there(t, 0.10, 0.55, T - 0.8, 0.75), g = G(c); c.rest = -g * 0.8;
      c.add({ py: -0.010 * nudge(t, 0, 0.35), roll: -g * 0.055 * w, tilt: g * 0.10 * w, yaw: g * 0.07 * w, pitch: -0.045 * w, ["shrug" + c.main]: 0.09 * w }); set({ smile: lerp(0.2, 0.8, move(t, 0.05, 0.6)), brows: 1.5 * nudge(t, 0, 0.9) + 0.4 * w, open: 0.25 * nudge(t, 0.35, 1.9) });
    },
    hands(c) {
      const t = c.tau / c.slow, T = lasts(c, 4), far = c.more.far ?? (T > 4.4 || c.apart > 6), g = G(c), w = there(t, 0.10, 0.60, T - 0.85, 0.85); if (w <= 0) return;
      const each = far ? 1.05 : 0.64, m = (t - 0.35) / each, n = m + 0.13 * Math.sin(m * 1.9 + c.seed) - 0.75 * move(m, 3.1, 1.2) * (T > 3.6 ? 1 : 0), i = Math.floor(n), big =
        (1 - 0.6 * nudge(m, 2.6, 4.6)) * lerp(far ? 0.30 : 0.34, far ? 0.50 : 0.46, chance(i, c.seed)) * move(t, 0.35, 0.5) * (1 - move(t, T - 1.3, 0.6)), a = Math.sin(n * TAU) * big, late = Math.sin(n * TAU - 1.0) * big, tired = far ? 0.10 * smooth(2, 9, t) : 0;
      c.arm(c.main, far ? [g * (0.52 + 0.34 * late), 0.68 - tired - 0.10 * a, 0.24] : [g * (0.72 + 0.30 * late), -0.30 + 0.12 * a, 0.50], [g * ((far ? 0.10 : 0.16) + a), 1, 0.10], { dir: [g * (0.05 + a + (a - late) * -1.5 + 0.0), 1, 0.05], palm: [g * 0.1, 0, 1], hold: "open", w });
    },
  },

  // Hands meet in the sleeves before the breast, go out in a ring as the back bends over them, and the head comes up last.
  bow: {
    body(c, set) {
      const T = clamp(lasts(c, 4), 2.6, 5.5), t = c.tau / c.slow, down = keys(t, [[0.45, 0], [1.35, 1], [T - 1.35, 0.97], [T - 0.15, 0]]), head = keys(t, [[0.30, 0], [1.05, 1], [T - 1.15, 1], [T, 0]]), deep = (c.more.deep ? 1.35 : 1) * lerp(1, 0.68, c.old), up = nudge(t, 0, 0.75);
      c.rest = 0; c.add({ pitch: -0.05 * up + 0.42 * deep * down, py: 0.004 * up - 0.012 * down, ppitch: 0.34 * deep * down, pz: -0.105 * deep * down, nod: -0.04 * up + 0.34 * head, shrugL: 0.05 * up, shrugR: 0.05 * up }); set({ lids: 1 - 0.8 * smooth(0.3, 0.9, head), smile: 0.28 }); c.w = down;
    }, looks: false, feet: () => ({ wide: 0.75 }),
    hands(c) {
      const T = clamp(lasts(c, 4), 2.6, 5.5), t = c.tau / c.slow, w = there(t, 0.02, 0.6, T - 0.75, 0.8), out = keys(t, [[0.4, 0], [1.25, 1], [T - 1.3, 1], [T - 0.4, 0]]), f = c.m.girth(1.22 * c.k).f + 0.005 * c.m.f.bust;
      both((s, g) => c.hand(s, [g * 0.045, lerp(-0.02, 0.05, out) * c.k + (g > 0 ? 0.018 : 0), f + lerp(0.13, 0.32, out) * c.k + (g > 0 ? 0.045 : 0)], { elbow: [g, lerp(-0.9, -0.25, out), 0.25], dir: [-g, 0.12, 0.15], palm: [0, 0, -1], hold: "flat", w }));
    },
  },

  // Whoever has the floor speaks in phrases, a gesture to a phrase; the other listens, nods, and has it next.
  talk: {
    body(c, set) {
      const p = speech(c), h = heard(c); c.p = p; const on = p.on;
      c.add({ nod: on * (0.09 * p.beat - 0.03 * p.lift) + (1 - on) * h.nod, tilt: on * 0.06 * p.lean + (1 - on) * h.tilt, pitch: on * (0.02 + 0.035 * p.stroke) + (1 - on) * 0.03, yaw: on * 0.07 * p.lean * p.stroke, roll: 0.02 * on * p.lean }); set({ open: on * p.mouth, brows: on * 1.3 * p.lift + (1 - on) * 0.5 * h.lift, smile: on ? 0.26 : 0.34 });
    }, gaze: 0.95, near: true,
    hands(c) { gestures(c, c.p, c.p.on); },
  },
  listen: { body(c, set) { const h = heard(c); c.add({ nod: h.nod, tilt: h.tilt, pitch: 0.03 }); set({ smile: 0.34, brows: 0.5 * h.lift }); } },

  clap: {
    body(c, set) { c.add({ pitch: 0.03, nod: -0.02 }); set({ smile: 0.8, open: 0.12 }); },
    hands(c) { const t = c.tau / c.slow, T = lasts(c, 5), w = there(t, 0, 0.4, T - 0.5, 0.5), often = lerp(2.9, 3.6, c.me.manner.quick - 0.3), x = Math.abs(Math.sin((t - 0.2) * often * Math.PI)), gap = 0.018 + 0.095 * Math.pow(x, 0.7) * (0.8 + 0.2 * drift(t, c.seed)), f = c.m.girth(1.2 * c.k).f + 0.007 * c.m.f.bust; c.hand("L", [0.01 + gap * 0.35, -0.02, f + 0.16], { elbow: [1, -0.9, -0.2], dir: [-0.35, 0.65, 0.75], palm: [-0.9, 0.15, -0.3], hold: "flat", w }); c.hand("R", [-0.005 - gap, -0.025 + 0.03 * x, f + 0.165], { elbow: [-1, -0.8, -0.2], dir: [0.45, 0.75, 0.55], palm: [0.9, -0.25, 0.2], hold: "flat", w }); },
  },
  cheer: {
    body(c, set) { const t = c.tau / c.slow, T = lasts(c, 4), w = there(t, 0.08, 0.45, T - 0.8, 0.8), hop = Math.pow(Math.abs(Math.sin(t * 4.4)), 0.7) * lerp(1, 0.4, c.old); c.add({ pitch: -0.10 * w, nod: -0.12 * w, py: (-0.035 * (1 - hop) - 0.03 * nudge(t, 0, 0.35)) * w }); c.hop = hop * w; set({ smile: 1, open: 0.55 * w, brows: 1.6 * w }); },
    feet(c) { const t = c.tau / c.slow, hop = Math.pow(Math.abs(Math.sin(t * 4.4)), 0.7); return { L: { tip: -0.5 * hop }, R: { tip: -0.5 * hop } }; },
    hands(c) { const t = c.tau / c.slow, T = lasts(c, 4), w = there(t, 0.02, 0.5, T - 0.85, 0.85); both((s, g) => { const q = Math.sin(t * 4.4 * 2 - 0.9 + g * 0.5); c.arm(s, [g * (0.42 + 0.05 * q), 0.85, 0.20], [g * (0.25 + 0.12 * q), 0.95, 0.12 + 0.05 * q], { dir: [g * (0.25 + 0.3 * Math.sin(t * 8.8 - 1.7)), 1, 0], palm: [0, 0, 1], hold: "open", w }); }); },
  },

  // Held out, waiting for an answer. Waiting isn't still: a breath, a look down at them, held out again a little further.
  offer: {
    body(c, set) {
      const t = c.tau / c.slow, w = move(t, 0.1, 1.0), hope = Math.max(0, drift(c.t / 5, c.seed + 4)); c.rest = 0.3 * G(c); c.w = w; c.hope = hope;
      c.add({ pitch: 0.055 * w + 0.03 * hope, pz: 0.018 * w, tilt: 0.07 * w * G(c), nod: 0.02 * w, shrugL: 0.03 * w, shrugR: 0.03 * w }); set({ smile: 0.42 * w, brows: 1.0 * w, inner: 0.5 * w }); const down = choices(c.t, c.seed + 3, 9, 0.5, (i) => (chance(i, c.seed + 5) > 0.55 ? 1 : 0)); c.add({ nod: 0.30 * down * w }); set({ lids: 1 - 0.25 * down });
    },
    hands(c) { const t = c.tau / c.slow, w = keys(t, [[0.15, 0], [1.15, 1.03], [1.6, 1]]); heldOut(c, w * (0.94 + 0.06 * c.hope) - 0.05 * smooth(8, 60, c.tau)); },
  },
  // Nobody took them. They notice; the hands stay a moment longer, then lower as if they'd something in them, and close.
  lapse: {
    ease: 5, looks: false, body(c, set) {
      const t = c.tau / c.slow, know = move(t, 0.5, 1.4), go = move(t, 5.2, 2.2), breath = nudge(t, 0.9, 3.0, 0.45); c.rest = -0.3 * G(c);
      c.add({ nod: 0.33 * know * (1 - go) - 0.03 * go, pitch: 0.055 + 0.05 * know - 0.06 * go - 0.05 * breath, shrugL: 0.05 * breath - 0.05 * know * (1 - go), shrugR: 0.05 * breath - 0.05 * know * (1 - go), turn: 0.62 * go * G(c), yaw: 0.10 * go * G(c), tilt: 0.05 * know }); set({ inner: 0.9 * know * (1 - 0.5 * go), smile: lerp(0.40, 0.08, know), lids: 1 - 0.45 * know * (1 - go), gy: -1.2 * know * (1 - go) });
    },
    hands(c) { const t = c.tau / c.slow, down = keys(t, [[1.1, 1], [2.1, 0.90], [4.6, 0.12], [5.4, 0]]); heldOut(c, down); if (down > 0) both((s) => c.fingers(s, "clasp", 0.6 * move(t, 2.2, 2.2) * smooth(0, 0.35, down))); },
  },

  // A small cup in one hand, the other's sleeve lifted before the mouth: down, a look at it, up, the head back a little, and a breath after.
  // Reeve's: thread drawn off a hank in one hand, out to the other arm's length, a look along it, and gathered in again.
  measure: {
    out: 0.8,
    body(c, set) { const n = (c.n = span(c)), g = G(c), w = (c.w = move(c.tau, 0.1, 1.1)); c.rest = -0.4 * g; c.add({ yaw: -g * 0.10 * n.out * w, tilt: g * 0.05 * n.out * w, nod: w * (0.16 - 0.14 * n.look), roll: -g * 0.03 * n.out * w }); set({ smile: 0.14, lids: 1 - 0.22 * w * (1 - n.look) }); },
    hands(c) {
      const { n, w, k } = c, g = G(c), hank = [-g * 0.17, 1.13 * k, 0.27], from = v.add(hank, [g * 0.075, 0.015, 0.01]), full = [g * 0.60 * k, 1.27 * k + 0.12 * n.high, 0.20];
      c.hand(OFF[c.main], hank, { frame: "body", elbow: [-g, -0.75, -0.15], dir: [g * 0.75, 0.15, 0.6], palm: [g * 0.2, 0.2, -1], hold: "pinch", w });
      c.hand(c.main, v.add(v.mix(from, full, n.out), [0, 0.05 * Math.sin(Math.PI * n.out), 0.10 * Math.sin(Math.PI * n.out)]), { frame: "body", elbow: [g, -0.6 + 0.35 * n.out, -0.25], dir: v.mix([-g * 0.7, 0.1, 0.7], [g * 0.75, 0.45, 0.45], n.out), palm: v.mix([-g * 0.3, -0.2, -0.9], [-g * 0.2, -0.75, -0.5], n.out), hold: "pinch", w });
    },
    props(c) {
      if (!(c.w > 0.9)) return []; const off = pinch(c, OFF[c.main]), g = G(c), line = (from, to) => ({ kind: "bluethread", from, to }), down = [[0.012, 0.21], [-0.010, 0.26], [0.004, 0.235]].flatMap(([x, l], i) => { const top = v.add(off, [0, 0, 0]), low = v.add(off, v.mv(v.ry(c.me.heading), [g * x * 2.2, -l, 0.02 * (i - 1)])); return [line(top, low)]; });
      return [line(off, pinch(c, c.main)), ...down];
    },
  },

  drink: {
    looks: false, props: (c) => cupOf(c, sip(c)), body(c, set) { c.p = sip(c); c.rest = -0.5 * G(c); sipBody(c, set, c.p); }, hands(c) { sipHands(c, c.p); },
  },

  // Tea from the small pot (src/tea.js): slowly, from one end to the other of what's on the tray, at `over` (the lake's numbers); or into a cup, that's then held out to somebody.
  pour: { looks: false,
    body(c, set) { const t = c.tau / c.slow, w = there(t, 0.1, 1.2, 5.8, 1.1), O = c.more.over, o = O ? 1 : 0, far = O ? Math.max(0, Math.hypot(O[0] - c.me.root[0], O[2] - c.me.root[2]) - 0.48) : 0; c.rest = 0; c.add({ pitch: (o ? Math.min(0.5, 0.34 + far) : 0.05) * w, pz: -0.05 * o * w, nod: (o ? 0.26 : 0.20) * w * (o ? 1 : 1 - move(t, 3.0, 0.7)), tilt: 0.05 * w * G(c) }); set({ lids: 1 - 0.32 * w * (o ? 1 : 1 - move(t, 3.0, 0.7)), smile: 0.18 + 0.25 * move(t, 4.6, 1) }); },
    hands(c) {
      const t = c.tau / c.slow, w = there(t, 0.1, 1.1, 6.0, 0.95), g = G(c), k = c.k; if (w <= 0) return; const q = (c.q = pouring(c, t)), z = c.m.girth(1.1 * k).f;
      const off = c.more.over ? 0 : move(t, 3.1, 0.9);          // the pot's put by, and the cup held out in both hands
      c.hand(c.main, v.mix(q.hand, [g * 0.05, 0.93 * k, z + 0.21], off), { frame: "body", elbow: [g, -0.55, -0.35], dir: v.mix([-g * (c.more.over ? 0.35 : 1), -0.25 - 0.3 * q.tip, c.more.over ? 1 : 0.55], [-g * 0.35, 0.1, 1], off), palm: v.mix([-g, -0.15, 0.1], [-g, 0.3, 0], off), hold: off > 0.5 ? "cup" : "grip", w });
      if (c.more.over) c.hand(OFF[c.main], v.add(q.hand, [-g * 0.075, 0.075, 0.075]), { frame: "body", elbow: [-g, -0.6, -0.35], dir: [g * 0.75, -0.45, 0.55], palm: [0, -1, 0.1], hold: "easy", w });          // the lid's held on
      else c.hand(OFF[c.main], v.mix(v.add([-g * 0.10, 0.99 * k, z + 0.13], c.memo.under ?? [0, 0, 0]), [-g * 0.05, 0.93 * k, z + 0.21], off), { frame: "body", elbow: [-g * 0.8, -1, -0.2], dir: v.mix([g * 0.7, 0.05, 0.7], [g * 0.35, 0.1, 1], off), palm: v.mix([g * 0.2, 1, 0], [g, 0.3, 0], off), hold: "cup", w });
    },
    props(c) {
      const t = c.tau / c.slow, w = there(t, 0.25, 0.4, 6.4, 0.4), q = c.q; if (!(w > 0.02) || !q) return []; // Its spout's never pointed at whoever it's for (壺嘴不對人): it goes across, to the cup in the other hand, and stays so.
      const h = c.me.heading - (c.more.over ? 0 : 1.15 * G(c)), F = [Math.sin(h), 0, Math.cos(h)], a = q.tip * 0.85, along = v.add(v.mul([0, 1, 0], Math.cos(a)), v.mul(F, Math.sin(a))), face = v.add(v.mul(F, Math.cos(a)), v.mul([0, -1, 0], Math.sin(a))), at = v.mad(pinch(c, c.main), F, 0.045), tip = v.add(at, v.add(v.mul(along, 0.024), v.mul(face, 0.083))), by = c.more.over ? 1 : 1 - move(t, 2.95, 0.3), out = by > 0.02 ? [{ kind: "teapot", from: at, along, face, w: w * by }] : [];
      const held = move(t, 3.1, 0.9), cup = !c.more.over && v.mix(pinch(c, OFF[c.main]), v.mix(pinch(c, "L"), pinch(c, "R"), 0.5), held); if (cup && t < 4.6 /* it's in their hands then */) out.push({ kind: c.more.tea === "jasmine" ? "jasmine" : "cup", at: v.add(cup, [0, 0.022, 0]), w, open: t - 1.5 });
      // Tea falls straight down: the hand with the cup finds its way to under the spout, however long their arms are.
      if (cup && t > 0.6 && t < 2.7) { const e = v.sub(v.add(tip, [0, -0.075, 0]), v.add(cup, [0, 0.022, 0])), s = Math.sin(c.me.heading), k = Math.cos(c.me.heading), was = c.memo.under ?? [0, 0, 0]; c.memo.under = v.add(was, v.mul([e[0] * k - e[2] * s, e[1], e[0] * s + e[2] * k], 0.12)).map(x => clamp(x, -0.16, 0.16)); }
      if (q.runs > 0.5) out.push({ kind: "stream", from: tip, to: cup ? v.add(cup, [0, 0.026, 0]) : [tip[0], Math.min(tip[1] - 0.02, c.more.over[1] - 0.045), tip[2]] }); return out;
    },
  },

  // Gone quiet: whoever is away stands with folded hands and shut eyes until they're back.
  doze: {
    looks: false, body(c, set) { const w = move(c.tau, 0, 2.5); c.add({ nod: 0.20 * w + 0.02 * Math.sin(c.t * 1.2) * w, pitch: 0.05 * w, tilt: 0.08 * w * (chance(1, c.seed) > 0.5 ? 1 : -1), roll: 0.012 * Math.sin(c.t * 0.55) * w }); set({ lids: 1 - w, smile: 0.10 }); },
    hands(c) { const w = move(c.tau, 0.2, 1.8), g = c.m.girth(1.02 * c.k), z = g.f + 0.075; both((s, d) => c.hand(s, [-d * 0.035, 1.02 * c.k + d * 0.018, z + (d > 0 ? 0.035 : 0)], { frame: "body", elbow: [d, -0.75, -0.1], dir: [-d, 0.0, -0.1], palm: [0, -0.2, -1], hold: "easy", w })); },
  },
};

/** Who's speaking, and where they are in what they're saying. */
function speech(c) {
  const t = c.t, turns = c.partner && ["talk", "listen"].includes(c.partner.act.name) && c.partner.act.others.includes(c.me); let on = 1;
  if (turns) { const n = Math.floor(t / 4.6 + chance(3, c.act.memo.pair ??= pairSeed(c)) ), mine = (i) => ((i % 2 === 0) === c.first ? 1 : 0), u = t / 4.6 + chance(3, c.act.memo.pair) - n; on = lerp(mine(n - 1), mine(n), move(u, 0, 0.12)); }
  on *= move(c.tau, 0, 0.5) * (c.left < 0.6 ? c.left / 0.6 : 1);
  const long = 2.3, x = t / long + c.seed, i = Math.floor(x), u = (x - i) * long, kind = chance(i, c.seed + 1), syll = Math.max(0, Math.sin(t * 13.1 + 2.1 * Math.sin(t * 3.7))) * (0.45 + 0.55 * drift(t * 4, c.seed + 2)), breath = 1 - nudge(u, long - 0.55, long, 0.5);
  return { on, i, u, kind, lean: chance(i, c.seed + 3) * 2 - 1, stroke: there(u, 0.10, 0.45, 1.35, 0.75), prep: nudge(u, 0, 0.35), beat: nudge(u, 0.35, 0.85, 0.35) + 0.6 * nudge(u, 1.0, 1.4, 0.4), lift: nudge(u, 0.1, 1.0) * (kind > 0.5 ? 1 : 0), mouth: clamp(0.62 * syll * breath) };
}
const pairSeed = (c) => { const a = c.me.seed, b = c.partner.seed; return Math.min(a, b) + 0.31 * Math.max(a, b); };
function heard(c) { const long = 3.4, x = c.t / long + c.seed * 1.3, i = Math.floor(x), u = (x - i) * long, yes = chance(i, c.seed + 6) > 0.4 ? 1 : 0; return { nod: yes * (0.13 * nudge(u, 0.3, 0.85, 0.45) + 0.08 * nudge(u, 0.85, 1.35, 0.45)), tilt: choices(c.t, c.seed + 8, 7, 0.9, (j) => (chance(j, c.seed + 9) - 0.5) * 0.26), lift: nudge(u, 1.2, 2.4) * (1 - yes) }; }
/** One gesture to a phrase: offered on an open palm, set down, drawn to the breast, opened with both; some have none. */
function gestures(c, p, on) {
  const { k, m } = c, f = m.girth(1.12 * k).f + 0.004 * m.f.bust, held = c.holding > 0.5, g = held || chance(p.i, c.seed + 4) > 0.25 ? G(c) : -G(c), s = g > 0 ? "L" : "R", o = g > 0 ? "R" : "L", small = lerp(1, 0.75, c.old), y = -0.17 * k, r = chance(p.i, c.seed + 5), bob = 0.03 * nudge(p.u, 0.95, 1.35, 0.4);
  both((h, d) => held && h !== c.main ? 0 : c.hand(h, [d * 0.085, y - 0.02 + 0.01 * d, f + 0.085 + (d > 0 ? 0.03 : 0)], { elbow: [d, -0.7, -0.4], dir: [-d * 0.85, -0.15, 0.45], palm: [-d * 0.2, -0.3, -0.9], hold: "easy", w: 0.92 * on }));
  if (p.kind < 0.2) return; const w = p.stroke * on, from = -0.05 * p.prep;
  if (p.kind < 0.5) c.hand(s, [g * (0.17 + 0.10 * r) * small, y + 0.13 + 0.06 * r - bob + from, f + 0.24 * small], { elbow: [g * 0.7, -1, -0.4], dir: [g * (0.15 + 0.3 * r), 0.25, 1], palm: [-g * 0.35, 1, 0.1], hold: "cup", curl: -0.1, w });
  else if (p.kind < 0.68) c.hand(s, [g * 0.13, y + 0.16 - 2.2 * bob + from, f + 0.23 * small], { elbow: [g * 0.8, -0.9, -0.3], dir: [-g * 0.15, 0.35, 0.95], palm: [-g * 0.7, -0.6, 0.1], hold: "orchid", w });
  else if (p.kind < 0.82) c.hand(s, [g * 0.03, 0.03 * k + from, f + 0.052], { elbow: [g, -0.75, 0], dir: [-g * 0.9, 0.4, -0.1], palm: [0, 0, -1], hold: "easy", w });
  else for (const [h, d] of held ? [[s, g]] : [[s, g], [o, -g]]) c.hand(h, [d * (0.21 + 0.05 * r), y + 0.10 - bob + from, f + 0.20 * small], { elbow: [d * 0.8, -1, -0.4], dir: [d * 0.45, 0.2, 1], palm: [-d * 0.2, 1, 0.1], hold: "cup", curl: -0.12, w });
}
// Where the hand with the pot is, before them; how far it's tipped, and whether tea's running.
function pouring(c, t) {
  const g = G(c), { k } = c, O = c.more.over; if (!O) { const z = c.m.girth(1.1 * k).f, tip = there(t, 0.9, 0.5, 2.5, 0.5); return { tip, runs: t > 1.35 && t < 2.6 ? 1 : 0, hand: [g * 0.115, (1.13 - 0.10 * move(t, 3.0, 0.8)) * k, z + lerp(0.12, 0.06, move(t, 3.0, 0.8))] }; }
  const r = c.me.root, h = c.me.heading, x = O[0] - r[0], z = O[2] - r[2], side = x * Math.cos(h) - z * Math.sin(h), on = x * Math.sin(h) + z * Math.cos(h), tip = there(t, 1.0, 0.7, 5.3, 0.6), along = 0.036 * (1 - 2 * move(t, 1.9, 3.3));
  return { tip, runs: t > 1.7 && t < 5.5 ? 1 : 0, hand: [side + along, O[1] - r[1] + 0.155 + 0.05 * Math.sin(Math.PI * move(t, 1.8, 3.6)), on - 0.185] };
}
/** The parts of a drink, by one's own clock. */
// One length of thread every five seconds or so, no two quite alike; one in four is held up to the light and looked along.
function span(c) {
  const T = 5.2, m = (c.t + c.seed) / T, n = m + 0.12 * Math.sin(m * 1.3), i = Math.floor(n), u = n - i, high = chance(i, c.seed + 3) > 0.74 ? 1 : 0, out = smooth(0.04, 0.40, u) * (1 - smooth(0.68, 0.95, u)), at = smooth(0.36, 0.48, u) * (1 - smooth(0.62, 0.72, u));
  return { i, out, look: at * (0.45 + 0.55 * high), high: high * at };
}
// A cup: drinking on their feet (drink), or on a seat with one in their hands (sit, in low.js). p is how far along a sip is, and p.w how much of the hands is at it.
const sip = (c) => sipping(c.tau / c.slow, Math.max(4.2, lasts(c, 5.5)));
// What's in it, in the tea house, is told with the act (src/tea.js): the jasmine's flowers open; and a cookie's eaten by the same hands, one to hold it and one under it for the crumbs.
export const cupOf = (c, p) => (p.w > 0.05 ? [{ kind: p.bites || c.more.bite && c.act.name === "drink" ? "cookie" : c.more.tea === "jasmine" ? "jasmine" : "cup", open: c.more.cup ? c.t - c.more.cup / 1000 : c.tau, hand: c.main, steady: 1 - 0.85 * (p.up ?? 0) /* not spilt */, w: smooth(0.05, 0.5, p.w) }] : []);
export function sipBody(c, set, p) { const g = G(c); c.add({ nod: 0.16 * p.look + 0.05 * p.up - 0.30 * p.tip, pitch: 0.03 * p.look - 0.05 * p.tip, tilt: 0.03 * p.up * g, turn: 0.06 * p.up * g }); set({ lids: 1 - 0.3 * p.look - 0.55 * p.tip, pucker: 0.6 * p.near * (1 - p.done), smile: 0.2 + 0.4 * p.done, gy: -1.2 * p.look }); }
/** down: how much lower than on their feet the cup waits between sips. */
export function sipHands(c, p, down = 0) {
  const s = c.main, g = G(c), o = s === "L" ? "R" : "L", { m, k } = c, mouth = c.me.rig.toChest(landmark(c.me, "mouth")), low = [g * 0.10, (-0.10 - down) * k, m.girth(1.15 * k).f + 0.20], at = v.mix(low, v.add(mouth, [g * 0.040, -0.120 + 0.016 * p.tip, 0.055]), p.up);
  at[2] += 0.05 * Math.sin(Math.PI * p.up); c.hand(s, at, { elbow: [g, lerp(-1, -0.35, p.up), 0.05], dir: v.mix([-g * 0.45, 0.35, 0.85], [-g * 0.62, 0.72 + 0.2 * p.tip, 0.05], p.up), palm: v.mix([-g * 0.8, 0.15, -0.3], [-g * 0.5, 0.1, -0.85], p.up), hold: "grip", curl: -0.18, w: p.w });
  c.hand(o, v.mix([-g * 0.05, (-0.12 - down) * k, m.girth(1.15 * k).f + 0.18], v.add(mouth, [-g * 0.10, -0.085, 0.13]), p.up), { elbow: [-g, lerp(-1, -0.15, p.up), 0.15], dir: [g * 0.95, 0.10, 0.12], palm: v.mix([0, 1, 0], [0, 0.1, -1], p.up), hold: "flat", w: p.w });
}
export function sipping(t, T) { const e = T - 1.4; return { w: there(t, 0, 0.6, T - 0.7, 0.7), look: nudge(t, 0.1, 1.6), up: there(t, 1.0, 0.95, e - 0.3, 0.9), near: there(t, 1.6, 0.4, e - 0.5, 0.4), tip: keys(t, [[1.85, 0], [2.7, 0.75], [e - 0.7, 1], [e - 0.25, 0]]), done: move(t, e - 0.1, 0.6) }; }
void ring;
