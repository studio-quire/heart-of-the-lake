// What hangs: a skirt from the waist, a cape from the shoulders, long hair from the head, each a small net of points
// with weight, held at the top row, that lies over the legs, arms and shoulders; and a gauze shawl over the arms.
// The drawn cloth is a smooth sheet through the net.
import { B } from "./shape.js";
import { SKIRT, CAPE, HAIR, SHAWL, POSE_WIDTH } from "./paint.js";
import { clamp, lerp, smooth, bump, TAU } from "./maths.js";
import { Silk, solidsOf } from "./silk.js";
import { Shawl } from "./shawl.js";
import { care } from "./care.js";
import * as v from "./vec.js";

/** The wind everybody stands in, metres a second. The place sets it. */
export const wind = { x: 0, z: 0 };
const STEP = 1 / 60;
/** By level of detail: how long a step is, and how many times each step is put right. */
const CARE = [[1 / 60, 3], [1 / 40, 2], [1 / 24, 1]];
/** How much further than it is a leg reaches inside a skirt, to either side and outward, m: the threads are a hand's breadth apart and the drawn sheet cuts the corners between them, so knees came through. */
const ASIDE = 0.08, BEYOND = 0.065;

class Net {
  constructor(cols, rows, ring, firstTexel) { Object.assign(this, { cols, rows, ring, firstTexel }); const n = cols * rows * 3; this.p = new Float64Array(n); this.q = new Float64Array(n); this.goal = new Float64Array(n); this.pinned = new Float64Array(cols * 3); this.last = new Float64Array(cols * 3); this.old = new Float64Array(n); }
  /** What hangs goes along with whoever wears it, `s` seconds of the way they're going: see Hanging.update. */
  along([x, y, z], s, all = [this.p, this.q, this.old]) { x *= s; y *= s; z *= s; for (const p of all) for (let o = this.cols * 3; o < p.length; o += 3) { p[o] += x; p[o + 1] += y; p[o + 2] += z; } }
  still() { this.p.set(this.goal); this.q.set(this.goal); this.last.set(this.pinned); }

