// Down: on a seat, on the knees, and what's done there. Going down is as much of it as being there: hips back and ribs
// forward to pay for it, a foot slid behind, a hand finding a knee; and the way up begins by leaning over the feet.
import { AT } from "../rig.js";
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { chance, choices, drift, keys, move, nudge, ring, there } from "./time.js";
import { landmark, pinch } from "./touch.js";
import { cupOf, sipBody, sipHands, sipping } from "./alone.js";
import { CUP } from "../../../shared/teahouse.js"; import { BITES } from "../../../shared/tea.js"; import { HELPING } from "../../../shared/supper.js"; import { dishOf } from "../../../shared/dishes.js";
import * as v from "../vec.js";

const both = (fn) => { fn("L", 1); fn("R", -1); };
const G = (c) => (c.main === "L" ? 1 : -1), OFF = { L: "R", R: "L" };
/** Down on something that stops you: slow to start, still going when it arrives. */
const drop = (t, a, takes) => { const u = clamp((t - a) / takes); return u * u * (1.55 - 0.55 * u); };
const up = (c) => (c.out > 0 ? c.out / c.slow : 0); // seconds of one's own into getting up

// ---- on a seat

const SEAT = 0.465;
/** Where they are in sitting down or getting up, all worked out from the clock. */
function seating(c) {
  const t = c.tau / c.slow, e = up(c), o = smooth(0.35, 0.8, c.old), k = c.k;
  // The old let themselves down to a hand on the knee, rest there, and then drop the last of it.
  const down = lerp(drop(t, 0.32, 0.80), t < 0.95 ? 0.52 * move(t, 0.25, 0.8) : 0.52 + 0.48 * drop(t, 0.98, 0.5), o), at = 1.12 + 0.36 * o;
  const lean = keys(t, [[0.05, 0], [0.72, 1], [at, 0.92], [at + 0.60, -0.06], [at + 1.0, 0]]), hips = keys(t, [[0.08, 0], [0.42, 0.34], [at, 1]]);
  const over = keys(e, [[0, 0], [0.42, 1], [0.78, 0.72], [1.3, 0]]), rise = keys(e, [[0.36, 0], [0.62, 0.30], [1.18, 1]]), ahead = keys(e, [[0.28, 0], [1.12, 1]]);
  return { down: down * (1 - rise), back: hips * (1 - ahead), lean: lean * (1 - smooth(0, 0.1, e)) + over * 1.06, hit: ring(t, at, 0.42, 0.10) * (e > 0 ? 0 : 1), sat: move(t, at + 0.2, 0.9) * (1 - move(e, 0, 0.35)), head: nudge(t, 0, 0.8, 0.45), t, e, k };
}
function sitting(c, s, { seat = c.more.seat ?? SEAT, far = 0.40 } = {}) {
  const k = c.k, y = seat + 0.142 * k + 0.012 * (c.m.f.hip - 1); c.top = seat + 0.142 * k;
  c.add({ py: (y - 0.93 * k + 0.022 * c.old) * s.down - 0.014 * s.hit, pz: -far * k * s.back, ppitch: 0.34 * s.lean, pitch: 0.50 * s.lean + 0.03 * s.hit, nod: 0.22 * s.head - 0.34 * s.lean });
}
const inFront = (c, r, far = 0.40) => { c.me.perch = { far: far * c.k }; const w = smooth(-2.2, -0.5, c.tau), q = far * c.k * w; return { at: [r.at[0] + Math.sin(r.heading) * q, r.at[1], r.at[2] + Math.cos(r.heading) * q], heading: r.heading }; };
function lap(c, w, s) { // hands on the thighs while going down, then one in the other
  const { k } = c, y = c.top + 0.075 * k, hz = c.me.want[AT.pz], g = G(c), fold = move(s.t, 1.7 + 0.4 * c.old, 1.0) * (1 - smooth(0, 0.3, s.e)); if (w <= 0) return;
  both((h, d) => { const knee = [d * 0.105 * k, y + 0.015 - 0.10 * (1 - s.down), hz + 0.33 * k], m = d === g ? 1 : 0, rest = [d * 0.035, y + 0.035 + 0.026 * m, hz + 0.19 * k + 0.012 * m]; c.hand(h, v.mix(knee, rest, fold), { frame: "body", elbow: [d, -0.05, -0.75], dir: v.mix([-d * 0.25, -0.18, 1], [-d * 0.95, -0.08, 0.35], fold), palm: v.mix([0, -1, -0.1], [0, m ? -1 : 0.7, m ? -0.2 : -0.6], fold), hold: m ? "easy" : "cup", w }); });
}

