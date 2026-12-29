// What the hall's flight sounds like (tools/sound/flight.py makes it): the shudder, the lake pouring off, the two carp singing to each other
// under the floor, and the sleeper waking for it. All of it goes by the clock, so everybody hears the same song at the same moment.
import { Vector3 } from "three";
import { FACE } from "/shared/shore.js";

const GOLD = [4, -7.5, -6.5], RED = [4, -7.5, 6.5], BROW = [0, 17, FACE.z + 7], P = new Vector3();
// Who sings when, in ms, over a flight: the gold one begins, and the red one answers before it's done.
// By night they leave off before the great bell begins, for the bell and for the song the lake sings as a century turns (music.js), and the sleeper only breathes and hums.
export function songs(f) { const out = [[f.lifts - 1200, "letsgo", 0]]; let i = 0; for (let t = f.lifts + 9000; t < f.lands - 9000; t += 15_500 + (i * 7919) % 6000, i++) { if (f.id === "turn" ? t > f.face - 12_000 && t < f.leaves - 4000 || t > f.still - 11_000 && t < f.turns + 62_000 : t > f.face - 9000 && t < f.leaves - 2000) continue; out.push([t, "gold", i % 3], [t + 4700 + (i * 3571) % 1700, "red", (i + (i >> 1)) % 3]); } if (f.id === "turn") return [...out, [f.face + 5000, "hums", 0]].sort((a, b) => a[0] - b[0]); return [...out, [f.face - 3000, "wakes", 0], [f.face + 14_600, "nods", 0]].sort((a, b) => a[0] - b[0]); }

export class Flight {
  constructor(desk, place) { this.d = desk; this.place = place; }
  tell(now) {
    const { d, place } = this, h = place.hallNow, f = h.flight; if (!f) { this.pour?.to(0, 1); this.told = now; if (this.list) { d.forget("flight"); d.forget("pouring"); } return void (this.list = null); }
    if (this.list?.of !== f.lifts) { this.list = Object.assign(songs(f), { of: f.lifts }); this.told ??= now; d.file("flight"); this.told = Math.max(this.told, now - 1500); }
    this.told = Math.max(this.told, now - 1500);                                 // away or muted a while: what was sung meanwhile was sung
    const until = now + 400; for (const [t, who, pick] of this.list) if (t > this.told && t <= until) {
      const from = ["wakes", "nods", "hums"].includes(who) ? place.ofLake(P.set(...BROW)) : place.ofHall(P.set(...(who === "red" ? RED : who === "gold" ? GOLD : [0, -2, 0]))), near = { letsgo: 24, wakes: 34, nods: 34, hums: 34 }[who] ?? 13;
      d.one("flight", who, { to: d.at({ x: from.x, y: from.y, z: from.z }, { near, fall: 0.8, hall: 0.05, hills: who === "letsgo" ? 0.15 : 0.35, once: 15 }).in, when: d.c.currentTime + Math.max(0, (t - now) / 1000), pick, rate: 1, gain: 0.4 * { letsgo: 0.44, wakes: 0.28, nods: 0.25, hums: 0.16, gold: 0.21, red: 0.18 }[who] });
    }
    this.told = Math.max(this.told, until);
    // The water going down off the rim, from whichever part of it is nearest.
    const much = place.great?.much ?? 0; if (much > 0.02 || this.pour) {
      this.at ??= d.at({ x: 0, y: 0, z: 17 }, { near: 7, fall: 1, hall: 0.03, hills: 0.05 }); this.pour ??= d.bed("pouring", { to: this.at.in, single: true }); const e = P.set(d.ear.x, d.ear.y, d.ear.z), c = place.ofHall(new Vector3()), a = Math.atan2(e.z - c.z, e.x - c.x); this.at.move({ x: c.x + Math.cos(a) * 17, y: Math.min(e.y, c.y) - 1, z: c.z + Math.sin(a) * 17 }); this.pour.to(0.20 * much, 0.5);
    }
  }
}
