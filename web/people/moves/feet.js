// Feet and the weight on them. A foot that's down stays where it is in the world until it's lifted, and it's only
// lifted once the weight has gone over the other. Feet know where the body is going to be, so they come down under it.
import { AT } from "../rig.js";
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { wrap, move } from "./time.js";
import * as v from "../vec.js";

const frac = (x) => x - Math.floor(x), OTHER = { L: "R", R: "L" }, SIDE = { L: 1, R: -1 };
const flatDist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

export class Feet {
  constructor(mover) {
    this.mv = mover; this.phase = 0; this.going = 0; this.run = 0; this.duty = 0.62; this.load = 0; this.loadSpeed = 0; this.wants = null; this.wish = {}; this.bob = this.bobSpeed = this.soft = 0;
    for (const s of ["L", "R"]) this[s] = { at: [0, 0, 0], yaw: 0, up: false, lift: 0, pitch: 0, tip: 0, step: null, p: 0 };
  }

  /** Where a foot wants to be for the body at second t: under its hip, or where the act puts it (x, z in the body's frame, yaw). */
  home(s, t) {
    const { mv } = this, m = mv.m, g = SIDE[s], w = this.wish[s] ?? {}, r = mv.rootAt(t), H = r.heading, x = w.x ?? m.joints["foot" + s][0] * (this.wish.wide ?? 1) * lerp(0.92, 1.2, mv.old), z = m.joints["foot" + s][2] + (w.z ?? 0), S = Math.sin(H), C = Math.cos(H);
    const at = [r.at[0] + C * x + S * z, r.at[1], r.at[2] - S * x + C * z]; at[1] = mv.floor(at);
    return { at, yaw: H + (w.yaw ?? g * (mv.manner.out + 0.03)) };
  }
  /** Straight to where they belong, nothing before it. */
  place(t) { for (const s of ["L", "R"]) { const h = this.home(s, t); Object.assign(this[s], { at: h.at, yaw: h.yaw, up: false, lift: 0, pitch: 0, step: null, tip: this.wish[s]?.tip ?? 0 }); } this.going = 0; this.load = this.loadSpeed = 0; this.wants = null; }

  update(t, dt, { beat = null, carried = false, rest = 0, slow = 1, small = 1 } = {}) {
    const { mv } = this, m = mv.m, old = mv.old, k = m.k, speed = Math.hypot(mv.speed[0], mv.speed[2]);
    if (carried) { this.place(t); this.load = this.over = rest; return; }
    const now = mv.rootAt(t).at, soon = flatDist(mv.rootAt(t + 0.7).at, now), pace = Math.max(soon / 0.7, speed);
    const go = !(this.L.step || this.R.step) && (beat !== null || (this.going > 0 && this.stepping ? speed > 0.28 || soon > 0.32 || this.astray(t + 0.35) > 0.2 : soon > 0.45));
    this.run = smooth(2.2, 3.0, pace); this.flat = speed;
    const duty = (this.duty = lerp(beat !== null ? 0.70 : 0.605, 0.40, this.run));
    // How long a step and how many a second go up together with speed; with age the steps get short before they get slow.
    const long = lerp(Math.sqrt(lerp(0.37, 0.21, old) * k * Math.max(pace, 0.05)) * mv.manner.stride * small, (0.42 + 0.25 * pace) * k, this.run), often = clamp(pace / Math.max(long, 0.15), 1.15, 3.6);
    if (go && !this.stepping && beat === null) { // the foot that's further behind goes first, a moment from now, once the weight is off it
      const behind = (s) => { const h = this.home(s, t + 0.5); return (this[s].at[0] - h.at[0]) * Math.sin(mv.heading) + (this[s].at[2] - h.at[2]) * Math.cos(mv.heading) + (s === "L" ? this.load : -this.load) * 0.03; };
      const first = this.L.up ? "R" : this.R.up ? "L" : behind("L") <= behind("R") ? "L" : "R"; this.phase = first === "L" ? duty - 0.13 : duty - 0.13 + 0.5; for (const s of ["L", "R"]) this[s].p = frac(this.phase + (s === "L" ? 0 : 0.5));
    }
    this.stepping = go; this.going = clamp(this.going + (go ? dt / 0.35 : -dt / 0.4));
    if (go) this.walk(t, dt, beat, often, duty, pace); else this.stand(t, dt, slow);
    const w = smooth(0, 1, this.going), over = Math.sin(TAU * (this.phase - 0.06));
    // Weight: with the steps when walking; otherwise off the foot that's about to lift, or wherever they're resting it.
    const want = this.wants ? -SIDE[this.wants] * 0.9 : this.L.up ? -0.85 : this.R.up ? 0.85 : rest, q = this.wants || this.L.up || this.R.up ? 9 / slow : 4.2;
    const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { this.loadSpeed += (q * q * (want - this.load) - 2 * q * this.loadSpeed) * h; this.load += this.loadSpeed * h; }
    if (go) { this.load = lerp(this.load, over, 1 - Math.exp(-dt * 10 * w)); this.loadSpeed *= 1 - w * 0.2; }
    this.over = lerp(this.load, over, go ? w : 0);
  }

