// Off the ground: flying, being drawn up through the air by the hand, jumping, swimming, rowing. The place (or the act)
// moves the body; these give it a reason to be moving.
import { AT } from "../rig.js";
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { chance, choices, drift, keys, move, nudge, there, wrap } from "./time.js";
import * as v from "../vec.js";
import { LOTUS, lotusAt, ribbonAt } from "../../../shared/shore.js"; import { strokeAt, OUT } from "../../../shared/rowing.js";

const both = (fn) => { fn("L", 1); fn("R", -1); };
const ahead = (h) => [Math.sin(h), 0, Math.cos(h)], left = (h) => [Math.cos(h), 0, -Math.sin(h)];
const mix = (a, b, t) => [a, b].reduce(() => [0, 1].map((i) => v.mix(a[i], b[i], t)));

/** How they lie on the air. Alone and quick, along the wind, back arched, one knee bent, as they're painted on cave walls;
 *  two hand in hand, more nearly upright, skirts like bells; hanging still, upright with the toes let down. */
function flight(c) {
  const M = c.me, t = c.tau, end = c.T === null ? 0 : move(t, c.T - 2.2, 1.9), fast = Math.hypot(M.speed[0], M.speed[2]), up = M.speed[1], up0 = c.more.running ? 1 : 0; // running: already in the air when we first hear of it
  const off = Math.max(up0, move(t, 0.55, 1.0)), w = off * (1 - end), go = smooth(0.4, 4.5, fast), S = (M.flown ??= { go: 0, bank: 0, up: 0 }), k = M.fresh ? 1 : 1 - Math.exp(-c.dt * 1.8);
  S.go = lerp(S.go, go, k); S.bank = lerp(S.bank, clamp(-M.turning * 0.5, -0.45, 0.45), k); S.up = lerp(S.up, clamp(up / 3, -1, 1), k); return { w, go: S.go, bank: S.bank, up: S.up, jump: up0 ? 0 : nudge(t, 0, 0.75, 0.5), spring: up0 ? 0 : there(t, 0.45, 0.35, 0.95, 0.9), end: end * nudge(t, (c.T ?? 1e9) - 0.9, (c.T ?? 1e9) + 0.2, 0.4) };
}
/** Whoever's hand I'd have in the air: the nearest, and still them while another's hardly nearer. */
function near(c, far = 1.7) {
  const m = c.act.memo, was = c.me.fresh ? null : m.near; let best = null, d = far * c.k; if (c.partner?.given && c.others.length <= 3) for (const p of c.others) { const x = v.dist(p.root, c.me.root) - (p === was ? 0.15 : 0); if (x < d) { d = x; best = p; } }
  if (!c.me.fresh && was !== undefined && best !== was) c.me.changed = true; return (m.near = best);
}

