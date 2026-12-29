// Under the sleeper's stair at supper: the small door knocking back against the wall as it opens; then, from behind the curtain and not often, bowls being put one in another in water; and a latch. Made
// here from a few falling notes and a little noise, once somebody's near enough to hear them. (Claude Opus 5.6.)
import { SUPPER_OPEN, supperAt, HATCH, WALL } from "/shared/supper.js";
const R = (a, b) => a + Math.random() * (b - a), IN = { x: WALL.x + 0.9, y: HATCH.y - 0.2, z: HATCH.z + 0.3 }, DOOR = { x: WALL.x - 0.1, y: HATCH.y, z: HATCH.z - 0.6 };
// parts: [note, Hz; how loud; how long it rings, s]; noise: how much of a tap there is at its beginning, and how soon that's gone
function struck(c, parts, noise, gone, long) {
  const n = Math.ceil(c.sampleRate * long), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let low = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; low += (Math.random() * 2 - 1 - low) * 0.35; let v = low * noise * Math.exp(-t / gone); for (const [f, a, q] of parts) v += a * Math.sin(6.2832 * f * t) * Math.exp(-t / q); d[i] = v * Math.min(1, t / 0.0012) * Math.min(1, (long - t) / 0.02); } return b; }
export class SupperSound {
  constructor(desk) { this.d = desk; this.next = 0; }
  make() { const c = this.d.c; this.clinks = [2140, 2480, 1890, 2930].map((f, i) => struck(c, [[f, 0.30, 0.055 + 0.01 * i], [f * 1.61, 0.16, 0.035], [f * 2.37, 0.06, 0.02], [f * 0.52, 0.12, 0.03]], 0.25, 0.004, 0.35)); this.knock = struck(c, [[182, 0.5, 0.05], [263, 0.28, 0.035], [421, 0.12, 0.02]], 0.7, 0.009, 0.3); this.latch = struck(c, [[610, 0.2, 0.018], [1480, 0.12, 0.012]], 0.6, 0.005, 0.12); }
  play(b, at, gain, after = 0, how = {}) { const c = this.d.c, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + after, to = this.d.at(at, { near: 2.6, fall: 1, hall: 0.04, hills: 0.05, once: after + 1.5, ...how }); s.buffer = b; s.playbackRate.value = R(0.94, 1.06); g.gain.value = gain; s.connect(g).connect(to.in); to.held++; s.start(t); s.onended = () => { s.disconnect(); g.disconnect(); if (!--to.held) to.close(0.1); }; }
  tell(now, e) {
    if (!SUPPER_OPEN) return; const far = Math.hypot(e.x - WALL.x, e.z - HATCH.z), s = supperAt(now), t = now - s.from, was = this.on; this.on = s.on; if (far > 34) return; if (!this.clinks) this.make();
    if (was === false && s.on && t < 3000) { this.play(this.knock, DOOR, 0.20, 1.7); this.play(this.knock, DOOR, 0.09, 1.95); }
    if (was && !s.on) this.play(this.latch, DOOR, 0.16);
    if (!s.on || t < 9000 || s.until - now < 7000 || far > 16) return; const c = this.d.c.currentTime; if (!this.next || this.next > c + 60) this.next = c + R(3, 12); if (c < this.next) return; this.next = c + R(6, 26);
    const low = { muffled: 0.45 }; if (Math.random() < 0.35) this.d.one("water", "drip", { to: this.d.at(IN, { near: 2.2, once: 3, ...low }).in, gain: R(0.05, 0.10) }); let w = 0; for (let i = Math.floor(R(1, 4)); i > 0; i--) { this.play(this.clinks[Math.floor(R(0, 4))], IN, R(0.035, 0.10), w, low); w += R(0.16, 0.7); }
  }
}