  /** What a step does to the whole of them, skirts or no: knees give as the weight goes over, up as they pass the standing
   *  foot, and down onto the new one. */
  spring(dt) {
    const s = this.L.step ?? this.R.step, busy = s || this.wants ? 1 : 0, n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n, up = s ? Math.sin(Math.PI * clamp(s.u)) * clamp((s.span ?? 0) / 0.22) : 0; this.soft = lerp(this.soft, busy, 1 - Math.exp(-dt * 9));
    for (let i = 0; i < n; i++) { this.bobSpeed += (170 * (0.030 * up - this.bob) - 14 * this.bobSpeed) * h; this.bob += this.bobSpeed * h; }
    return this.bob - 0.026 * this.soft;
  }
  walk(t, dt, beat, often, duty, pace) {
    const { mv } = this, m = mv.m, old = mv.old, run = this.run; this.wants = null;
    if (beat !== null) { this.phase = beat.at / 2; often = beat.often; } else this.phase += often * dt / 2;
    const swing = (1 - duty) * 2 / often, stance = duty * 2 / often;
    for (const s of ["L", "R"]) {
      const f = this[s], p = frac(this.phase + (s === "L" ? 0 : 0.5)), was = f.p; f.p = p;
      if (!f.up && p >= duty && (was < duty || was > p)) Object.assign(f, { up: true, from: f.at.slice(), fromYaw: f.yaw, u0: Math.min(0.8, (p - duty) / (1 - duty)) });
      const soft = clamp(pace / 0.9) * (beat !== null ? 0.6 : 1), off = 1.1 * lerp(1, 0.6, old) * soft;
      if (f.up && p >= duty) {
        const u = clamp((p - duty - f.u0 * (1 - duty)) / ((1 - duty) * (1 - f.u0))), land = this.home(s, t + (1 - u) * swing + 0.385 * stance), e = u * u * (3 - 2 * u), a = lerp(u, e, 0.8), span = flatDist(f.from, land.at), rise = Math.abs(land.at[1] - f.from[1]);
        f.at = v.mix(f.from, land.at, a); f.yaw = f.fromYaw + wrap(land.yaw - f.fromYaw) * e; f.u = u;
        f.lift = (beat?.high ?? 1) * (lerp(0.030, 0.11, run) * lerp(1, 0.55, old) + rise * 0.8) * clamp(0.35 + span) * Math.sin(Math.PI * Math.pow(u, 0.75));
        f.pitch = lerp(-off, 0.32 * soft * (1 - run) * lerp(1, 0.45, old), smooth(0.02, 0.8, u));
      } else {
        if (f.up) { f.up = false; f.lift = 0; }
        const r = p / duty, H = mv.heading, back = ((mv.root[0] - f.at[0]) * Math.sin(H) + (mv.root[2] - f.at[2]) * Math.cos(H)) / (m.thigh + m.shin); f.u = null; // the heel comes up as they get ahead of it
        const heel = 0.32 * soft * (1 - run) * lerp(1, 0.45, old) * (1 - smooth(0, 0.2, r)), toe = -Math.max(off * Math.pow(smooth(0.46, 1.04, r), 1.1), 1.1 * smooth(0.36, 0.8, back));
        f.pitch = mv.dt && this.going < 1 ? lerp(f.pitch, heel + toe, 1 - Math.exp(-mv.dt * 18)) : heel + toe;
      }
    }
  }

