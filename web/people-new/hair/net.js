// Long hair's net: where it hangs at rest, and how it falls and lies when somebody moves. It has weight, and lies on their back and shoulders with all
// they wear (lie.js); only sideways, and near the head, is it held to a shape.
import { HAIR } from "../nets.js";
import { B } from "../shape.js";
import { lerp, smooth, clamp } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { out, shares, overCloak, blank, NONE } from "./lie.js";

const ROOM = 0.008, { cols, rows } = HAIR, BONES = [B.pelvis, B.spine, B.chest];

/** Where hair's let go if a style says nothing else: low on the back of the head. */
export const TOP = (u) => [-u * 60, 128 - 40 * u * u, -58 + 8 * u * u];
/** The net at rest: rows of points from where the hair's let go. long: how far it falls, m; top(u): where, in head's mm, u -1 to 1 across; wide: half its
 *  width at the top and lower down, mm. */
export function hairNet(m, on, { long, top = TOP, wide = [66, 132], lies }) {
  const step = (long * m.k) / (rows - 1), shape = [], mm = 1.07e-3;
  shape.push(Array.from({ length: cols }, (_, i) => m.face(on(top((i / (cols - 1)) * 2 - 1)))));
  for (let j = 1; j < rows; j++) shape.push(shape[j - 1].map((p, i) => {
    const u = (i / (cols - 1)) * 2 - 1, t = j / (rows - 1), x = -u * lerp(wide[0], wide[1], smooth(0, 0.45, t)) * lerp(1, 0.86, smooth(0.6, 1, t)) * mm; let q = [x, p[1] - step, p[2]];
    for (let n = 0; n < 3; n++) { const b = out(lies.back, lies.low, q[0], q[1]), at = b > NONE ? -(b + ROOM) : q[2]; q[2] = Math.min(at, p[2] + 0.035); const d = v.sub(q, p), l = v.len(d); q = v.mad(p, d, step / l); q[0] = x; }
    return q;
  }));
  return { shape, drops: Array(rows - 1).fill(step), lies: { back: lies.back, low: lies.low } };
}

