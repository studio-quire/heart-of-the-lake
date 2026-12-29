// Everyone ashore, where their plans put them. Bodies come from web/people; until one is ready (or for the far end of a
// crowd) a plain robed figure in the same five colours stands in.
import * as THREE from "three";
import { along, ferryAt, lotusAt, place, SLEEPER } from "/shared/shore.js";
import { isAboard, hallAt, inside, out } from "/shared/rising.js";
import { OPEN as ROUND, carried, backTo } from "/shared/round.js";
import { ringAt, outside, FLOORS, floorOf, danceFloor } from "/shared/dance.js"; import { CRANE, inRing as bird, inAway, craneAt } from "/shared/crane.js"; import { seated } from "/shared/riding.js";
import { WAYS, OUT, COMES, awaited, boatAt, boatOff, hullAt, seatAt, strokeAt } from "/shared/rowing.js"; import { BOATS } from "/place/water.js"; import { inBoat } from "/world/inboat.js";
import { YEAR } from "/shared/clock.js";
import { builtMaterial } from "/place/built.js";
import { floorAt, canStand, NECK, AFLOAT, ground } from "/place/floor.js";
import { U } from "/place/gl.js";
import { Ribbons } from "/world/ribbons.js";
import { Carried } from "/world/carried.js";
import { Far } from "/world/figures.js";
import { Underfoot } from "/world/underfoot.js";
import { pause } from "/people/sure.js"; import { care } from "/people/care.js";

const unturned = () => ({ middle: 0, shift: [0, 0], bases: null, danced: false, kept: { now: 0, late: 600 /* ms: who's with whom is settled once whatever happened before then has been heard of */, sets: new Map() } });
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, inRing = g => g.act?.name === "dance" && g.act.ring !== undefined;
const REAL = { desk: [26, 10], phone: [16, 6] }, FEWEST = 6;                                    // how many full bodies at once, and how few when even moving them seldom is too much; FEWEST: on a computer whose far figures look like people
const HOLD = 8;                                                                   // seconds of the page's one turn at making a body that any one of them may take
const SPARE = 6;                                                                  // ms of a frame that people's movement may take, on average
const EVEN = 9;                                                                    // and where there are thirty pictures a second and no more (pace.js)
let mat; const material = () => (mat ??= builtMaterial());
const NEWLY = 11_000; // ms: for how long whoever's near may look round at somebody who has just come
const MELT = 0.5;                                                                 // seconds in which a far figure gives way to the whole body, or the other way about
let far; /** Somebody as they look from far off (figures.js). g: a guest, or anything with a build and wearing. */
const standIn = (g, age = 20) => far.figure({ build: g.build, wearing: g.wearing, age, name: g.id ? g.id + g.name : "" });

