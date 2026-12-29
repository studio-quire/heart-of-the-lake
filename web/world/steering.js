// Moving oneself: walking, running and jumping; swimming where it's deep; flying, over the lake and up among the mountains. Keys, a tap on where to go, or the ring under a
// thumb (ui/stick.js). y is where the feet are. (Claude Opus 5.6.)
import { floorAt, canStand, canFly, NECK, AFLOAT, DEEP, HANG, inRock, ground } from "/place/floor.js";
import { SWIM, FLY, EDGE } from "/shared/shore.js";
import { inside as toHall, out as toLake, isAboard } from "/shared/rising.js";
import { Way, wayOut, chestAt } from "/world/ways.js";

const PI = Math.PI, OUT = 149, STEP = 0.06, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GOES = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"], AGAIN = 9000, HOLD = 600; // which keys go somewhere; and in somebody's hand, ms: how long a press after the first still counts as the second, a little longer than the line that says so is up, and how long one has to be to count alone
export const PUSH = 0.12; // how far the ring has to be pushed to be a push
// Metres a second: a press walks, and what's held gathers into a run.
const BREATH = 25_000, ON_DOWN = 2200; // ms: how long whoever pressed to go under stays before they begin to rise by themselves; and how long C is held before it means the bottom
const WALKS = 1.75, RUNS = 3.4, HASTE = 3.7, GATHER = [0.8, 2.0];

// Down through the water, and up again: how high, and how fast, a moment on from here. Under a second to be gone, and two to the bottom of it.
const sunk = (y, vy, to, dt, most = 1.7) => { const v = vy + (clamp((to - y) * 1.8, -most, most) - vy) * Math.min(1, dt * 5); return [y + v * dt, v]; };

export class Steering {
  constructor(guests, live, camera) { this.g = guests; this.live = live; this.cam = camera; this.keys = new Set(); this.sent = 0; this.marks = true; this.how = "walk"; this.tilt = null; this.way = null; this.gone = 0; this.on = 0; this.downTo = -NECK; this.stale = new Set(); this.tugged = -1e9; this.presses = this.counted = 0; this.since = this.kept = null; live.addEventListener("you", e => { if (e.detail.id) this.rejoined(); }); live.addEventListener("guest", e => { const { g, changed } = e.detail; if (g.id !== live.me || !changed.path || g.stepped) return; this.had = changed.path[0][2]; if (changed.path.length > 1 && changed.path.at(-1)[2] > live.now() + 300) this.taken(); }); }
  begin(b) { this.g.mine = { x: b.at.x, z: b.at.z, y: b.at.y, facing: b.heading, speed: 0, pace: 0, vy: 0, aboard: this.g.up(b, this.live.now()) }; this.goal = this.way = null; this.how = "walk"; this.toldHow = null; }
  end() { this.g.mine = null; this.goal = this.way = this.hover = this.tilt = null; this.cam.place.mark.visible = false; }
  jump() { const m = this.g.mine; if (m && this.inTow(this.live.guests.get(this.live.me), this.live.now())) return void this.presses++; if (!m || m.air || this.g.lakeWalks) return; if (this.how === "walk") { m.vy = 4.6; m.air = true; } }
  fly() { const m = this.g.mine, me = this.live.guests.get(this.live.me); if (!m || me?.place === "ferry") return; this.g.lakeWalks = false; m.base = null; this.quit = me?.act?.since; if (this.how === "fly") { this.how = "walk"; m.air = true; m.vy = -0.5; m.landing = true; } else { this.how = "fly"; m.vy = 3.4; m.air = false; m.landing = false; this.goal = null; } }
  /** Under the water, for whoever has no C to hold (ui.js, around): up again if they're under; or to "under", or the "bottom" of it. After a breath they rise by themselves, and may go down again as they do. */
  dive(to = this.dives || this.drifts ? false : "under") { if (!this.deep) return; this.dives = to; this.divedAt = this.live.now(); this.drifts = false; }
  /** Whether they're swimming where there's enough under them to go under. */
  get deep() { const m = this.g.mine; return this.how === "swim" && !!m && (this.dives || floorAt(m.x, m.z, m.y) < -AFLOAT - 1.1); }
  /** Off to where somebody tapped ({x, z, y}, the floor there). dry: only that way, and not into the water for it. haste: twice, so quickly. */
  tap({ x, z, y }, { dry = false, haste = false } = {}) { this.presses++; this.goal = [x, z, haste, y + 0.3, dry]; this.hover = null; }
  /** The lake takes them somewhere: they've asked for it, or said yes to somebody, or somebody to them. What they were about by themselves is over: where they'd tapped, drifting down, and whatever key, or thumb on the ring, is down already, till it's been let go of. Else it would have them out of the lake's hands again in the next picture: a way to a spot tapped long before, or into a wall while flying, which has no end, would undo every yes and every place they asked to be brought to. */
  taken() { this.goal = this.way = this.hover = null; this.sinks = false; for (const k of this.keys) this.stale.add(k); this.spent = !!this.tilt; this.counted = this.presses; this.tugged = -1e9; this.since = this.kept = null; }
  down(...k) { return k.some(x => this.keys.has(x) && !this.stale.has(x)); }
  get ring() { return this.spent ? null : this.tilt; }
  // Whether the lake is leading them along with somebody, by the hand or in the boat.
  led(me, now) { return this.g.lakeWalks && ["walk", "fly", "row", "swim"].includes(me.act?.name) && (me.act.with?.length > 0 || me.act.on === "crane" || me.act.name === "row" /* by themselves in it: a tap at the water isn't going over the side */) && now < me.path.at(-1)[2]; }
  /** That, or standing hand in hand once they're there, or for a while because one of them asked: the same goes for both. */
  inTow(me, now) { const a = me?.act; return this.led(me ?? {}, now) || a?.name === "hands" && a.with?.length > 0 && a.since <= now && !(a.until && a.until < now) && !this.g.held && a.since !== this.quit; }
  // There one stray touch isn't letting go, and says how one does (tug: ui.js). Whoever does what it says is let go there and then: a second press of any kind, however short, or the first held for more than half a second. Presses are counted as they come and not picture by picture, or a quick tap fell between two on a slow phone.
  // Two parted by a stray touch are a better mistake than somebody held who's struggling.
  tugs(now) {
    const m = this.cam.mode === "self", on = m && (this.down(...GOES) || Math.hypot(...(this.ring ?? [0])) >= PUSH), n = m ? Math.max(this.presses - this.counted, this.goal ? 1 : 0) : 0; this.counted = this.presses;
    // What has been down since before they were taken up doesn't count at first, or it would undo the yes; but whoever goes on pushing is told after a second, as by a first press, and let go after three.
    const kept = m && (GOES.some(k => this.keys.has(k) && this.stale.has(k)) || this.spent && Math.hypot(...(this.tilt ?? [0])) >= PUSH); if (!kept) this.kept = null; else if (!this.kept) this.kept = { t: now }; else if (now - this.kept.t > 3000) { this.stale.clear(); this.spent = false; this.kept = null; return true; } else if (now - this.kept.t > 1000 && !this.kept.told) { this.kept.told = this.tug = true; this.tugged = now; }
    this.since = on ? this.since ?? now : null; if (n > 1 || n && now - this.tugged < AGAIN || on && now - this.since > HOLD) return true;
    if (n) { this.tugged = now; this.tug = true; } this.goal = this.way = null; return false;
  }
  /** A key for going somewhere has gone down, or the ring been pushed. */
  press(key) { if (!key || !this.keys.has(key)) this.presses++; if (key) this.keys.add(key); }
  // In a ceremony, from when people come together for it, nobody's walked out by a stray press: Stand, or taking it back, is for that.
  /** They've had enough of being taken there: where they are, on their own feet, in the water, or in the air if they were flown. Told to the lake at once. Not out of a ceremony, nor the boat. */
  halts() { const m = this.g.mine, me = this.live.guests.get(this.live.me); if (!m || !me || !this.g.lakeWalks || this.g.held || me.place === "ferry") return false; this.g.lakeWalks = false; m.base = null; if (me.act) this.quit = me.act.since; this.goal = this.way = null; m.pace = m.speed = m.vy = 0; this.parts = true; return true; }
  held(id) { return (this.g.held = [...this.live.ceremonies.values()].some(c => ["gathering", "under way"].includes(c.state) && (c.people?.includes(id) || c.led === id))); }