const fly = {
  ease: 4, near: true, gaze: 0.6, aloft: (c) => c.tau > 0.95 && (c.T === null || c.tau < c.T - 0.5), loose: (c) => c.f?.w ?? 0, through: true,
  body(c, set) {
    const f = (c.f = flight(c)), o = (c.o = near(c)), a = c.t * 0.55 + c.seed, lie = f.w * f.go * lerp(1.02, 0.52, o ? 1 : 0) * (1 - 0.35 * f.up), w = f.w, side = o ? (c.me.sideOf(o) === "L" ? 1 : -1) : chance(1, c.seed) > 0.5 ? 1 : -1;
    c.lie = lie; c.add({ py: -0.17 * c.k * f.jump - 0.10 * f.end + 0.05 * Math.sin(a * 1.7) * w, ppitch: lie + 0.10 * Math.sin(a) * w + 0.30 * f.jump, pitch: -0.30 * lie - 0.16 * w * f.go + 0.18 * f.jump, nod: -0.62 * lie - 0.06 * w, proll: (f.bank + 0.10 * Math.sin(a * 0.8 + 1)) * w, roll: 0.10 * side * w, yaw: 0.12 * Math.sin(a * 0.6) * w, tilt: -0.08 * side * w });
    set({ smile: 0.55, brows: 0.5 * w, lids: 0.94 }); if (o) c.hush = 0.7;
  },
  legs(c) {
    const f = c.f, a = c.t * 0.7 + c.seed, s = Math.sin(a), hang = [[0.06, -1, 0.10], [0.03, -1, -0.32]], trail = [[0.05, -1, -0.10 + 0.08 * s], [0.02, -1, -0.24 + 0.10 * s]], bent = [[0.10, -0.90, 0.34 - 0.10 * s], [0.05, -0.55, -0.92 + 0.12 * s]], first = chance(2, c.seed) > 0.5; const g = Math.max(f.go, 0.35);
    return { w: f.w, L: mix(hang, first ? trail : bent, g), R: mix(hang, first ? bent : trail, g) };
  },
  hands(c) {
    const f = c.f, w = f.w, a = c.t * 0.8 + c.seed, o = c.o, my = o ? c.me.sideOf(o) : null, beat = f.spring;
    both((s, g) => { // out, and the wrists last to know which way the air is going
      const q = Math.sin(a + g * 0.7), late = Math.sin(a + g * 0.7 - 0.9), lead = !o && (chance(4, c.seed) > 0.5) === (g > 0) ? 1 : 0; c.arm(s, [g * 0.92, (o ? 0.02 : 0.14) + 0.12 * q - 0.25 * beat + 0.30 * lead * f.go, 0.10 + 0.55 * lead * f.go], [g * (0.90 - 0.55 * lead * f.go), 0.24 + 0.16 * late + 0.30 * lead * f.go, 0.18 + 0.65 * lead * f.go], { dir: [g * 0.7, 0.10 - 0.5 * late, 0.35], palm: [g * 0.1, -0.75, 0.6], hold: "orchid", w: Math.max(w, 0) });
      if (f.jump > 0) c.arm(s, [g * 0.35, -0.75, -0.55], [g * 0.3, -0.8, -0.5], { dir: [g * 0.2, -0.7, -0.7], palm: [-g, 0, 0], hold: "easy", w: f.jump * (1 - w) });
    });
    if (o && w > 0) joined(c, o, my, w);
  },
};
/** A hand in the hand of somebody beside me in the air: held a little above the shoulders. */
function joined(c, o, s, w) {
  const S = c.me.rig.at("arm" + s), his = o.sideOf(c.me), E = o.rig.at("arm" + his), u = v.unit(v.sub(E, S)), m = v.add(v.mix(S, E, 0.5), [0, -0.13, 0]), F = ahead(c.me.heading), over = c.me.rank < o.rank;
  c.hand(s, v.add(v.mad(m, u, -0.058), [0, over ? 0.024 : -0.020, 0]), { frame: "world", elbow: v.add([0, -1, 0], v.mul(F, -0.5)), dir: v.add(u, [0, over ? -0.10 : 0.15, 0]), palm: [0, over ? -1 : 1, 0], hold: "clasp", w });
}