// ---- on the knees

/** a, b: how far each knee is down, the first and the second; heels: how far they've sat back on them. */
export function kneeling(c, a, b, { heels = 0, first = OFF[c.main] } = {}) {
  const { k, m } = c, kn = m.thigh + 0.052 * k + 0.045 * k, low = lerp(kn, 0.335 * k, heels * b); c.kneel = low;
  c.add({ py: (low - 0.93 * k) * a + 0.03 * k * a * (1 - b) * 0, pz: (-0.05 * k * heels * b) + 0.02 * k * a * (1 - b) }); if (a < 0.001) return;
  for (const s of ["L", "R"]) {
    const g = s === "L" ? 1 : -1, is = s === first, w = is ? a : b, x = m.joints["foot" + s][0] * 0.95, ahead = is ? 0 : a * (1 - b); // the second foot waits flat in front until it's its turn
    const back = lerp(-0.385 * k, -0.155 * k, heels * b), y = lerp(m.ankle, lerp(0.105 * k, 0.085 * k, heels * b), smooth(0, 0.6, w));
    c.set({ ["f" + s]: smooth(0, 0.12, Math.max(w, ahead)), ["fx" + s]: g * (x + 0.02 * ahead), ["fy" + s]: y + 0.05 * k * Math.sin(Math.PI * w) * (is ? 0.5 : 1), ["fz" + s]: lerp(m.joints["foot" + s][2] + 0.30 * k * ahead, back, w), ["fyaw" + s]: g * lerp(0.12, -0.03 - 0.10 * heels, w), ["fpitch" + s]: -lerp(0, lerp(1.12, 1.38, heels), smooth(0.05, 0.8, w)), ["kx" + s]: lerp(0.10, 0.06 + 0.16 * heels, w) });
  }
}
/** The ordinary way down onto both knees and up again. */
export function knees(c, { one = false, heels = 0 } = {}) {
  const t = c.tau / c.slow, e = up(c); const a = keys(t, [[0.12, 0], [0.45, 0.28], [0.95, 1]]) * (1 - keys(e, [[0.42, 0], [0.70, 0.35], [1.25, 1]])), b = one ? 0 : move(t, 0.85, 0.6) * (1 - move(e, 0, 0.5)), h = heels * move(t, 1.35, 0.8) * (1 - move(e, 0, 0.45));
  kneeling(c, a, b, { heels: h }); const lean = nudge(t, 0.1, 1.35, 0.45) + 1.15 * nudge(e, 0.15, 1.3, 0.4); c.add({ pitch: 0.24 * lean, ppitch: 0.13 * lean, nod: 0.16 * nudge(t, 0, 0.8) - 0.12 * lean, py: -0.012 * ring(t, 0.95, 0.4, 0.1) * a }); return { t, e, a, b, h, on: b * (1 - smooth(0, 0.3, e)) };
}
function push(c, q) { // a hand on the raised knee, going down and coming up; the old lean on it
  const w = Math.max(there(q.t, 0.15, 0.35, 0.95, 0.4), there(q.e, 0.1, 0.35, 0.9, 0.4)) * lerp(0.55, 1, c.old), s = c.main, g = G(c), { k } = c; if (w > 0) c.hand(s, [g * 0.11 * k, lerp(0.70, 0.545, q.a) * k, 0.33 * k * q.a + 0.12 * k], { frame: "body", elbow: [g, 0, -0.5], dir: [-g * 0.35, -0.2, 1], palm: [0, -1, 0.1], hold: "easy", w });
}
const OPENS = 10; /* seconds */ const STEAMS = 3.2;                                                         // a bowl at supper stands before them so long first (world/supper.js)
/** Somebody sitting with a cup of tea (act.cup: since when, by the lake's clock): a sip at once and another every so often, and in between they hold it in both hands over their lap. */
function teaIn(c) {
  const b = c.more.bite ? c.t - c.more.bite / 1000 : -1, ends = BITES / 1000; if (b > 0 && b < ends) return { ...sipping((b % 5.3) / c.slow, 4.6), bites: true, w: move(b, 0, 0.7) * (1 - move(b, ends - 1, 0.9)) * (1 - smooth(0, 0.35, up(c))) };          // a cookie first, and the tea after
  const low = c.more.table !== undefined, t = c.t - c.more.cup / 1000 - (low ? STEAMS : 0), all = low ? HELPING / 1000 - STEAMS : CUP / 1000; if (!(t > 0 && t < all)) return null;
  if (c.more.tea === "jasmine" && t < OPENS) return { ...sipping(0, 5.5), w: move(t, 0, 0.7) * (1 - smooth(0, 0.35, up(c))), look: move(t, 0.5, 1.2) * (1 - move(t, OPENS - 1, 0.9)) };          // they look into it till the flowers are open
  return { ...sipping((t % (17 + 5 * chance(1, c.seed))) / c.slow, 5.5), w: move(t, 0, 0.7) * (1 - move(t, all - 1, 0.9)) * (1 - smooth(0, 0.35, up(c))) };
}
const KEEP = (T, usual) => clamp(T ?? usual, usual * 0.72, usual * 1.45);