export class Guests {
  constructor(place, live, make) {
    far = this.far = Far.of(place); this.place = place; if (place.renderer && Far.on) Underfoot.of(place); /* now, so that its paint is built with the place's own */ this.live = live; this.make = make; this.all = new Map(); this.left = []; this.rings = new Map(); this.floors = Object.fromEntries(["stage", ...Object.keys(FLOORS)].map(k => [k, unturned()])); this.spent = 0; this.tight = 0; this.long = 0; this.coming = new Promise(ok => (this.came = ok)); /* kept once make is there, or has failed to come (main.js) */ this.folk(); this.queue = Promise.resolve(); this.lowered = new Map(); live.addEventListener("offer", e => { const o = e.detail; if (o?.state === "lapsed") this.lowered.set(o.from, { to: o.to, t: live.now() }); });
    live.addEventListener("all", () => this.sync()); live.addEventListener("arrive", e => { this.sync(); const b = this.all.get(e.detail?.id); if (b) this.newest = { b, till: live.now() + NEWLY }; }); live.addEventListener("leave", e => this.lose(e.detail.id));
    live.addEventListener("guest", e => { const b = this.all.get(e.detail.g.id); if (!b) return; if (e.detail.changed.wearing || e.detail.changed.build) { if (b.body.stand) { b.want = true; b.body.set({ wearing: b.g.wearing, build: b.g.build }); } else { b.body.set?.({ wearing: b.g.wearing, age: this.age(b.g) }); if (e.detail.changed.build) this.reshape(b, b.g.build); } } });
    this.sync(); Guests.sights(this);
  }
  /** Who's on the terrace, for the tame crane to step round. */
  folk() { const { place } = this; ridden = () => place.cranes?.userData.told; place.folk = () => [...this.all.values()].filter(b => b.aboard || !place.apart).map(b => b.at); place.folkAt = id => { const b = this.all.get(id); return b && { x: b.at.x, y: b.at.y, z: b.at.z, facing: b.heading }; }; place.craneIn = t => { const away = inAway(place.cranes?.userData.told)?.act.at, at = away ?? "stage", F = this.floors[at] ??= unturned(), p = ringAt(this.dancers(at), t, F.middle, { ...F.shift, held: F.bases }).get(CRANE); return away && p ? { ...p, y: this.under(at, p) } : p; }; }
  /** What people turn their heads to besides each other: the tame crane, and the great lotus coming over. */
  static sights(guests) {
    import("/people/moves/ordinary.js").then(({ sights }) => { sights.length = 0; const { place, live } = guests;
      sights.push({ seed: 3.1, draw: 1.5, face: () => { const t = place.cranes?.userData?.tame; return t ? [t.x, t.y + 1.15, t.z] : null; } }, { seed: 7.7, draw: 2.6, face: () => { const l = lotusAt(place.now ?? live.now()); return Math.hypot(l.x, l.z) < 24 && !place.apart ? [l.x, l.y, l.z] : null; } }); }).catch(() => {});
  }
  age(g, now = this.live.now()) { return "age" in g ? g.age : (now - g.born) / YEAR; }
  sync() { for (const id of this.all.keys()) if (!this.live.guests.has(id)) this.lose(id); for (const g of this.live.guests.values()) { const b = this.all.get(g.id); if (b) b.g = g; else this.all.set(g.id, this.begin(g)); } }
  begin(g) { const b = { g, at: new THREE.Vector3(), pos: new THREE.Vector3(), aboard: false, skew: 0, heading: g.facing ?? 0, want: true }; this.swap(b, standIn(g, this.age(g))); return b; }
  // One gives way to the other in its place, so that nobody jumps: whichever is the far figure melts away over the whole body, or gathers over it.
  swap(b, body, melting = true) {
    const was = b.body, melts = was && b.seen && melting && Far.on && !this.exact && !this.still && !!was.stand !== !!body.stand; if (b.was) this.drop(b); if (melts) { b.was = was; b.melt = 0; if (body.stand) body.fade = 0; } else { was?.dispose?.(); was?.object.removeFromParent(); } b.body = body; b.playing = null; b.lent = false; body.object.visible = !b.through; b.every = 0; b.unseen = false; /* those two are the last body's */ (b.aboard ? this.place.hall : this.place.scene).add(body.object);
  }
  drop(b) { b.was?.dispose?.(); b.was?.object.removeFromParent(); b.was = null; if (b.body?.stand) b.body.fade = 1; }
  /** Puts somebody who's still a plain figure in a body that isn't quite their own, till theirs is made. */
  lend(b, body) { if (!b.body.stand) return false; this.swap(b, body, false); /* the one they tried looks on in, which has been standing there: nothing changes */ b.want = b.lent = true; if (body.mover) body.mover.fresh = true; return true; }
  /** Whether somebody's on the hall while it's up, in its numbers: then their body hangs in it. */
  // As the hall lifts, whoever's on it goes with it, here as on the lake (lift, src/rising.js), whose word comes a moment later, or much later on a bad line: till it did, all of them were in the water, and whoever's walk or ceremony ended just then stayed there.
  lifts(now) {
    const f = this.place.apart && this.place.hallNow.flight; if (!f || this.lifted === f.lifts) return; this.lifted = f.lifts; if (now - f.lifts > 5000) return;
    for (const b of this.all.values()) { const g = b.g, m = g.id === this.live.me && this.mine; if (g.aboard && !(g.aboard.until < f.lifts) || g.place === "ferry") continue; if (m ? m.aboard : b.seen && b.at.y > 0.1 && Math.hypot(b.at.x, b.at.z) < 16.7 && !["row", "swim", "fly"].includes(g.act?.name)) g.aboard = {}; }
  }
  up(b, now) { return this.place.apart && (b.g.id === this.live.me && this.mine ? !!this.mine.aboard : isAboard(b.g, now)); }
  // at is where they are in the numbers of what they stand on, pos the same as whoever's looking counts it.
  shown(b) { b.pos.copy(b.at); b.skew = 0; if (this.place.apart && b.aboard !== (this.place.side === "hall")) { b.aboard ? this.place.ofHall(b.pos) : this.place.ofLake(b.pos); b.skew = this.place.hallNow.turn * (b.aboard ? 1 : -1); } }
  /** Whose ground we look from. Everybody's place is counted again at once, so nothing's drawn half in one and half in the other. */
  look(side) { if (this.place.side === side) return; this.place.look(side); for (const b of this.all.values()) this.shown(b); }
  lose(id) { const b = this.all.get(id); if (!b) return; b.gone = true; this.drop(b); if (b.danced) this.left.push({ id, act: { ...b.danced, until: Math.min(b.danced.until ?? 1e15, this.live.now()) } }); b.body.object.removeFromParent(); b.body.dispose?.(); this.all.delete(id); }
  // Moving a body costs the processor about as much whoever it is, and a phone's has little to spare. So whoever's
  // nearest and in view moves in every frame, and the rest less often, by how much time there turns out to be: tight goes from 0, all
  // the time in the world, to 1, a slow phone in a crowd. Past that there are fewer full bodies.
  get real() { let [most, least] = this.footing?.bodies ?? REAL[this.phone ? "phone" : "desk"]; if (!this.footing && Far.on) least = FEWEST; return Math.min(this.few ?? 99, Math.max(least, Math.round(most + (least - most) * Math.max(0, Math.min(1, this.tight - 1))) - Math.round((this.footing ? 1 : Math.max(0, Math.min(1, this.tight - 1))) * (this.onStage?.() ?? 0)))); } // on a phone the opera's players are among them; few: as many as a page that can hardly move is left with (main.js)
  order(now) {
    if (this.exact || now < this.ordered) return; this.ordered = now + 250; const c = this.place.camera, e = c.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10], wide = Math.cos(Math.atan(Math.tan(c.fov * Math.PI / 360) * Math.hypot(1, c.aspect)) + 0.12);
    // Whole bodies are few on a phone, whose picture held upright is some 30 degrees across: most of the nearest are behind it or beside it. So whoever's out of the picture counts as twice as far
    // off (bodies), once they've been out of it for three seconds, or half a second in it: nobody's made again because somebody looked round.
    if (this.footing && Far.on) { const l = Math.hypot(fx, fz) || 1, side = Math.cos(Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect) + 0.2); for (const b of this.all.values()) { const x = b.pos.x - c.position.x, z = b.pos.z - c.position.z, d = Math.hypot(x, z), out = d > 1.5 && (x * fx + z * fz) / l / d < side; if (out === !!b.out) b.turned = now; else if (now - (b.turned ?? 0) > (out ? 3000 : 500)) { b.out = out; b.turned = now; } } }
    const full = Math.round(12 - 10 * Math.min(1, this.tight)), all = [...this.all.values()].filter(b => !b.body.stand); for (const b of all) { const x = b.pos.x - c.position.x, y = b.pos.y + 1 - c.position.y, z = b.pos.z - c.position.z, d = Math.hypot(x, y, z); b.unseen = d > 2.5 && (x * fx + y * fy + z * fz) / d < wide; b.far = d + (b.unseen ? 200 : 0) - (b.g.id === this.live.me ? 1e3 : 0); }
    const slow = 1 + 1.2 * Math.max(0, this.tight - 0.5); all.sort((a, b) => a.far - b.far).forEach((b, i) => { b.body.object.visible = !b.through && !(b.unseen && this.tight > 0.3 && b.far > 204); b.every = b.unseen ? 1 / 7 : (i < full ? 0 : i < full * 2 ? 1 / 30 : i < full * 4 ? 1 / 20 : 1 / 13) * slow * (b.uneven ??= 0.85 + 0.3 * Math.random()); });
  }
  /** How seldom a body that's nobody's guest need be moved (a player in the opera): `every`, as in mover.js. On a page with time to spare, each picture; else by whether they're in the picture and how near. */
  often(at) { if (this.exact || this.still || this.tight < 0.3) return 0; const c = this.place.camera, e = c.matrixWorld.elements, x = at.x - c.position.x, y = at.y + 1 - c.position.y, z = at.z - c.position.z, d = Math.hypot(x, y, z), wide = Math.cos(Math.atan(Math.tan(c.fov * Math.PI / 360) * Math.hypot(1, c.aspect)) + 0.12); /* as in order(): somebody flying over them looks down */ return d > 2.5 && -(x * e[8] + y * e[9] + z * e[10]) / d < wide ? 1 / 5 : d < 7 ? 1 / 30 : 1 / 15; }
  /** What moving those took, ms: it comes out of the same time as moving guests, or a crowd went on being moved as if the opera weren't on. */
  took(ms) { this.also = (this.also ?? 0) + ms; }
  // Whoever stands squarely between somebody's own camera and themselves isn't drawn till they're out of the way: in a crowd, all a newcomer saw
  // of themselves was a stranger's back. Only the body goes; the name over it stays. With no `me`, everybody's there again.
  // whole: they're choosing how they look, so whoever would hide any of the dress goes too: more room the nearer to them, as what's seen widens.
  // passing: for whoever only looks, nobody goes by right before the camera and fills the picture; nor is there a peg near it, nor a far figure close by, while the bodies are being made.
  // alone: nobody within a few steps of them either, nor behind them, or on a busy terrace there's no telling which one is you.
  // pair: the middle of two with a sleeve between them. Whoever stood before the one who holds it out, and not before us, hid all of it.
  seeThrough(eye, me, but, whole, ring, passing, alone, pair) {
    const dx = me ? me.x - eye.x : 0, dz = me ? me.z - eye.z : 0, D = Math.hypot(dx, dz);
    for (const b of this.all.values()) {
      let t = false; if (D > 0.5 && b.g.id !== this.live.me && b.g.id !== but) { const x = b.pos.x - eye.x, z = b.pos.z - eye.z, along = (x * dx + z * dz) / D, off = Math.abs(x * dz - z * dx) / D, y = eye.y + (me.y + 1.4 - eye.y) * along / D - b.pos.y; t = along > -0.3 && along < D - (whole ? 0.2 : b.through ? 0.6 : 0.8) && off < (whole ? 0.5 + 0.6 * Math.max(0, along) / D + (b.through ? 0.15 : 0) : b.through ? 0.6 : 0.42) && y > -0.2 && y < 2.1; if (alone && !t && Math.abs(b.pos.y - me.y) < 3) { const past = along - D; t = Math.hypot(b.pos.x - me.x, b.pos.z - me.z) < (b.through ? 3.7 : 3.4) || past < 0 && along > -0.5 && off < 0.6 + 0.4 * along || past > 0 && past < 7 && off < 0.7 + 0.16 * past; } }
      if (pair && !t && b.g.id !== this.live.me && b.g.id !== but) { const px = pair.x - eye.x, pz = pair.z - eye.z, L = Math.hypot(px, pz) || 1, x = b.pos.x - eye.x, z = b.pos.z - eye.z, along = (x * px + z * pz) / L; t = along > -0.3 && along < L - (b.through ? 0.7 : 0.9) && Math.abs(x * pz - z * px) / L < 0.35 + pair.apart / 2 * Math.max(0, along) / L + (b.through ? 0.15 : 0) && Math.abs(b.pos.y - me.y) < 2; }
      // Sat in the ring on the round boat, with the camera at the rim: not whoever's standing or going by between it and us.
      if (ring && !whole && b.g.id !== this.live.me && !b.g.act?.round) { const e = this.place.camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; t = backTo(eye, [-e[8] / l, -e[10] / l], b.pos, b.through); }
      if (passing && Math.abs(b.pos.y - eye.y) < 4) { const d = Math.hypot(b.pos.x - eye.x, b.pos.z - eye.z); t = d < (b.through ? 2.2 : 2) || !!b.body.stand && !this.past && d < (b.body.peg ? 7 : 3); }
      // Out of one's own eyes: not oneself, nor whoever's so near before them that there'd be only a back to see, nor, looking closer at something on a ledge, whoever's standing where the look goes; and whoever has only left their body standing there, from further.
      if (this.ownEyes) { const c = this.place.camera, e = c.matrixWorld.elements, x = b.pos.x - c.position.x, z = b.pos.z - c.position.z, far = Math.hypot(x, z); const ahead = -(x * e[8] + z * e[10]); t = b.g.id === this.live.me || far < (b.g.away ? 2.4 : 1.35) && ahead > far * 0.5 || this.closer && (far < 0.75 || far < 1.7 && ahead > 0); }
      // Looking closer at something small (camera.closer): not whoever stands about where the eye is, or between it and that.
      if (this.shows && !t && !this.shows.who.includes(b.g.id)) { const c = this.place.camera.position, S = this.shows.at, vx = S.x - c.x, vz = S.z - c.z, L = Math.hypot(vx, vz) || 1, x = b.pos.x - c.x, z = b.pos.z - c.z, along = (x * vx + z * vz) / L; t = Math.hypot(x, z) < 0.7 || along > 0 && along < L && Math.abs(x * vz - z * vx) / L < 0.5; }
      if (t !== !!b.through) { b.through = t; b.body.object.visible = !t; if (b.was) b.was.object.visible = !t; }
    }
  }
  // A body can be dyed as it stands, but another build is another body: made beside the old one, which stays till it's ready. Pressed through several
  // looks, only the last is made after the one that's being made.
  async reshape(b, build) {
    const key = x => JSON.stringify(Object.entries(x).sort()); b.shape = build; if (b.reshaping) return; b.reshaping = true;
    try {
      while (!b.gone && this.make && key(b.shape) !== key(b.shown ?? {})) {
        await this.making; if (b.gone || b.body.stand) break; const shape = b.shape, work = this.make({ build: shape, wearing: b.g.wearing, age: this.age(b.g), name: b.g.id + b.g.name }); this.turn(work);
        const p = await work; if (b.gone || typeof p.update !== "function") { p.dispose?.(); break; } b.shown = shape; this.swap(b, p);
      }
    } catch (e) { console.warn("a body couldn't be made again:", e?.message ?? e); } finally { b.reshaping = false; }
  }
  /** Bodies are made one at a time, but on the page whoever's is long in coming (their face on a bad line) holds up nobody after that: the next is begun on beside them. Two at most are let run on so. */
  turn(work) {
    let on = false, done = false; work = work.catch(() => {}).finally(() => { done = true; if (on) this.long--; });
    const long = async () => { await pause(HOLD); if (done || this.long >= 2) return work; on = true; this.long++; };
    return (this.making = (this.brisk ? Promise.race([work, long()]) : work).then(() => { this.making = null; }));
  }
  // Real bodies for whoever is nearest, made one at a time so nothing stalls. Your own is the first made and never given up, however far off the camera stands: choosing a dress in a crowd, it looks at you past twenty others, and you were a doll.
  bodies(eye) {
    if (!this.make || this.making) return; const me = this.live.me, mine = this.live.guests.get(me)?.act, ours = b => [b.g.act?.sleeve?.to, b.g.act?.toward].includes(me) || mine?.tied?.includes(b.g.id) || mine?.sleeve?.to === b.g.id; /* whoever has a sleeve out to us, or is on the way with one: it's an arm that's held out, and on a slow phone they were a doll till long after */ const far = b => (b.g.id === me ? -2 : this.of?.(b) || ours(b) ? -1 : ((b.pos.distanceTo(eye) + (this.behind?.(b) ? 12 : 0)) * (b.out ? 2 : 1)) ** 2), near = [...this.all.values()].sort((a, b) => far(a) - far(b)); const real = this.real; for (const b of near.slice(real + (this.footing?.spare ?? 6))) if (!b.body.stand) { this.swap(b, standIn(b.g, this.age(b.g))); b.want = true; }      // whoever has gone far off gives theirs up, or in a crowd everybody ends with one
    const [next, ...then] = near.slice(0, real).filter(b => (b.body.stand || b.lent) && b.want), as = b => ({ build: b.g.build, wearing: b.g.wearing, age: this.age(b.g), name: b.g.id + b.g.name }); if (!next) return;
    next.want = false; next.shown = next.g.build; const work = this.make(as(next)); this.make.soon?.(then.slice(0, 4).map(as)); return this.turn(work.then(p => { if (next.gone) p.dispose?.(); else if (typeof p.update === "function") this.swap(next, p); else p.dispose?.(); }).catch(e => { console.warn("a body couldn't be made:", e?.message ?? e); next.missed = (next.missed ?? 0) + 1; pause(Math.min(60, 4 * 2 ** next.missed)).then(() => { if (!next.gone && (next.body.stand || next.lent)) next.want = true; }); /* it may have been only the line */ }));
  }
  // The dance: everybody who's in it, and whoever has just left it, whose place is still closing (shared/dance.js).
  // There are two floors for it, each with a ring of its own, and one wherever somebody has begun a dance (`heres`), for as long as there's anybody in it.
  // The tame crane's among them while it has a place in the ring (shared/crane.js).
  dancers(at) { const D = this.people(at), t = this.place.cranes?.userData, its = t && !t.without && (at === "stage" ? bird(t.told) : inAway(t.told)), c = its && (at === "stage" || its.act.at === at) ? its : null; return c ? [...D, c] : D; }
  // still: for pictures (main.js, sight.js), where the ring stands just as the words have it: everybody who's dancing, whichever of them are being drawn, nobody who was there in the picture before, and not on its way round from how that one had it.
  people(at) { this.dancing ??= this.still ? [...this.live.guests.values()].filter(inRing).map(g => ({ id: g.id, act: g.act })) : this.withLeft([...this.all.values()].filter(b => inRing(b.g)).map(b => ({ id: b.g.id, act: b.g.act }))); return at === undefined ? this.dancing : this.dancing.filter(d => floorOf(d.act) === at); }
  /** What's danced on a floor is what those who are still on it have, whatever whoever has just left was doing. */
  withLeft(D) { if (!this.left.length) return D; const on = new Map(D.map(d => [floorOf(d.act), d.act])); return [...this.left.map(d => { const o = on.get(floorOf(d.act)); return o ? { ...d, act: { ...d.act, made: o.made } } : d; }), ...D]; }
  floor(id) { return floorOf((this.all.get(id)?.g.act?.ring !== undefined ? this.all.get(id).g : this.left.find(d => d.id === id))?.act); }
  /** The floors of the dances begun away from the two. */
  heres() { return Object.keys(this.floors).filter(at => danceFloor(at)?.here); }
  ring(now, at = "stage") { const k = at + Math.round(now), F = (this.floors[at] ??= unturned()); let r = this.rings.get(k); if (!r) this.rings.set(k, (r = ringAt(this.dancers(at), now, F.middle, F.shift, undefined, F.kept))); return r; }
  inDance(id, now) { const at = this.floor(id), p = this.ring(now, at).get(id); return p && { ...p, y: this.under(at, p) }; }
  /** How high the floor of a dance is at a point. */
  under(at, p) { const on = danceFloor(at); return on?.here ? floorAt(p.x, p.z, on.y === undefined ? undefined : on.y + 0.3) : on?.y ?? 0.76 - 0.16 * ease((p.x - 8.6) / 0.8); }
  /** The dance that's ours to be told of: the one we're in, or else the one a press on Dance would step us into; or, `near`, the nearest there is to step into. Which that is the lake says (`offered`, kept by ui.js), since one may be full. How many are in it, and whether that's including us; who, and where. */
  dance(near = false) {
    const now = this.live.now(), me = this.all.get(this.live.me)?.g, m = this.mine, mine = me && inRing(me) && !(me.act.until < now) ? floorOf(me.act) : null, by = this.dances(now), old = SLEEPER && (m?.z ?? 0) < -60 ? "sleeper" : "stage"; // old: a lake from before there were any but on the two floors
    const at = mine ?? (this.live.dances ? (near ? this.offered?.near ?? this.offered?.at : this.offered?.at) : old), all = by.get(at) ?? [], ring = all.length ? this.ring(now, at) : null, p = ring?.values().next().value?.at ?? danceFloor(at) ?? { x: 0, z: 0 };
    return { floor: all.length ? at : null, n: all.length, me: !!mine && all.some(b => b.g.id === me.id), names: all.map(b => b.g.name), ids: all.map(b => b.g.id), at: p, R: Math.max(1.4, ...(ring ? [...ring.values()].map(p => p.R) : [])) };
  }
  /** Who's dancing now, by the floors they're on. */
  dances(now) { const by = new Map(); for (const b of this.all.values()) if (inRing(b.g) && !(b.g.act.until < now)) { const at = floorOf(b.g.act); by.has(at) ? by.get(at).push(b) : by.set(at, [b]); } return by; }
  // Once each frame: who has stepped out since the last, and whether anything's being done in the middle of the floor.
  tellDance(now, dt) {
    this.dancing = null; this.rings.clear(); this.left = this.left.filter(d => now - d.act.until < 2500);
    for (const b of this.all.values()) { const was = b.danced; b.danced = inRing(b.g) ? b.g.act : null; if (was && b.danced?.since !== was.since /* stopped; or stopped and in again, here or in another ring, in one breath */) { const from = b.g.path?.[0]?.[2]; /* when the lake had them leave, which every page has alike, and not when this one heard */ this.left.push({ id: b.g.id, act: { ...was, until: Math.min(was.until ?? 1e15, Math.abs(from - now) < 2000 ? from : now) } }); } }
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    for (const { act } of this.people()) this.floors[floorOf(act)] ??= unturned();
    for (const at in this.floors) {
      const F = this.floors[at], D = this.dancers(at); F.danced = this.people(at).length > 0; if (danceFloor(at)?.here) { if (!F.danced) { delete this.floors[at]; continue; } }
      // Somebody coming or going can turn the whole ring to a better place for everybody; it goes there no faster than they can walk.
      if (D.length) { F.kept.now = now; const { bases } = ringAt(D, now, 0, undefined, undefined, F.kept); F.shift = bases.map((b, r) => { const off = !this.still && b !== null && (F.bases?.[r] ?? null) !== null ? wrap(F.bases[r] - b) : 0; /* a ring with nobody in it yet isn't turned any way, so the first to step in goes straight to their place */ return Math.sign(off) * Math.max(0, Math.abs(off) - dt * 0.45); }); F.bases = bases.map((b, r) => (b === null ? null : b + F.shift[r])); } else F.bases = null;
      const here = danceFloor(at)?.here, o = danceFloor(at) ?? { x: 0, z: 0 }, taken = F.danced && ([...(this.live.ceremonies?.values?.() ?? [])].some(c => ["gathering", "under way"].includes(c.state) && (here ? c.people?.some(id => (p => p && Math.hypot(p.x - o.x, p.z - o.z) < 3 && Math.abs(p.y - this.under(at, o)) < 2)(this.all.get(id)?.at)) : c.place === at)) || [...this.all.values()].some(b => (here ? Math.abs(b.at.y - this.under(at, o)) < 2 : b.g.place === at) && b.g.act?.with?.length && !inRing(b.g) && Math.hypot(b.at.x - o.x, b.at.z - o.z) < 2)); F.middle += Math.max(-dt / 4, Math.min(dt / 4, (taken ? 1 : 0) - F.middle));
    }
  }
  // Whoever's only standing where the dance is steps back to its edge: what to add to a point for that.
  aside(g, x, z, now, on) {
    let c = (this.edges ??= {})[on]; if (c?.now !== now) { c = this.edges[on] = { now, k: 0 }; for (const p of this.ring(now, on).values()) { c.at = p.at; c.R = Math.max(c.R ?? 0, p.R); c.k = Math.max(c.k, p.w); } const bird = on === "stage" && this.place.cranes?.userData?.tame; if (bird?.room > 0) { c.at ??= { x: 12.2 * outside(now), z: 0 }; const R = c.k ? c.R : 0; c.R = R + (Math.max(R, 2.4) - R) * bird.room; c.k = Math.max(c.k, bird.room); } } if (!c.k) return [0, 0];
    const dx = x - c.at.x, dz = z - c.at.z, d = Math.hypot(dx, dz), here = !!danceFloor(on)?.here, far = c.R + (here ? 1 : 1.8); if (d >= far) return [0, 0]; let a = d < 0.05 ? g.id.length + +g.id.slice(1) : Math.atan2(dz, dx); a = Math.atan2(Math.sin(a), Math.cos(a));
    const out = on === "stage" ? ease((c.at.x - 5) / 6) : 0; if (out) a = Math.sign(a || 1) * (Math.abs(a) * (1 - out * 0.27) + out * 0.85);                                                       // out on the terrace, not into the water
    if (here) for (let i = 0; i < 9; i++) { const by = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, X = c.at.x + Math.cos(by) * far, Z = c.at.z + Math.sin(by) * far, y = this.under(on, { x, z }); if (canStand(X, Z, y + 0.3) && Math.abs(floorAt(X, Z, y + 0.3) - y) < 0.25 + (danceFloor(on).y === undefined && far > 2 ? 0.4 : 0)) { a = by; break; } if (i === 8) return [0, 0]; } // to somewhere there's floor, or they stay as they are
    return [(c.at.x + Math.cos(a) * far - x) * c.k, (c.at.z + Math.sin(a) * far - z) * c.k];
  }
  where(g, now, near) {
    if (g.id === this.live.me && this.mine) return this.mine.base ?? this.mine;                                                            // the one we're steering
    const w = this.plan(g, now, near); if (!inRing(g) || now < g.act.since - 200 || now > g.act.until) return w; const p = this.inDance(g.id, now), k = ease((now - g.act.since + 200) / 2300); return p ? { x: w.x + (p.x - w.x) * k, z: w.z + (p.z - w.z) * k, y: w.y + (p.y - w.y) * k, facing: w.facing + Math.atan2(Math.sin(p.facing - w.facing), Math.cos(p.facing - w.facing)) * k, speed: 0 } : w;
  }
  /** Where somebody is who's out flying or rowing from w, where they stood; null for anybody else. */
  out(g, w, now) { const a = g.act; return a && a.since <= now && (!a.until || a.until > now) && outward(g, a) ? { ...outing(a, g, w, now), how: a.name === "fly" && a.on !== "crane" ? "fly" : "walk" } : null; }
  /** Where their path has them, the dance aside. */
  plan(g, now, near) {
    if (inRing(g) && g.act.until && now > g.act.until) { const p = this.inDance(g.id, g.act.until); if (p) return { x: p.x, z: p.z, y: p.y, facing: p.facing, speed: 0 }; }
    if (g.place === "ferry") { const f = ferryAt(now), [a, c] = g.path[g.path.length - 1], s = Math.sin(f.facing), k = Math.cos(f.facing); return { x: f.x + s * a + k * c, z: f.z + k * a - s * c, y: U.uLevel.value + 0.0, facing: g.facing ?? f.facing, speed: 0, afloat: true }; }
    if (ROUND) { const p = carried(g.path, now, g.facing); if (p) return { ...p, y: floorAt(p.x, p.z), carried: g.act?.round || now >= g.path.at(-1)[2] }; }
    const p = g.stepped ? along(trod(g), now - BEHIND, g.facing) : along(g.path, now, g.facing), up = place(g.place);
    // The floor of a dance they're standing on, the two or one begun here: they're seen a step or two back from it.
    const end = g.path.at(-1), here = !g.act && g.id !== this.live.me && this.heres().find(at => { const f = danceFloor(at); return f.r && Math.hypot(f.x - end[0], f.z - end[1]) < f.r + 1 && (end[3] === undefined ? f.y === undefined : Math.abs(end[3] - (f.y ?? this.under(at, { x: end[0], z: end[1] }))) < 1); });
    const on = here || (g.place === "sleeper" ? "sleeper" : "stage"); if (here || (this.floors[on].danced || on === "stage" && this.place.cranes?.userData?.tame?.room > 0) && !g.act && !up?.up && !up?.aloft && g.path[0].length < 4 && (on === "sleeper" ? p.z < -74 : Math.hypot(p.x, p.z) < 22)) { const a = g.path[0], b = g.path.at(-1), k = b[2] > a[2] ? Math.min(1, Math.max(0, (now - a[2]) / (b[2] - a[2]))) : 1, s = k < 1 ? this.aside(g, a[0], a[1], now, on) : [0, 0], e = this.aside(g, b[0], b[1], now, on); p.x += s[0] * (1 - k) + e[0] * k; p.z += s[1] * (1 - k) + e[1] * k; } if (p.y !== undefined) { const f = floorAt(p.x, p.z, p.y), swims = ground.on !== "hall" && f < -NECK && p.y < 0.25 - NECK; return { ...p, y: swims ? Math.max(f, p.y) /* or whoever swims where it's hardly deep enough goes along the bed */ : Math.abs(p.y - f) < 0.45 ? f : p.y, how: swims ? "swim" : p.y > f + 0.6 && !(g.stepped && g.trod?.foot) ? "fly" : "walk" /* cutting a corner of the bridge or the stones on foot is no flight; and at the water's top or under it, however far down the bed is: everybody swimming where it's deep was seen to fly there */ }; }
    const y = floorAt(p.x, p.z, up?.up || up?.aloft ? up.y + 0.3 : near === undefined ? undefined : Math.max(near, 0.8));      // never looked for from under the boards: they'd be out of reach
    return y < -NECK ? { ...p, y: -NECK, how: "swim" } : { ...p, y };
  }
  /** Where a guest will be: bodies set out, turn and stop knowing it. */
  ahead(g, act, t, near) {
    const now = this.all.get(g.id)?.aboard, then = this.place.apart && isAboard(g, t), of = () => { const w = this.plan(g, t, near + 0.35), on = outward(g, act) && t >= act.since; return on ? outing(act, g, w, Math.min(t, act.until ?? t)) : w; };
    if (now === undefined || then === now || !this.place.apart) return of(); const h = hallAt(t), w = ground.as(then ? "hall" : "lake", of), [x, y, z] = (then ? out : inside)(h, [w.x, w.y, w.z]); return { ...w, x, y, z, facing: w.facing + (then ? h.turn : -h.turn) }; // stepping off, or coming aboard
  }
  /** Hands held out while an answer's awaited, and lowered when none came. */
  asking(id, now) {
    for (const o of this.live.offers?.values?.() ?? []) { if (o.from !== id) continue; if (o.state === "open") return { name: "offer", with: o.to, since: o.at ?? now, until: null }; }
    const o = this.lowered.get(id); return o && now - o.t < 9000 ? { name: "lapse", with: o.to, since: o.t, until: o.t + 9000 } : null;
  }
  tell(now, seconds, dt) {
    this.ribbons ??= new Ribbons(this.place, this); const began = performance.now(), spare = this.even ? EVEN : SPARE; this.lifts(now); this.tellDance(now, dt); this.order(now);
    this.glances(now);
    for (const b of this.all.values()) {
      const on = this.up(b, now); if (on !== b.aboard) { b.aboard = on; if (b.was) this.drop(b); /* it would stand where these numbers are on the other ground */ (on ? this.place.hall : this.place.scene).add(b.body.object); if (b.body.mover) b.body.mover.fresh = true; b.heading = b.g.facing ?? b.heading; b.seen = false; }
      ground.as(on ? "hall" : "lake", () => this.tellOne(b, now, seconds, dt)); this.shown(b);
    }
    this.far.tell(this.place.camera.position, this.exact || this.still); this.underfoot(); this.boats(now); this.ribbons.tell(now, seconds, dt, this.still); (this.carried ??= new Carried(this.place, this)).tell(now, seconds); this.spent += (performance.now() - began + (this.also ?? 0) - this.spent) * 0.03; this.also = 0; care.less = this.tight > 0.4 && !this.exact && !this.still ? 1 : 0; this.tight = Math.max(0, Math.min(2, this.tight + dt * (this.spent > spare ? 0.12 * Math.min(4, this.spent / spare) : this.spent < spare * 0.6 ? -0.04 : 0)));
  }
  // Somebody has come ashore: the three nearest who are there themselves may look round at them (people/moves/ordinary.js, catches). Three, however many are about, or it's a crowd staring.
  glances(now) {
    const N = this.newest; if (!N) return; const m = N.b.body.mover, over = now > N.till || N.b.gone, near = over || !m ? [] : [...this.all.values()].filter(o => o !== N.b && o.body.mover && !o.g.away && o.aboard === N.b.aboard && o.at.distanceTo(N.b.at) < 8).sort((p, q) => p.at.distanceTo(N.b.at) - q.at.distanceTo(N.b.at)).slice(0, 3);
    for (const o of this.all.values()) if (o.body.mover) o.body.mover.sees = near.includes(o) ? m : null; if (over) this.newest = null;
  }
  tellOne(b, now, seconds, dt) {
      const g = b.g, told = g.act?.on === "crane" ? { ...g.act, name: "ride" } : g.act?.round && g.act.name === "sit" ? this.round?.part(g.act, now, { who: g.id }) ?? { ...g.act, name: "round" } : g.act?.name === "opera" ? globalThis.lake?.opera?.part?.(g, now) ?? { name: "listen", since: g.act.since } : g.act, w = this.where(g, now, b.seen ? b.at.y + 0.35 : undefined), act = told && told.since <= now && (!told.until || told.until > now) ? told : null, out = outward(g, act) ? outing(act, g, w, now) : null, p = out ?? w;
      const turn = Math.atan2(Math.sin(p.facing - b.heading), Math.cos(p.facing - b.heading)); b.heading += turn * Math.min(1, dt * 7); b.at.set(p.x, p.y, p.z); b.speed = p.speed ?? 0; b.seen = true; b.how = out ? (act.name === "fly" ? "fly" : "walk") : p.how ?? "walk";
      // What to play. An act is told as soon as it's known to be coming, so that a body can be ready for it.
      const soon = act ?? (told && told.since > now && told.since - now < 2500 ? told : null), asks = soon || b.speed > 0.08 || b.how !== "walk" ? null : this.asking(g.id, now), { name, with: others, since, until, ring, turn: _, ...more } = soon ?? asks ?? {}, round = name === "dance" && ring !== undefined, beds = b.how === "swim" && p.y < -1.6 && p.y - floorAt(p.x, p.z, p.y) < 0.14 /* they stand on the bottom, and walk there */, ashore = name === "swim" && b.how === "walk" /* the lake has them on their way to the water, or out of it, on their feet: or they'd lie along the ground and swim over it */, how = b.how === "fly" ? "fly" : beds ? null : b.how === "swim" ? "swim" : w.air ? "jump" : null;
      const foot = !!out?.stepping, doing = foot ? "walk" : name && !(how && !act) && !(beds && name === "swim") && !ashore ? name : how ?? (b.talking > now ? "talk" : p.speed > 2.4 ? "run" : p.speed > 0.08 ? "walk" : w.afloat ? "sit" : g.away ? "doze" : "stand"), partners = b.body.stand || !name || round || foot ? [] : (others ?? []).map(id => this.all.get(id)?.body).filter(o => o && !o.stand), key = doing + (since ?? "") + partners.length + (more.made ? `${more.made.do}${more.made.from}` : "") + (more.side ?? "") + (more.key ?? "");
      if (b.playing !== key) { b.playing = key; b.body.play?.(doing, foot ? {} : { ...more, ...(round && { ring: { at: t => this.inDance(g.id, t * 1000), others: p => this.beside(g.id, p), arms: p => this.ribbons.arms(g.id, p), bird: () => (c => c?.aloft ? [c.x, c.y + 0.3, c.z] : null)(this.place.cranes?.userData?.tame) } }), with: partners, seconds: until && since ? (until - since) / 1000 : null, elapsed: since ? (now - since) / 1000 : 0, ...(how && !name && { running: true, own: false }) }); }
      if (!(b.aged > now)) { b.aged = now + 5000; b.body.set?.({ age: this.age(g, now) }); }
      if (b.body.u?.uRings || b.body.finish) { const n = this.ringsOn(g, now); if (n !== b.rings || b.ringed !== b.body) { b.rings = n; b.ringed = b.body; b.body.set({ rings: n }); } }
      const mine = g.id === this.live.me && this.mine, wet = U.uLevel.value - p.y, far = b.pos.distanceTo(this.place.camera.position); b.doing = doing; b.dry = !w.air && !w.afloat && !["row", "hang", "lift", "ride"].includes(act?.name) && !(wet > 0.03);
      const given = { still: this.exact || this.still, position: b.at, heading: mine ? b.heading : p.facing, speed: b.speed, going: mine ? mine.going : null, water: wet > 0 && !w.afloat && !beds ? Math.min(wet, AFLOAT) : 0, under: b.how === "swim" && !beds ? Math.max(0, wet - AFLOAT) : 0, carried: !!w.afloat || !!w.carried || ["row", "ride"].includes(act?.name) && !foot, brief: !this.exact && (b.lived === b.body || this.phone || this.tight > 0.3), every: this.exact ? 0 : Math.max(b.body.stand ? this.tight * 0.05 : 0, g.act?.with?.length && !inRing(g) && !b.unseen ? 0 : b.every ?? 0, far < 16 ? 0 : far < 34 ? 1 / 30 : 1 / 14),
        where: mine && !(this.lakeWalks && (act?.on === "crane" /* or it knew nothing of coming down at fifteen metres a second (steering takes that for a jump), and their robe streamed up over their head */ || act?.with?.length && ["walk", "fly"].includes(act.name))) ? null /* but in somebody's hand their own body goes by the lake's way as the other's does: told only where it is, it trailed two metres under the hand that held it, going up */ : ahead => this.ahead(g, act, now + ahead * 1000, p.y), floor: foot ? () => p.y : b.how === "walk" && !w.air && !w.afloat && !out ? (x, z) => (f => (Math.abs(f - p.y) < 0.25 && floorAt(x, z, p.y + 0.3 + Math.hypot(x - p.x, z - p.z)) === f ? f : follow(p.x, p.z, p.y, x, z)))(floorAt(x, z, p.y + 0.3)) : null, ground: !mine && b.how === "walk" && !w.air && !w.afloat && !out ? (x, z, from) => follow(...from, x, z) : null /* from: [x, z, y], a spot whose floor is known */ };
      if (b.body.hanging) b.body.hanging.within = g.place === "ferry" ? inBoat(ferryAt(now), U.uLevel.value + 0.02) : null;
      try { b.body.update?.(now / 1000, given); b.lived = b.body; if (b.was) { b.was.update?.(now / 1000, given); b.melt += dt / MELT; b.body.stand ? (b.body.fade = b.melt) : (b.was.fade = 1 - b.melt); if (b.melt >= 1) this.drop(b); } } catch (e) { if (!b.broke) console.warn("a body stumbled:", doing, e?.stack ?? e); b.broke = true; b.body.object.position.copy(b.at); }
      // feet in the water leave rings
      if (!b.aboard && b.speed > 0.2 && p.y < U.uLevel.value - 0.01 && p.y > -1.6 && !(b.ring > seconds)) { b.ring = seconds + 0.42 / Math.max(0.6, b.speed); this.place.water.ring(p.x, p.z, 0.55); }
  }
  /** The soft dark under everybody (underfoot.js); again once somebody has been hidden from a picture. */
  underfoot() { if (this.place.renderer && Far.on) Underfoot.of(this.place).tell(this.all.values()); }
  /** How many rings are on their hands: the lake counts one when the page is kept, but it was put on them before that. */
  ringsOn(g, now) { let n = g.rings ?? 0; for (const c of this.live.ceremonies?.values?.() ?? []) if (c.kind === "marriage" && c.people?.includes(g.id) && c.steps?.some(x => x.do === "ring" && x.who[1] === g.id && x.t && now >= x.t + x.ms - 250)) n++; return n; }
  /** The bodies in somebody's ring, in their order round it, themselves included; null for whoever has only a plain figure. */
  beside(id, now) { const R = this.ring(now, this.floor(id)), me = R.get(id); return me ? [...R].filter(([, p]) => p.ring === me.ring).sort((a, b) => a[1].part - b[1].part).map(([k]) => [k, this.all.get(k)?.body?.mover ?? null]) : []; }
  // The rowing boats that are out: each comes in by itself for whoever has asked for it, and goes off again once they're ashore (shared/rowing.js). The nearest have the lake kept out of them (BOATS in place/water.js).
  boats(now) {
    this.skiffs ??= new Map(); for (const s of this.skiffs.values()) s.manned = false;
    for (const b of this.all.values()) { const g = b.g, a = g.act; if (a?.name !== "row" || a.until && a.until < now || a.since - now > COMES) continue; const id = WAYS[a.way] ? a.way + a.since : [g.id, ...(a.with ?? [])].sort().join(), s = this.skiffs.get(id) ?? { h: rowboat(this.place) }; Object.assign(s, { a, g, manned: true }); this.skiffs.set(id, s); }
    const eye = this.place.camera.position, seen = [];
    for (const [id, s] of this.skiffs) {
      const { a, h } = s, on = WAYS[a.way], sec = now / 1000; if (!s.manned && now < a.since) s.off ??= now; // they've turned back from it, and it goes off as it came
      // With nobody in it any more it goes home by itself, as it comes.
      const p = this.still && !s.manned ? null : !on ? s.manned && boatOf(a, s.g, now) : s.off ? now - s.off < COMES && boatOff(a.way, Math.min(9, awaited(a.since - s.off) + awaited(now - s.off))) : s.manned && now >= a.since ? boatOf(a, s.g, now) : hullAt(a.way, a.since, a.until, now);
      if (!p) { this.place.scene.remove(h); this.skiffs.delete(id); continue; }
      h.position.set(p.x, U.uLevel.value + 0.02 + 0.008 * Math.sin(sec * 1.1 + a.since), p.z); h.rotation.set(0.006 * Math.sin(sec * 0.9 + a.since) - 0.010 * Math.sin((p.u ?? 0) * Math.PI * 2) /* whoever rows leans forward and back in it */, p.facing, 0.012 * Math.sin(sec * 0.7 + a.since)); seen.push([h.position.distanceTo(eye), h, p]);
      // Where each blade comes out it leaves a ring, so there are two rows of them behind the boat; and a small one goes out from the bow.
      const n = on ? Math.floor((strokeAt(now - a.since, a.until - a.since) ?? 0) - OUT) : 0; if (on && s.manned && s.n !== undefined && n !== s.n && p.speed > 0.3 && seen.at(-1)[0] < 45) { const sn = Math.sin(p.facing), k = Math.cos(p.facing); for (const side of [2.05, -2.05]) this.place.water.ring(p.x + k * side, p.z - sn * side, 1.5); this.place.water.ring(p.x + sn * 2, p.z + k * 2, 0.7); } s.n = n;
    }
    seen.sort((a, b) => a[0] - b[0]); for (let i = 0; i < BOATS - 1; i++) { const [, h, p] = seen[i] ?? []; this.place.hull?.(i + 1, h?.position ?? this.place.camera.position, p?.facing ?? 0, h ? 2 : 0); }
  }
  head(id) { const b = this.all.get(id); if (!b) return null; const h = b.body.headPosition?.(); return !h ? b.pos.clone().add(new THREE.Vector3(0, 1.6, 0)) : b.aboard ? this.place.ofHall(h) : this.place.ofLake(h); }
  pick(ray) { let best = null, far = 1e9; const c = new THREE.Vector3(); for (const b of this.all.values()) { if (b.through || b.g.id === this.live.me && this.mine) continue; for (const y of [0.65, 1.05, 1.5]) { c.copy(b.pos); c.y += y; const t = c.clone().sub(ray.origin).dot(ray.direction); if (t > 0 && t < far && ray.distanceToPoint(c) < 0.3 + t * 0.011) { far = t; best = b; } } } return best; }
}
// Somebody steering themselves says every quarter of a second where they are and where a third of a second more will have them, and says so when they stop. Taken as
// it's said, that's a plan to stop four times a second, and bodies, which slow before they stop, did. So they're seen a moment late, along the places they've said they
// were: by then the next has nearly always come, and a stop is known before it's reached. Till it comes they're taken to be going on as they were.
const BEHIND = 300, SURE = 600, ON = 900, EASED = 0.35, BACK = 1200; // ms; EASED: how much of their pace is left after SURE, as they may well have turned or stopped
function trod(g) {
  const P = g.path, was = g.trod, up = !!g.aboard; if (was?.of === P) return was.path; const [a, b] = P; // three or more: their way to a stop
  const been = (was?.up === up ? was.been : []).filter(q => q[2] < a[2] - 1 && q[2] > a[2] - 1500), span = b ? Math.max(1, b[2] - a[2]) : 1, on = (ms, far) => { const k = Math.max(1, far / span); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + Math.max(ms, span)]; }; /* as far as they'd come in `far` ms, by `ms` */
  const further = b && [on(SURE, SURE), on(ON, SURE + (ON - SURE) * EASED)], known = a[3] ?? Math.max(-NECK, floorAt(a[0], a[1])), loose = ["fly", "swim", "jump"].includes(g.act?.name) || known - floorAt(a[0], a[1], known) > 0.35; let path = [...been];
  // On foot. Only where they are is told with its height, or that they're on the lowest floor there: the rest comes with the same one, though they be running up a stair. So it's followed along the floor.
  if (!loose) { path.push([a[0], a[1], a[2], known]); g.trod = { of: P, up, foot: true, been: path.slice(), path }; for (const q of P.length > 2 ? P.slice(1) : b ? [...further, [b[0], b[1], further[1][2] + BACK]] : []) { const p = path.at(-1), n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.4)); if (q[2] > p[2]) for (let i = 1, y = p[3], l = p; i <= n; i++) { const c = [0, 1, 2].map(k => p[k] + (q[k] - p[k]) * i / n); const f = floorBy(c[0], c[1], y); if (f < y - EDGE) { path.push([l[0], l[1], q[2], y]); break; } y = f; path.push((l = [...c, y])); } } return path; }
  path.push(a); g.trod = { of: P, up, been: path.slice(), path }; if (P.length > 2) path.push(...P.slice(1)); else if (b) { const flies = b.length > 3 && g.act?.name === "fly"; if (b.length > 3) for (const p of further) p.push(flies ? Math.max(a[3] + (b[3] - a[3]) * (p[2] === further[0][2] ? Math.max(1, SURE / span) : Math.max(1, (SURE + (ON - SURE) * EASED) / span)), Math.min(b[3], floorAt(p[0], p[1], b[3]))) : b[3]); // up and down only while they fly: a jump comes down again
    path.push(...[...(b.length > 3 && !flies ? [b] : []), ...further].filter((p, i, all) => p[2] > (all[i - 1] ?? a)[2]), [b[0], b[1], further[1][2] + BACK, ...b.slice(3)]); } // nothing more came, as when a page is shut in the middle of a run: back to where the lake has them, or they'd stand metres off it for as long as they stayed
  return path;
}
/** The floor at x, z for feet at y close by: never looked for from under the boards; past the rim of the hall in flight there's none, and it's no lower than one wades. */
const floorBy = (x, z, y) => { const f = floorAt(x, z, Math.max(y, 0.8)); return f < -50 ? y : Math.max(-NECK, f); };
/** The same for somebody who's at x0, z0 with their feet at y0: gone to along the floor, a step at a time. Asked for at once, one more than half a metre up a stair isn't found, and the one beneath it is.
 *  Over an edge it's still the height they were at: there's a rail there, and whoever's guessed to go on at a slant up a stair was past it, and taken for being on the floor below. */