// One drawn up through the air over the other, who has them by the hand and turns to follow; round, and down again.
const LIFT = 1.62;
const rises = (c) => (c.more.rises === undefined ? (c.partner?.act.more.rises === undefined ? c.first : !c.partner.act.more.rises) : !!c.more.rises);
function lifted(c, t, tau) { const T = Math.max(7, c.T ?? 14), up = there(tau, 1.6, 2.2, T - 3.4, 2.2), turn = 0.9 * TAU * keys(tau, [[1.6, 0], [T - 1.4, 1]]) * (T / 14), way = c.way + (rises(c) ? 0 : Math.PI); return { T, up, a: way + turn }; } // way: from the one who rises to the one who stays
const lift = {
  ease: 5, near: true, aloft: (c) => !!c.partner?.given && rises(c) && lifted(c, c.t, c.tau).up > 0.02, loose: (c) => (c.air ? 0.8 * c.q.up : 0), through: true,
  place(c, r) { if (!c.partner?.given) return r; const q = lifted(c, c.t, c.tau), close = there(c.tau, 0.1, 1.3, q.T - 1.1, 1.1), k = (c.k + c.partner.k0()) / 2, F = ahead(q.a), base = [c.mid[0], r.at[1], c.mid[2]]; const half = c.apart / 2; if (!rises(c)) return { at: v.add(base, v.mul(ahead(c.way), -lerp(half, 0.36 * k, close))), heading: q.a + Math.PI }; const his = v.add(base, v.mul(ahead(c.way + Math.PI), -lerp(half, 0.36 * k, close))), far = lerp(lerp(half * 2, 0.72 * k, close), 0.62 * k, q.up); return { at: v.add(v.mad(his, F, -far), [0, LIFT * k * q.up * 0.86, 0]), heading: q.a }; },
  body(c, set) {
    const o = c.partner; if (!o?.given) return; const q = (c.q = lifted(c, c.t, c.tau)), air = (c.air = rises(c)), u = q.up, a = c.t * 0.8 + c.seed, d = nudge(c.tau, 0.9, 1.9); if (air) { c.add({ ppitch: 1.12 * u + 0.2 * d, pitch: -0.42 * u + 0.1 * d, nod: -0.10 * u, py: -0.14 * c.k * d + 0.03 * Math.sin(a) * u, roll: 0.08 * Math.sin(a * 0.7) * u }); set({ smile: 0.5 }); }
    else { c.add({ pitch: -0.13 * u, py: -0.03 * u, nod: -0.08 * u }); set({ smile: 0.55, brows: 1.1 * u }); }
  },
  legs(c) { if (!c.air || !c.q) return null; const s = Math.sin(c.t * 0.9 + c.seed); return { w: smooth(0.04, 0.35, c.q.up), L: [[0.12, -1, -0.28 + 0.10 * s], [0.05, -0.80, -0.62 + 0.12 * s]], R: [[0.05, -1, -0.02 - 0.10 * s], [0.03, -1, -0.20 - 0.10 * s]] }; },
  hands(c) {
    const o = c.partner; if (!o?.given || !c.q) return; const u = c.q.up, w = there(c.tau, 0.4, 1.1, c.q.T - 0.9, 0.8), mine = c.rig ?? c.me.rig, a = mine.at("armR"), b = o.rig.at("armR"), P = v.add(v.mix(a, b, 0.5), [0, lerp(-0.22, 0.02, u), 0]), to = v.unit(v.sub(b, a)); void P; // right hand in right hand
    c.hand("R", v.mad(P, to, -0.066), { frame: "world", elbow: c.air ? [0, 0.4, 0] : v.add([0, -1, 0], v.mul(left(c.me.heading), -0.6)), dir: to, palm: v.mul(left(c.me.heading), c.air ? 1 : 1), hold: "clasp", w });
    const s = Math.sin(c.t * 0.8 + c.seed); if (c.air) c.arm("L", [0.80, 0.45, 0.10], [0.55, 0.62 + 0.1 * s, -0.35], { dir: [0.4, 0.4 - 0.3 * s, -0.7], palm: [0.2, -0.8, -0.3], hold: "orchid", w: u }); else c.arm("L", [0.62, -0.42, 0.55], [-0.12, 0.70, 0.66], { dir: [-0.30, 0.92, 0.1], palm: [0.4, 0.1, 0.9], hold: "orchid", w: u * w });
  },
};