  /** One step: fall, drift toward the cut's own shape, keep the threads' length, stay outside the body. */
  step(t, { stiff, drops, across, caps, hull, ground, air, axis, light = 0 }, H, times) {
    const { p, q, goal, cols, rows, ring } = this, was = this.H ?? H, damp = Math.pow(0.955, H / (1 / 60)) * H / was, n60 = H * 60, fall = -9.8 * (1 - 0.8 * light) * H * H, wx = (wind.x + air[0]) * 0.75 * H * H, wy = air[1] * 0.75 * light * H * H, wz = (wind.z + air[2]) * 0.75 * H * H; this.H = H;
    for (let i = 0; i < cols; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = lerp(this.last[i * 3 + k], this.pinned[i * 3 + k], t);
    for (let j = 1; j < rows; j++) { const s = 1 - Math.pow(1 - stiff[j], n60), sy = s * lerp(0.25, 1, light); for (let i = 0; i < cols; i++) {
      const o = (j * cols + i) * 3, gust = 0.6 + (0.4 + 0.5 * light) * Math.sin(this.time * (2.1 + 5 * light) + i * 0.7 - j * (0.5 + light));
      const x = p[o], y = p[o + 1], z = p[o + 2], most = 0.12 * n60; let dx = (x - q[o]) * damp, dy = (y - q[o + 1]) * damp, dz = (z - q[o + 2]) * damp;
      dx = dx > most ? most : dx < -most ? -most : dx; dy = dy > most ? most : dy < -most ? -most : dy; dz = dz > most ? most : dz < -most ? -most : dz;
      q[o] = x; q[o + 1] = y; q[o + 2] = z; p[o] = x + dx + wx * gust + (goal[o] - x) * s; p[o + 1] = y + dy + fall + wy * gust + (goal[o + 1] - y) * sy; p[o + 2] = z + dz + wz * gust + (goal[o + 2] - z) * s;
    } }
    for (let it = 0; it < times; it++) {
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols; i++) { // down the threads: the upper point holds the lower
        const o = (j * cols + i) * 3, u = o - cols * 3, L = drops[(j - 1) * cols + i], dx = p[o] - p[u], dy = p[o + 1] - p[u + 1], dz = p[o + 2] - p[u + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = (d - L) / d * (d > L ? 1 : 0.35), up = j > 1 ? 0.12 : 0;
        p[o] -= dx * e * (1 - up); p[o + 1] -= dy * e * (1 - up); p[o + 2] -= dz * e * (1 - up);
        if (up) { p[u] += dx * e * up; p[u + 1] += dy * e * up; p[u + 2] += dz * e * up; }
      }
      for (let j = 1; j < rows; j++) for (let i = 0; i < (ring ? cols : cols - 1); i++) { // and round: neighbours neither part too far nor crowd
        const a = (j * cols + i) * 3, b = (j * cols + (i + 1) % cols) * 3, L = across[j * cols + i], dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < L * L * 1.25 && d2 > L * L * 0.21) continue; const d = Math.sqrt(d2) || 1e-6;
        const e = d > L * 1.12 ? (d - L * 1.12) / d * 0.35 : d < L * 0.45 ? (d - L * 0.45) / d * 0.25 : 0; if (!e) continue;
        p[a] += dx * e * 0.5; p[a + 1] += dy * e * 0.5; p[a + 2] += dz * e * 0.5; p[b] -= dx * e * 0.5; p[b + 1] -= dy * e * 0.5; p[b + 2] -= dz * e * 0.5;
      }
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols; i++) {
        const o = (j * cols + i) * 3;
        // Outward for this thread, so that nothing it's pushed by can turn it inside out.
        const ox = goal[o] - axis[0], oz = goal[o + 2] - axis[2], ol = Math.sqrt(ox * ox + oz * oz) || 1, rx = ox / ol, rz = oz / ol;
        for (const c of caps) {
          if (c.rows && (j < c.rows[0])) continue;
          const ax = c.a[0], ay = c.a[1], az = c.a[2], bx = c.b[0] - ax, by = c.b[1] - ay, bz = c.b[2] - az, l2 = c.l2 ??= bx * bx + by * by + bz * bz || 1e-9;
          const h = clamp(((p[o] - ax) * bx + (p[o + 1] - ay) * by + (p[o + 2] - az) * bz) / l2), R = lerp(c.r, c.r2 ?? c.r, h);
          let dx = p[o] - ax - bx * h, dy = p[o + 1] - ay - by * h, dz = p[o + 2] - az - bz * h; const d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R && !c.within) continue; const d = Math.sqrt(d2);
          if (c.within && beyondLeg(p, q, o, goal, c, l2, R, dx, dy, dz, d2, rx, rz, light)) continue;
          if (d >= R) continue;
          const out = dx * rx + dz * rz; if (out < 0) { dx -= 1.6 * out * rx; dz -= 1.6 * out * rz; }
          const n = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, m = R - d;
          p[o] += dx / n * m; p[o + 1] += dy / n * m; p[o + 2] += dz / n * m;
          q[o] += (p[o] - q[o]) * 0.25; q[o + 1] += (p[o + 1] - q[o + 1]) * 0.25; q[o + 2] += (p[o + 2] - q[o + 2]) * 0.25; // it drags a little on what it touches
        }
        hull?.(p, o, i, j);
        if (p[o + 1] < ground + 0.012) { p[o + 1] = ground + 0.012; q[o] += (p[o] - q[o]) * 0.5; q[o + 2] += (p[o + 2] - q[o + 2]) * 0.5; }
      }
    }
    this.time += H;
  }
  time = 0;
  /** What's to be drawn: on its way from the step before to the last, `much` of it, so up to a step behind the legs, which are where they are now. So (`again`) it's put outside them once more, or a knee comes through. */
  shows(much, { caps, axis, light }, again) {
    const { p, old, goal, cols, rows } = this, s = (this.shown ??= new Float64Array(p.length)); for (let o = 0; o < s.length; o++) s[o] = o < cols * 3 ? p[o] : p[o] * much + old[o] * (1 - much);
    if (again) for (const c of caps) if (c.within) for (let j = Math.max(2, c.rows?.[0] ?? 0); j < rows; j++) for (let i = 0; i < cols; i++) {
      const o = (j * cols + i) * 3, ax = c.a[0], ay = c.a[1], az = c.a[2], bx = c.b[0] - ax, by = c.b[1] - ay, bz = c.b[2] - az, l2 = (c.l2 ??= bx * bx + by * by + bz * bz || 1e-9), h = clamp(((s[o] - ax) * bx + (s[o + 1] - ay) * by + (s[o + 2] - az) * bz) / l2), dx = s[o] - ax - bx * h, dy = s[o + 1] - ay - by * h, dz = s[o + 2] - az - bz * h, ox = goal[o] - axis[0], oz = goal[o + 2] - axis[2], ol = Math.sqrt(ox * ox + oz * oz) || 1;
      beyondLeg(s, null, o, goal, c, l2, lerp(c.r, c.r2 ?? c.r, h), dx, dy, dz, dx * dx + dy * dy + dz * dz, ox / ol, oz / ol, light);
    }
  }
  write(out, origin) {
    const { shown, cols, rows, firstTexel } = this;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const o = ((j + 1) * POSE_WIDTH + firstTexel + i) * 4, a = (j * cols + i) * 3; out[o] = shown[a] - origin[0]; out[o + 1] = shown[a + 1] - origin[1]; out[o + 2] = shown[a + 2] - origin[2]; }
  }
}