export const ACTS = {
  sit: {
    out: 1.3, near: true, gaze: 0.75, place: (c, r) => ((c.more.seat ?? SEAT) > 0.25 ? inFront(c, r) : r), feet: () => ({ wide: 0.85 }),
    props: (c) => (c.tea ? c.more.table !== undefined ? cupOf(c, c.tea).map(p => ({ ...p, kind: "bowl", level: c.tea.tip, broth: dishOf(c.more.supper ?? 0).broth })) : cupOf(c, c.tea) : []),
    body(c, set) {
      if ((c.tea = teaIn(c))) sipBody(c, set, c.tea);
      if ((c.more.seat ?? SEAT) <= 0.25) { c.q = knees(c, { heels: 1 }); if (!c.tea) set({ smile: 0.3 }); return; }
      const s = (c.s = seating(c)), shift = choices(c.t, c.seed + 2, 17, 1.6, (i) => chance(i, c.seed + 5) * 2 - 1); sitting(c, s);
      // Sat, they settle: the back lets go a little, the weight goes to one side and later the other.
      c.add({ pitch: (0.06 + 0.05 * drift(c.t / 11, c.seed)) * s.sat, ppitch: -0.05 * s.sat, roll: 0.045 * shift * s.sat, tilt: -0.03 * shift * s.sat, yaw: 0.06 * shift * s.sat }); const o = c.partner;
      if (o && c.apart < 1.0) { // by somebody: shoulders together, the smaller head coming to rest on the other's
        const g = c.me.sideOf(o) === "L" ? 1 : -1, w = move(c.tau, 2.6, 2.2) * s.sat, small = c.m.H < o.m.H || (c.m.H === o.m.H && c.first); c.nest = w; c.add({ roll: g * 0.10 * w, tilt: g * (small ? 0.30 : 0.15) * w, nod: 0.05 * w, px: g * 0.02 * w }); set({ smile: 0.5, lids: 1 - 0.5 * w * Math.max(0, drift(c.t / 6, c.seed + 9)) });
      }
    },
    hands(c) {
      if (c.q) { folded(c, c.q.on); push(c, c.q); if (c.tea) sipHands(c, c.tea, 0.05); return; } const s = c.s, w = move(s.t, 0.35, 0.75) * (1 - move(s.e, 0.75, 0.5)); lap(c, w, s); if (c.tea) sipHands(c, c.tea, 0.09); const o = c.partner;
      if (o?.given && c.apart < 1.0) { const h = c.me.sideOf(o), g = h === "L" ? 1 : -1, top = (c.top + (o.c?.top ?? c.top)) / 2, F = [Math.sin(c.me.heading), 0, Math.cos(c.me.heading)], P = v.add(v.mix(c.me.root, o.root, 0.5), v.add(v.mul(F, -0.10), [0, top + 0.09, 0])), on = c.first; c.hand(h, v.add(P, v.add(v.mul(F, -0.07), [0, on ? 0.032 : -0.006, 0])), { frame: "world", elbow: v.add(v.mul(F, -1), [0, -0.3, 0]), dir: v.add(F, v.mul(v.mv(v.ry(c.me.heading), [g, 0, 0]), 0.35)), palm: [0, on ? -1 : 1, 0], hold: "clasp", w: move(c.tau, 1.9, 1.2) * s.sat }); }
    },
  },

  kneel: { // both knees, as people do at a wedding here, hands together at the breast
    out: 1.35, near: true, body(c, set) { c.q = knees(c, { heels: c.T === null || c.T > 14 ? 1 : 0.0 }); set({ smile: 0.24, inner: 0.25 }); }, feet: () => ({ wide: 0.8 }),
    hands(c) { folded(c, c.q.on * 1.0, 0.03); push(c, c.q); },
  },

  // A lantern let go on the water. Held and looked at; a wish, with the eyes shut; carried down; given up, and one small push. Then only watching.
  release: {
    out: 1.35, looks: false, feet: () => ({ wide: 0.85 }),
    body(c, set) {
      const T = KEEP(c.T, 9), u = (c.u = (c.tau / T) * 9), e = up(c), a = keys(u, [[2.4, 0], [2.85, 0.22], [3.7, 1]]) * (1 - keys(e, [[0.42, 0], [0.70, 0.35], [1.25, 1]])), bend = keys(u, [[2.4, 0.02], [3.4, 0.26], [4.9, 1], [5.9, 1.05], [7.4, 0.12]]) * (1 - smooth(0, 0.3, e)) + 0.7 * nudge(e, 0.1, 1.3, 0.4), reach = 1 + clamp(-(c.more.water ?? 0) / 0.35) * 0.35;
      kneeling(c, a, 0); c.rest = 0.4 * G(c); c.add({ ppitch: 0.42 * bend * reach, pitch: 0.72 * bend * reach, pz: -0.02 * bend, py: -0.11 * c.k * bend * a, nod: keys(u, [[0.1, 0.02], [0.8, 0.34], [1.5, 0.40], [2.3, 0.14], [3.2, 0.26], [5.2, 0.24], [6.0, 0.06], [7.2, -0.12], [9, -0.08]]), tilt: keys(u, [[0.2, 0], [1.5, 0.10], [3.8, 0], [6.8, 0], [8.4, 0.10]]) * -G(c), shrugL: 0.09 * nudge(u, 0.7, 2.5) - 0.03 * move(u, 6.4, 0.8), shrugR: 0.09 * nudge(u, 0.7, 2.5) - 0.03 * move(u, 6.4, 0.8) });
      set({ lids: keys(u, [[0.3, 0.95], [0.9, 0.62], [1.35, 0.04], [2.15, 0.04], [2.5, 0.75], [5, 0.66], [6.6, 0.9]]), smile: keys(u, [[0, 0.12], [2.2, 0.24], [6.2, 0.12], [8.4, 0.40]]), inner: keys(u, [[0, 0.3], [2, 0.9], [6, 0.8], [9, 0.5]]), gy: keys(u, [[0, -0.5], [1, -1.6], [5.8, -1.4], [7.5, 0.2]]) });
    },
    hands(c) {
      const { u, k } = c, g = G(c), wet = (c.more.water ?? 0) + 0.115, f = c.m.girth(1.05 * k).f, w = there(c.tau / c.slow, 0, 0.7, 1e9, 1) * (1 - smooth(0, 0.4, up(c))), y = keys(u, [[0.1, 0.96 * k], [0.8, 1.09 * k], [1.5, 1.15 * k], [2.4, 1.12 * k], [3.6, 0.62 * k], [5.0, Math.max(wet, -0.24)], [5.7, Math.max(wet, -0.24) - 0.005], [6.9, 0.36 * k], [8.0, 0.55 * k]]), z = keys(u, [[0.1, f + 0.15], [1.5, f + 0.16], [2.4, f + 0.18], [3.6, 0.42 * k], [5.0, 0.60 * k], [5.7, 0.64 * k], [6.9, 0.42 * k], [8.0, 0.30 * k]]), gap = keys(u, [[5.35, 0.088], [5.9, 0.15], [6.8, 0.15], [8, 0.10]]), lay = move(u, 6.4, 1.5);
      both((s, d) => { const mine = s === c.main, last = mine ? 0.11 * nudge(u, 5.75, 7.0, 0.35) : 0; c.hand(s, [d * (gap + 0.012), y, z - 0.05 + last], { frame: "body", elbow: [d, -0.6, -0.5], dir: v.mix([-d * 0.10, lerp(0.15, -0.30, smooth(3, 5, u)), 1], [-d * 0.5, -0.2, 1], lay), palm: v.mix([-d, 0.25, 0], [0, -1, 0], lay), hold: "cup", curl: -0.12 * nudge(u, 5.3, 7), w }); }); push(c, { t: -1, e: up(c), a: 0.6 }); void g;
    },
    props(c) { if (c.u === undefined || c.u > 5.75) return []; const r = c.me.rig, f = v.mv(v.ry(c.me.heading), [0, 0, 1]); return [{ kind: "lantern", at: v.add(v.mix(r.at("handL"), r.at("handR"), 0.5), v.add(v.mul(f, 0.095), [0, -0.085, 0])), turn: c.me.heading }]; },
  },

  flowers: { // laid where somebody was waited for, and a hand left on them
    out: 1.35, looks: false, feet: () => ({ wide: 0.85 }),
    body(c, set) {
      const T = KEEP(c.T, 8), u = (c.u = (c.tau / T) * 8), e = up(c), a = keys(u, [[1.3, 0], [1.7, 0.24], [2.6, 1]]) * (1 - keys(e, [[0.42, 0], [0.70, 0.35], [1.25, 1]])), bend = keys(u, [[1.3, 0.03], [2.4, 0.28], [3.9, 1.05], [5.2, 1.0], [6.8, 0.15]]) * (1 - smooth(0, 0.3, e)) + 0.7 * nudge(e, 0.1, 1.3, 0.4);
      kneeling(c, a, 0); c.rest = 0.4 * G(c); c.add({ ppitch: 0.42 * bend, pitch: 0.74 * bend, pz: -0.02 * bend, py: -0.11 * c.k * bend * a, nod: keys(u, [[0.1, 0.02], [0.8, 0.30], [4.8, 0.30], [6.8, 0.22]]), tilt: 0.08 * G(c) * nudge(u, 4, 7.5) }); set({ lids: keys(u, [[0.2, 0.95], [0.9, 0.68], [4.4, 0.62], [4.9, 0.05], [5.7, 0.05], [6.3, 0.7]]), smile: 0.16, inner: 0.85, gy: -1.2 });
    },
    hands(c) {
      const { u, k } = c, g = G(c), f = c.m.girth(1.05 * k).f, w = move(c.tau, 0, 0.6) * (1 - smooth(0, 0.4, up(c))), y = keys(u, [[0.1, 0.96 * k], [0.9, 1.05 * k], [1.4, 1.05 * k], [2.6, 0.58 * k], [3.8, 0.13], [5.2, 0.115], [6.6, 0.52 * k]]), z = keys(u, [[0.1, f + 0.15], [1.4, f + 0.15], [2.6, 0.42 * k], [3.8, 0.58 * k], [5.2, 0.55 * k], [6.6, 0.28 * k]]), off = move(u, 4.0, 1.1);
      c.hand(c.main, [g * 0.07, y, z - 0.04], { frame: "body", elbow: [g, -0.7, -0.4], dir: [-g * 0.8, -0.1, 0.6], palm: v.mix([-g * 0.2, 0.8, -0.5], [0, -1, 0], move(u, 3.9, 0.7)), hold: "clasp", curl: -0.2 * move(u, 3.9, 0.5), w });
      c.hand(OFF[c.main], v.mix([-g * 0.09, y + 0.06, z], [-g * 0.115 * k, 0.545 * k, 0.36 * k], off), { frame: "body", elbow: [-g, -0.6, -0.4], dir: v.mix([g * 0.85, 0.1, 0.5], [g * 0.45, -0.25, 1], off), palm: v.mix([g * 0.1, 0.4, -0.9], [0, -1, 0], off), hold: "cup", w }); push(c, { t: -1, e: up(c), a: 0.6 });
    },
    props(c) { if (c.u === undefined || c.u > 4.0) return []; const r = c.me.rig, f = v.mv(v.ry(c.me.heading), [0, 0, 1]); return [{ kind: "flowers", at: v.add(v.mix(r.at("handL"), r.at("handR"), 0.4), v.mul(f, 0.07)), turn: c.me.heading, lean: lerp(0.45, 1.45, smooth(2.4, 3.8, c.u)) }]; },
  },

  sew: { // sat back on the heels: down through the cloth, up and away with the thread, and the eye goes with the needle only so far
    out: 1.35, ease: 6, looks: false, feet: () => ({ wide: 0.8 }),
    body(c, set) {
      const q = (c.q = knees(c, { heels: 1 })), w = (c.w = move(c.tau / c.slow, 1.2, 0.9) * (1 - smooth(0, 0.4, up(c)))), n = (c.n = stitch(c)), chat = c.partner ? choices(c.t, c.seed, 8, 0.6, (i) => (chance(i, c.seed + 1) > 0.62 ? 1 : 0)) : 0; void q; const g = G(c);
      c.add({ ppitch: 0.10 * w, pitch: w * (0.40 - 0.12 * n.up), nod: w * lerp(0.36 - 0.08 * n.up, 0, chat), tilt: w * g * (-0.08 + 0.10 * n.up), roll: -g * w * 0.05 * n.up, yaw: g * 0.10 * n.up * w }); if (chat > 0 && c.partner) { const d = c.me.toBody(c.partner.face()); c.add({ turn: clamp(Math.atan2(d[0], d[2]), -1.1, 1.1) * 0.85 * chat * w }); } set({ lids: lerp(0.70, 1, chat), gy: lerp(-1.6, 0, chat) * w, smile: lerp(0.18, 0.55, chat) });
    },
    hands(c) {
      const { w, n, k } = c, g = G(c), x = g * (-0.02 + 0.012 * n.i), far = 0.50 * k; c.hand(OFF[c.main], [-g * 0.13, 0.060, far - 0.02], { frame: "body", elbow: [-g, 0.2, -0.3], dir: [g * 0.45, -0.15, 0.9], palm: [0, -1, 0], hold: "easy", w });
      c.hand(c.main, v.add([x + g * 0.055, 0.105, far - 0.075], [g * 0.24 * n.up, 0.40 * n.up + 0.03 * Math.sin(Math.PI * n.up), -0.10 * n.up]), { frame: "body", elbow: [g, 0.10 + 0.3 * n.up, -0.3], dir: v.mix([-g * 0.45, -0.60, 0.65], [-g * 0.35, 0.35, 0.8], n.up), palm: v.mix([-g * 0.35, -0.6, 0.2], [-g * 0.8, -0.3, 0.3], n.up), hold: "pinch", w }); if (c.q.t < 1.4 || c.out > 0) push(c, c.q);
    },
    props(c) { if (!(c.w > 0.95)) return []; const g = G(c); return [{ kind: "thread", from: c.me.fromBody([g * (-0.02 + 0.012 * c.n.i), 0.035, 0.50 * c.k]), to: pinch(c, c.main) }]; },
  },
  write: { // a few words, a look up for the next, a few more
    out: 1.3, looks: false, place: (c, r) => inFront(c, r, 0.36), feet: () => ({ wide: 0.85 }),
    body(c, set) { const s = (c.s = seating(c)), p = (c.p = pen(c)), w = s.sat, g = G(c); sitting(c, s, { far: 0.36 }); c.add({ ppitch: 0.07 * w, pitch: w * lerp(0.26, 0.08, p.think), nod: w * lerp(0.36, -0.10, p.think), turn: w * (0.05 * -g + p.think * 0.30 * Math.sin(p.i * 2.3)), tilt: w * lerp(-g * 0.10, g * 0.07, p.think) }); set({ lids: lerp(1, lerp(0.7, 0.95, p.think), w), gy: w * lerp(-1.6, 0.9, p.think), smile: 0.15 + 0.2 * p.think }); },
    hands(c) {
      const s = c.s, p = c.p, w = s.sat, g = G(c), y = c.more.table ?? 0.785, z = c.me.want[AT.pz] + 0.36 * c.k + 0.05; lap(c, move(s.t, 0.35, 0.75) * (1 - w) * (1 - move(s.e, 0.75, 0.5)), s); if (w <= 0) return;
      const jot = p.writes * Math.min(1, w), line = [g * (0.13 - 0.16 * p.along), y + 0.035 + 0.004 * jot * Math.sin(c.t * 17) + 0.02 * p.lift, z + 0.03 - 0.012 * (p.i % 5) + 0.006 * jot * Math.sin(c.t * 13.7)]; c.hand(OFF[c.main], [-g * 0.17, y + 0.022, z], { frame: "body", elbow: [-g, -0.2, -0.6], dir: [g * 0.6, 0, 0.8], palm: [0, -1, 0], hold: "flat", w });
      const chin = v.add(c.me.toBody(landmark(c.me, "chin")), [g * 0.040, -0.108, 0.010]); c.hand(c.main, v.mix(line, chin, p.think), { frame: "body", elbow: [g, -0.2 - 0.6 * p.think, -0.3], dir: v.mix([-g * 0.40, -0.10, 0.90], [-g * 0.25, 0.92, 0.25], p.think), palm: v.mix([-g * 0.6, -0.65, 0], [-g * 0.5, 0, -0.8], p.think), hold: "pinch", w });
    },
    props: (c) => (c.s?.sat > 0.6 ? [{ kind: "pen", hand: c.main }] : []),
  },
  carve: { // one hand to steady the wood, one to cut: a pull, a lift, a pull; then the dust brushed off, and a look
    looks: false, body(c, set) { const w = (c.w = move(c.tau, 0, 0.9) * (1 - move(c.tau, (c.T ?? 8) - 0.9, 0.9))), n = (c.n = cut(c)), g = G(c); c.rest = -0.5 * g; c.add({ pitch: w * (0.17 - 0.12 * n.look), nod: w * (0.20 - 0.10 * n.look), pz: 0.03 * w, roll: -g * 0.04 * w, tilt: g * w * (0.10 - 0.22 * n.look), yaw: -g * 0.03 * w * n.pull }); set({ smile: 0.08 + 0.25 * n.look, lids: 1 - 0.25 * w }); },
    hands(c) {
      const { w, n, k } = c, g = G(c), y = (c.more.height ?? 1.18) * k, z = 0.44 * k; c.hand(OFF[c.main], [-g * 0.15, y - 0.05, z], { frame: "body", elbow: [-g, -0.6, -0.2], dir: [g * 0.35, 0.85, 0.25], palm: [0, -0.1, 1], hold: "flat", w });
      c.hand(c.main, v.add([g * (0.12 - 0.022 * n.along) - g * 0.03 * Math.sin(n.i * 2.4) * n.pull, y - 0.055 * n.pull + 0.01, z - 0.055 - 0.045 * n.back], [g * 0.09 * n.brush * Math.sin(c.tau * 7.5), 0.01 * n.brush, 0.02 * n.brush]), { frame: "body", elbow: [g, -0.7, -0.4], dir: [-g * 0.55, 0.20, 0.80], palm: [-g * 0.6, -0.35, 0.5], hold: "pinch", w });
    },
    props: (c) => (c.w > 0.5 ? [{ kind: "knife", hand: c.main }] : []),
  },
};

