// Everyone who's here, heard: their feet on what they're walking on, where each foot comes down; silk; hands; oars.
// Nobody is ever heard who isn't there.
import { floorAt } from "/place/built.js";
import * as Floor from "/place/floor.js";
import { clamp } from "./desk.js";
import { under, storey } from "./place.js"; import { strokeAt } from "/shared/rowing.js";

const R = (a, b) => a + Math.random() * (b - a);
const FEET = { boards: "boards", jetty: "boards", boat: "boards", stairs: "stairs", terrace: "clay" }; // null is land or water
const LOUD = { boards: 0.42, stairs: 0.46, clay: 0.30, ground: 0.22, snow: 0.30, wade: 0.34, stroke: 0.36 };

function surface(p, S) {
  const s = FEET[Floor.surfaceAt(p.x, p.z, p.y)] ?? (floorAt(p.x, p.z, p.y) < -0.03 ? "wade" : "ground"), open = S.snow > 0.45 && under(p) < 0.4;
  return s === "wade" ? (S.ice > 0.7 ? "snow" : s) : open && s !== "boards" && s !== "stairs" ? "snow" : s;
}

export class People {
  constructor(desk, guests, live) { this.d = desk; this.guests = guests; this.live = live; this.of = new WeakMap(); }
  // How a sound from someone reaches the listener: through the floor from upstairs, through a wall.
  way(p, e) { const up = storey(p) !== storey(e), w = up ? null : Floor.wallBetween([p.x, p.y + 1.2, p.z], [e.x, e.y, e.z]); return { hall: 0.05 + 0.22 * under(p), hills: 0.05, muffled: up ? 0.72 : w ? 0.4 : 0, up }; }
  play(sheet, name, p, e, { near = 2.2, gain = 0.3, y = 0, own = false, ...how } = {}) { const d = this.d; if (!own && (sheet === "feet" || name === "silk") && d.places.size >= (d.phone ? 14 : 28) * (Math.hypot(p.x - e.x, p.z - e.z) < 6 ? 1.5 : 1)) return null; /* in a crowd nobody can tell thirty feet from forty, and each costs: whoever's near goes on being heard, and one's own feet, and what's done once: rings, a cup, a lantern let go */ const w = this.way(p, e); return this.d.one(sheet, name, { to: this.d.at({ x: p.x, y: p.y + y, z: p.z }, { near, ...w, once: 5 }).in, gain: 0.38 * gain * (w.up ? 1.5 : 1), ...how }); }