/** A leg stays inside the skirt however fast it swings: a thread that belongs beyond it is put there. dx, dy, dz: from the nearest place in the leg, R thick there; rx, rz: outward for this thread. Says whether that settled it. */
function beyondLeg(p, q, o, goal, c, l2, R, dx, dy, dz, d2, rx, rz, light) {
  if (light > 0.5) { // lying on the air, "outward" isn't level any more: it's from the leg toward where this thread belongs. Pushed level, along the leg, the front of the skirt shook by up to 40 cm
    const bx = c.b[0] - c.a[0], by = c.b[1] - c.a[1], bz = c.b[2] - c.a[2], gx = goal[o] - c.a[0], gy = goal[o + 1] - c.a[1], gz = goal[o + 2] - c.a[2], u = (gx * bx + gy * by + gz * bz) / l2; let X = gx - bx * u, Y = gy - by * u, Z = gz - bz * u; const l = Math.sqrt(X * X + Y * Y + Z * Z); if (l < 0.01) return true; X /= l; Y /= l; Z /= l;
    const along = dx * X + dy * Y + dz * Z, room = 1 - (d2 - along * along) / ((R + ASIDE) * (R + ASIDE)); if (room <= 0) return true; const m = ((R + BEYOND) * Math.sqrt(room) - along) * Math.min(1, room * 1.5); if (m <= 0 || along < -0.55) return true;
    p[o] += X * m; p[o + 1] += Y * m; p[o + 2] += Z * m; if (q) { q[o] += X * m * 0.7; q[o + 1] += Y * m * 0.7; q[o + 2] += Z * m * 0.7; } return true;
  }
  const tall = c.tall ?? 0, ey = dy > tall ? dy - tall : dy < -tall ? dy + tall : 0; if (ey <= -R || ey >= R) return false; // points are a hand's breadth apart, and a foot could slip between two
  const along = dx * rx + dz * rz, lat = dx * rz - dz * rx, room = 1 - (ey * ey) / (R * R) - (lat * lat) / ((R + ASIDE) * (R + ASIDE)); if (room <= 0) return false; const need = (R + BEYOND) * Math.sqrt(room); if (along >= need || along <= -0.55) return false;
  const m = (need - along) * Math.min(1, room * 1.5); p[o] += rx * m; p[o + 2] += rz * m; if (q) { q[o] += rx * m * 0.7; q[o + 2] += rz * m * 0.7; } return true; // less at the leg's edge: all or nothing there, a thread that hung just past it shook
}

/** Out of the trunk, sideways on, in the frame of a bone (R, P, its rest height y0): girth(y) is how wide it is there, or null; w, f, b
 *  the room at the sides, before and behind; bust as clothes.js has it. Gives the height, as they stand. */
function lieOut(p, o, R, P, y0, girth, w, f, b, bust = 0, k = 1) {
  const dx = p[o] - P[0], dy = p[o + 1] - P[1], dz = p[o + 2] - P[2], y = R[1] * dx + R[4] * dy + R[7] * dz + y0, g = girth(y); if (!g) return y;
  const x = R[0] * dx + R[3] * dy + R[6] * dz, z = R[2] * dx + R[5] * dy + R[8] * dz, W = g.w + w, D = z > 0 ? g.f + f + (bust ? bust * bump((y / k) * 100 - 122.5, 10) : 0) : g.b + b, a = x / W, c = z / D, e2 = a * a + c * c; if (e2 >= 1 || e2 < 1e-6) return y;
  const m = 1 / Math.sqrt(e2) - 1, X = x * m, Z = z * m; p[o] += R[0] * X + R[2] * Z; p[o + 1] += R[3] * X + R[5] * Z; p[o + 2] += R[6] * X + R[8] * Z; return y;
}

const hip0 = (h) => h.hipSize.f + h.hipSize.b;

/** The middle of a skirt's hem, a little way up inside, and which way is out of it there: a swimmer's is lined as far as that (clothes.js, `within`), or from under them in the lake one looks up into it and it's hollow.
 *  Worked out for each picture and put at a and b in the pose; on: whether there's a lining at all. */
export function lining(out, a, b, { shown, cols, rows }, origin, on) {
  out[a + 3] = on ? 1 : 0; if (!on) return; const mid = (j) => { const m = [0, 0, 0]; for (let i = 0; i < cols; i++) for (let k = 0; k < 3; k++) m[k] += shown[(j * cols + i) * 3 + k] / cols; return m; }, hem = mid(rows - 1), up = mid(rows - 3), d = v.unit(v.sub(hem, up));
  for (let k = 0; k < 3; k++) { out[a + k] = lerp(hem[k], up[k], UP) - origin[k]; out[b + k] = d[k]; }
}
const UP = 1.05; // of the last two rows: high enough that the feet show under it

