// Where the crane's drawn. Where it ought to be follows from the clock and from who's dancing, and that can change all at once: somebody steps in, and the
// place it has in the ring is another. So it's drawn as far off from there as it was the moment before, and goes over from that; and it's known where it
// has really been, so that a foot that's down stays down. (Claude Opus 5.6.)
const { sin, cos, atan2, hypot, exp } = Math, wrap = a => atan2(sin(a), cos(a)), W = 1.9, KEPT = 7, FAST = 4.6, FLIES = 30, far = (p, q) => hypot(p.x - q.x, p.z - q.z);        // W: how soon it's over, per second; seconds of its way kept; and metres a second it never does by itself, on its feet and in the air
export class Follow {
  constructor() { this.off = [0, 0, 0]; this.going = [0, 0, 0]; this.trail = []; this.last = null; this.raw = null; }
  /** Drawn at t, seconds. raw(u): where it ought to be, by what's known now. */
  tell(t, raw) {
    const p = raw(t), was = this.last; this.raw = raw;
    if (!was || t - was.t > 1 || t < was.t) { this.off = [0, 0, 0]; this.going = [0, 0, 0]; this.trail = []; }
    else if (t > was.t) {
      const q = raw(was.t), dt = t - was.t; let by = [was.p.x - q.x, was.p.z - q.z, wrap(was.p.way - q.way)];
      if (far(p, q) > (p.how === "flies" || q.how === "flies" ? FLIES * dt + 0.03 : p.among === q.among ? FAST * dt + 0.03 : 0.02)) by = [was.p.x - p.x, was.p.z - p.z, wrap(was.p.way - p.way)];                               // it goes over from one to the other just now
      for (let i = 0; i < 3; i++) { const x = this.off[i] + by[i], v = this.going[i], e = exp(-W * dt), k = v + W * x; this.off[i] = (x + k * dt) * e; this.going[i] = (v - W * k * dt) * e; if (Math.abs(this.off[i]) + Math.abs(this.going[i]) < 1e-4) this.off[i] = this.going[i] = 0; }
    }
    const now = { t, x: p.x + this.off[0], z: p.z + this.off[1], way: p.way + this.off[2] }; this.last = { t, p }; if (this.trail.at(-1)?.t !== t) this.trail.push(now); while (this.trail[0].t < t - KEPT) this.trail.shift();
    return { ...p, ...now, over: hypot(this.off[0], this.off[1]) + Math.abs(this.off[2]) * 0.3 };
  }
  /** The same for another moment: where it was, or where it will be if nothing changes. */
  where(u) {
    const T = this.trail, n = T.length; if (n > 1 && u >= T[0].t && u <= T[n - 1].t) { let i = n - 1; while (T[i - 1].t > u) i--; const a = T[i - 1], b = T[i], k = (u - a.t) / (b.t - a.t || 1); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, way: a.way + wrap(b.way - a.way) * k }; }
    let p = this.raw(u); const l = this.last;
    if (l && u > l.t && p.among !== l.p.among) { let a = l.t, b = u, q = p; for (let i = 0; i < 9; i++) { const m = (a + b) / 2, x = this.raw(m); x.among === l.p.among ? (a = m) : ((b = m), (q = x)); } const x = this.raw(a); if (far(x, q) > 0.04) p = x; }       // about to go over from the one to the other: not yet
    const d = u - (T[n - 1]?.t ?? u); if (d <= 0) return p; const e = exp(-W * d), o = i => (this.off[i] + (this.going[i] + W * this.off[i]) * d) * e; return { x: p.x + o(0), z: p.z + o(1), way: p.way + o(2) };
  }
}