/** What a step of the net needs to know, for this frame. hair: what hairNet gave; swing: how the wind of flying turns what hangs, or null; water: its height, for whoever swims. */
export function hangs(net, hair, { rig, m, fresh, gaps, drops, arms, swing, water = null, loose, air, ground, skirt, cloak }) {
  const { shape, lies } = hair, k = m.k, H = rig.R[B.head], HP = rig.P[B.head], hr = rig.rest[B.head], C = rig.R[B.chest], CP = rig.P[B.chest], frames = BONES.map((b) => [rig.R[b], rig.P[b], rig.rest[b]]);
  const over = v.ry(Math.atan2(H[2], H[8])), plumb = v.ry(Math.atan2(C[2], C[8])), lying = smooth(-0.30, -0.02, C[7] * plumb[8] + C[1] * plumb[2]); // leaning back, it hangs clear of them
  const floor = water === null ? ground : Math.max(ground, water - smooth(0.5, 0.95, H[4])); // a swimmer's lies on the water, and hangs in it when they stand up in it
  if (!fresh) net.last.set(net.pinned);
  shape.forEach((row, j) => row.forEach((s, i) => {
    const first = shape[0][i], top = v.add(HP, v.mv(H, v.sub(first, hr))), o = (j * cols + i) * 3; if (!j) { net.pinned.set(top, i * 3); net.goal.set(top, i * 3); return; }
    const fall = v.sub(s, first), a = v.add(top, v.mix(v.mv(H, fall), v.mv(over, fall), 0.7)), w = shares(s[1], k); let c = [0, 0, 0]; w.forEach((q, n) => { if (q) c = v.mad(c, v.add(frames[n][1], v.mv(frames[n][0], v.sub(s, frames[n][2]))), q); });
    if (lying < 1) c = v.mix(v.add(top, v.mv(plumb, fall)), c, lying); let g = v.mix(a, c, smooth(0.2, 2.2, j)); if (swing) g = v.mix(g, v.add(top, v.mv(swing, v.mv(plumb, [fall[0], fall[1], Math.min(0, fall[2])]))), loose); /* turned from how it hangs upright, not from how it lies along the back, or it stood up from the head */ g[1] = Math.max(g[1], floor + 0.03); net.goal.set(g, o);
  }));
  const tH = v.tr(H), mm = 1 / m.head, mid = (cols - 1) / 2, facing = Math.atan2(C[2], C[8]), fs = Math.sin(facing), fc = Math.cos(facing), y0 = rig.rest[B.chest][1], mantle = cloak ? overCloak((net.mantle ??= blank()), cloak, CP, facing, y0, lies.low) : null, was = net.chest ?? CP, go = [0, 0, 0].map((_, q) => CP[q] - was[q]); net.chest = CP.slice(); let part = 1;
  const hull = (p, o, i, j) => {
    const fx = p[o] - HP[0], fy = p[o + 1] - HP[1], fz = p[o + 2] - HP[2], hz = (tH[6] * fx + tH[7] * fy + tH[8] * fz) * mm - 16;
    if (hz > 12 && hz < 190) { const hx = (tH[0] * fx + tH[1] * fy + tH[2] * fz) * mm, hy = (tH[3] * fx + tH[4] * fy + tH[5] * fz) * mm - 30, side = i < mid ? 1 : -1, need = 64 - hx * side; if (hy > -135 && hy < 90 && need > 0) { const by = side * need * m.head; p[o] += H[0] * by; p[o + 1] += H[3] * by; p[o + 2] += H[6] * by; } } // clear of the face
    // the trunk: where this is on them as they'd stand, and out by the way they face there
    let x = 0, y = 0, z = 0, ax = 0, ay = 0, az = 0; const [cR, cP, c0] = frames[2], high = cR[1] * (p[o] - cP[0]) + cR[4] * (p[o + 1] - cP[1]) + cR[7] * (p[o + 2] - cP[2]) + c0[1], w = shares(high, k);
    if (high < 1.52 * k && high > 0.82 * k) {
      for (let n = 0; n < 3; n++) { const s = w[n]; if (!s) continue; const [R, P, r] = frames[n], dx = p[o] - P[0], dy = p[o + 1] - P[1], dz = p[o + 2] - P[2]; x += s * (R[0] * dx + R[3] * dy + R[6] * dz + r[0]); y += s * (R[1] * dx + R[4] * dy + R[7] * dz + r[1]); z += s * (R[2] * dx + R[5] * dy + R[8] * dz + r[2]); ax += s * R[2]; ay += s * R[5]; az += s * R[8]; }
      const b = out(lies.back, lies.low, x, y), in_ = b > NONE ? z + b + ROOM : 0;
      if (in_ > 0 && z < 0.01) { const put = in_ * 0.9; p[o] -= ax * put; p[o + 1] -= ay * put; p[o + 2] -= az * put; net.q[o] -= ax * put; net.q[o + 1] -= ay * put; net.q[o + 2] -= az * put; /* moved, not flung */ for (let n = 0; n < 3; n++) net.q[o + n] = lerp(net.q[o + n], p[o + n] - go[n] * part, 0.18); } // and it rubs on what it lies on, going with them
    }
    if (y <= 1.0 * k && loose < 0.5) skirt(p, o);
    if (mantle) { const dx = p[o] - CP[0], dz = p[o + 2] - CP[2], b = out(mantle, lies.low, fc * dx - fs * dz, p[o + 1] - CP[1] + y0), d = fs * dx + fc * dz + b + 0.018; if (b > NONE && d > 0 && d < 0.35) { p[o] -= fs * d; p[o + 2] -= fc * d; } } // over a cloak, not under it
  };
  return { net, drag: 0.977, stiff: [0, 0.19, 0.078, 0.034, 0.019, 0.014, 0.012, 0.011].map((s) => s * (1 - 0.35 * loose)), drops, across: gaps, caps: arms, hull, ground: floor, air, axis: CP, begin: (n) => { part = n; } }; // begin: how much of what they went in this picture a step is
}
