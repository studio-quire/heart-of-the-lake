// Sleeves in motion. Each is a net of points, held along the arm and falling from it; the water sleeve another, held
// over the back of the hand. What makes them silk is the air: a thread slides through it along its own length and is
// stopped broadside, so a thrown sleeve flies out like a ribbon, opens, and floats down.
import { B } from "../people/shape.js";
import { SLEEVE, WATER, knot, edged } from "./nets.js";
import { clamp, lerp, smooth, TAU } from "../people/maths.js";
import { care } from "../people/care.js";
import * as v from "../people/vec.js";

const CARE = [[1 / 60, 4], [1 / 30, 3], [1 / 20, 2]]; // by distance: how long a step is, and how many times it's put right
const BIAS = 1.30; // how far silk gives when it's pulled cornerwise (../people/silk.js)
const DOWN = [0, -1, 0], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Points and the threads between them. Threads give nothing when pulled; pushed together they only mind past `least`. */
class Weave {
  constructor(cols, rows, held) {
    const n = cols * rows; Object.assign(this, { cols, rows, n }); for (const k of ["p", "q", "pin", "was", "nor", "old"]) this[k] = new Float64Array(n * 3);
    this.held = Uint8Array.from({ length: n }, (_, i) => (held(i % cols, Math.floor(i / cols)) ? 1 : 0)); this.free = [...Array(n).keys()].filter((i) => !this.held[i]); this.stuck = [...Array(n).keys()].filter((i) => this.held[i]); this.list = [];
  }
  at(i) { return [this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]]; }
  /** A thread from a to b: its length, how near they may come as a share of it, how hard that's minded, and how much of the putting right falls to a. */
  thread(a, b, long, least = 0, mind = 0, share = 0.5) { const A = this.held[a], C = this.held[b]; if (A && C) return; this.list.push([a * 3, b * 3, long, least * long, mind, A ? 0 : C ? 1 : share]); }
  done() { const n = this.list.length; this.ends = new Int32Array(n * 2); this.nums = new Float64Array(n * 4); this.list.forEach(([a, b, ...r], i) => { this.ends.set([a, b], i * 2); this.nums.set(r, i * 4); }); this.list = null; }
  hold(i, w) { const o = i * 3; this.pin[o] = w[0]; this.pin[o + 1] = w[1]; this.pin[o + 2] = w[2]; }
  step(t, H, times, { broad, along, wind, ground, solids, off, room, scale = 1, calm = 1, open = null, weight = 1, stay = 0 }) {
    const { p, q, pin, was, nor, cols, rows, free, stuck, ends, nums } = this, back = H / (this.H ?? H), kn = 1 - Math.exp(-broad * H), ks = 1 - Math.exp(-along * H), kh = 1 - Math.exp(-stay * H), fall = 9.8 * weight * H * H, most = 9 * H, wx = wind[0] * H, wz = wind[2] * H; this.H = H;
    for (const i of free) { // which way each point faces
      const c = i % cols, r = (i / cols) | 0, l = (c ? i - 1 : i) * 3, e = (c < cols - 1 ? i + 1 : i) * 3, u = (r ? i - cols : i) * 3, d = (r < rows - 1 ? i + cols : i) * 3, o = i * 3;
      const ax = p[e] - p[l], ay = p[e + 1] - p[l + 1], az = p[e + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, s = Math.sqrt(x * x + y * y + z * z) || 1; nor[o] = x / s; nor[o + 1] = y / s; nor[o + 2] = z / s;
    }
    for (const i of stuck) { const o = i * 3; for (let k = o; k < o + 3; k++) p[k] = was[k] + (pin[k] - was[k]) * t; }
    for (const i of free) {
      const o = i * 3, x = p[o], y = p[o + 1], z = p[o + 2]; let dx = (x - q[o]) * back * calm - wx, dy = (y - q[o + 1]) * back * calm, dz = (z - q[o + 2]) * back * calm - wz;
      const face = (dx * nor[o] + dy * nor[o + 1] + dz * nor[o + 2]) * (kn - ks); dx += wx - dx * ks - face * nor[o]; dy -= dy * ks + face * nor[o + 1]; dz += wz - dz * ks - face * nor[o + 2]; dy -= fall;
      if (kh) { const g = (i % cols) * 3; dx += (this.go[g] * H - dx) * kh; dy += (this.go[g + 1] * H - dy) * kh; dz += (this.go[g + 2] * H - dz) * kh; }
      const s = Math.sqrt(dx * dx + dy * dy + dz * dz); if (s > most) { const f = most / s; dx *= f; dy *= f; dz *= f; }
      if (open) { const c = i % cols, f = open.by[c] * H * H; dx += open.way[0] * f; dz += open.way[2] * f; }
      q[o] = x; q[o + 1] = y; q[o + 2] = z; p[o] = x + dx; p[o + 1] = y + dy; p[o + 2] = z + dz;
    }
    for (let it = 0; it < times; it++) {
      for (let i = 0, n = ends.length / 2; i < n; i++) {
        const a = ends[i * 2], b = ends[i * 2 + 1], w = i * 4, long = nums[w] * scale, least = nums[w + 1] * scale, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const e = d > long ? (d - long) / d : d < least ? ((d - least) / d) * nums[w + 2] : 0; if (!e) continue; const f = e * nums[w + 3], g = e - f;
        p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; p[b] -= dx * g; p[b + 1] -= dy * g; p[b + 2] -= dz * g;
      }
      if (it % 2 === 0 && it < times - 1) continue; // outside everybody, at the last
      for (const i of free) {
        const o = i * 3; for (const c of solids) push(p, q, o, c, room); off?.(p, o);
        if (p[o + 1] < ground + 0.010) { p[o + 1] = ground + 0.010; q[o] += (p[o] - q[o]) * 0.35; q[o + 2] += (p[o + 2] - q[o + 2]) * 0.35; }
      }
    }
  }
  /** Everything carried along at a leap. */
  carry(d) { for (let i = 0; i < this.n * 3; i++) { const x = d[i % 3]; this.p[i] += x; this.q[i] += x; this.was[i] += x; this.old[i] += x; } }
  /** The threads that hang free go along with whoever wears them, `s` seconds of their way (cloth.js, Hanging.update). */
  along([x, y, z], s, all = [this.p, this.q, this.old]) { x *= s; y *= s; z *= s; for (const p of all) for (const i of this.free) { const o = i * 3; p[o] += x; p[o + 1] += y; p[o + 2] += z; } }
  /** One step on, for somebody on their way; what's shown is between where it was and where it is. */
  on(moving, ...step) { this.old.set(this.p); if (moving) this.along(moving, -step[1], [this.p, this.q]); this.step(...step); }
  /** How fast each column is taken along where it's held, for `stay`: how soon the silk below comes to go as the arm goes. */
  led(moving, dt) { const g = (this.go ??= new Float64Array(this.cols * 3)), o = this.cols * 3; for (let k = 0; k < o; k++) g[k] = dt > 0 ? moving[k % 3] + (this.pin[o + k] - this.was[o + k]) / dt : 0; }
  begin() { this.was.set(this.pin); this.p.set(this.pin); this.q.set(this.pin); }
  write(out, origin, at) { const { p, old, held, much } = this; for (let i = 0; i < this.n; i++) { const o = knot(at, i % this.cols, (i / this.cols) | 0), a = i * 3, w = held[i] ? 1 : much; for (let k = 0; k < 3; k++) out[o + k] = p[a + k] * w + old[a + k] * (1 - w) - origin[k]; } edged(out, at, this.cols, this.n / this.cols); }
}
// Out of a round thing: {x, y, z from one end; bx, by, bz to the other; l2; r, dr}.
function push(p, q, o, c, room) {
  const x = p[o] - c.x, y = p[o + 1] - c.y, z = p[o + 2] - c.z; let h = (x * c.bx + y * c.by + z * c.bz) / c.l2; h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = x - c.bx * h, dy = y - c.by * h, dz = z - c.bz * h, R = c.r + c.dr * h + room, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-10) return;
  const d = Math.sqrt(d2), m = (R - d) / d; p[o] += dx * m; p[o + 1] += dy * m; p[o + 2] += dz * m; for (let k = o; k < o + 3; k++) q[k] += (p[k] - q[k]) * 0.18; // it drags a little on what it lies on
}
const solid = (a, b, r, r2 = r) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; return { x: a[0], y: a[1], z: a[2], bx, by, bz, l2: bx * bx + by * by + bz * bz || 1e-9, r, dr: r2 - r }; };