/** Hands together at the breast, or in the lap when sat back. */
function folded(c, w, lift = 0) { if (w <= 0) return; const { k, m } = c, f = m.girth(1.15 * k).f + 0.005 * m.f.bust; both((s, d) => c.hand(s, [d * 0.040, (-0.06 + lift) * k + d * 0.010, f + 0.115 + (d > 0 ? 0.030 : 0)], { elbow: [d, -0.75, 0], dir: [-d, 0.22, -0.05], palm: [0, -0.1, -1], hold: "flat", w: Math.min(1, w) })); }
function stitch(c) { const long = 2.3 * lerp(1, 1.35, c.old), x = Math.max(0, c.tau - 2) / long, n = Math.floor(x), u = x - n, to = (k) => (k % 12 < 6 ? k % 12 : 12 - (k % 12)), i = lerp(to(Math.max(0, n - 1)), to(n), n ? move(u, 0, 0.14) : 1); return { i, up: keys(u, [[0.14, 0], [0.22, -0.04], [0.58, 1], [0.68, 0.96], [1, 0]]) }; }
function pen(c) { const long = 6.8, x = Math.max(0, c.tau - 2.2) / long, i = Math.floor(x), u = (x - i) * long; return { i, along: keys(u, [[0.1, 0], [3.9, 1], [4.3, 1], [5.2, 0]]), writes: there(u, 0, 0.3, 3.8, 0.3), lift: there(u, 3.8, 0.3, 6.2, 0.4), think: chance(i, c.seed) > 0.3 ? there(u, 4.0, 0.8, 5.9, 0.8) : 0 }; }
function cut(c) { const all = c.tau % 6, i = Math.floor(all), u = all - i, busy = 1 - there(all, 4.1, 0.3, 5.7, 0.3); return { i, along: (Math.min(4, Math.floor(all)) + (all < 4 ? move(all % 1, 0.66, 0.34) : 0)) * (1 - move(all, 4.9, 0.9)), pull: keys(u, [[0, 0], [0.46, 1], [0.62, 0.95], [1, 0]]) * busy, back: nudge(u, 0.5, 1.0) * busy + 1.2 * (1 - busy), brush: there(all, 4.2, 0.25, 4.9, 0.3), look: there(all, 4.7, 0.4, 5.6, 0.4) }; }
void TAU;
