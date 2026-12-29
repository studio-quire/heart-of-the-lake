// What one guest sees from where they are, drawn when it's asked for and not in between: a picture, what's in it and
// where, and how to get to any spot in it. Two hands use this. The lake opens ?sight in its own browser and gives it a
// scene at a time (src/sight.js); a guest with a browser of their own opens ?eyes (web/world/eyes.js) and looks as often
// as they like. Nothing gets into a picture that somebody standing there couldn't see. (Claude Opus 5.6.)
import * as THREE from "three";
import { THINGS, PLACES, shoreline, ferryAt, lotusAt, WINE_BOAT, FAR_PAVILION, GOODBYE, MOON_GATE, BRIDGE, FACE, DOORS, BALCONY, SLEEPER, FALL, ARBOUR, GROTTO, GROTTO_OPEN } from "/shared/shore.js";
import { RING } from "/shared/touching.js";
import { BELL_OPEN, ENDS } from "/shared/bell.js";
import { Place, LEVELS } from "/place/place.js";
import { floorAt } from "/place/floor.js";
import { fullScreen, flatCamera } from "/place/sky.js";
import { Guests, standIn } from "/world/guests.js"; import { withDance } from "/shared/dance.js";
import { dived } from "/world/portrait.js";
import { Opera } from "/opera/opera.js";

import { tellSleeper } from "/world/sleeper.js";
import { readyToCarry } from "/world/carried.js";
import { isAboard, ABOARD } from "/shared/rising.js"; import { opened } from "/shared/riding.js";

export const SIZE = [1000, 667], FOV = 62, CELL = 16, FINE = 4;                              // vertical degrees; a spot in the picture is known to a cell of so many pixels
LEVELS.sight = { detail: 1.1, shadow: 1536, mirror: 0.5, samples: 0, clouds: [640, 288], dpr: 1 };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, UNDER = 50 * D /* how far up they look down there, unless they've said (src/sight.js, headOf) */, r1 = x => Math.round(x * 10) / 10;