  // From the hall's numbers to the lake's while it's in the air (shared/rising.js), or back: over the edge, or down onto it. Everything that has a way in it turns too, and nothing's seen to change.
  cross(aboard) {
    const m = this.g.mine, h = this.cam.place.hallNow, t = aboard ? -h.turn : h.turn, [x, y, z] = (aboard ? toHall : toLake)(h, [m.x, m.y, m.z]), c = Math.cos(t), s = Math.sin(t), { dx = 0, dz = 0 } = m;
    Object.assign(m, { x, y, z, aboard, facing: m.facing + t, dx: dx * c + dz * s, dz: dz * c - dx * s, out: null, goes: null, base: null }); this.cam.yaw += t; this.cam.hy = undefined; this.goal = this.way = this.hover = null; ground.turn(aboard ? "hall" : "lake");
  }
  /** Off the edge, and down through the air. */
  off() { const m = this.g.mine; if (!m) return; this.how = "fly"; m.air = m.landing = false; m.vy = 1.6; this.g.lakeWalks = false; m.base = null; const l = Math.hypot(m.x, m.z) || 1; m.dx = m.x / l; m.dz = m.z / l; m.facing = Math.atan2(m.dx, m.dz); m.pace = 3.4; this.goal = null; this.sinks = true; }
  // Out past the edge, and then drifting, till they take it up themselves.
  adrift(keys) { const m = this.g.mine; if (!this.sinks || keys || this.how !== "fly") { this.sinks = false; return null; } const l = Math.hypot(m.x, m.z) || 1; return m.aboard ? [m.x / l, m.z / l, 1, Infinity] : [m.dx, m.dz, 0.5, Infinity]; }
  tell(now, dt) {
    const m = this.g.mine, P = this.cam.place, h = P.hallNow; if (!m) return; if (!P.apart) { m.aboard = Math.hypot(m.x, m.z) < 16.7 && m.y > 0.1; return this.step(now, dt); }
    this.g.lifts(now); ground.as(m.aboard ? "hall" : "lake", () => {
      this.step(now, dt); if (this.g.lakeWalks) return; const far = Math.hypot(m.x, m.z);
      if (m.aboard) { if (far > (this.sinks ? 18.5 : 30) || far > 17 && m.y < -6 || m.y < -14) this.cross(false); } else if (this.how === "fly") { const [x, y, z] = toHall(h, [m.x, m.y, m.z]); if (Math.hypot(x, z) < 16.6 && y > 0.25 && y < 16) { this.cross(true); this.sent = 0; this.was = true; } /* told at once: hovering, they'd say nothing, and whatever they asked for next began from under it */ }
      this.agree(now);
    });
  }