// Hanging from the great lotus: the ribbon taken in one hand, a sinking at the knees, and drawn up off the floor to float
// out along the air, the other hand reaching down to somebody who has it from below; or held out, alone. It lasts while
// the lotus does. t is the lake's clock, so the ribbon is where the place draws it. more.lotus: another one, for a stage.
const FLAT = { ppitch: 1.20, pitch: -0.46 }, HIGH = 2.62; // how high over the floor the ribbon's held, for two of 1.70 m
function hanging(c) {
  const m = c.act.memo, t0 = c.act.t0, first = (m.lotus ??= c.more.lotus ?? lotusAt(t0 * 1000)), l = c.more.lotus ?? lotusAt(c.t * 1000), T = Math.min(c.T ?? 1e6, (first.goes ?? 1e15) / 1000 - t0 - 1), can = (m.can ??= first.here !== false && Math.hypot(first.x - c.me.smoothed(t0).at[0], first.z - c.me.smoothed(t0).at[2]) < 3.5 ? 1 : 0) && T > 6 ? 1 : 0, o = c.partner?.given ? c.partner : null, up = can * there(c.tau, 1.9, 2.5, T - 3.6, 2.4);
  const air = !o || rises(c), him = air ? o : c.me, sees = him ? v.sub(him.smoothed(c.t).at, [l.x, 0, l.z]) : null; return { l, T, up, air, o, sees, can, took: can * there(c.tau, 0.5, 1.0, T - 1.0, 0.8), near: can * there(c.tau, 0.1, 1.5, T - 1.1, 1.1), sink: can * nudge(c.tau, 1.25, 2.3, 0.5) };
}
const gripOf = (q, floor, k) => { const low = 0.80, high = clamp((q.l.y - 0.1 - floor - HIGH * k) / LOTUS.long, 0.1, low); return ribbonAt(q.l, lerp(low, high, q.up)); };
function shoulders(o) { return (o.hung ??= (() => { const flat = o.sketch(FLAT).rig.at("armL").slice(); return { flat, up: o.sketch({}).rig.at("armL").slice() }; })()); }
const hang = {
  ease: 5, near: true, through: true, gaze: 0.9, aloft: (c) => { const q = hanging(c); return q.air && q.up > 0.02; }, loose: (c) => (c.q?.air ? 0.75 * c.q.up : 0),
  place(c, r) {
    const q = hanging(c); if (!q.can) return r; const k = q.o ? (c.k + q.o.m.k) / 2 : c.k, way = q.sees ? Math.atan2(q.sees[0], q.sees[2]) : r.heading + 0.45 * Math.sin(c.t * 0.33 + c.seed) * q.up, F = ahead(way), G = gripOf(q, r.at[1], k);
    if (!q.air) { const at = v.mad([G[0], r.at[1], G[2]], F, 0.50 * k); return { at: v.mix(r.at, at, q.near), heading: r.heading + wrap(way + Math.PI - r.heading) * q.near }; }
    // Under the ribbon with the shoulder a bent arm from it; then the shoulder hung from the hand, and the rest of them out behind.
    const s = shoulders(c.me), under = v.sub(G, v.mv(v.ry(way), [s.up[0] + 0.02, 0, s.up[2] + 0.26 * c.k])), out = v.sub(G, v.mv(v.ry(way), v.add(s.flat, [0.05, 0.40 * c.k, 0.10 * c.k]))); under[1] = r.at[1]; return { at: v.mix(r.at, v.mix(under, out, q.up), Math.max(q.near, q.up)), heading: r.heading + wrap(way - r.heading) * q.near };
  },
  body(c, set) {
    const q = (c.q = hanging(c)), u = q.up, a = c.t * 0.7 + c.seed; if (!q.can) { c.look = [q.l.x, q.l.y, q.l.z]; return; }
    if (q.air) { c.add({ ppitch: FLAT.ppitch * u + 0.16 * q.sink, pitch: FLAT.pitch * u + 0.06 * Math.sin(a) * u + 0.10 * q.sink, py: -0.15 * c.k * q.sink, nod: (q.o ? 0.02 : -0.22) * u - 0.16 * q.took * (1 - u), roll: 0.09 * Math.sin(a * 0.7) * u, proll: 0.10 * Math.sin(a * 0.7 - 0.8) * u, yaw: 0.10 * Math.sin(a * 0.5) * u, shrugL: 0.16 * q.took }); set({ smile: 0.5, lids: 0.95 }); if (!q.o && u < 0.3) c.look = [q.l.x, q.l.y, q.l.z]; }
    else { c.add({ pitch: -0.12 * u, nod: -0.06 * u, py: -0.02 * u }); set({ smile: 0.5, brows: 1.1 * u }); }
  },
  legs(c) { const q = c.q; if (!q?.air || !q.can) return null; const s = Math.sin(c.t * 0.8 + c.seed), z = Math.sin(c.t * 0.8 + c.seed - 1.3); return { w: smooth(0.04, 0.35, q.up), L: [[0.10, -1, -0.40 + 0.10 * s], [0.05, -0.66, -0.92 + 0.14 * s]], R: [[0.06, -1, -0.24 - 0.08 * z], [0.03, -0.95, -0.52 - 0.12 * z]] }; },
  fit(c) { // whatever swaying does, the arm on the ribbon stays long enough: the body's hung from it
    const q = c.q, M = c.me; if (!q?.air || !(q.up > 0)) return; const G = v.add(gripOf(q, M.smoothed(c.t).at[1], q.o ? (c.k + q.o.m.k) / 2 : c.k), v.add(v.mul(ahead(M.heading), -0.030), [0, -0.075, 0])), S = M.rig.at("armL"), d = v.sub(G, S), l = v.len(d), far = l - 0.90 * (c.m.arm.up + c.m.arm.fore);
    if (far > 0) { const P = M.rig.pose, e = v.mv(v.ry(-M.heading), v.mul(d, (far / l) * smooth(0, 0.3, q.up))); P[AT.px] += e[0]; P[AT.py] += e[1]; P[AT.pz] += e[2]; M.rig.torso(P, { at: M.root, heading: M.heading }); }
  },
  hands(c) {
    const q = c.q, o = q.o, u = q.up, H = c.me.heading, F = ahead(H), S = left(H); if (!q.can) return; const k = o ? (c.k + o.m.k) / 2 : c.k, join = o ? u * smooth(0.25, 0.8, u) : 0;
    if (q.air) c.hand("L", v.add(gripOf(q, c.me.smoothed(c.t).at[1], k), v.add(v.mul(F, -0.030), [0, -0.075, 0])), { frame: "world", elbow: v.add(v.mul(S, 0.8), [0, -0.3, 0]), dir: v.add([0, 1, 0], v.mul(S, -0.15)), palm: v.add(F, v.mul(S, -0.3)), hold: "grip", w: q.took });
    if (o) { const a = c.me.rig.at(q.air ? "armR" : "armL"), b = o.rig.at(q.air ? "armL" : "armR"), to = v.unit(v.sub(b, a)); c.hand(q.air ? "R" : "L", v.mad(v.mix(a, b, 0.5), to, -0.066), { frame: "world", elbow: v.add([0, q.air ? 0.3 : -1, 0], v.mul(S, q.air ? -0.6 : 0.6)), dir: to, palm: v.mul(S, q.air ? 1 : -1), hold: "clasp", w: Math.max(join, 0) }); }
    else c.arm("R", [-0.62, -0.25, 0.70], [-0.42, -0.05 + 0.12 * Math.sin(c.t * 0.8), 0.88], { dir: [-0.25, 0.35 - 0.3 * Math.sin(c.t * 0.8 - 1), 0.85], palm: [0.1, -1, 0.2], hold: "orchid", w: u });
    if (o && !q.air) c.arm("R", [-0.52, -0.52, 0.52], [0.25, 0.72, 0.62], { dir: [0.35, 0.92, 0.05], palm: [0.2, 0.1, -1], hold: "orchid", w: u }); // the other hand by the cheek
  },
};

