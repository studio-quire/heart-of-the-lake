// What a body does whatever else it's doing: stands on one leg and then the other, breathes, walks, lets its arms
// hang and swing, looks about, blinks. Acts are laid over this.
import { AT } from "../rig.js";
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { chance, choices, drift, move, wrap } from "./time.js";
import * as v from "../vec.js";

/** Standing. Sets c.rest: which leg carries them for now (1 the left), which the feet then make happen. */
export function standing(c) {
  const { set, t, old, seed } = c, q = c.me.manner, slow = c.slow;
  const breath = Math.sin(t * TAU * lerp(0.23, 0.29, old) + seed), deep = 0.7 + 0.3 * drift(t / 9, seed + 1), b = breath * deep;
  // Most of the time on one hip, for ten seconds or so; now and then square. The old change less and go less far.
  c.rest = choices(t, seed, 9.5, 1.5 * slow, (i) => { const r = chance(i, seed + 3); return r < 0.2 ? 0 : (i % 2 ? 1 : -1) * lerp(0.55, 0.9, r) * lerp(1, 0.6, old); }) * (c.others.length ? 0.6 : 1);
  set({ px: 0.014 * drift(t * 0.27, seed + 5), roll: 0.016 * drift(t * 0.24, seed + 15), pz: 0.015 * drift(t * 0.21, seed + 6) + 0.012 * old, py: -0.008 - 0.022 * old, pyaw: 0.05 * c.rest + 0.02 * drift(t * 0.1, seed + 7), yaw: -0.05 * c.rest, pitch: q.upright - 0.020 * b + 0.018 * drift(t * 0.19, seed + 16), nod: 0.02 - q.upright * 0.6 + 0.006 * b,
    tilt: 0.035 * drift(t * 0.12, seed + 8), shrugL: 0.024 * b, shrugR: 0.024 * b, lids: 1, smile: 0.12 + 0.1 * q.warm });
}

/** Walking and running, over the standing pose. a goes once round for two steps, 0 as the left heel comes down. */
export function gait(c) {
  const m = c.me, f = m.feet, q = m.manner, w = smooth(0, 1, f.going), run = f.run, n = clamp(f.flat / 1.4, 0.3, 1.5), a = TAU * f.phase, o = c.old, k = c.k, T = m.want, over = Math.sin(a - 0.06 * TAU), sw = q.sway;
  m.leaning = lerp(m.leaning ?? 0, clamp(m.turning * f.flat * 0.10, -0.14, 0.14), 1 - Math.exp(-c.dt * 7)); const lean = m.leaning, to = (p) => { for (const i in p) T[AT[i]] = lerp(T[AT[i]], p[i], w); };
  to({ px: 0.022 * over * sw * lerp(1, 0.35, run) * lerp(1, 1.5, o) * k, pz: 0.010 * Math.sin(2 * a - 0.6) * n,
    // Lowest just after a heel comes down, highest as they pass over the foot; running, the other way about.
    py: lerp(0.019 * n * q.bounce * Math.cos(2 * (a - 0.32 * TAU)) - 0.016 * n, -0.050 + 0.040 * Math.cos(2 * (a - 0.46 * TAU)), run) * k - 0.02 * o,
    pyaw: -0.10 * n * Math.cos(a) * sw * lerp(1, 0.6, o), proll: -0.050 * n * Math.sin(a - 0.02 * TAU) * sw * (1 - 0.5 * run), ppitch: 0.02 + 0.025 * n + 0.10 * run,
    yaw: 0.20 * n * Math.cos(a - 0.3) * lerp(1, 0.5, o), roll: 0.040 * n * over * sw + lean, pitch: 0.015 + q.upright + 0.02 * n + 0.10 * run + 0.014 * Math.cos(2 * a - 0.5) * n + 0.05 * o,
    turn: -0.09 * n * Math.cos(a - 0.35), nod: 0.02 - q.upright * 0.6 - 0.12 * run - 0.014 * Math.cos(2 * a - 1.0) * n + 0.10 * o, tilt: 0.010 * over - lean * 0.6 });
  c.set({ smile: 0.14 + 0.1 * q.warm });
}