/** Somebody as round things that cloth lies on. {body: trunk and head, armL, armR, skirt, legs} */
export function solidsOf(rig, m, { flare = 0.18, ground = 0 } = {}) {
  const k = m.k, up = m.girth(1.27 * k), mid = m.girth(1.06 * k), hip = m.girth(0.90 * k), chest = (x, y, z) => rig.point("chest", [x, y, z]), body = [], at = (n) => rig.at(n);
  for (const g of [1, -1]) { const r = (g2) => (g2.f + g2.b) / 2, x = (g2) => g * Math.max(0.01, g2.w - r(g2)), z = (g2) => (g2.f - g2.b) / 2; const w = rig.point("spine", [x(mid), 1.06 * k, z(mid)]); body.push(solid(chest(x(up), 1.31 * k, z(up)), w, r(up), r(mid)), solid(w, rig.point("pelvis", [x(hip), 0.90 * k, z(hip)]), r(mid), r(hip) + 0.01)); }
  const h = m.joints.head, s = m.head; body.push(solid(rig.point("head", [0, h[1] + 34 * s, h[2] - 2 * s]), rig.point("head", [0, h[1] + 4 * s, h[2] + 12 * s]), 86 * s, 74 * s));
  const arm = (n) => [solid(at("arm" + n), at("fore" + n), 0.050, 0.044), solid(at("fore" + n), at("hand" + n), 0.044, 0.034)], P = at("pelvis"), F = v.mix(at("footL"), at("footR"), 0.5), low = P[1] - ground < 0.62 * k;
  const legs = low ? ["L", "R"].flatMap((n) => [solid(at("thigh" + n), at("shin" + n), 0.12, 0.10), solid(at("shin" + n), at("foot" + n), 0.10, 0.09)]) : [], skirt = low ? legs : [solid(P, [F[0], ground + 0.10, F[2]], hip.w + 0.02, hip.w + flare)];
  return { body, armL: arm("L"), armR: arm("R"), legs, skirt };
}