// A jump is a sinking first, then all of it at once, then a landing that takes the knees. height: when the place moves the
// body itself (more.height false) only the shape of it is ours.
const jump = {
  ease: 14, looks: true, loose: (c) => 0.35 * (c.j?.air ?? 0),
  body(c, set) {
    const own = c.more.own !== false, t = c.tau, k = lerp(1, 0.45, c.old), down = own ? nudge(t, 0, 0.42, 0.62) : 0, u = own ? clamp((t - 0.36) / 0.62) : 0, high = own ? 4 * u * (1 - u) * 0.46 * k : 0, vy = c.me.speed[1], air = own ? (u > 0 && u < 1 ? 1 : 0) : 1, land = own ? nudge(t, 0.96, 1.7, 0.22) : 0, rise = own ? 1 - 2 * u : clamp(vy / 4); c.j = { air, high, rise, down, land };
    c.add({ py: high - (0.20 * down + 0.16 * land) * c.k, pitch: 0.26 * down + 0.24 * land - 0.10 * air * Math.max(0, rise), ppitch: 0.22 * down + 0.14 * land, nod: -0.16 * down - 0.05 * land, pz: -0.05 * (down + land) }); set({ smile: 0.6, open: 0.2 * air, brows: 1.2 * air });
  },
  legs(c) { const j = c.j, tuck = j.air * (1 - Math.abs(j.rise) * 0.6); return { w: j.air ? smooth(0, 0.2, c.more.own === false ? 1 : j.high) : 0, L: [[0.06, -1, 0.35 * tuck], [0.03, -1, -0.45 * tuck - 0.1]], R: [[0.06, -1, 0.10 * tuck], [0.03, -1, -0.80 * tuck - 0.1]] }; },
  hands(c) { const j = c.j, t = c.tau, q = c.more.own === false ? 1 : there(t, 0.16, 0.5, 0.74, 0.5), w = c.more.own === false ? move(t, 0, 0.3) : there(t, 0, 0.3, 0.95, 0.7); both((s, g) => c.arm(s, v.mix([g * 0.35, -0.75, -0.60], [g * 0.85, 0.30, 0.25], q), v.mix([g * 0.3, -0.7, -0.5], [g * 0.75, 0.55, 0.25], q), { dir: [g * 0.6, 0.3 * j.rise, 0.4], palm: [0, -1, 0.2], hold: "easy", w })); },
};