// Ways of standing with one's hands. Each is taken up and left by way of hanging, so no hand goes through a hip.
const RESTS = {
  before(c, w) { // one hand in the other, low in front
    const { k, m } = c, g = m.girth(0.96 * k), z = g.f + 0.055, a = c.main, b = a === "L" ? "R" : "L", s = a === "L" ? 1 : -1;
    c.hand(b, [-s * 0.055, 0.93 * k, z + 0.012], { frame: "body", elbow: [-s, -0.25, -0.55], dir: [s * 0.80, -0.55, 0.12], palm: [s * 0.1, -0.05, -1], hold: "easy", w }); c.hand(a, [s * 0.075, 0.945 * k, z + 0.045], { frame: "body", elbow: [s, -0.25, -0.55], dir: [-s * 0.80, -0.55, 0.05], palm: [s * 0.1, -0.05, -1], hold: "clasp", w });
  },
  behind(c, w) { // and behind, as older people walk about
    const { k, m } = c, g = m.girth(0.94 * k), z = -g.b - 0.055, a = c.main, b = a === "L" ? "R" : "L", s = a === "L" ? 1 : -1;
    c.hand(b, [-s * 0.075, 0.90 * k, z], { frame: "body", elbow: [-s, 0.1, -0.35], dir: [s * 0.85, -0.5, -0.05], palm: [0, 0, -1], hold: "cup", w }); c.hand(a, [s * 0.075, 0.905 * k, z - 0.035], { frame: "body", elbow: [s, 0.1, -0.35], dir: [-s * 0.85, -0.5, 0.0], palm: [0, 0, -1], hold: "clasp", w });
  },
  sash(c, w) { const { k, m } = c, g = m.girth(1.05 * k), s = c.main, d = s === "L" ? 1 : -1; c.hand(s, [d * 0.10, 1.045 * k, g.f + 0.060], { frame: "body", elbow: [d, -0.5, -0.35], dir: [-d * 0.95, 0.05, 0.05], palm: [0, -0.1, -1], hold: "easy", w }); },
  orchid(c, w) { // fingers set, held up beside the cheek, the other hand under the elbow's sleeve: how they stand here when they're thinking of how they look
    const { k, m } = c, f = m.girth(1.08 * k).f + 0.004 * m.f.bust, s = c.main, g = s === "L" ? 1 : -1, o = g > 0 ? "R" : "L", sway = 0.012 * drift(c.t * 0.35, c.seed + 9);
    c.hand(s, [g * 0.15 * k, 0.20 * k + sway, 0.19 + f * 0.4], { elbow: [g * 0.55, -1, 0.1], dir: [-g * 0.10, 0.98, 0.10 + sway * 3], palm: [-g * 0.35, 0, 0.9], hold: "orchid", w }); c.hand(o, [g * 0.03, -0.10 * k, f + 0.10], { elbow: [-g, -0.7, -0.2], dir: [g * 0.95, 0.12, 0.05], palm: [0, 0.8, -0.6], hold: "orchid", w });
  },
  offered(c, w) { // one hand out in front, low, turned up, as if a petal might land on it
    const { k, m } = c, f = m.girth(1.05 * k).f, s = c.main, g = s === "L" ? 1 : -1, o = g > 0 ? "R" : "L"; c.hand(s, [g * 0.14 * k, 1.03 * k + 0.008 * drift(c.t * 0.3, c.seed + 9), f + 0.20 * k], { frame: "body", elbow: [g * 0.6, -1, -0.3], dir: [-g * 0.25, 0.22, 1], palm: [-g * 0.3, 0.9, -0.2], hold: "orchid", w });
    c.hand(o, [-g * 0.05, 1.00 * k, f + 0.065], { frame: "body", elbow: [-g, -0.6, -0.3], dir: [g * 0.95, -0.05, 0.1], palm: [0, -0.1, -1], hold: "orchid", w });
  },
  sleeve(c, w) { // forearms laid one along the other, hands lost in the sleeves
    const { k, m } = c, g = m.girth(1.08 * k), z = g.f + 0.085 + 0.004 * m.f.bust; for (const [s, d] of [["L", 1], ["R", -1]]) c.hand(s, [-d * 0.045, 1.075 * k + d * 0.022, z + (d > 0 ? 0.035 : 0)], { frame: "body", elbow: [d, -0.75, -0.1], dir: [-d, 0.05, -0.10], palm: [0, -0.2, -1], hold: "easy", w });
  },
};
const KINDS = ["hang", "sleeve", "orchid", "before", "offered", "sleeve", "sash", "behind"];
/** Arms when nothing's asked of them: a weight on a string from each shoulder, late to whatever the body does. */
export function arms(c) {
  const M = c.me, m = c.m, f = M.feet, w = smooth(0, 1, f.going), run = f.run ?? 0, n = clamp(f.flat / 1.4, 0.25, 1.4), o = c.old, a = TAU * f.phase, wide = 0.10 + 0.05 * (m.f.limb - 0.9) + 0.35 * Math.max(0, m.f.hip - 1) + 0.5 * Math.max(0, (M.me.flare ?? 0.13) - 0.13);
  for (const [s, g] of [["L", 1], ["R", -1]]) {
    const h = M.hang[s], swing = -g * Math.cos(a - 0.35), ahead = Math.max(0, swing), S = M.rig.fromChest(v.sub(m.joints["arm" + s], m.joints.chest)); swingOf(h, M, S, c.dt);
    const fwd = lerp(0.04 + 0.10 * o, (0.02 + swing * 0.27 * n * M.manner.swing) * lerp(1, 0.55, o), w) + h.f, out = wide + 0.05 * w - h.o * g, bend = lerp(0.20 + 0.14 * o, 0.16 + 0.20 * ahead * n, w) + Math.max(0, h.f) * 0.6;
    const rf = -0.15 + 0.75 * swing, U = v.mix([g * Math.sin(out), -Math.cos(out) * Math.cos(fwd), Math.sin(fwd)], [g * 0.22, -Math.cos(rf), Math.sin(rf)], w * run), e = lerp(fwd + bend, rf + 1.75, w * run), F = [g * lerp(Math.sin(out) * 0.55, -0.18, w * run), -Math.cos(out * 0.5) * Math.cos(e), Math.sin(e)];
    c.arm(s, U, F, { frame: "body", dir: [g * 0.02 + F[0] * 0.5, F[1], F[2] * 0.7 + 0.04 - 0.05 * h.vf], palm: [-g, 0, -0.28 + 0.25 * ahead * w], hold: "easy" }); if (run * w > 0) c.fingers(s, "loose", run * w); c.hand(s, null, { frame: "body", elbow: [g * lerp(0.35, 0.2, w), 0, -1] });
  }
  const deep = M.given.water ?? 0; if (deep > 0.75 * c.k && !c.def.aloft) { // wading: hands and sleeves out on top of the water
    const u = smooth(0.75, 0.95, deep / c.k), y = Math.min(deep, 1.25 * c.k) + 0.03; for (const [s, g] of [["L", 1], ["R", -1]]) { const x = Math.sin(c.t * 1.1 + g + M.seed); c.hand(s, [g * (0.40 + 0.05 * x) * c.k, y + 0.01 * x, (0.24 + 0.06 * Math.cos(c.t * 0.9 + g)) * c.k], { frame: "body", elbow: [g, 0.1, -0.7], dir: [g * (0.5 - 0.3 * x), 0.05, 0.8], palm: [0, -1, 0.1], hold: "flat", w: u }); } }
  if (c.act.name !== "stand" && !c.coming || c.others.length && !c.coming) return;
  const pick = (i) => { const r = chance(i, M.seed + 17); return o > 0.45 && r < 0.3 ? "behind" : KINDS[Math.floor(r * 6.99)]; };
  for (const kind in RESTS) { /* hands come free for whatever's about to begin */ const x = choices(c.t, M.seed + 0.4, 19, 2.0 * c.slow, (i) => (pick(i) === kind ? 1 : 0)), y = smooth(0.42, 1, x) * (kind === "behind" ? 1 : 1 - w) * (c.coming ? 1 - move(c.tau, -1.2, 1.1) : 1); if (y > 0) RESTS[kind](c, y); }
}
function swingOf(h, M, S, dt) { // a pendulum hung from a moving shoulder
  if (M.fresh || !h.at) { h.at = S; h.v = [0, 0, 0]; h.f = h.o = h.vf = h.vo = 0; return; } if (dt <= 0) return;
  const V = v.mul(v.sub(S, h.at), 1 / dt), A = v.mv(v.ry(-M.heading), v.mul(v.sub(V, h.v), 1 / dt)); h.at = S; h.v = V; const L = M.m.arm.up + M.m.arm.fore, w = 4.6, z = 0.42;
  h.vf += (-w * w * h.f - 2 * z * w * h.vf - clamp(A[2], -9, 9) / L * 0.55) * dt; h.f = clamp(h.f + h.vf * dt, -0.4, 0.5); h.vo += (-w * w * h.o - 2 * z * w * h.vo - clamp(A[0], -9, 9) / L * 0.4) * dt; h.o = clamp(h.o + h.vo * dt, -0.2, 0.2);
}