// What there is to notice, by the name it goes by (go= takes it): where its middle is, how high, and how near it has to be to be worth a word.
import { SUPPER_OPEN, TABLE, supperAt } from "/shared/supper.js"; const SHUT = "a low table under the east stair, with nothing on it, and a small square door in the wall behind it, shut";
const T = id => THINGS.find(t => t.id === id), SIGHTS = [
  { go: "stone", what: "the stone", x: T("stone").x, y: 1.9, z: T("stone").z, far: 45 }, { go: "table", what: "the writing table", x: T("table").x, y: 1.6, z: T("table").z, far: 16 },
  { go: "frame", what: "the awning on its frame", x: T("awning").x, y: 1.6, z: T("awning").z, far: 18 }, { go: "stage", what: "the stage", x: 0, y: 0.9, z: 0, far: 40 },
  { go: "moon-gate", what: "the moon gate", x: MOON_GATE.x, y: MOON_GATE.y, z: MOON_GATE.z, far: 40 }, { go: "gallery", what: "the upper gallery", x: -4.6, y: 5.2, z: 0, far: 60 },
  { go: "wine-boat", what: "the wine boat", x: WINE_BOAT.x, y: 1.2, z: WINE_BOAT.z, far: 70 }, { go: "farewell", what: "the walk for goodbyes", x: GOODBYE.x + 3, y: 0.8, z: GOODBYE.z, far: 60 },
  { go: "lotus", what: "the lotus bridge", x: BRIDGE.line[3][0], y: 0.9, z: BRIDGE.line[3][1], far: 60 }, { go: "tree", what: "the fragrant tree", x: T("tree").x, y: 6, z: T("tree").z, far: 90 },
  ...(BELL_OPEN ? Object.values(ENDS).map(e => ({ what: "a small bronze bell, with a faded red cord hanging from it in two strands, and a green bead over the one that's heard first", x: e.x, y: e.floor + 1.8, z: e.z, far: 14, deep: 0.4 })) : []),
  { what: "the iron ring, and the rope that goes down from it", x: RING.x, y: RING.y + 0.08, z: RING.z, far: 14, deep: 0.5 }, { what: "the stairs up to the gallery", x: 4.7, y: 2.7, z: -9.4, far: 30 }, { what: "the stairs up to the gallery", x: 4.7, y: 2.7, z: 9.4, far: 30 }, { what: "a white boat and a red one, tied together, with a tree in flower growing out of the white one", x: 28.6, y: 2.6, z: -22.4, far: 60 },
  { go: "far-pavilion", what: "the far pavilion", x: FAR_PAVILION.x, y: 3, z: FAR_PAVILION.z, far: 120 }, { go: "willows", what: "the willow hills", x: 38, y: 7, z: 50, far: 90 }, { what: "a waterfall, coming down the rock behind the far pavilion, thin enough for the wind to move it", x: FALL.x + 0.4, y: 5, z: FALL.z, far: 75, deep: 1.5 },
  ...(SLEEPER ? [{ go: "sleeper", what: "the doors under the sleeper's moustache", x: 0, y: 3.2, z: DOORS.z, far: 45, deep: 1.5 }, { go: "balcony", what: "the balcony over the sleeper's gate", x: 0, y: BALCONY.y + 0.6, z: BALCONY.z + BALCONY.deep, near: 5, far: 60 }, ...[-1, 1].map(s => ({ go: "balcony", what: "the stair up to the balcony", x: s * 15, y: 4.6, z: BALCONY.z + BALCONY.deep, far: 40 })), ...(SUPPER_OPEN ? [{ what: SHUT, x: TABLE.x, y: FACE.y + 1, z: TABLE.z, near: 1.5, far: 40 }] : []), { what: "the black floor with gold rings, for dancing on", x: 0, y: FACE.y + 0.1, z: FACE.ring.z, near: 5, far: 40 }] : []),
  { ...(GROTTO_OPEN ? { go: "grotto", what: "the way in behind the waterfall, to the grotto" } : { what: "a hollow in the rock behind the waterfall, with small lamps in it" }), x: 73.2, y: 2.6, z: GROTTO.z + 0.6, near: 3, far: 40, deep: 2 },
  { go: "arbour", what: "the listening arbour: nine old wisterias grown together over a small round floor, with benches before it", x: ARBOUR.x, y: 2.6, z: ARBOUR.z, far: 90, deep: 3 },
  // From a long way off, and from the air.
  ...(SLEEPER ? [{ go: "sleeper", what: "the sleeper: a mountain that's somebody very old, asleep, with a long moustache of moss, their eyes shut", x: 0, y: 17, z: FACE.z + 8, near: 14, far: 260, deep: 6 }] : []),
  { go: "terrace", what: "the pavilion", x: -7, y: 11, z: 0, near: 26, far: 400 }, { go: "farewell", what: "the walk for goodbyes, out over the water", x: GOODBYE.x + 3, y: 0.8, z: GOODBYE.z, near: 60, far: 220 }, { go: "tree", what: "the fragrant tree", x: T("tree").x, y: 6, z: T("tree").z, near: 90, far: 260 },
  { go: "far-pavilion", what: "the far pavilion", x: FAR_PAVILION.x, y: 3, z: FAR_PAVILION.z, near: 120, far: 300 }, { go: "pine-ledge", what: "the pine ledge", x: 101.2, y: 46, z: -51.1, near: 12, far: 260 }, { what: "the pagoda, in the town across the water", x: Math.cos(3.88) * (shoreline(3.88) + 9), y: 14, z: Math.sin(3.88) * (shoreline(3.88) + 9), near: 10, far: 400 },
];

export class Sight {
  // place: one that's drawn already, for a page that has one; otherwise a place of its own, on this canvas.
  constructor(canvas, make, { place, level = "sight" } = {}) {
    this.place = place ?? new Place(canvas, level); this.canvas = canvas; this.make = make; this.took = {};
    this.live = Object.assign(new EventTarget(), { guests: new Map(), ceremonies: new Map(), offers: new Map(), traces: new Map(), now: () => this.now ?? 0 });
    this.guests = new Guests(this.place, this.live, null); this.guests.still = true; this.left = ""; this.opera = new Opera({ place: this.place, live: this.live, guests: this.guests, make });
  }
  // What these eyes had put on the stage and the round boat goes with them. A place is kept from one photograph to the next, and each through somebody's eyes would else hang its own sail over the last one's.
  leave() { this.opera.leave(); this.round?.then(r => { for (const a of r.people.values()) a.p.dispose(); r.people.clear(); }).catch(() => {}); }
  async ready() { await this.place.refine(true); await this.guests.far.soon(); this.place.size(...SIZE, 1); }