  // Whether the lake has them on the hall or off it as they are here. If not, as when they've come in over the rim and stopped, it's told: or the next thing they asked for began from where it had them, and they went through the floor into the water.
  agree(now) {
    const m = this.g.mine, me = this.live.guests.get(this.live.me); if (!me || me.place === "ferry" || this.g.held || me.aboard?.from > now || isAboard(me, now) === !!m.aboard) { this.differ = null; return; }
    this.differ ??= now; if (now - this.differ < 1500 || now - this.live.askedAt < 5000 /* what they've asked for may be on its way, and a step would put it down */) return; this.differ = now;
    if (!this.toldHow) this.g.lakeWalks = true; else { this.sent = 0; this.was = true; } // the next picture says where they are (send); or if they've taken no step since the lake last had them, they're where it has them
  }

  // Which way they want to go this frame, how hard (0..1), and how far that is if it's to somewhere: [dx, dz, hard, left], or null.
  wish() {
    const own = this.cam.mode === "self" && !this.g.held, on = (...k) => own && this.down(...k), m = this.g.mine;
    let x = (on("KeyD", "ArrowRight") ? 1 : 0) - (on("KeyA", "ArrowLeft") ? 1 : 0), f = (on("KeyW", "ArrowUp") ? 1 : 0) - (on("KeyS", "ArrowDown") ? 1 : 0), hard = 1; if (!x && !f && own && this.ring) { [x, f] = this.ring; hard = Math.min(1, Math.hypot(x, f)); if (hard < PUSH) return null; }
    if (x || f) { const l = Math.hypot(x, f), s = Math.sin(this.cam.yaw), c = Math.cos(this.cam.yaw); this.goal = this.way = null; return [(-s * f + c * x) / l, (-c * f - s * x) / l, hard, Infinity]; }
    if (!this.goal) { this.way = null; return null; } if (this.how === "fly" || m.air) { const dx = this.goal[0] - m.x, dz = this.goal[1] - m.z, l = Math.hypot(dx, dz); if (l < (this.how === "fly" ? 1.6 : 0.15)) { this.goal = null; return null; } return [dx / l, dz / l, 1, l]; }
    return this.follow();
  }
  // Along the way to the goal, found as it's first asked for. Whoever's held up looks once more for another, and then lets it be.
  follow() {
    const m = this.g.mine, G = this.goal; let W = this.way; if (W?.goal !== G) { const from = { x: m.x, z: m.z, y: Math.max(m.y, -NECK) }; W = this.way = Object.assign(new Way(from, { x: G[0], z: G[1], y: Math.max(-NECK, floorAt(G[0], G[1], G[3])) }, { dry: G[4] }), { goal: G, i: 0, again: this.again ?? 0, best: Infinity, slack: 0 }); this.again = 0; }
    if (!W.look((W.looks = (W.looks ?? 0) + 1) > 8 ? 12 : 7)) return null; if (!W.marked) { W.marked = true; if (!W.way.length) { this.goal = this.way = null; this.missed?.(); return null; } const e = W.way.at(-1); G[0] = e.x; G[1] = e.z; G[3] = e.y + 0.3; }
    let p = W.way[W.i], l = Math.hypot(p.x - m.x, p.z - m.z); while (W.i < W.way.length - 1 && l < 0.22) { p = W.way[++W.i]; l = Math.hypot(p.x - m.x, p.z - m.z); W.best = Infinity; } if (W.i === W.way.length - 1 && l < 0.12) { this.goal = this.way = null; return null; }
    if (l < W.best - 0.05) { W.best = l; W.slack = 0; } else if ((W.slack += this.dt) > 0.9) { this.way = null; if (W.again > 1) { this.goal = null; this.missed?.(); } else this.again = W.again + 1; return null; }
    let left = l; for (let i = W.i + 1; i < W.way.length; i++) left += Math.hypot(W.way[i].x - W.way[i - 1].x, W.way[i].z - W.way[i - 1].z); return [(p.x - m.x) / l, (p.z - m.z) / l, 1, left];
  }