// Swimming in silk: a long slow breaststroke, the face kept out of it; and when they've nowhere to go, upright, with the
// arms spread on the water. The root is at the feet of somebody standing to the neck; surface is where the water is over it.
// Under it (given.under, metres more over them than that) they go head first, lie along it wherever they are, look where they're going, and don't breathe; and come up head first.
const swim = {
  ease: 4, gaze: 0.6, surface: (c) => c.me.given.water ?? 1.15,
  aloft: () => true, loose: () => 0.75, through: true,
  body(c, set) {
    const M = c.me, S = (M.swum ??= { go: 0 }), fast = Math.hypot(M.speed[0], M.speed[2]); S.go = M.fresh ? smooth(0.15, 0.55, fast) : lerp(S.go, smooth(0.15, 0.55, fast), 1 - Math.exp(-c.dt * 2)); const g = Math.max(S.go, 0.9 * smooth(0.05, 0.9, M.given.under ?? 0)), long = 2.3 * lerp(1, 1.3, c.old), u = (((c.t / long + c.seed) % 1) + 1) % 1, top = swim.surface(c) - c.me.root[1] * 0;
    const deep = smooth(0.05, 0.6, M.given.under ?? 0), steep = deep * clamp(M.speed[1] / 1.5, -1, 1), pull = keys(u, [[0.18, 0], [0.42, 1], [0.60, 1], [0.78, 0]]), kick = keys(u, [[0.36, 0], [0.62, 1], [0.70, 1], [0.86, 0]]), glide = 1 - Math.max(pull, kick), breath = nudge(u, 0.28, 0.72) * (1 - deep); c.s = { g, u, deep, pull, kick: kick * (1 - 0.8 * Math.abs(steep)) /* going down or up they glide */, glide, long, sweep: 1 - 0.8 * Math.abs(steep) };
    const lie = 1.16 * g + 0.10 - (steep > 0 ? 0.9 : 0.55) * steep, py = lerp(top - 0.30 * c.k, top - 0.16 * c.k, g) - 0.93 * c.k + 0.025 * breath * g + 0.018 * Math.sin((c.t * TAU) / 2.9 + c.seed); c.add({ py, ppitch: lie, pitch: (0.02 - 0.34 * breath) * g - 0.05, nod: (-0.72 + 0.10 * glide + 0.15 * deep) * g - 0.08, pz: 0.06 * glide * g, roll: 0.03 * Math.sin(c.t * 0.9) }); set({ smile: 0.3, open: 0.25 * breath * g });
  },
  legs(c) { const { g, kick, u, sweep } = c.s, a = c.t * 2.4 + c.seed, tread = (q) => [[0.30, -0.80, 0.45 + 0.18 * Math.sin(q)], [0.10 + 0.22 * Math.cos(q), -1, -0.15 - 0.30 * Math.sin(q)]], out = nudge(u, 0.62, 0.92, 0.45) * sweep, frog = [[0.06 + 0.62 * kick + 0.35 * out, -1 + 0.35 * kick, 0.05 + 0.55 * kick], [0.03 - 0.20 * kick + 0.30 * out, -1 + 0.55 * kick, -0.08 - 0.75 * kick]]; return { w: c.more.running ? 1 : move(c.tau, 0, 0.8), L: mix(tread(a), frog, g), R: mix(tread(a + Math.PI), frog, g) }; },
  hands(c) {
    const { g, pull, u } = c.s, sweep = nudge(u, 0.16, 0.52, 0.5), tuck = nudge(u, 0.40, 0.82, 0.45); both((s, d) => {
      const scull = Math.sin(c.t * 1.7 + c.seed), up = v.mix([d * 0.78, -0.10 + 0.05 * scull, 0.52 + 0.10 * scull], [d * (0.14 + 0.80 * sweep + 0.25 * tuck), 0.95 - 0.75 * sweep - 1.15 * tuck, 0.32 + 0.28 * tuck], g), fore = v.mix([d * (0.50 - 0.25 * scull), -0.02, 0.80 + 0.1 * scull], [d * (-0.02 + 0.62 * sweep - 0.55 * tuck), 1.0 - 0.55 * sweep - 0.15 * tuck, 0.12 + 0.55 * tuck], g);
      c.arm(s, up, fore, { dir: v.add(fore, [0, 0, 0.0]), palm: v.mix([d * 0.2 * scull, -0.15, -1], [d * 0.25, -0.35 * pull, 1], 0) && [d * 0.3 * (g < 0.5 ? scull : 1), g < 0.5 ? -0.9 : -0.2, g < 0.5 ? 0.2 : 0.95], hold: "flat" });
    });
    const o = c.s.deep > 0 && near(c); if (o) joined(c, o, c.me.sideOf(o), c.s.deep); // two who dive together have each other by the hand down there, and swim with the other
  },
};