/** Looking: what catches them, the eyes first, then the head, the shoulders only for what's well round. Acts set
 *  c.look to a point, or def.looks to false and move the head themselves. */
export function eyes(c, everyone) {
  const M = c.me, { t, def } = c, T = M.want, s = M.seed, G = M.gaze, dt = c.dt;
  let at = c.look ?? M.regard?.() ?? null, much = (def.gaze ?? 1) * (c.hush ?? 1);
  if (!at && def.looks !== false && c.look !== null) { // M.regard: gives a point they've been asked to look at, whatever else goes by
    if (c.partner && c.others.length === 1) { const away = choices(t, s + 2, 7, 0.5, (i) => (chance(i, s + 21) > 0.8 ? 1 : 0)); if (away < 0.5 || def.near) at = c.partner.face(); }
    else if (M.feet.going < 0.3) at = catches(c, everyone); else much = 0.8;
  }
  if (def.looks !== false) {
    const quiet = (c.hush ?? 1) - 0.6 * smooth(0, 1, M.feet.going); let y = quiet * 0.55 * choices(t, s + 5, 5.5, 0.45, (i) => (chance(i, s + 31) - 0.5) * 1.6), p = 0.05 * drift(t * 0.3, s + 12);
    if (M.feet.going > 0.2) y += clamp(wrap(M.rootAt(t + 0.7).heading - M.heading), -0.8, 0.8) * 0.8; // into the turn, before the body
    if (at && !Number.isFinite(at[0] + at[1] + at[2])) at = null; // somebody whose face is nowhere: whoever looked lost all of themselves above the hips, and then whoever looked at them
    if (at) { const d = M.toBody(at), h = (M.eyesAt ?? M.face())[1]; y = Math.atan2(d[0], d[2]); p = -Math.atan2(at[1] - h, Math.max(0.2, Math.hypot(d[0], d[2]))); if (Math.abs(y) > 2.3) y = p = 0; }
    y = clamp(y, -1.5, 1.5) * much; p = clamp(p, -(M.highest ?? 0.6), 0.7);
    if (M.fresh) { G.y = y; G.p = p; G.vy = G.vp = 0; } else { const w = 7.5 / Math.sqrt(c.slow); for (const [a, b, q] of [["y", "vy", y], ["p", "vp", p]]) { G[b] += (w * w * (q - G[a]) - 2 * w * G[b]) * dt; G[a] += G[b] * dt; } }
    if (c.led && at) { T[AT.turn] *= 0.1; T[AT.nod] *= 0.35; } // a figure's own turn of the head, or the eyes' way to the hand: not both
    const ribs = Math.sign(G.y) * Math.max(0, Math.abs(G.y) - 0.45) * 0.45 + G.y * 0.10; T[AT.yaw] += ribs; T[AT.turn] += clamp(G.y - ribs - (T[AT.pyaw] + T[AT.yaw] - ribs) * 0.9, -1.15, 1.15) * 0.92; T[AT.nod] += clamp(G.p - (T[AT.pitch] + T[AT.ppitch]) * 0.6, -0.6, 0.7) * 0.85; T[AT.tilt] += -0.06 * G.y;
    T[AT.gx] += clamp((y - G.y) * 9 + G.y * 0.8, -2.6, 2.6); T[AT.gy] += clamp(-(p - G.p) * 9 - G.p * 2, -2.2, 1.6);
  }
  // Blinks every few seconds, now and then two; and with a quick turn of the eyes.
  const slot = Math.floor(t / 3.3 + s), when = (slot - s + 0.05 + 0.8 * chance(slot, s + 7)) * 3.3, shut = (x) => (x > 0 && x < 0.26 ? Math.sin(Math.PI * Math.pow(x / 0.26, 0.55)) : 0); T[AT.lids] *= 1 - Math.max(shut(t - when), chance(slot, s + 8) > 0.8 ? shut(t - when - 0.36) : 0);
}
/** Things worth looking at that aren't people: whoever draws them adds {seed, draw, face: () => [x, y, z] or null}. */
export const sights = [];
const DRAWS = { kiss: 5, embrace: 3, vow: 4, talk: 2.5, sing: 4, dance: 2, wave: 2, bow: 2, ring: 4, round: 4, gift: 3, release: 2, offer: 2 }, NEWLY = 4; // M.sees (guests.js): somebody who has come ashore this moment, by them; if they're at nothing in particular they look round to see who it is, once, when it next occurs to them
function catches(c, everyone) { // whoever is nearest and doing most, for a few seconds at a time; or nobody
  const M = c.me, s = M.seed, i = Math.floor(c.t / 4.7 + s), memo = (M.noticed ??= {}); if (memo.i !== i) {
    memo.i = i; memo.who = null; memo.new = false; let most = 0.35 + 0.9 * chance(i, s + 41);
    for (const s0 of sights) { const p = s0.face(); if (!p) continue; const d = v.sub(p, M.root), far = Math.hypot(d[0], d[2]), way = Math.abs(wrap(Math.atan2(d[0], d[2]) - M.heading)); if (far > 26 || way > 1.5) continue; const draw = (s0.draw * (1.4 - way * 0.5) * (0.5 + chance(i, s + s0.seed))) / (1 + far * 0.10); if (draw > most) { most = draw; memo.who = s0; } }
    for (const o of everyone) { if (o === M || !o.given || o.time === undefined) continue; const d = v.sub(o.root, M.root), far = Math.hypot(d[0], d[2]); if (far > 14 || far < 0.3 || Math.abs(d[1]) > 4) continue; const way = Math.abs(wrap(Math.atan2(d[0], d[2]) - M.heading)), newly = M.sees === o && M.saw !== o; if (way > (newly ? 2.2 : 1.7)) continue; const draw = (newly ? NEWLY : DRAWS[o.act.name] ?? 0.8) * (1.5 - way * 0.5) / (1 + far * 0.35) * (0.5 + chance(i, s + o.seed)); if (draw > most) { most = draw; memo.who = o; memo.new = newly; } }
    if (memo.new) M.saw = memo.who;
  }
  if (memo.new && c.t / 4.7 + s - i > 0.5) return null; // a glance, two seconds or so, and back to whatever they were at: more would be saying something for them
  return memo.who?.face() ?? null; // a sight that's gone is let go of
}