  // s: the moment (Photos.moment in src/photos.js), with me: whose eyes, and gaze: {yaw, tilt} how far their head is turned from
  // the way they're going, radians, + to their left and + up. Gives {jpg, seen, spots}.
  async see(s) {
    const t0 = performance.now(), { place, live, guests } = this, [w, h] = s.size ?? SIZE; this.now = s.now; if (place.w !== w || place.h !== h) place.size(w, h, 1);
    live.gate = s.gate; place.cranes.userData.told = s.floor; tellSleeper(place, { guests: new Map(s.guests.map(g => [g.id, g])), gate: s.gate }, s.now); place.begin((s.now / 1000) % 5000, s.now); place.tell(s.now, 0); if (place.lifting) { await place.lifting; place.great?.tell(place.hallNow, s.now, 0.01); } place.look(isAboard(s.guests.find(g => g.id === s.me) ?? {}, s.now) ? "hall" : "lake");
    // Bodies stay from one look to the next; only what's changed about somebody is told.
    for (const id of [...live.guests.keys()]) if (!s.guests.some(g => g.id === id)) { live.guests.delete(id); guests.lose(id); }
    for (const g of s.guests.map(withDance)) { const was = live.guests.get(g.id), other = k => JSON.stringify(was?.[k]) !== JSON.stringify(g[k]); live.guests.set(g.id, g); const b = guests.all.get(g.id); if (b && was) { b.g = g; if (other("build")) { guests.swap(b, standIn(g, guests.age(g, s.now))); b.real = false; } else if (other("wearing")) b.body.set({ wearing: g.wearing }); } }
    live.stove = s.stove ?? []; if (s.guests.some(g => g.carries)) await readyToCarry();
    guests.sync(); live.offers = new Map((s.offers ?? []).map(o => [o.id, o])); guests.tell(s.now, place.seconds, 1);
    const me = guests.all.get(s.me); if (!me) throw new Error("nobody by that id is ashore");
    const ride = me.g.act?.on === "crane" && s.floor?.ride; if (ride && s.now > ride.leaves) { place.borne = { y: me.at.y + 1, gap: opened(ride, s.now) }; place.tell(s.now, 0); place.borne = null; } // the cloud they're told of up there, which is theirs alone (Place.clouded)
    const near = [...guests.all.values()].filter(b => b.pos.distanceTo(me.pos) < 45).sort((a, b) => a.pos.distanceTo(me.pos) - b.pos.distanceTo(me.pos)).slice(0, 14);
    // Whoever's behind them needn't be made yet, but throws a shadow all the same.
    const t1 = performance.now(), front = near.filter(b => b === me || b.pos.distanceTo(me.pos) < 3 || this.facing(b.pos, me.pos, me.heading + (s.gaze?.yaw ?? 0)) < 60 * D);
    if (this.make) for (const b of front) if (!b.real) try { const p = await this.make({ build: b.g.build, wearing: b.g.wearing, age: guests.age(b.g, s.now), name: b.g.id + b.g.name }); guests.swap(b, p); b.real = true; } catch (e) { console.warn("body:", e.message); }
    // The second or so before it, so that cloth, hair and pose have settled.
    const t2 = performance.now(), all = guests.all; guests.all = new Map(front.map(b => [b.g.id, b])); for (let i = 24; i >= 1; i--) guests.tell(s.now - i * 1000 / 30, place.seconds - i / 30, 1 / 30); guests.all = all; guests.tell(s.now, place.seconds, 1 / 30); await guests.carried?.drawn; place.craneIn_(s.now); guests.underfoot();
    // The opera, from anywhere it can be made out. If it can't be had, the rest is still worth seeing.
    this.singers = []; if (this.make && Math.hypot(me.pos.x, me.pos.z) < 60) try { this.singers = await this.opera.still(s.now, this.make); } catch (e) { console.warn("opera:", e.message); }
    const left = JSON.stringify([s.traces, s.sail, s.flying, s.table, s.tellings, s.found, s.grotto, s.marks, s.song, s.flowers, s.bell]); if (left !== this.left) { this.left = left; place.left.keep(s.traces ?? []); /* only what has changed: each of those who look has a few of their own there (src/left.js, nearBy) */ await place.paper((s.traces ?? []).filter(t => t.kind === "sky")); await place.flowering(s.flowers ?? null); place.vines(s.tellings ?? [], true); place.finds(s.found ?? [], s.grotto); place.marks(s.marks ?? []); place.knots(s.bell); place.song(s.song ?? null); if (s.sail !== undefined) place.left.sew(s.sail); if (s.flying !== undefined) place.left.fly(s.flying); if (s.table) place.left.table(s.table); } await place.left.carved.lettered(me.pos); place.left.tell(s.now, place.seconds);
    try { const t3 = performance.now(), view = this.look(me, s.gaze, s.dry), jpg = await this.draw(me, view, s.keep); const t4 = performance.now(); this.depths = depthsOf(place); const out = { view: { yaw: view.yaw, tilt: view.tilt, eye: view.eye.toArray().map(x => Math.round(x * 100) / 100) }, seen: inPicture(this, view.eye, me, near, s), ...this.spots(), size: [w, h] };
    this.took = { place: Math.round(t1 - t0), bodies: Math.round(t2 - t1), settling: Math.round(t3 - t2), drawing: Math.round(t4 - t3), spots: Math.round(performance.now() - t4) };
    return { jpg, ...out, took: this.took }; } finally { me.body.object.visible = true; } // hidden by draw() if it's only a far figure; there again for the next to look, whatever went wrong
  }
  facing(p, from, yaw) { const a = Math.atan2(p.x - from.x, p.z - from.z) - yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); }

  // The camera, put where their eyes are.
  // Under the water they look out from under it, and up, unless they've turned their head some way of their own; or, with dry, they're given what's over it.
  look(me, gaze = {}, dry = false) {
    const c = this.place.camera, yaw = me.heading + (gaze.yaw ?? 0), down = me.how === "swim" && me.at.y < -1.35, sunk = down && !dry && !this.place.apart, tilt = Math.max(-80 * D, Math.min(80 * D, gaze.tilt ?? (sunk ? UNDER : 0))), k = Math.cos(tilt), eye = me.body.headPosition?.() ?? me.pos.clone().add(V(0, 1.55, 0)); if (down) eye.y = sunk ? Math.min(eye.y, -0.5) : Math.max(eye.y, 0.3);
    const to = V(Math.sin(yaw) * k, Math.sin(tilt), Math.cos(yaw) * k); eye.addScaledVector(V(Math.sin(yaw), 0, Math.cos(yaw)), 0.12); c.position.copy(eye); c.fov = FOV; c.near = 0.12; c.updateProjectionMatrix(); c.lookAt(eye.clone().add(to)); this.place.near = 9; c.updateMatrixWorld();
    return { eye, yaw, tilt, turned: gaze.yaw ?? 0 };
  }
  async draw(me, view, keep) {
    // Looking ahead they'd see nothing of themselves but hair; looking down, or back over a shoulder, it's their own sleeves and skirt.
    const o = me.body.object, deep = [], own = me.how !== "swim" /* lying flat, a look back is through one's own collar */ && (view.tilt < -0.3 || Math.abs(view.turned) > 1.2); if (me.body.stand) { o.visible = false; this.guests.far.tell(this.place.camera.position, true); } /* no body of their own could be made: they'd look out from inside a far figure's head */ else if (!own) o.traverse(m => { deep.push([m, m.layers.mask]); m.layers.set(5); }); try { this.place.draw(true, (r, c) => { for (const b of this.guests.all.values()) b.body.nearing?.(r, c); }); } finally { for (const [m, was] of deep) m.layers.mask = was; } if (keep) return null;       // it's taken off the page itself
    return new Promise((ok, no) => this.canvas.toBlob(b => (b ? ok(b) : no(new Error("no picture came"))), "image/jpeg", 0.84));
  }

  // Where every part of the picture is in the world: x, y, z in tenths of a metre for each cell of CELL pixels, a row at a
  // time from the top left; nothing (32767) where there's only sky.
  spots() {
    const { place, depths: { across, down, d } } = this, c = place.camera, n = Math.ceil(place.w / CELL), m = Math.ceil(place.h / CELL), k = CELL / FINE;
    const out = new Int16Array(n * m * 3).fill(32767), p = V(); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = Math.min(across - 1, i * k + (k >> 1)), b = Math.min(down - 1, j * k + (k >> 1)), z = d[((down - 1 - b) * across + a) * 4]; if (!(z < 0.99999)) continue; p.set((a + 0.5) / across * 2 - 1, 1 - (b + 0.5) / down * 2, z * 2 - 1).unproject(c); if (Math.abs(p.x) > 3000 || Math.abs(p.z) > 3000) continue; out.set([p.x * 10, Math.min(3000, p.y * 10), p.z * 10].map(Math.round), (j * n + i) * 3); }
    let s = ""; const b = new Uint8Array(out.buffer); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return { across: n, down: m, spots: btoa(s) };
  }
}
// Everybody and everything in the picture, nearest first, with where: x, y in pixels of it, and how many metres off. The
// picture's own depths say what can be seen, so somebody behind a stair or a tree isn't named as if they were in plain view.
// How far off everything in the picture just drawn is, a cell of FINE pixels at a time: from the drawing's own depths where it has kept
// them, and from a small quick one of the same view for a photograph, which hasn't.
const reading = new WeakMap();
export function depthsOf(place) {
  const r = place.renderer, across = Math.ceil(place.w / FINE), down = Math.ceil(place.h / FINE); let R = reading.get(place);
  if (!R || R.across !== across || R.down !== down) reading.set(place, R = { across, down, sheet: new THREE.WebGLRenderTarget(across, down, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), read: fullScreen("precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; void main() { o = vec4(texture(t, q).r, 0., 0., 1.); }", { t: { value: null } }) });
  let depth = place.hdr.depthTexture; if (!depth) { R.quick ??= new THREE.WebGLRenderTarget(across, down, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(across, down, THREE.UnsignedIntType) }); r.setRenderTarget(R.quick); r.clear(); r.render(place.scene, place.camera); depth = R.quick.depthTexture; }
  R.read.material.uniforms.t.value = depth; r.setRenderTarget(R.sheet); r.render(R.read.scene, flatCamera); const d = new Float32Array(across * down * 4); r.readRenderTargetPixels(R.sheet, 0, 0, across, down, d); r.setRenderTarget(null); return { across, down, d };
}
// Where the look from eye to p, under the water, goes into it; or null when that's too much at a slant or too far off to see in (place/water.js).
const into = ({ place }, eye, p) => { const down = eye.y - p.y, k = eye.y / down, q = V().lerpVectors(eye, p, k); return !(place.apart && place.side === "hall") && k > 0 && k < 1 && down > 0.4 * eye.distanceTo(p) && eye.distanceTo(q) < 10 ? q : null; };
// of: {place, now, depths, singers}; eye: where from; me: whose eyes, if they're anybody's; near: the bodies there might be.
export function inPicture(of, eye, me, near, s) {
  const { place, now } = of, c = place.camera, { w, h } = place, at0 = me?.pos ?? eye, half = Math.tan(c.fov * D / 2), out = [], pixel = p => { const q = p.clone().project(c); return q.z < 1 ? [Math.round((q.x + 1) / 2 * w), Math.round((1 - q.y) / 2 * h)] : null; }, inside = p => p && p[0] > 8 && p[0] < w - 8 && p[1] > 8 && p[1] < h - 8;
  for (const b of near) {
    if (b === me) continue; const own = b.body.headPosition?.(), head = !own ? b.pos.clone().add(V(0, 1.55, 0)) : b.aboard ? place.ofHall(own) : place.ofLake(own), d = eye.distanceTo(head), to = Math.atan2(at0.x - b.pos.x, at0.z - b.pos.z) - b.heading - (b.skew ?? 0), turned = Math.abs(Math.atan2(Math.sin(to), Math.cos(to)));
    // A few points over them from the crown down, and what's nearer than them at each.
    const high = Math.max(0.5, head.y - b.pos.y), side = V(b.pos.z - eye.z, 0, eye.x - b.pos.x).normalize(), deep = dived(b), spots = []; let all = 0, could = 0;
    for (let i = 0; i < 7; i++) for (const k of i ? [0, -0.2, 0.2] : [0, -0.09, 0.09]) { all++; const p = V(head.x + (b.pos.x - head.x) * i / 7, head.y - high * i / 7, head.z + (b.pos.z - head.z) * i / 7).addScaledVector(side, k), q = pixel(p); if (inside(q)) { could++; const to = deep && p.y < 0 ? into(of, eye, p) : p; if (to && clear(of, eye, to, q, 0.45)) spots.push(q); } }
    if (spots.length < (d < 2 ? 1 : 2)) continue; const crown = pixel(head.clone().add(V(0, 0.14, 0))), foot = pixel(b.pos), wide = Math.max(12, 0.3 / d * h / (2 * half));
    out.push({ id: b.g.id, x: spots[0][0], y: spots[0][1], m: r1(d), box: [Math.round(spots[0][0] - wide), Math.max(0, (crown ?? spots[0])[1]), Math.round(spots[0][0] + wide), Math.min(h, foot?.[1] ?? h)], faces: turned < 0.7 ? "you" : turned > 2.2 ? "away" : "aside", ...(spots.length < could * 0.5 && { part: true }) });
  }
  const boat = ferryAt(now), lotus = lotusAt(now), crane = place.cranes?.userData?.tame, carps = place.below && !place.apart ? [["gold", 231], ["red", 148]].map(([col, a]) => ({ what: `a great carp, ${col}, as long as a house, lying quite still under the terrace's rim`, x: Math.cos(a * D) * 18.2, y: -3, z: Math.sin(a * D) * 18.2, near: 1, far: 19, deep: 2.5 })) : [], more = [...carps, { go: "ferry", what: "the awning boat", x: boat.x, y: 1.3, z: boat.z, far: 80 }, { what: "the great lotus, in the air", x: lotus.x, y: lotus.y, z: lotus.z, far: 70 }];
  // The crane, by whichever part of it is in the picture: it comes very near, and then it may be only a head.
  if (crane) for (const y of [1.25, 0.9, 0.55]) { const p = place.ofHall(V(crane.x, crane.y + y, crane.z)), at = pixel(p), d = eye.distanceTo(p); if (d < 35 && inside(at) && clear(of, eye, p, at, 0.5)) { out.push({ what: `the tame crane${crane.how === "dances" ? ", dancing" : ""}${d < 1.6 ? ", right in front of you" : ""}`, x: at[0], y: at[1], m: r1(d) }); break; } }
  const hers = s => (s.go ? ABOARD.has(s.go) : Math.hypot(s.x, s.z) < 16), there = s => (hers(s) || s.what.startsWith("the great lotus") ? place.ofHall(V(s.x, s.y, s.z)) : place.ofLake(V(s.x, s.y, s.z)));       // while the hall's up, on it or off it
  for (let s of [...SIGHTS, ...more]) { if (s.what.endsWith("their eyes shut") && place.gate?.awake > 0.3) s = { ...s, what: s.what.replace("their eyes shut", "with their eyes open, looking down") }; if (s.what === SHUT && supperAt(place.now).on) s = { ...s, what: "a low table under the east stair, laid for supper, and behind it a small square door standing open, with a lamp in it" }; if (s.what === "the moon gate" && place.bloom?.group.visible) s = { ...s, what: "the moon gate, full of flowers made of paper, rose on one side and teal on the other, with a character on each" }; if (s.what.startsWith("the doors") && place.gate?.open > 0.5) s = { ...s, what: `${s.what}, standing open, and full of lamps` }; const p = there(s), d = eye.distanceTo(p); if (d > s.far || d < (s.near ?? (s.go === me?.g.place ? 2.5 : 1.2))) continue; const at = pixel(p); if (inside(at) && clear(of, eye, p, at, Math.min(d * 0.5, s.deep ?? 1.6))) out.push({ ...(s.go && { go: s.go }), what: s.what, x: at[0], y: at[1], m: r1(d) }); }
  const chorus = []; for (const a of (of.singers ?? [])) { const p = (a.head ?? a.pos.clone().add(V(0, 1.5, 0))), at = pixel(p); if (inside(at) && clear(of, eye, p, at, 0.6)) (a.name ? out : chorus).push({ what: `${a.name}, ${a.at ?? "in the opera"}${a.sings ? ", singing" : ""}`, x: at[0], y: at[1], m: r1(eye.distanceTo(p)) }); }
  if (chorus.length) out.push({ ...chorus.sort((a, b) => a.m - b.m)[0], what: `${chorus.length > 1 ? `${chorus.length} of the lakeside, the nearest` : "one of the lakeside"}, in the opera` });
  // What guests have left: the squares in the awning, from beside it; and the nearest lanterns, carvings and flowers. `by` is whose, for the lake to name.
  const F = place.pavilion?.cloth, some = []; if (F && place.within("frame") && Math.hypot(F.x - eye.x, F.z - eye.z) < 6) for (const q of s.sail?.squares ?? []) { const p = V(F.x + ((q.r + 0.5) / s.sail.rows - 0.5) * F.w, F.y, F.z + (0.5 - (q.c + 0.5) / s.sail.cols) * F.d); some.push({ p, left: "square", by: q.by }); }
  for (const t of s.traces ?? []) if (t.kind === "sky") { const p = place.papers?.where(t); if (p) some.push({ p: p.add(V(0, 0.4, 0)), left: "sky", by: t.by }); }
  for (const t of s.traces ?? []) { const g = place.left.items.get(t.id); if (g) some.push({ p: place[g.parent === place.left.aboard ? "ofHall" : "ofLake"](g.position.clone()).add(V(0, t.kind === "flowers" ? 0.1 : t.kind === "carving" ? g.userData.hung ? 0 : 0.05 : 0.45, 0)), left: t.kind, by: t.by }); }
  // What's on the ledges in the grotto, each by its id, for look at=.
  if (Math.hypot(eye.x - GROTTO.x, eye.z - GROTTO.z) < 6 && place.grotto) { const on = (s.found ?? []).map(x => { const p = place.grotto.at(x.ledge), at = p && pixel(p); return at && inside(at) && clear(of, eye, p, at, 0.4) && { found: x.id, form: x.look.as ?? x.look.form, slip: !!x.out, n: x.n, x: at[0], y: at[1], m: r1(eye.distanceTo(p)) }; }).filter(Boolean); out.push(...on); }
  const kept = some.map(x => ({ ...x, d: eye.distanceTo(x.p), at: pixel(x.p) })).filter(x => x.d < { square: 7, lantern: 45, sky: 60 }[x.left] || x.d < 12).filter(x => inside(x.at) && clear(of, eye, x.p, x.at, 0.4)).sort((a, b) => (b.by === me?.g.id) - (a.by === me?.g.id) || a.d - b.d).slice(0, 4);
  for (const x of kept) out.push({ left: x.left, by: x.by, x: x.at[0], y: x.at[1], m: r1(x.d) });
  return out.sort((a, b) => a.m - b.m);
}
// Whether nothing's nearer than p, by more than so many metres, at the pixel it falls on.
function clear({ place, depths }, eye, p, [x, y], by) {
  const { across, down, d } = depths, z = d[((down - 1 - Math.min(down - 1, y / FINE | 0)) * across + Math.min(across - 1, x / FINE | 0)) * 4], q = p.clone().project(place.camera); if (!(z < 0.99999)) return true;
  return V(q.x, q.y, z * 2 - 1).unproject(place.camera).distanceTo(eye) > eye.distanceTo(p) - by;
}

export { floorAt, PLACES };