const row = { // facing the stern: reach, catch, swing back with the weight, the hands in last, and an easy way forward again
  carried: true, ease: 6, gaze: 0.4, looks: true,
  body(c, set) { const q = (c.q = oar(c)), mine = c.more.thwart === undefined ? !c.partner || c.first : c.more.thwart === 0 /* the lake says who rows (src/rowing.js) */, k = c.k, seat = c.more.seat ?? 0.33; c.pulls = mine; c.add({ py: seat + 0.142 * k - 0.93 * k }); if (mine) c.add({ ppitch: lerp(0.26, -0.18, q.back), pitch: lerp(0.44, -0.12, q.back), nod: lerp(-0.40, 0.08, q.back) }); else c.add({ pitch: 0.08, roll: 0.05 * drift(c.t / 7, c.seed) }); set({ smile: 0.3 }); },
  legs(c) { return { w: move(c.tau, 0, 0.7), L: [[0.14, -0.28, 0.95], [0.02, -0.72, 0.40]], R: [[0.14, -0.28, 0.95], [0.02, -0.72, 0.40]] }; },
  hands(c) { const q = c.q, k = c.k, y = c.me.want[AT.py] + 0.93 * k; if (c.pulls) return both((s, g) => c.hand(s, [g * 0.17, y + lerp(0.13, 0.31, q.high) * k, lerp(0.68, 0.22, q.in) * k] /* high, and the blades go in */, { frame: "body", elbow: [g * 0.5, -0.8, -0.6], dir: [-g * 0.25, lerp(-0.1, 0.15, q.in), 1], palm: [0, -1, 0.1], hold: "grip" })); const trail = choices(c.t, c.seed, 16, 1.6, (i) => (chance(i, c.seed + 2) > 0.5 ? 1 : 0)); both((s, g) => c.hand(s, [g * 0.04, y + 0.13 + 0.012 * g, 0.24 * k], { frame: "body", elbow: [g, -0.2, -0.6], dir: [-g * 0.9, -0.1, 0.4], palm: [0, -0.6, -0.4], hold: "easy" })); const s = c.main, g = s === "L" ? 1 : -1; if (trail > 0) c.hand(s, [g * 0.62, y - 0.12, 0.10], { frame: "body", elbow: [g * 0.2, 0.2, -1], dir: [g * 0.35, -0.85, -0.3], palm: [0, -0.2, 1], hold: "easy", w: trail }); }, // now and then a hand trailed in the water
  props(c) { if (!c.pulls || !c.q) return []; return ["L", "R"].map((s) => { const g = s === "L" ? 1 : -1; return { kind: "oar", from: v.add(c.me.rig.at("hand" + s), v.mul(ahead(c.me.heading), 0.06)), through: c.me.fromBody([g * 0.93, 0.46, 0.38]) /* between the pins on the boat's side (built.js) */ }; }); },
};
// Where they are in a stroke (rowing.js has the boat keep time with it): the blades go in at the reach, are drawn through while the boat runs a little further than they do, come out, and go back over the water at leisure. Before the first and after the last they're held over it.
const oar = (c) => { const n = c.more.way ? strokeAt(c.tau * 1000, c.T * 1000) : c.t / 3.0, u = n === null ? 0 : ((n % 1) + 1) % 1; return { u, back: keys(u, [[0, 0], [0.05, 0], [0.34, 1], [0.44, 0.97], [0.92, 0]]), in: keys(u, [[0.08, 0], [0.20, 0.22], [0.38, 1], [0.44, 0.97], [0.64, 0.20], [0.92, 0]]), high: keys(u, [[0, 0.12], [0.06, 1], [0.35, 0.95], [OUT, 0], [0.92, 0], [1, 0.12]]) }; };
// On the tame crane's back (shared/riding.js puts them there, and moves them): sideways, as on a wall, its neck to their left. A hand on its feathers, and the other in the lap; two of them sit close, and each has a look at the other now and then.
const ride = {
  carried: true, ease: 7, gaze: 0.55, looks: true, near: true, lee: (c) => Math.max(0, 1 - 3.2 / Math.max(3.2, v.len(c.me.speed))) /* coming down at ten metres a second a robe went over its wearer's head */,
  body(c, set) {
    const w = (c.sits = move(c.tau, 0.15, 1.15) * (1 - move(c.tau, (c.T ?? 1e9) - 1.15, 1.0))), k = c.k, o = c.partner?.given ? c.partner : null, side = o ? (c.me.sideOf(o) === "L" ? 1 : -1) : 0, a = c.t * 0.5 + c.seed, V = c.me.speed, S = (c.act.memo.felt ??= { on: 0, up: 0 }), fast = Math.hypot(V[0], V[2]), e = 1 - Math.exp(-c.dt * 1.4);
    // As it gathers way they're left a little behind it, and as it goes up they're heavier.
    const on = c.me.fresh ? 0 : clamp((fast - S.on) * 0.055, -0.16, 0.16), up = c.me.fresh ? 0 : clamp((V[1] - S.up) * 0.05, -0.12, 0.12); S.on = c.me.fresh ? fast : lerp(S.on, fast, e); S.up = c.me.fresh ? V[1] : lerp(S.up, V[1], e);
    c.wave = c.more.waves ? there(c.t - c.more.waves / 1000, 0.1, 0.5, 3.4, 0.7) : 0; c.add({ py: w * (0.45 + 0.142 * k - 0.93 * k) - 0.13 * nudge(c.tau, -0.15, 0.45, 0.6), pitch: (0.05 + up) * w + 0.34 * nudge(c.tau, -0.15, 1.0, 0.45), ppitch: -0.05 * w, roll: (-0.07 * side + 0.03 * Math.sin(a) + on) * w, nod: (0.10 + 0.07 * drift(c.t / 6, c.seed + 3)) * w - 0.10 * c.wave, turn: (0.10 * side + 0.24 * drift(c.t / 7, c.seed + 1)) * w }); set({ smile: 0.5 + 0.3 * c.wave, brows: 0.3 * w, open: 0.1 * c.wave });
  },
  legs(c) { const a = c.t * 0.9 + c.seed, s = 0.05 * Math.sin(a), q = 0.05 * Math.sin(a + 2.1); return { w: c.sits, L: [[0.10, -0.20, 0.96], [0.02, -0.98, 0.06 + s]], R: [[0.12, -0.24, 0.94], [0.04, -0.96, -0.04 + q]] }; },
  hands(c) {
    const { k, sits: w } = c, y = c.me.want[AT.py] + 0.93 * k; if (w <= 0) return;
    c.hand("L", [0.34 * k, y - 0.10, -0.02], { frame: "body", elbow: [0.9, 0.1, -0.7], dir: [0.5, -0.35, 0.6], palm: [0, -1, 0.1], hold: "easy", w });
    c.hand("R", v.mix([-0.03, y + 0.09, 0.22 * k], [-0.40, y + 0.86 * k, 0.24], c.wave), { frame: "body", elbow: v.mix([-0.9, -0.1, -0.6], [-1, -0.4, -0.2], c.wave), dir: v.mix([0.9, -0.1, 0.35], [0.45 * Math.sin(c.t * 7), 1, 0.1], c.wave), palm: v.mix([0, -1, -0.1], [0, 0.1, 1], c.wave), hold: c.wave > 0.5 ? "flat" : "easy", w });
  },
};
void wrap;
export const ACTS = { fly, lift, hang, jump, swim, row, ride };