  // One person's steps are company. A dozen's, each as loud, are a heartbeat one can't stop hearing: so they share.
  step(b, p, speed, mine, S, e) {
    const s = surface(p, S), k = clamp(0.55 + speed * 0.32, 0.5, 1.5) * (mine ? 0.55 : 1) * R(0.6, 1.1) * 0.42 / Math.sqrt(this.afoot); this.play("feet", s, p, e, { own: mine, gain: LOUD[s] * k, near: s === "boards" || s === "stairs" ? 2.8 : 2.2, rate: R(0.93, 1.07) * (b.light ??= 0.94 + 0.12 * Math.random()) });
    if (Math.random() < 0.16 + 0.10 * clamp(speed / 3)) this.play("hands", "silk", p, e, { gain: 0.05 * k, near: 1.6, y: 0.8 });
  }
  tell(now, S, e) {
    const t = this.d.c.currentTime, me = this.live.me, near = []; for (const b of this.guests.all.values()) { const q = Math.hypot(b.pos.x - e.x, b.pos.y - e.y, b.pos.z - e.z); if (q < 48) near.push([q, b]); } near.sort((a, b) => a[0] - b[0]); this.afoot = Math.max(1, near.filter(([q, b]) => q < 25 && b.speed > 0.2).length);
    for (const [far, b] of near.slice(0, 14)) {
      let m = this.of.get(b); if (!m) this.of.set(b, (m = { going: 0, act: b.playing, until: 0 })); const mine = b.g.id === me, doing = (b.playing ?? "").replace(/\d.*$/, ""), feet = b.body?.mover?.feet, wade = doing === "swim";
      // Where a foot comes down. A body knows; for a stand-in, or one too far off to be moved, count the way they've gone.
      if (feet && !wade && !["fly", "lift", "row", "sit"].includes(doing)) { for (const s of ["L", "R"]) { const f = feet[s]; if (m[s] && !f.up && t - (m.at ?? 0) > 0.12) { m.at = t; const [x, , z] = f.at, by = Math.hypot(x - b.pos.x, z - b.pos.z) < 1.5 /* not a number, or thrown off somewhere: under them, then */; this.step(b, { x: by ? x : b.pos.x, y: b.pos.y, z: by ? z : b.pos.z }, Math.max(b.speed, ["dance", "perform"].includes(doing) ? 0.7 : 0.35), mine, S, e); } m[s] = f.up; } }
      else if (b.speed > 0.2) { m.gone = (m.gone ?? 0.4) + b.speed * (t - (m.t ?? t)); const long = (wade ? 1.25 : b.speed > 2.4 ? 1.1 : 0.66) * (m.next ?? 1); if (m.gone > long) { m.gone = 0; m.next = R(0.88, 1.12); wade ? this.play("feet", "stroke", { ...b.pos, y: 0 }, e, { own: mine, gain: LOUD.stroke * (mine ? 0.7 : 1), near: 2.6 }) : this.step(b, b.pos, b.speed, mine, S, e); } }
      m.t = t;
      if (b.playing !== m.act) { m.act = b.playing; if (m.seen) this.begins(b, doing, e, mine); } m.seen = true;
      if (far < 26 && t > m.until) this.during(b, m, doing, e, t);
    }
  }
  // The start of an act, and what goes on while it lasts.
  begins(b, act, e) {
    const p = b.pos, silk = g => this.play("hands", "silk", p, e, { gain: g, near: 1.8, y: 0.9 });
    const tea = act === "sit" && Math.abs(this.live.now() - (b.g.act?.cup ?? 0)) < 4000 && !(b.g.act.bite > b.g.act.cup); if (tea) act = "drink";      // poured for somebody who's sitting already, or as good as
    if (["sit", "bow", "kneel", "embrace", "offer", "lapse", "wave", "sendoff", "vow", "hands", "kiss", "flowers", "lift", "jump", "stand"].includes(act)) silk(act === "stand" ? 0.10 : 0.20);
    if (act === "pour") this.play("hands", "pour", p, e, { gain: 0.24, y: 0.8, rate: 0.85, when: this.d.c.currentTime + 1.6 });
    if (act === "drink" && !b.g.act?.bite) { this.play("hands", "pour", p, e, { gain: 0.24, y: 1, rate: 1 }); this.play("hands", "cup", p, e, { gain: 0.20, y: 1.2, when: this.d.c.currentTime + 2.6 }); }
    if (act === "gift") this.play("hands", "box", p, e, { gain: 0.24, y: 1 }); if (act === "ring") this.play("hands", "rings", p, e, { gain: 0.24, y: 1.1, rate: 1 }); if (act === "release") { const a = b.g.act, left = a?.until ? (a.since + 0.64 * (a.until - a.since) - this.live.now()) / 1000 : 5; if (left > -0.5) this.play("water", "lantern", { x: p.x, y: 0, z: p.z }, e, { gain: 0.24, when: this.d.c.currentTime + Math.max(0, left) }); } if (act === "fly") { silk(0.3); this.play("water", "sail", p, e, { gain: 0.14, y: 1 }); }
  }
  during(b, m, act, e, t) {
    const p = b.pos; let next = 1;
    if (["dance", "sleeves", "perform", "fly", "lift"].includes(act)) { this.play("hands", "silk", p, e, { gain: R(0.07, 0.17), near: 2, y: 1 }); next = R(0.6, 1.7); }
    else if (act === "row") { const a = b.g.act, n = a?.way ? strokeAt(this.live.now() - a.since, a.until - a.since) : 0; if (a?.thwart) next = 9; else if (n === null) next = 0.25; else { if (!a?.way || n % 1 < 0.3) this.play("water", "oar", { x: p.x, y: 0.3, z: p.z }, e, { gain: 0.42, near: 4 }); next = a?.way ? 3 * (1 - n % 1) + 0.05 : 3.1; } } // once for each stroke, by whoever rows
    else if (act === "clap" || act === "cheer") { this.play("hands", "clap", p, e, { gain: R(0.16, 0.30), near: 3, y: 1.2 }); next = R(0.24, 0.36); }
    else if (act === "carve" || act === "sew") { this.play("hands", act === "sew" ? "silk" : "carve", p, e, { gain: 0.18, y: 1.1 }); next = R(0.8, 1.6); }
    else if (act === "write") { this.play("hands", "brush", p, e, { gain: 0.2, y: 0.8 }); next = R(1.8, 3); }
    else if (act === "talk") { if (Math.random() < 0.4) this.play("hands", "silk", p, e, { gain: 0.05, y: 1 }); next = R(1.5, 3); }
    m.until = t + next;
  }
}