export class Silk {
  constructor(m) {
    this.m = m; const cut = m.sleeve, { cols, rows } = SLEEVE, k = m.k; this.arms = {}; this.time = 0; this.fresh = true; this.out = 0;
    for (const s of ["L", "R"]) {
      const a = (this.arms[s] = { low: null, slide: 0, twist: 0 });
      if (cut.cols) { // the bag: rows 0 and 1 are the tube on the arm, the upper arm's columns are all held
        const n = (a.bag = new Weave(cols, rows, (c, r) => c < 2 || r < 2)), deep = (c, r) => cut.wide[c] + (cut.hang[c] * (r - 1)) / (rows - 2), id = (c, r) => r * cols + c, wide = (c) => cut.reach * (cut.cols[c + 1] - cut.cols[c]);
        const fan = (r) => 1 + (cut.fan ?? 0) * (r - 1) / (rows - 2); // the cloth widens as it falls
        for (let r = 2; r < rows; r++) for (let c = 2; c < cols; c++) n.thread(id(c, r - 1), id(c, r), cut.hang[c] / (rows - 2), 0, 0, 0.15);
        for (let r = 2; r < rows; r++) for (let c = 1; c < cols - 1; c++) { const w = wide(c) * fan(r), e = deep(c + 1, r) - deep(c, r); n.thread(id(c, r), id(c + 1, r), Math.hypot(w, e) * 1.03, 0.38, 0.3); }
        for (let r = 2; r < rows; r++) for (let c = 1; c < cols - 1; c++) { const w = wide(c) * fan(r); n.thread(id(c, r - 1), id(c + 1, r), Math.hypot(w, deep(c + 1, r) - deep(c, r - 1)) * BIAS, 0.3, 0.2, 0.4); n.thread(id(c + 1, r - 1), id(c, r), Math.hypot(w, deep(c, r) - deep(c + 1, r - 1)) * BIAS, 0.3, 0.2, 0.4); }
        for (let r = 3; r < rows; r++) for (let c = 2; c < cols; c++) n.thread(id(c, r - 2), id(c, r), (cut.hang[c] / (rows - 2)) * 2, 0.62, 0.25, 0.3); // silk bends round, not sharp
        n.done();
      }
      const { cols: C, rows: R } = WATER, n = (a.water = new Weave(C, R, (c, r) => r < 2)), id = (c, r) => r * C + c, h = cut.long / (R - 1), wide = (r) => lerp(0.11, 0.30, smooth(1, 5, r)) * Math.sqrt(k) / (C - 1);
      for (let r = 2; r < R; r++) for (let c = 0; c < C; c++) n.thread(id(c, r - 1), id(c, r), h, 0, 0, 0.12);
      for (let r = 2; r < R; r++) for (let c = 0; c < C - 1; c++) { n.thread(id(c, r), id(c + 1, r), wide(r), 0.5, 0.35); n.thread(id(c, r - 1), id(c + 1, r), Math.hypot(h, wide(r)) * 1.05, 0.4, 0.2, 0.3); n.thread(id(c + 1, r - 1), id(c, r), Math.hypot(h, wide(r)) * 1.05, 0.4, 0.2, 0.3); }
      for (let r = 3; r < R; r++) for (let c = 0; c < C; c++) n.thread(id(c, r - 2), id(c, r), h * 2, 0.80, 0.30, 0.3);
      for (let r = 2; r < R; r++) for (let c = 0; c < C - 2; c++) n.thread(id(c, r), id(c + 2, r), wide(r) * 2, 0.62, 0.25);
      n.done();
    }
    this.room = cut.cols ? (cut.reach * (cut.cols[6] - cut.cols[2])) / 4 : 0.07;
  }