  stand(t, dt, slow) {
    const { mv } = this, m = mv.m, old = mv.old, brisk = lerp(1, 1.3, old) * slow;
    for (const s of ["L", "R"]) { const f = this[s]; if (f.up && !f.step) f.step = { from: f.at.slice(), fromYaw: f.yaw, lift: f.lift, pitch: f.pitch, u: 0, takes: 0.26 * brisk, peak: 0.01 }; }
    if (!this.L.up && !this.R.up) {
      const miss = (s) => { const f = this[s], h = this.home(s, t + 0.42), d = flatDist(h.at, f.at), r = Math.abs(wrap(h.yaw - f.yaw)); return d < 0.035 && r < 0.2 ? 0 : d + r * 0.16; }, L = miss("L"), R = miss("R");
      if (!this.wants && Math.max(L, R) > 0.05) { this.wants = L > R + 0.01 || (Math.abs(L - R) <= 0.01 && this.load < 0) ? "L" : "R"; this.waited = 0; }
      else if (this.wants && Math.max(L, R) <= 0.04) this.wants = null;
      if (this.wants) {
        this.waited += dt; const s = this.wants, off = -SIDE[s] * this.load, f = this[s], h = this.home(s, t + 0.45), far = flatDist(h.at, f.at);
        // The heel peels while the weight is leaving it.
        f.pitch = lerp(f.pitch, -0.22 * smooth(0.1, 0.7, off) * clamp(far / 0.2), 1 - Math.exp(-dt * 14));
        if (off > 0.5 || this.waited > 0.45 * brisk) { f.up = true; f.step = { from: f.at.slice(), fromYaw: f.yaw, lift: 0, pitch: f.pitch, u: 0, takes: lerp(0.28, 0.46, clamp(far / 0.5)) * brisk, peak: 0.018 + 0.06 * clamp(far) }; this.wants = null; }
      }
    }
    for (const s of ["L", "R"]) {
      const f = this[s], q = f.step;
      if (q) {
        q.u += dt / q.takes; const u = clamp(q.u), h = this.home(s, t + q.takes * (1 - u) + 0.12), e = move(u, 0, 1), span = flatDist(h.at, q.from);
        f.at = v.mix(q.from, h.at, e); f.yaw = q.fromYaw + wrap(h.yaw - q.fromYaw) * smooth(0, 0.9, u);
        f.lift = q.lift * (1 - smooth(0, 1, u)) + (q.peak * lerp(1, 0.7, old) + Math.abs(h.at[1] - q.from[1]) * 0.8) * Math.sin(Math.PI * Math.pow(u, 0.8));
        f.pitch = q.pitch * (1 - smooth(0, 0.75, u)) - 0.3 * clamp(span / 0.35) * Math.sin(Math.PI * clamp(u * 1.7)) + 0.10 * clamp(span / 0.5) * Math.sin(Math.PI * clamp((u - 0.5) * 2));
        q.span = span; if (q.u >= 1) { this.bobSpeed -= 0.34 * clamp(span / 0.25); f.up = false; f.step = null; f.lift = 0; f.pitch = 0; }
      } else if (s !== this.wants) { const d = flatDist(f.at, mv.root) / (m.thigh + m.shin); f.pitch = lerp(f.pitch, -smooth(0.36, 0.8, d), 1 - Math.exp(-dt * 12)); }
    }
  }

  /** How far the worse placed foot is from where it belongs. */
  astray(t) { return Math.max(flatDist(this.L.at, this.home("L", t).at), flatDist(this.R.at, this.home("R", t).at)); }
  /** Heels raised by an act (kneeling, tiptoe) come and go smoothly. */
  tips(dt, fresh) { for (const s of ["L", "R"]) { const f = this[s], w = this.wish[s]?.tip ?? 0; f.tip = fresh ? w : lerp(f.tip, w, 1 - Math.exp(-dt * 9)); } }

  /** The ankles, from where the soles are: up on the ball when the heel lifts, back on the heel when the toes do. An act
   *  can take a foot over altogether (pose parts f, fx, fy, fz, fyaw, fpitch, in the body's frame). */
  footing(P) {
    const { mv } = this, out = {}, m = mv.m, kw = Math.pow(m.k, 0.75);
    for (const s of ["L", "R"]) {
      const f = this[s], w = P[AT["f" + s]], pitch = f.pitch + f.tip, pivot = pitch < 0 ? (0.120 + 0.035 * smooth(0.4, 1.1, -pitch)) * kw : -0.05 * kw, r = v.add([0, 0, pivot], v.mv(v.rx(-pitch), [0, m.ankle, -pivot]));
      let at = v.add([f.at[0], f.at[1] + f.lift, f.at[2]], v.mv(v.ry(f.yaw), r)), yaw = f.yaw, pit = pitch;
      if (w > 0.001) { const o = mv.fromBody([P[AT["fx" + s]], P[AT["fy" + s]], P[AT["fz" + s]]]); at = v.mix(at, o, w); yaw = f.yaw + wrap(mv.heading + P[AT["fyaw" + s]] - f.yaw) * w; pit = lerp(pitch, P[AT["fpitch" + s]], w); }
      out[s] = { at, yaw, pitch: pit, knee: 0.05 + P[AT["kx" + s]], toe: 0.12 };
    }
    return out;
  }
  other(s) { return OTHER[s]; }
}