const EDGE = 0.9;
function follow(x0, z0, y0, x, z) {
  const f = floorBy(x, z, y0); if (Math.abs(f - y0) < 0.25 && floorBy(x, z, y0 + Math.hypot(x - x0, z - z0)) === f) return f; // unless there's another over it that they may have come up to: from the foot of a stair, the floor beneath it was found
  const n = Math.min(24, Math.ceil(Math.hypot(x - x0, z - z0) / 0.3)); if (!n) return f; let y = y0; for (let i = 1; i <= n; i++) { const c = floorBy(x0 + (x - x0) * i / n, z0 + (z - z0) * i / n, y); if (c >= y - EDGE) y = c; } return y;
}
// Somebody flying whose path already goes through the air follows that.
const outward = (g, act) => act && (act.name === "row" || act.on === "crane" && !!rideOf(g) || (act.name === "fly" && !(g.path.at(-1)[2] > act.since && g.path.some(p => p.length > 3))));
// Flying by oneself is an outing: up from where they stood, about over the water, and back. In the rowing boat everybody goes by the boat.
const seedOf = (a, g) => [g.id, ...(a.with ?? [])].sort().join().split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;
const nth = (a, g) => [g.id, ...(a.with ?? [])].sort().indexOf(g.id);
function loop(a, g, now, w, wide) { const L = ((a.until ?? a.since + 60000) - a.since) / 1000, t = (now - a.since) / 1000, s = seedOf(a, g), e = Math.min(1, t / 7, (L - t) / 7), k = e * e * (3 - 2 * e), ph = (s % 628) / 100, q = ph + t * 0.075; return { k, x: w.x + (24 + Math.cos(q) * 26 * wide - w.x) * k, z: w.z + (-4 + Math.sin(q) * 30 * wide - w.z) * k, t, q }; }
// On the tame crane's back: by where it is, and not by the way the lake keeps for them, which is only nearly that (shared/riding.js). A page that hasn't heard yet that it's to take them up goes by that way meanwhile.
let ridden = null; const rideOf = g => (r => (r?.who.includes(g.id) ? r : null))(ridden?.()?.ride);
function outing(a, g, w, now) {
  const r = a.on === "crane" && rideOf(g); if (r) { const p = seated(r, r.who.indexOf(g.id), now, craneAt(now, ridden())), up = p.sat < 1 ? 0 : 1; return { ...p, speed: 0, up }; }
  if (a.name === "row") {
    const p = boatOf(a, g, now), n = a.thwart ?? nth(a, g), at = { ...seatAt(p, n, 1 + (a.with?.length ?? 0)), y: U.uLevel.value + 0.02, speed: 0 }; if (!WAYS[a.way]) return at;
    // Left with nobody at the oars, whoever's nearest goes over to them.
    const over = a.shifts ? ease((now - a.shifts.at) / 1400) : 1; if (over < 1) { const o = seatAt(p, a.shifts.from, 1 + (a.with?.length ?? 0)); return { ...at, x: o.x + (at.x - o.x) * over, z: o.z + (at.z - o.z) * over, y: at.y + 0.08 * Math.sin(over * Math.PI), facing: o.facing + Math.atan2(Math.sin(at.facing - o.facing), Math.cos(at.facing - o.facing)) * over }; }
    // Stepping in, whoever rows first, and out again, first whoever doesn't.
    const into = now - a.since - n * 600, off = a.until - now - (n ? 0 : 500), k = ease(Math.min(into, off) / 1200); if (k >= 1) return at;
    const [x, z] = into < off ? g.path.find(q => q[2] >= a.since) : g.path.at(-1), y = floorAt(x, z), f = Math.atan2(at.x - x, at.z - z) + (into < off ? 0 : Math.PI); return { ...at, stepping: k < 0.62, speed: k < 0.62 ? 1.5 : 0, x: x + (at.x - x) * k, z: z + (at.z - z) * k, y: y + (at.y - y) * k + 0.22 * Math.sin(k * Math.PI), facing: f + Math.atan2(Math.sin(at.facing - f), Math.cos(at.facing - f)) * ease(k * 1.6 - 0.6) };
  }
  const p = loop(a, g, now, w, 1), p2 = loop(a, g, now + 120, w, 1), f = Math.atan2(p2.x - p.x, p2.z - p.z), n = nth(a, g) - ((a.with?.length ?? 0)) / 2, side = n * 1.0; return { x: p.x + Math.cos(f) * side, z: p.z - Math.sin(f) * side, y: w.y + p.k * (11 + 6 * Math.sin(p.t * 0.21 + p.q)), facing: f, speed: 0 };
}
// Where their boat is. One the lake has given no way (a lake a version behind this page) goes by their path.
// It runs on a little as the oars are pulled, and slows while they go back: that's only here, and comes to nothing by the end of each stroke.
const RUN = 0.13, surge = u => RUN * (Math.sin((u - 0.3) * Math.PI * 2) - Math.sin(-0.3 * Math.PI * 2));
function boatOf(a, g, now) { if (WAYS[a.way]) { const p = boatAt(a.way, now - a.since), n = strokeAt(now - a.since, a.until - a.since), on = n === null ? 0 : surge(n % 1); return { ...p, u: n === null ? 0 : n % 1, x: p.x + Math.sin(p.facing) * on, z: p.z + Math.cos(p.facing) * on }; } const p = along(g.path, now), q = along(g.path, now + 400), o = along(g.path, now - 400); return { x: p.x, z: p.z, facing: Math.atan2(q.x - o.x, q.z - o.z), speed: 0 }; }
function rowboat(place) { const m = new THREE.Mesh(place.built.skiff, material()); m.scale.set(0.82, 0.8, 0.72); m.castShadow = true; m.customDepthMaterial = material().shadow; place.scene.add(m); return m; }
export { standIn };