  /** Where the arm has the sleeve now. */
  #hold(a, s, rig, dt, still) {
    const m = this.m, cut = m.sleeve, S = rig.at("arm" + s), E = rig.at("fore" + s), W = rig.at("hand" + s), axis = v.unit(v.sub(W, E)), upper = v.unit(v.sub(E, S));
    if (a.bag) {
      const { cols, rows } = SLEEVE, bag = a.bag, at = (t) => (t < cut.elbow ? v.mix(S, E, t / cut.elbow) : v.mix(E, W, (t - cut.elbow) / (1 - cut.elbow)));
      // Under-side: wherever the bag has gone, carried round with the arm.
      let want = DOWN; if (a.low && !still) { const o = [0, 0, 0]; for (let c = 3; c < cols; c++) { const b = ((rows - 1) * cols + c) * 3, t = c * 3; for (let q = 0; q < 3; q++) o[q] += (bag.p[b + q] - bag.p[t + q]) / (cut.hang[c] + cut.wide[c]) / (cols - 3); } want = v.add(o, [0, -0.35, 0]); }
      if (!a.low || still) a.low = v.unit(v.add(v.flat(DOWN, axis), v.mul(v.flat(v.mv(rig.R[B["fore" + s]], cut[s].down), axis), 0.3)));
      a.low = v.unit(v.flat(a.low, axis)); const to = v.flat(want, axis); a.low = v.unit(v.flat(v.mix(a.low, to, (1 - Math.exp(-dt * 11)) * clamp(v.len(to) * 1.5)), axis));
      const first = v.mv(rig.R[B["arm" + s]], cut[s].down), under = v.flat(v.mv(v.swing(axis, upper), a.low), upper), ang = Math.atan2(v.dot(v.cross(first, under), upper), v.dot(first, under)); a.twist += wrap(ang - a.twist); if (Math.abs(a.twist) > 4.4 || still) a.twist = ang;
      // Up goes the arm and down slides the silk, toward the elbow; and out again after.
      const slides = cut.slides * smooth(0.05, 0.92, axis[1]); a.slide = still ? slides : lerp(a.slide, slides, 1 - Math.exp(-dt * (slides > a.slide ? 5 : 7)));
      const along = cut.cols.map((t0, c) => t0 - a.slide * (c < 2 ? 0 : Math.pow((c - 1.6) / (cols - 2.6), 1.25))), line = along.map(at);
      { // the drawn sheet rounds its corners: pushed out at a bent elbow until it goes over the point of it
        let i = 1; while (i < cols - 3 && along[i + 1] < cut.elbow) i++; const x = clamp((cut.elbow - along[i]) / (along[i + 1] - along[i])), y = 1 - x, W = [y * y * y, 3 * x * x * x - 6 * x * x + 4, -3 * x * x * x + 3 * x * x + 3 * x + 1, x * x * x].map((n) => n / 6), now = [0, 1, 2].map((q) => W.reduce((sum, n, k) => sum + n * line[i - 1 + k][q], 0)), out = v.mul(v.sub(E, now), 1 / (W[1] + W[2]));
        line[i] = v.add(line[i], out); line[i + 1] = v.add(line[i + 1], out);
      }
      for (let c = 0; c < cols; c++) {
        const P = line[c], D = c < 2 ? v.mv(v.about(upper, a.twist * c * 0.5), first) : c === 2 ? v.mv(v.about(upper, a.twist), first) : a.low, R = cut.wide[c];
        bag.hold(c, P); for (let r = 1; r < (c < 2 ? rows : 2); r++) bag.hold(r * cols + c, v.mad(P, D, R + (cut.hang[c] * (r - 1)) / (rows - 2)));
      }
    }
    const H = rig.R[B["hand" + s]], hand = m.hand[s], dir = v.mv(H, hand.dir), back = v.mv(H, hand.back), side = v.cross(back, dir), k = Math.sqrt(m.k), w = a.water;
    [[-0.034, 0.002], [-0.014, 0.030], [0.014, 0.030], [0.034, 0.002]].forEach(([x, y], c) => { w.hold(c, v.add(W, v.add(v.mul(side, x * k), v.mad(v.mul(back, y * k), axis, -0.02)))); w.hold(4 + c, v.add(W, v.add(v.mul(side, x * 1.5 * k), v.mad(v.mul(back, (y * 0.75 + 0.004) * k), dir, 0.082 * k)))); });
  }

  /** out: how far the water sleeves are, 0 to 1. own, others: they give solidsOf(...) of the wearer and of whoever's close; off: out of one's own skirt; t: the lake's clock, s. */
  update(rig, dt, { out = 0, own, others = () => [], off, ground = 0, wind = { x: 0, z: 0 }, moving = [0, 0, 0], still = false, level = 0, t = null }) {
    const begin = still || this.fresh, cut = this.m.sleeve; if (begin) dt = 0; this.out = out; const loose = out > 0.02, [H, times] = begin ? CARE[0] : CARE[level + care.less] ?? CARE[2]; dt = Math.min(dt, 0.1); t ??= this.time + dt; this.time = t;
    // Steps fall on the clock's own ticks and not on pictures, so that a moment comes out the same however it was come to.
    const first = Math.floor((t - dt) / H + 1e-4) + 1, n = begin ? 55 : Math.max(0, Math.floor(t / H + 1e-4) - first + 1), part = (i) => (begin ? 1 : clamp(((first + i) * H - t + dt) / dt)); const breeze = 1 + 0.5 * Math.sin(this.time * 1.7), air = [wind.x * breeze, 0, wind.z * breeze];
    const laid = !loose || this.shown; if (n || !laid) { own = own(); others = others(); }
    for (const s of ["L", "R"]) {
      const a = this.arms[s], nets = [a.bag, loose ? a.water : null], was = a.bag ?? a.water, before = [was.pin[0], was.pin[1], was.pin[2]]; for (const w of [a.bag, a.water]) w?.was.set(w.pin); this.#hold(a, s, rig, dt, begin);
      const leap = [was.pin[0] - before[0], was.pin[1] - before[1], was.pin[2] - before[2]]; if (!begin && v.len(leap) > 0.7) for (const w of nets) w?.carry(leap); else if (!begin) for (const w of nets) if (w) { w.along(moving, dt); for (let i = 0; i < w.was.length; i++) w.was[i] += moving[i % 3] * dt; }
      if (!n && laid) { for (const w of nets) if (w) this.#stay(w); continue; }
      // Who's near enough to touch.
      const mid = rig.at("fore" + s), reach = 0.35 + cut.long * out + (cut.hang?.[6] ?? 0), near = (c) => { const h = clamp(((mid[0] - c.x) * c.bx + (mid[1] - c.y) * c.by + (mid[2] - c.z) * c.bz) / c.l2); return Math.hypot(mid[0] - c.x - c.bx * h, mid[1] - c.y - c.by * h, mid[2] - c.z - c.bz * h) < reach + c.r + Math.max(0, c.dr); };
      const o = s === "L" ? "R" : "L", solids = [...own.body, ...own.legs, ...own["arm" + o], ...others.flatMap((x) => [...x.body, ...x.armL, ...x.armR, ...x.skirt])].filter(near), mine = own["arm" + s];
      if (a.bag) { const w = a.bag; if (begin) this.#lay(w, SLEEVE); w.led(moving, dt); for (let i = 0; i < n; i++) w.on(begin ? null : moving, part(i), H, times, { broad: 5, along: 1.6, weight: 1.6, stay: 5, wind: air, ground, solids, off, room: 0.020, open: cut.fan ? { way: this.#back(rig, s), by: cut.back } : null, calm: begin ? 0.9 : 1 }); this.#stay(w); }
      if (loose) { const w = a.water; if (begin || !this.shown) this.#lay(w, WATER); const hand = solid(rig.at("hand" + s), v.mad(rig.at("hand" + s), v.mv(rig.R[B["hand" + s]], this.m.hand[s].dir), 0.13), 0.022, 0.012), all = [...solids, ...mine, hand]; for (let i = 0; i < n; i++) w.on(begin ? null : moving, part(i), H, times, { broad: 6.5, along: 0.45, wind: air, ground, solids: all, off, room: 0.012, scale: clamp(out), calm: begin ? 0.9 : 1 }); this.#stay(w); }
    }
    for (const s of ["L", "R"]) for (const w of [this.arms[s].bag, this.arms[s].water]) if (w) w.much = begin ? 1 : clamp(t / H - Math.floor(t / H + 1e-4)); // on its way from the step before to the last
    this.shown = loose; this.fresh = false;
  }
  /** The way from wrist to elbow, level: where a wide sleeve opens to. */
  #back(rig, s) { const e = rig.at("fore" + s), h = rig.at("hand" + s); return [(e[0] - h[0]) / 0.25, 0, (e[2] - h[2]) / 0.25]; }
  #lay(w) { w.begin(); for (const i of w.free) for (let q = 0; q < 3; q++) { const u = (i - w.cols) * 3; w.p[i * 3 + q] = w.p[u + q] + (q === 1 ? -0.05 : 0); } w.q.set(w.p); w.old.set(w.p); }
  #stay(w) { for (const i of w.stuck) for (let q = i * 3; q < i * 3 + 3; q++) w.p[q] = w.pin[q]; }
  write(out, origin) { for (const s of ["L", "R"]) { const a = this.arms[s]; a.bag?.write(out, origin, SLEEVE.at[s]); if (this.out > 0.02) a.water.write(out, origin, WATER.at[s]); } }
}
void TAU;