export class Hanging {
  /** (p, o): keeps a skirt's point inside what they're sitting in, if there's anything round them (world/inboat.js); set from outside. */
  within = null;
  constructor(m, clothes, hair) {
    this.m = m; const { skirt, cape } = clothes, k = m.k, kw = Math.pow(k, 0.75); Object.assign(this, { sk: skirt, cp: cape, thick: skirt.cut.deep + (skirt.cut.open || skirt.cut.over || skirt.cut.apron ? 0.026 : 0) }); // how far out the skirt's pleats come, and what's worn over it
    this.skirt = new Net(SKIRT.cols, SKIRT.rows, true, 0);
    this.top = Array.from({ length: SKIRT.cols }, (_, i) => m.body(skirt.waist, i / SKIRT.cols * TAU, 0.010));
    const hip = m.girth(0.88 * k), row = skirt.long / (SKIRT.rows - 1); this.row = row; this.hipSize = hip;
    // The cut's own shape, hanging from somebody standing: over the hips, then widening.
    this.shape = []; for (let j = 0; j < SKIRT.rows; j++) for (let i = 0; i < SKIRT.cols; i++) {
      const a = i / SKIRT.cols * TAU, t = j / (SKIRT.rows - 1), over = smooth(0, skirt.high ? 0.6 : 0.28, t), top = this.top[i], y = skirt.waist - j * row, wide = skirt.flare * Math.pow(t, 0.9), w = hip.w + 0.018 + wide, f = Math.max(hip.f, lerp(hip.f, hip.b, 0.4)) + 0.02 + wide, b = hip.b + 0.02 + wide;
      const x = Math.sin(a) * w, z = Math.cos(a) * (Math.cos(a) > 0 ? f : b); this.shape.push([lerp(top[0], x, over), y, lerp(top[2], z, over)]);
    }
    this.gaps = Float64Array.from(this.shape, (p, n) => { const j = Math.floor(n / SKIRT.cols), i = n % SKIRT.cols; return v.dist(p, this.shape[j * SKIRT.cols + (i + 1) % SKIRT.cols]); });
    const l = m.f.limb * kw; this.fat = { thigh: 0.088 * lerp(1, l, 0.8) + (skirt.cut.trousers ? 0.026 : 0.012), knee: 0.070 * lerp(1, l, 0.7) + 0.012, shin: 0.060 + 0.010, arm: 0.074 * lerp(1, l, 0.7), fore: 0.062, shoulder: 0.088 * lerp(1, l, 0.7) };
    if (cape) {
      this.cape = new Net(CAPE.cols, CAPE.rows, false, CAPE.at);
      const sx = Math.abs(m.joints.armL[0]) + this.fat.shoulder + 0.005, chest = m.girth(1.27 * k), last = CAPE.cols - 1; this.capeTop = []; this.capeShape = [];
      this.capeDrop = (i, j) => cape.drops[j] * (1 + (cape.point ?? 0) / cape.long * bump((i - last / 2) / (last / 2), 0.45) - (cape.kind === "shawl" ? 0.12 * bump(Math.min(i, last - i), 1.5) : 0));
      for (let i = 0; i <= last; i++) {
        const u = i / last, a = lerp(cape.from, TAU - cape.from, u); this.capeTop.push(m.body(cape.neckY - 0.02 * k - 0.025 * k * Math.max(0, Math.cos(a)), a, 0.022));
      }
      for (let j = 0; j <= 5; j++) for (let i = 0; i <= last; i++) {
        // Worn back off the shoulders: from the clasp it goes over them and falls behind the arms, so there's somebody to see from the side.
        const a = lerp(1.60, TAU - 1.60, i / last), n = this.capeTop[i], s = Math.sin(a), c = Math.cos(a), e = Math.pow(Math.abs(s), 0.7) * Math.sign(s);
        const edge = [e * sx, 1.36 * k, c > 0 ? (chest.f + m.f.bust * 0.009) * Math.pow(c, 0.7) + 0.045 : -(chest.b * Math.pow(-c, 0.7) + 0.03) - 0.02], reach = v.dist(n, edge); let d = 0; for (let q = 0; q < j; q++) d += this.capeDrop(i, q);
        this.capeShape.push(d < reach ? v.add(v.mix(n, edge, d / reach), [0, 0.028 * Math.sin(Math.PI * d / reach), 0]) : [edge[0] * (1 + (d - reach) * 0.42), edge[1] - (d - reach) * 0.985, edge[2] * (1 + (d - reach) * 0.45) - 0.05 * (d - reach)]);
      }
      this.capeGaps = this.capeShape.map((p, n) => (n % CAPE.cols === last ? 1 : v.dist(p, this.capeShape[n + 1])));
    }
    if (cape) this.capeDrops = Float64Array.from({ length: CAPE.cols * 5 }, (_, n) => this.capeDrop(n % CAPE.cols, Math.floor(n / CAPE.cols)));
    if (hair) { this.hair = new Net(HAIR.cols, HAIR.rows, false, HAIR.at); this.hairs = hair; const n = HAIR.cols; this.hairGaps = Float64Array.from(hair.shape.flatMap((row) => row.map((p, i) => (i < n - 1 ? v.dist(p, row[i + 1]) * 1.02 : 1)))); this.hairDrops = Float64Array.from({ length: n * (HAIR.rows - 1) }, (_, i) => hair.drops[Math.floor(i / n)]); }
    if (clothes.shawl) this.shawl = new Shawl(m, SHAWL.cols, wind);
    this.silk = new Silk(m); this.left = 0; this.fresh = true; this.lag = 0;
  }