  // On foot or swimming, s metres toward dx, dz: straight on if that's open, along whatever's there if it isn't, and round a post or into a doorway if that's a pace to the side. Returns how far they came.
  go(dx, dz, s) {
    const m = this.g.mine, x0 = m.x, z0 = m.z, open = (x, z) => this.may(x, z), sides = m.side < 0 ? [-1, 1] : [1, -1], turned = a => [dx * Math.cos(a) + dz * Math.sin(a), dz * Math.cos(a) - dx * Math.sin(a)]; let came = 0;
    for (let left = s; left > 1e-4; left -= STEP) {
      const d = Math.min(STEP, left), far = Math.max(d, 0.03), tries = a => { const [x, z] = turned(a); return open(m.x + x * far, m.z + z * far); }; let way = null, pace = 1;
      if (tries(0)) way = 0; else {
        for (let a = 0.2; a < 1.15 && way === null; a += 0.19) for (const e of sides) if (tries(a * e)) { let lo = a - 0.19, hi = a; for (let i = 0; i < 3; i++) { const q = (lo + hi) / 2; if (tries(q * e)) hi = q; else lo = q; } way = hi * e; pace = Math.max(0.5, Math.cos(hi)); m.side = e; break; }
        if (way === null) { const e = this.aside(dx, dz, sides); if (e && tries(e * PI / 2)) { way = e * PI / 2; pace = 0.75; m.side = e; } }
      }
      if (way === null) break; const [x, z] = turned(way), nx = m.x + x * d * pace, nz = m.z + z * d * pace; this.may(nx, nz); if (this.up !== null) { this.climb(this.up, nx, nz); return Math.max(came, s); } m.x = nx; m.z = nz; came += d * pace;
    }
    // Which way they're going, over the last moments: feeling round a post is a step forward and a step aside by turns, and nobody's face should follow each.
    const l = came && Math.hypot(m.x - x0, m.z - z0); if (l > 1e-5) { const k = Math.min(1, this.dt * 12), [gx, gz] = m.goes ?? [dx, dz], x = gx + ((m.x - x0) / l - gx) * k, z = gz + ((m.z - z0) / l - gz) * k, n = Math.hypot(x, z); m.goes = n > 0.1 ? [x / n, z / n] : [dx, dz]; } return l;
  }
  // Whether feet can go there from where they are. A deck at chest height, met from the water, is climbed out onto (up); under a railed one there's no way up, so a swimmer goes on beneath and a wader stops.
  may(x, z) {
    const m = this.g.mine; this.up = null; if (Math.hypot(x, z) > OUT) return false; if (this.inside) return true; const d = this.under || m.air ? null : chestAt(x, z, m.y); if (d !== null) { if (canStand(x, z, d)) { this.up = d; return true; } if (this.how !== "swim") return false; }
    return canStand(x, z, this.how === "swim" || m.air ? Math.max(m.y, -NECK) + (m.air ? 0.3 : 0.5) : m.y);
  }
  // Which side a pace or less aside opens the way on, as past a post or into a doorway: 1, -1, or 0 for neither.
  aside(dx, dz, sides = [1, -1]) {
    const m = this.g.mine, open = (x, z) => this.may(m.x + x, m.z + z); let side = 0, least = 1.05;
    for (const e of sides) for (let o = 0.1; o < least; o += 0.1) { const x = -dz * -e * o, z = dx * -e * o; if (!open(x, z)) break; if (open(x + dx * 0.12, z + dz * 0.12) && open(x + dx * 0.35, z + dz * 0.35)) { least = o - (e === sides[0] ? 0.15 : 0); side = e; break; } }
    return side;
  }
  // Something they can only come to a stop against, r metres on: how fast they may still be going. A body needs a stride to stop, or it leans half through a lattice: so they stand a hand's breadth off.
  brake(dx, dz) {
    const m = this.g.mine; if (m.pace < 0.03 || this.how !== "walk" || m.air) return Infinity; const at = (r, a = 0) => { const x = dx * Math.cos(a) + dz * Math.sin(a), z = dz * Math.cos(a) - dx * Math.sin(a); return [x * r, z * r]; };
    for (let r = 0.1; r <= 1.15; r += 0.13) { const [x, z] = at(r); if (this.may(m.x + x, m.z + z)) continue; const [bx, bz] = at(Math.max(0, r - 0.13)); for (const a of [0.45, -0.45, 0.8, -0.8, 1.1, -1.1]) { const [sx, sz] = at(0.4, a); if (this.may(m.x + bx + sx, m.z + bz + sz)) return Infinity; } return r > 0.3 ? 0.4 + 2.5 * (r - 0.3) : this.aside(dx, dz) ? Infinity : 0; }
    return Infinity;
  }
  climb(d, x, z) { const m = this.g.mine; this.cam.place.water.ring(x, z, 1.2); m.x = x; m.z = z; m.y = d - 0.59; m.vy = 0; this.how = "walk"; m.wet = false; }

  // The look comes round behind whoever's going somewhere, a little at a time: never while they stand, back away or come toward us, nor for a while after they've turned it themselves.
  ease(dt, hard, left) {
    const m = this.g.mine, C = this.cam; if (C.mode !== "self" || !m.goes || m.speed < 0.8 || this.looking || performance.now() - (this.looked ?? -1e9) < 3000) { this.easing = 0; return; }
    this.easing = Math.min(1, (this.easing ?? 0) + dt * 0.8); const off = wrap(Math.atan2(m.goes[0], m.goes[1]) + PI - C.yaw), c = Math.cos(off); if (c < -0.15) return; const rate = left < Infinity ? 1.0 * clamp((left - 0.8) / 4, 0, 1) : this.tilt ? 0.75 * hard : 0.45; C.yaw += Math.sin(off) * rate * this.easing * dt;
  }