  /** opts: ground; loose: 0..1 how far it may stream (flying); silk: 0..1 how far the water sleeves are out; supple: 0..1 how freely
   *  the skirt swings; others: people close enough for sleeves to lie on (what makePerson gave); water: its height, for whoever's swimming in it */
  update(rig, dt, { ground = 0, moving = [0, 0, 0], loose = 0, still = false, level = 0, silk = 0, supple = 0, others = [], t = null, water = null, lee = 0 /* how much of their own wind they're out of, carried by something bigger: 0 to 1 */ } = {}) {
    this.wet = water !== null; const { m, fat } = this, R = rig.R[B.pelvis], P = rig.P[B.pelvis], r0 = rig.rest[B.pelvis], k = m.k;
    const heading = Math.atan2(R[2], R[8]), turn = v.ry(heading), feet = v.mix(rig.at("footL"), rig.at("footR"), 0.5);
    const low = clamp(1 - (P[1] - ground) / (r0[1] * 0.9)), sk = this.skirt; // low: 0 standing, up to 1 near the ground
    // In flight it streams: away from where they're going, along the body, and a little down, belling as it goes.
    const up = v.mv(R, [0, 1, 0]), fast = v.len(moving), away = loose > 0 ? v.unit(v.add(v.add(v.mul(up, -0.75), v.mul(moving, -0.8 / Math.max(2, fast))), [0, -0.28, 0])) : null, swing = away ? v.swing([0, -1, 0], away) : null;
    const stream = (from, w, more) => { const d = v.sub(w, from); d[0] *= more; d[2] *= more; return v.mix(w, v.add(from, v.mv(swing, d)), loose); };
    if (!this.fresh) sk.last.set(sk.pinned);
    this.top.forEach((p, i) => { const w = v.add(P, v.mv(R, v.sub(p, r0))); sk.pinned.set(w, i * 3); });
    const aloft = smooth(0.3, 0.7, loose), flown = aloft > 0 ? this.#alongLegs(rig, R, P, r0, away, feet) : null, S = turn[2], C = turn[0], gx = feet[0] - P[0], gz = feet[2] - P[2]; this.shape.forEach((s, n) => {
      const j = Math.floor(n / SKIRT.cols), t = j / (SKIRT.rows - 1), drift = t * 0.6, o = n * 3, x = P[0] + C * s[0] + S * s[2] + gx * drift, y = P[1] - r0[1] + s[1], z = P[2] - S * s[0] + C * s[2] + gz * drift, f = flown?.[j], w = f ? v.mix([x, y, z], v.add(f.at, v.mv(f.turn, [(C * s[0] + S * s[2]) * f.wide, 0, (C * s[2] - S * s[0]) * f.wide])), aloft) : null;
      sk.goal[o] = w ? w[0] : x; sk.goal[o + 1] = Math.max(w ? w[1] : y, ground + 0.015); sk.goal[o + 2] = w ? w[2] : z;
    });
    // Sitting or kneeling, the front of it goes out along the thighs and falls from the knees.
    const out = ["L", "R"].map((s) => { const h = rig.at("thigh" + s), n = rig.at("shin" + s); return [n[0] - h[0], n[1] - h[1], n[2] - h[2]]; }), fwd = v.mv(turn, [0, 0, 1]), ahead = out.map((d) => Math.max(0, d[0] * fwd[0] + d[2] * fwd[2])), lying = smooth(0.18, 0.36, Math.max(...ahead) / k) * (1 - loose);
    if (lying > 0) for (let i = 0; i < SKIRT.cols; i++) {
      const a = i / SKIRT.cols * TAU, front = Math.max(0, Math.cos(a)), side = 0.5 + 0.5 * Math.sin(a), go = lerp(ahead[1], ahead[0], side) + this.fat.knee, reach = go * Math.pow(front, 0.55), lift = lerp(rig.at("shinR")[1], rig.at("shinL")[1], side) + this.fat.knee, x = Math.sin(a) * (this.hipSize.w + 0.05); if (reach < 0.05) continue;
      for (let j = 1; j < SKIRT.rows; j++) { const d = j * this.row, over = Math.min(d, reach), y = lerp(P[1] + 0.06 * k, lift, over / reach) - Math.max(0, d - reach), n = (j * SKIRT.cols + i) * 3, w = v.add([P[0], 0, P[2]], v.mv(turn, [x * (1 + 0.15 * over), 0, over + 0.02])); w[1] = Math.max(ground + 0.015, y); for (let q = 0; q < 3; q++) sk.goal[n + q] = lerp(sk.goal[n + q], w[q], lying); }
    }
    const caps = []; for (const s of ["L", "R"]) { const h = rig.at("thigh" + s), n = rig.at("shin" + s), f = rig.at("foot" + s), t = rig.at("toe" + s); caps.push({ a: h, b: n, r: fat.thigh, r2: fat.knee, within: true }, { a: n, b: f, r: fat.knee, r2: fat.shin - 0.006, rows: [2], within: true, tall: 0.07 /* or a knee comes out between two rows */ }, { a: f, b: t, r: 0.100, r2: 0.090, rows: [3], within: true, tall: 0.09 }); }
    const hip = this.hipSize;
    // Two skirts close together lie against each other: neither goes past the middle between them.
    const beside = loose > 0 ? [] : others.filter((o) => Math.abs(o.rig.P[B.pelvis][1] - P[1]) < 0.3 * k).map((o) => { const Q = o.rig.P[B.pelvis], F = v.mix(o.rig.at("footL"), o.rig.at("footR"), 0.5), mine = hip0(this), theirs = hip0(o.hanging); return { x: Q[0] - P[0], z: Q[2] - P[2], X: F[0] - feet[0], Z: F[2] - feet[2], share: mine / (mine + theirs) }; });
    const apart = (p, o) => { const u = clamp((P[1] - p[o + 1]) / Math.max(0.2, P[1] - ground)), cx = lerp(P[0], feet[0], u), cz = lerp(P[2], feet[2], u); for (const b of beside) { const x = lerp(b.x, b.X, u), z = lerp(b.z, b.Z, u), d = Math.sqrt(x * x + z * z); if (d < 0.12) continue; const over = ((p[o] - cx) * x + (p[o + 2] - cz) * z) / d - d * b.share + 0.016; if (over > 0) { p[o] -= (x / d) * over; p[o + 2] -= (z / d) * over; } } };
    const hull = (p, o, i, j) => { if (beside.length) apart(p, o); if (water !== null && j > 1 && p[o + 1] > water - 0.05) p[o + 1] = water - 0.05; /* under water it stays there, or a kick had its hem out in the air */ if (j <= (this.sk.high ? 4 : 2)) lieOut(p, o, R, P, r0[1], (y) => (y < 0.78 * k ? null : y > 0.95 * k ? m.girth(y) : hip), 0.012, 0.014, 0.014); this.within?.(p, o); };
    const air = v.mul(moving, -1.1 * (1 - lee)), soft = (1 - 0.75 * low) * (1 + 3.2 * loose) * (1 - 0.8 * supple);
    const ways = [{ net: sk, stiff: [0, 0.10, 0.06, 0.045, 0.035, 0.03, 0.028].map((s) => s * soft), drops: (this.rowsOf ??= new Float64Array(SKIRT.cols * SKIRT.rows)).fill(this.row * (1 - 0.1 * aloft)), across: this.gaps, caps, hull, ground, air: v.mul(air, 1 - 0.65 * loose), axis: P }];
    const under = this.cape ? others.flatMap((o) => ["L", "R"].flatMap((s) => { const e = o.rig.at("fore" + s), h = o.rig.at("hand" + s); return [{ a: e, b: h, r: 0.088, r2: 0.112, tall: 0.17 }, { a: h, b: o.rig.at("middle3" + s), r: 0.112, r2: 0.066, tall: 0.17 }]; })) : []; // tall: its threads are far apart, and an arm could slip between two rows
    if (this.cape) {
      const c = this.cape, CR = rig.R[B.chest], CP = rig.P[B.chest], cr = rig.rest[B.chest], ch = Math.atan2(CR[2], CR[8]), lean = v.mm(v.ry(ch), v.rx(0.0)), arms = [];
      if (!this.fresh) c.last.set(c.pinned);
      this.capeTop.forEach((p, i) => c.pinned.set(v.add(CP, v.mv(CR, v.sub(p, cr))), i * 3));
      const top = v.add(CP, v.mv(CR, [0, 1.36 * k - cr[1], 0]));
      this.capeShape.forEach((s, n) => { const near = smooth(1.42 * k, 1.2 * k, s[1]), a = v.add(CP, v.mv(CR, v.sub(s, cr))), b = v.add([top[0], top[1] - 1.36 * k, top[2]], v.mv(lean, s)); let w = v.mix(a, b, near); if (swing) w = stream(v.add(top, [0, 0.03, 0]), w, 1.15); w[1] = Math.max(w[1], ground + 0.02); c.goal.set(w, n * 3); });
      for (const s of ["L", "R"]) { const a = rig.at("arm" + s), e = rig.at("fore" + s), h = rig.at("hand" + s); arms.push({ a, b: e, r: fat.shoulder, r2: fat.arm }, { a: e, b: h, r: fat.arm - 0.004, r2: fat.fore }); }
      arms.push(...under); // whoever holds them has their arms beneath the cloak
      const bust = m.f.bust * 0.0105, girth = (y) => (y > 1.0 * k && y < 1.40 * k ? m.girth(y) : null), body = (p, o) => { if (lieOut(p, o, CR, CP, cr[1], girth, 0.030, 0.034, 0.034, bust, k) <= 1.0 * k) this.offSkirt(p, o, P, heading, 0.050); }; // the breast and back, then whatever the skirt is doing below
      ways.push({ net: c, stiff: [0, 0.20, 0.10, 0.05, 0.035, 0.03].map((s) => s * (1 - 0.3 * loose)), drops: this.capeDrops, across: this.capeGaps, caps: arms, hull: body, ground, air, axis: CP });
    }
    if (this.hair) {
      const h = this.hair, H = rig.R[B.head], HP = rig.P[B.head], hr = rig.rest[B.head], CR = rig.R[B.chest], CP = rig.P[B.chest], cr = rig.rest[B.chest], hs = this.hairs, tC = v.tr(CR), CH = v.ry(Math.atan2(CR[2], CR[8])), floor = water === null ? ground : Math.max(ground, water - smooth(0.5, 0.95, R[4])) /* a swimmer's lies on the water, and hangs in it when they stand up in it */, out = this.cape ? 0.074 : 0.026;
      if (!this.fresh) h.last.set(h.pinned);
      hs.shape.forEach((row, j) => row.forEach((s, i) => { const a = v.add(HP, v.mv(H, v.sub(s, hr))); if (j === 0) { h.pinned.set(a, i * 3); h.goal.set(a, i * 3); return; } const c = v.add(CP, v.mv(CR, v.sub(s, cr))), g = v.mix(a, c, smooth(0.2, 2.6, j)); if (swing) { const top = hs.shape[0][i], d = v.sub(s, top); if (d[2] > 0) d[2] = 0; /* what lay on the breast is blown back over the shoulder */ const w = v.add(v.add(HP, v.mv(H, v.sub(top, hr))), v.mv(swing, v.mv(CH, d))); for (let q = 0; q < 3; q++) g[q] = lerp(g[q], w[q], loose); } g[1] = Math.max(g[1], floor + 0.03); h.goal.set(g, (j * HAIR.cols + i) * 3); }));
      const arms = []; for (const s of ["L", "R"]) { const a = rig.at("arm" + s), e = rig.at("fore" + s); arms.push({ a, b: e, r: fat.shoulder - 0.004, r2: fat.arm - 0.008 }, { a: v.add(CP, v.mv(CR, [0, 1.40 * k - cr[1], -0.02])), b: a, r: 0.055, r2: fat.shoulder - 0.012 }); }
      const tH = v.tr(H), hs1 = 1 / m.head, mid = (HAIR.cols - 1) / 2;
      for (const c of under) arms.push({ ...c, r: c.r + 0.030, r2: c.r2 + 0.030 });
      const lieOn = (p, o, i) => { // clear of the face, outside the back and breast, then whatever the skirt is doing
        const fx = p[o] - HP[0], fy = p[o + 1] - HP[1], fz = p[o + 2] - HP[2], hz = (tH[6] * fx + tH[7] * fy + tH[8] * fz) * hs1 - 16;
        if (hz > 12 && hz < 190) { const hx = (tH[0] * fx + tH[1] * fy + tH[2] * fz) * hs1, hy = (tH[3] * fx + tH[4] * fy + tH[5] * fz) * hs1 - 30, side = i < mid ? 1 : -1, need = 64 - hx * side; if (hy > -135 && hy < 90 && need > 0) { const by = side * need * m.head; p[o] += H[0] * by; p[o + 1] += H[3] * by; p[o + 2] += H[6] * by; } }
        const q = v.mv(tC, [p[o] - CP[0], p[o + 1] - CP[1], p[o + 2] - CP[2]]), y = q[1] + cr[1];
        if (y > 0.98 * k && y < 1.40 * k) { const g = m.girth(y), w = g.w + out, d = (q[2] > 0 ? g.f + m.f.bust * 0.0105 * bump(y / k * 100 - 122.5, 10) : g.b) + out + 0.008, e = Math.hypot(q[0] / w, q[2] / d); if (e < 1 && e > 1e-3) { const f = v.mv(CR, [0, 0, (Math.sign(q[2]) * Math.sqrt(Math.max(0, 1 - (q[0] / w) ** 2)) * d) - q[2]]); p[o] += f[0]; p[o + 1] += f[1]; p[o + 2] += f[2]; } }
        else if (y <= 0.98 * k && loose < 0.5) /* that's for a skirt that hangs; from one lying on the air it threw hair up */ this.offSkirt(p, o, P, heading, out + (this.cape ? 0.022 : this.thick));
      };
      ways.push({ net: h, stiff: [0, 0.30, 0.16, 0.07, 0.045, 0.035, 0.03, 0.026].map((s) => s * (1 - 0.35 * loose)), drops: this.hairDrops, across: this.hairGaps, caps: arms, hull: lieOn, ground: floor, air: v.mul(air, 0.9), axis: CP });
    }
    const fresh = this.fresh; if (fresh) { for (const w of ways) w.net.still(); this.fresh = false; }
    const [H, times] = fresh || still ? CARE[0] : CARE[level + care.less] ?? CARE[2];
    this.left = still ? 0 : Math.min(this.left + dt, 0.12); for (const w of ways) w.light = loose;
    const n = fresh || still ? 40 : Math.floor(this.left / H + 1e-6); if (!fresh && !still) this.left -= n * H;
    // Cloth is worked out in steps of its own, seldom as long as a picture. Between them it stood where it was while its wearer went on, and then caught up: skirts, hair and
    // sleeves shook back and forth by some centimetres on everybody going anywhere, but for whoever was near on a screen of just sixty a second. So it's carried along with them picture by picture, each step takes back as much as it goes by itself, and what's shown is on its way from the step before to
    // the last (`much` of it).
    // Where it hung from at the last picture goes along as well, or two steps in one picture pull the top of it back and let it go. And whoever's suddenly somewhere else has it
    // all with them at once, or it's drawn from there to here till it has caught up.
    if (!fresh && !still) { const leap = [0, 1, 2].map((q) => sk.pinned[q] - sk.last[q] - moving[q] * dt), far = v.len(leap) > (lee ? 0.1 : 0.7) /* on the crane's back nothing of theirs trails so far, and what had turned before the page heard of it threw a robe over a head */, by = [0, 1, 2].map((q) => moving[q] * dt + (far ? leap[q] : 0)); for (const { net } of ways) { net.along(by, 1); for (let i = 0; i < net.last.length; i++) net.last[i] += by[i % 3]; } }
    for (let i = 1; i <= n; i++) for (const w of ways) { w.net.old.set(w.net.p); if (!fresh && !still) w.net.along(moving, -H * (1 - lee), [w.net.p, w.net.q]); w.net.step(fresh ? 1 : i / n, w, H, times); }
    if (!n) for (const w of ways) for (let i = 0; i < w.net.cols * 3; i++) w.net.p[i] = w.net.pinned[i];
    for (const w of ways) w.net.shows(fresh || still ? 1 : clamp(this.left / H), w, w.net === sk && level < 2 && (fast > 0.2 || supple > 0.1));
    if (this.shawl) this.shawl.update(rig, B, dt, { fresh: fresh || still, far: level > 1, moving: lee ? v.mul(moving, 1 - lee) : moving, lee, loose, ground, off: (p, o) => this.offSkirt(p, o, P, heading, this.thick + 0.012) });
    // Sleeves last: they lie on everything.
    this.silk.update(rig, dt, { out: silk, own: solidsOf(rig, m, { ground }), others: others.map((o) => solidsOf(o.rig, o.m, { flare: o.hanging.sk.flare, ground })), off: (p, o) => { if (p[o + 1] < P[1] + 0.04) this.offSkirt(p, o, P, heading, 0.010 + this.thick); }, ground, wind, moving, lee, still: fresh || still, level, t });
  }
  /** In the air a skirt goes where the legs go, hip to knee to foot, and the flatter they lie the more it draws in round them, where somebody upright has a bell; past them its end is the wind's. For each row: its middle, how it's turned, how much of its width is left. */
  #alongLegs(rig, R, P, r0, away, feet) {
    const at = [v.add(P, v.mv(R, [0, this.sk.waist - r0[1], 0]))], K = v.mix(rig.at("shinL"), rig.at("shinR"), 0.5), thigh = v.unit(v.sub(K, at[0])), shin = v.unit(v.sub(feet, K)), knee = v.dist(K, at[0]) / this.sk.long;
    const way = (t) => v.unit(v.mix(v.mix(thigh, shin, smooth(knee - 0.2, knee + 0.2, t)), away, 0.55 * smooth(0.5, 1, t)));
    const apart = (n) => { const d = v.sub(rig.at(n + "L"), rig.at(n + "R")); return Math.abs(d[0] * R[0] + d[1] * R[3] + d[2] * R[6]) / 2 + 0.12; }, flat = smooth(0.95, 0.6, R[4]), knees = apart("shin"), feet2 = apart("foot"); // a swimmer's kick opens it
    for (let j = 1; j < SKIRT.rows; j++) at.push(v.mad(at[j - 1], way((j - 0.5) / (SKIRT.rows - 1)), this.row * 0.9));
    return at.map((c, j) => { const t = j / (SKIRT.rows - 1); return { at: c, turn: v.swing([0, -1, 0], way(t)), wide: Math.max(lerp(1, lerp(1.1, 0.70, flat), smooth(0.15, 0.9, t)), Math.min(1.25, lerp(lerp(0, knees, clamp(t / knee)), feet2, clamp((t - knee) / 0.45)) / (this.hipSize.w + this.sk.flare * t))) }; });
  }
  /** Keep a point outside the skirt, by `room`. */
  offSkirt(p, o, P, heading, room) {
    const q = this.skirt.p, n = SKIRT.cols, x = p[o] - P[0], z = p[o + 2] - P[2], d2 = x * x + z * z; if (d2 > 1.2) return; let u = (((Math.atan2(x, z) - heading) / TAU) * n) % n; if (u < 0) u += n;
    const i = Math.min(n - 1, Math.floor(u)), t = u - i, h = clamp((q[i * 3 + 1] - p[o + 1]) / this.row, 0, SKIRT.rows - 1.001), j = Math.floor(h), s = h - j, a = (j * n + i) * 3, b = (j * n + ((i + 1) % n)) * 3, e = n * 3;
    const far = (k) => { const X = q[k] - P[0], Z = q[k + 2] - P[2]; return Math.sqrt(X * X + Z * Z); }, need = (far(a) * (1 - t) + far(b) * t) * (1 - s) + (far(a + e) * (1 - t) + far(b + e) * t) * s + room, d = Math.sqrt(d2) || 1e-6;
    if (d < need) { const m = (need - d) / d; p[o] += x * m; p[o + 2] += z * m; }
  }
  write(out, origin) { this.skirt.write(out, origin); lining(out, SKIRT.within * 4, SKIRT.within * 4 + 4, this.skirt, origin, this.wet); this.cape?.write(out, origin); this.hair?.write(out, origin); if (this.shawl) this.shawl.rows.forEach((r, i) => r.forEach((w, j) => { const o = ((j + 1) * POSE_WIDTH + SHAWL.at + i) * 4; for (let a = 0; a < 3; a++) out[o + a] = w[a] - origin[a]; })); this.silk.write(out, origin); }
}