  // While the lake is taking us somewhere we asked to go, we ride along; any step of our own takes over.
  step(now, dt) {
    const m = this.g.mine, me = this.live.guests.get(this.live.me); if (!m || !me) return; this.dt = dt; if (this.held(me.id)) { this.goal = null; this.g.lakeWalks = true; }
    for (const k of this.stale) if (!this.keys.has(k)) this.stale.delete(k); if (!this.tilt) this.spent = false;
    const led = this.inTow(me, now), free = led && this.tugs(now) && me.act?.on !== "crane" /* nobody's off its back for having pressed a key: there's a button for coming down */; if (free) { this.g.lakeWalks = false; m.base = null; this.quit = me.act.since; this.parts = true; } else if (!led) this.counted = this.presses;
    const own = this.cam.mode === "self" && !this.g.held, on = (...k) => own && this.down(...k), up = on("Space"), down = on("KeyC") || !!this.dives, haste = on("ShiftLeft", "ShiftRight"), aboard = me.place === "ferry", W = aboard || led && !free ? null : this.wish() ?? this.adrift(up || down), go = !!W, [dx = 0, dz = 0, hard = 0, left = Infinity] = W ?? [];
    if (aboard) { if (this.goal || on("KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight")) this.nowhere = true; this.goal = null; }                          // in the boat there's nowhere to walk to: ui.js says so
    const spot = this.how === "fly" ? null : this.goal ?? (this.cam.mode === "self" && this.hover); this.cam.place.mark.userData.show(this.marks && spot && (this.goal || canStand(spot[0], spot[1], spot[3] ?? m.y)) ? spot : null, (x, z) => floorAt(x, z, spot?.[3] ?? m.y), !!this.goal, dt);
    const outing = me.act && me.act.since !== this.quit && this.g.out(me, m, now); if (!go && !this.goal && (this.g.lakeWalks || aboard || outing || m.base || me.act?.round)) { this.ride(me, now); return; } if (go) { this.g.lakeWalks = false; m.base = null; if (outing) this.quit = me.act.since; } m.afloat = m.carried = false; // on their own feet again, though the last to have them was a boat (ride)

    const ground = floorAt(m.x, m.z, m.y), deep = -ground > NECK, x0 = m.x, y0 = m.y, z0 = m.z; let slope = 0; // slope: how far up or down the ground took them, going along it: told with how they go, or their body trails after it (40 cm on the gallery's stairs)
    if (this.dives && now - this.divedAt > BREATH) { this.dives = false; this.drifts = true; } if (this.how !== "swim" || m.y > -1.4 || up || down) this.drifts = false; this.held_ = on("KeyC") ? (this.held_ ?? 0) + dt * 1000 : 0; if (this.how !== "swim" || up || on("KeyC")) this.dives = false; // on their feet or in the air again; and with keys to do it by, those have it from there
    if (this.how === "walk" && deep && m.y < -NECK + 0.25) { this.how = "swim"; m.air = false; m.vy = 0; if (!m.wet) this.cam.place.water.ring(m.x, m.z, 1.4); m.wet = true; } else if (this.how === "swim" && !deep) { this.how = "walk"; m.wet = false; m.vy = 0; }
    // Somebody who stops flying over a mountain falls through it, and could be left in the water inside the rock with every way shut. In there nothing stops them, till they're out.
    this.inside = inRock(m.x, (this.how === "fly" ? m.y : this.how === "swim" || m.air ? Math.max(m.y, -NECK) + (m.air ? 0.3 : 0.5) : m.y) + 0.6, m.z);
    // How long they've been going, for the pace: a moment's pause between two keys doesn't count.
    this.on = go ? this.on + dt : Math.max(0, this.on - dt * 6); const gathered = clamp((this.on - GATHER[0]) / (GATHER[1] - GATHER[0]), 0, 1), run = haste || this.goal?.[2], feet = run ? HASTE : left < Infinity ? (left > 5 || this.rushing && left > 1.6 ? WALKS + (RUNS - WALKS) * Math.max(gathered, 0.35) : WALKS) : Math.min(WALKS + (RUNS - WALKS) * gathered, hard < 0.8 ? 0.7 + hard * 1.5 : 9); this.rushing = go && left < Infinity && (left > 5 || this.rushing && left > 1.6);
    const pace = this.how === "fly" ? (run ? FLY * 1.35 : FLY * 0.72) * (left < 6 ? 0.45 : 1) : this.how === "swim" ? (run || gathered > 0.9 ? SWIM * 1.6 : SWIM) : feet, want = go ? pace : 0; m.pace = (m.pace ?? 0) + (want - (m.pace ?? 0)) * Math.min(1, dt * (this.how !== "walk" ? 2.2 : want > m.pace && m.pace > 1.2 ? 4 : 8)); if (m.pace < 0.03) m.pace = 0; m.speed = m.pace;
    if (go) { const k = this.how === "walk" ? 1 : Math.min(1, dt * 4), about = k < 1 && m.dx * dx + m.dz * dz < -0.9; m.dx = (m.dx ?? dx) + (dx - (m.dx ?? dx)) * k; m.dz = (m.dz ?? dz) + (dz - (m.dz ?? dz)) * k; if (about) { m.dx -= dz * k; m.dz += dx * k; } /* straight about: by one side, or it would never begin to turn */ const l = Math.hypot(m.dx, m.dz) || 1; m.dx /= l; m.dz /= l; m.facing = Math.atan2(m.dx, m.dz); if (this.how === "fly") m.goes = [m.dx, m.dz]; }
    if (this.how === "fly") { this.air(now, dt, go, up, down, ground); if (this.goal) this.gains(dt, left); }
    else {
      this.under = chestAt(m.x, m.z, m.air ? 0 : m.y) !== null;
      if (go && !m.air && !m.out && !(now - m.sought < 250)) { m.sought = now; m.out = this.inside || this.under ? null : wayOut(m.x, m.z, this.how === "swim" ? Math.max(m.y, -NECK) + 0.5 : m.y, dx, dz); }
      if (m.out) { if (go) { const ox = m.out[0] - m.x, oz = m.out[1] - m.z, l = Math.hypot(ox, oz), s = Math.min(l, clamp(m.pace, 0.6, WALKS) * dt); if (l > 0.001) { m.goes = [ox / l, oz / l]; m.x += ox / l * s; m.z += oz / l * s; } if (l - s < 0.01) m.out = null; } m.speed = Math.min(m.speed, WALKS); }
      else if (m.pace > 0 && m.dx !== undefined) {
        const most = go && left === Infinity ? this.brake(m.dx, m.dz) : Infinity; m.pace = Math.min(m.pace, most); const s = m.pace * dt * (this.how === "walk" && ground < -0.25 ? 0.7 : 1), came = this.go(m.dx, m.dz, s);
        if (came < s * 0.12) { const d = this.under ? chestAt(m.x, m.z, m.y) : null, o = d === null ? null : wayOut(m.x, m.z, d, m.dx, m.dz) ?? [m.x, m.z]; if (o) this.climb(d, ...o); else { m.speed = 0; if (this.on > 0.5) this.on = 0.5; } } else m.speed = dt > 0 ? Math.min(m.pace, came / dt) : m.pace; /* Firefox gives a picture now and then no time after the last */
      }
      if (go && m.speed > 0 && m.goes) m.facing = Math.atan2(m.goes[0], m.goes[1]);                  // the way they're really going, so nobody walks along a wall with their face to it
      const f = floorAt(m.x, m.z, m.y); if (this.how === "swim") { const rest = -NECK - 0.03 + 0.03 * Math.sin(now * 0.0016), to = down ? Math.max(f + 0.04, this.dives === "bottom" || this.held_ > ON_DOWN ? -DEEP : -HANG) : rest; [m.y, m.vy] = sunk(m.y, m.vy, to, dt, this.drifts ? 0.42 : 1.7); const bed = Math.min(f, -1.3); if (m.y < bed) { m.y = bed; m.vy = Math.max(0, m.vy); } /* over a bed that rises */ this.downTo = down ? to : -NECK; }
      else if (m.air || f < m.y - 0.62) { m.air = true; const was = m.y; m.vy -= 11.5 * dt; m.y += m.vy * dt; if (m.y <= f || (f < -NECK && m.y < -NECK)) { if (f < -0.2) this.cam.place.water.ring(m.x, m.z, 1.6); m.y = Math.max(f, -NECK); m.air = false; m.vy = 0; m.landing = false; }
        else if (m.landing && !canFly(m.x, m.y, m.z)) { this.how = "fly"; m.air = m.landing = false; m.y = canFly(m.x, was + 0.25, m.z) ? was + 0.25 : was; m.vy = 2; } }          // come down on a mountainside or a roof, where there's nowhere to stand: still in the air, just above it
      else { if (Math.abs(f - ground) <= 1.2 * Math.hypot(m.x - x0, m.z - z0)) m.y += slope = f - ground; m.y += (f - m.y) * Math.min(1, dt * 14); } // with a slope or a stair as it goes, and up onto anything else in a moment
    }
    { const v = dt > 0 ? [(m.x - x0) / dt, (this.how === "fly" || m.air || this.how === "swim" && Math.abs(m.vy) > 0.05 ? m.y - y0 : slope) / dt, (m.z - z0) / dt] : m.going ?? [0, 0, 0]; m.going = Math.hypot(...v) < 14 ? v : [0, 0, 0]; } /* a picture that takes no time (Firefox) says nothing of how they go: told that they stood still, their body all but stopped, and set off again */
    if (go) { this.gone += Math.hypot(m.x - x0, m.z - z0); if (this.how !== "fly") this.ease(dt, hard, left); } this.send(now, go || up || down);
  }
  // Up there: where the look points is where they go, and what's solid turns them up and over it.
  air(now, dt, go, up, down, ground) {
    const m = this.g.mine, f0 = go && !this.goal ? (this.ring ? this.ring[1] : (this.down("KeyW", "ArrowUp") ? 1 : 0) - (this.down("KeyS", "ArrowDown") ? 1 : 0)) : 0, lean = Math.sin(-this.cam.pitch * 1.15 + 0.12), climb = f0 ? lean * m.speed * f0 : 0, sinks = down || this.sinks || lean * Math.sign(f0) < -0.15 /* they mean to come down: they aren't carried up what's in front of them */, vy = clamp(climb, -6, 5) + (up ? 3.6 : 0) - (down ? 3.6 : this.sinks && !m.aboard ? 2.9 : 0); m.vy += (vy - m.vy) * Math.min(1, dt * 2.6);
    const s = m.speed * dt, nx = m.x + (m.dx ?? 0) * s, nz = m.z + (m.dz ?? 0) * s, ny = Math.min(88, m.y + m.vy * dt); if (canFly(nx, ny, nz) || this.inside && Math.hypot(nx, nz) < OUT) { m.x = nx; m.z = nz; m.y = Math.max(ny, floorAt(nx, nz, ny)); } else if (go && !sinks && this.over(dt, Math.max(s, 1.6 * dt))) { /* on, along it and up */ } else if (canFly(m.x, ny, m.z)) { m.y = ny; m.pace *= 0.8; } else if (canFly(m.x, m.y + 2.5 * dt, m.z)) { m.y += 2.5 * dt; m.pace *= 0.8; } else { m.vy = 0; m.pace *= 0.7; const o = canFly(m.x, m.y, m.z) ? null : this.clear(); if (o) { const d = o.map((v, i) => v - [m.x, m.y, m.z][i]), k = Math.min(1, 4 * dt / Math.hypot(...d)); m.x += d[0] * k; m.y += d[1] * k; m.z += d[2] * k; } }
    const f = floorAt(m.x, m.z, m.y); if (m.y - Math.max(f, -0.9) < 0.25 && m.vy < -0.2 && !up) { this.how = "walk"; m.y = Math.max(f, m.y); m.vy = 0; m.air = false; }
  }
  // Rock ahead, or a hillside: they go along it where it leans away, and up it as they do. Else whoever flew straight at one would hang there against it, and somebody who had tapped beyond it for ever. Not at the edge of the world, which has no top.
  over(dt, s) {
    const m = this.g.mine, y = m.y + 3.4 * dt, free = (x, z) => canFly(x, y, z); if (y > 88 || Math.hypot((m.x + m.dx) / EDGE.rx, (m.z + m.dz) / EDGE.rz) > 1) return false;
    for (const e of m.side < 0 ? [-1, 1] : [1, -1]) for (const a of [0.35, 0.7, 1.05]) { const c = Math.cos(a), n = Math.sin(a) * e, x = m.x + (m.dx * c + m.dz * n) * s, z = m.z + (m.dz * c - m.dx * n) * s; if (free(x, z)) { Object.assign(m, { x, z, y, side: e, vy: 3.4 }); return true; } }
    if (!free(m.x, m.z)) return false; m.y = y; m.vy = 3.4; m.pace *= 0.9; return true;
  }
  // Up there a tap is a straight line, and there may be no way: once they've come no nearer and no higher for two seconds, it's let be.
  gains(dt, left) { const W = (this.climbs?.goal === this.goal ? this.climbs : (this.climbs = { goal: this.goal, best: Infinity, top: -Infinity, slack: 0 })), m = this.g.mine; if (left < W.best - 0.3 || m.y > W.top + 0.3) { W.best = Math.min(W.best, left); W.top = Math.max(W.top, m.y); W.slack = 0; } else if ((W.slack += dt) > 2) { this.goal = null; this.missed?.(); } }
  // The nearest clear air, for whoever has got into something solid by a hair, where every way is shut to them (as at the sleeper's eye, whose brow stands out over it).
  clear() {
    const m = this.g.mine; for (let r = 0.1; r < 5; r += 0.2) for (const h of [0, -0.6, 0.6]) for (let k = 0; k < 12; k++) { const a = k * PI / 6, at = [m.x + Math.sin(a) * r, m.y + h * r, m.z + Math.cos(a) * r]; if (canFly(...at)) return at; }
    return null;
  }
  // The lake has them: on a way it's walking them, in a dance or a ceremony, or out over the water with somebody, where our look goes too.
  ride(me, now) {
    this.dives = false; const m = this.g.mine, on = this.cam.place.apart ? isAboard(me, now) : m.aboard; if (on !== m.aboard) this.cross(on); m.base = null; this.g.mine = null; const w = this.g.where(me, now, m.y); this.g.mine = m; const out = this.g.out(me, w, now); Object.assign(m, { afloat: false, carried: false }, out ?? w); m.base = out ? w : null; m.going = null; this.how = m.how = (out ?? w).how ?? "walk"; m.vy = 0; m.pace = 0; m.out = m.goes = null; m.air = false; this.was = false; this.way = null; this.toldHow = null;
    if (now >= me.path.at(-1)[2] && me.place !== "ferry" && me.act?.ring === undefined && !out) this.g.lakeWalks = false;
  }
  // The line to the lake has been begun again, as it is for everybody at an update. What they stepped while it was gone was never heard, and if they've stopped since, nothing more would be said: so it's told where they are.
  // At once, since something they're asking for may be waiting for the line (Live.alive) and has to come after. Not if they've asked for anything since their last step, or the lake has moved them or set them doing something: any step puts that down.
  rejoined() {
    const m = this.g.mine, me = this.live.guests.get(this.live.me), t = this.stepped; if (!m || !me) return; if (me.path[0][2] > (t ?? 0)) this.g.lakeWalks = true; /* it may have moved them meanwhile, as whoever's among the sleeper's lamps when their line drops is put out on the court */ if (!this.toldHow || this.g.lakeWalks || this.live.askedAt >= t || me.path[0][2] > t || me.act?.since > t) return;
    this.turned();
  }
  /** Tells the lake where they are, and which way they face: they've been turned where they stand, say (ui/toward.js). */
  turned() { const m = this.g.mine, P = this.cam.place, tell = () => { this.sent = 0; this.was = true; this.send(this.live.now(), this.wanted); }; if (m) P.apart ? ground.as(m.aboard ? "hall" : "lake", tell) : tell(); }
  // want: whether they're still asking to go. When they let go it's told at once, with the last of their way: a stop told as it's reached is heard after others have seen them past it.
  // toldHow: walk, swim or fly, as the last step of their own had it. Whoever drops straight into the water from high up, or with slow pictures, has come to rest a frame before they swim, so that's told by itself; but never till they've taken a step since the lake last had them, since any step puts down what they'd set out to do.
  // Going down or coming up through the water is a way they go as well, or whoever dived where they were was told of by nobody, and whoever had come up was left at the depth they'd let go at.
  send(now, want = true) {
    const m = this.g.mine; m.how = this.how; const had = this.had, later = s => { let y = m.y, v = m.vy; for (let t = 0; t < s; t += 0.05) [y, v] = sunk(y, v, want ? this.downTo : -NECK, Math.min(0.05, s - t)); return Math.min(-NECK + 0.03, Math.max(-DEEP - 0.05, y)); }, /* how deep they'll be in s seconds */ moving = m.speed > 0.1 || m.air || (this.how === "swim" && this.downTo === -NECK ? m.y < -1.25 /* coming up, and the moment before they do; not as they settle at the top */ : Math.abs(m.vy) > 0.05), high = this.how !== "walk" || m.air || Math.abs(m.y - floorAt(m.x, m.z)) > 0.3, [gx, gz] = m.goes ?? [m.dx ?? 0, m.dz ?? 0];
    const stops = this.wanted && !want && !m.air && m.speed > 0.3 && !(now - this.stopped < 250); this.wanted = want;
    if (want && this.halted) { this.halted = false; this.sent = 0; } // off again before they'd stopped, as between one key and the next: told at once too, or others see them come to a halt
    if (this.parts) { this.parts = false; this.sent = this.stepped = now; this.was = true; const r = v => Math.round(v * 100) / 100, at = t => [r(m.x), r(m.z), Math.round(t), ...(high ? [r(Math.max(-3, m.y))] : [])]; this.live.send({ type: "walk", how: (this.toldHow = this.how), had, ...(this.cam.place.apart && { aboard: !!m.aboard }), path: [at(now), at(now + 60)], facing: r(m.facing) }); return; } // out of somebody's hand: told whether or not they get anywhere, as by a tap there's no way to
    if (stops) { this.stopped = now; this.halted = true; this.sent = now + 200; this.stepped = now; this.was = true; const k = this.how === "walk" ? 8 : 2.2, r = v => Math.round(v * 100) / 100, at = s => { const e = (1 - Math.exp(-k * s)) / k; return [r(m.x + gx * m.speed * e), r(m.z + gz * m.speed * e), Math.round(now + s * 1000), ...(high ? [r(this.how === "swim" ? later(s) : Math.max(-3, m.y + (this.how === "fly" ? m.vy * (1 - Math.exp(-2.6 * s)) / 2.6 : 0)))] : [])]; }; this.live.send({ type: "walk", how: (this.toldHow = this.how), had, ...(this.cam.place.apart && { aboard: !!m.aboard }), path: [0, 0.4, 1, 1.8, 3.2].map(s => at(s / k)), facing: r(m.facing) }); return; }
    if ((moving && now - this.sent > 260) || (!moving && (this.was || this.toldHow && this.toldHow !== this.how))) { this.sent = this.stepped = now; const a = moving ? 0.34 : 0, r = v => Math.round(v * 100) / 100, q = (x, y, z, t) => (high ? [r(x), r(z), Math.round(t), r(y)] : [r(x), r(z), Math.round(t)]); this.live.send({ type: "walk", how: (this.toldHow = this.how), had, ...(this.cam.place.apart && { aboard: !!m.aboard }), path: moving ? [q(m.x, m.y, m.z, now), q(m.x + gx * m.speed * a, this.how === "swim" ? later(a) : Math.max(-3, m.y + (this.how === "fly" ? m.vy * a : 0)), m.z + gz * m.speed * a, now + a * 1000)] : [q(m.x, this.how === "swim" ? later(2) : m.y, m.z, now)], facing: r(m.facing) }); } this.was = moving;
  }
}
