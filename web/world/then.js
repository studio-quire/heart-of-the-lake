// Going to a year that's gone: the lake as it was, painted on silk, and what was kept of that year happening in it once more. Worked out here
// from the kept page alone (shared/then.js). Whoever's in it isn't here; whoever is here, isn't in it.
import { byNight, guestsThen, riteThen, there } from "/shared/then.js";
import { YEAR } from "/shared/clock.js";
import { Guests } from "./guests.js";
import { tellSleeper } from "./sleeper.js";

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches, BACK = STILL ? 1200 : 6500, BEFORE = 5000, AFTER = 24_000;                 // ms: the years going by; standing there before it begins; and after it's over, how long they're still to be seen
const RUN = STILL ? 0 : 30 * YEAR;                                            // how many of the years between are seen going by: two days and a season
const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

// What Guests, the camera and the sound ask of the line to the lake (live.js), for a time when there's no line.
class Kept extends EventTarget {
  constructor(page) { super(); Object.assign(this, { page, rite: riteThen(page), guests: new Map(), ceremonies: new Map(), offers: new Map(), traces: new Map(), said: [], me: null, t: 0 }); this.ceremonies.set(this.rite.id, this.rite); this.at(page.t - BEFORE); }
  now() { return this.t; }
  at(t) { this.t = t; if (!this.done) for (const g of guestsThen(this.page, t)) { const was = this.guests.get(g.id); was ? (was.act = g.act) : this.guests.set(g.id, g); } this.rite.state = t < this.rite.at ? "gathering" : t < this.rite.ends ? "under way" : "kept"; }
}

export class Then extends EventTarget {
  // here: the present's own {place, live, guests, camera, sound}
  constructor(here) {
    super(); this.here = here; this.on = null;
    // Its music stops with it, and is forgotten, or the same year seen again would be silent.
    this.addEventListener("home", e => { const m = here.sound?.music, id = `then-${e.detail.id}`, r = m?.rites.get(id); if (r) { m.drop(r); m.rites.delete(id); } });
  }
  tell_(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }
  /** Go to a kept page's year. False if there's nobody left on it to see. linked: somebody opened the page on it, and has an opening to read while they're made. */
  async go(id, { linked = false } = {}) {
    const page = typeof id === "object" ? id : await fetch(`/api/kept/${id}`).then(r => (r.ok ? r.json() : null)).catch(() => null); if (!page || !there(page).length) return false;
    const { place, guests, camera, sound } = this.here; if (this.on) this.leave(); place.dissolve(1.6); place.finish.material.uniforms.dark.value = byNight(page) ? 1 : 0; place.cranes.userData.without = true;           // nobody wrote down where the tame one was that year
    const live = new Kept(page), then = new Guests(place, live, guests.make); then.phone = guests.phone; then.footing = guests.footing; then.brisk = true; then.past = true; /* they're who it's about, whether or not they've bodies yet (camera.js, somebody) */
    this.on = { page, live, guests: then, began: performance.now(), phase: "going", linked, from: this.here.live.now(), was: { mode: camera.mode, view: camera.view } };
    camera.guests = then; camera.mode = "watch"; if (sound) { sound.home = this.here.live; sound.guests = then; sound.live = live; for (const k of ["people", "music"]) if (sound[k]) { sound[k].guests = then; sound[k].live = live; } }
    then.tell(live.t, place.seconds, 0.02); camera.now(camera.riteShot({ ...live.rite, steps: [] }, live.t) ?? camera.next(live.t)); this.tell_("going", page); return true;
  }
  /** Where in the window the round of silk is: its middle, from the foot, and half its width and height. On an upright screen the words are above and below it, on a wide one beside. */
  leaf(w = innerWidth, h = innerHeight) {
    if (w > h * 1.15) return [0.5, 0.5, Math.min(0.43, 0.6 * h / w), 0.478];
    const top = 126 / h, foot = 84 / h, tall = Math.min(0.43, 0.64 * w / h, (1 - top - foot) / 2); return [0.5, Math.min(0.515, 1 - top - tall), 0.482, tall];          // below the title and above the way home, frame and all: in Safari's shorter window it lay over both
  }
  /** The moment it is there, for as long after setting out: the years run back to a little before it began, and then go on as they did. */
  moment(ms) { const t0 = this.on.page.t - BEFORE; return ms < BACK ? t0 + RUN * (1 - ease(ms / BACK)) + (ms - BACK) : t0 + (ms - BACK); }
  // Each frame, in place of the present's own. True while we're away.
  tell(dt) {
    const o = this.on; if (!o) return false; const { place, guests, camera, sound } = this.here; if (o.linked && !this.opened(o)) o.began = performance.now(); const ms = performance.now() - o.began, going = ms < BACK, now = this.moment(ms);
    for (const b of guests.all.values()) { if (b.was) guests.drop(b); b.body.object.visible = false; } for (const h of guests.hulls ?? []) h.visible = false;
    const f = place.finish.material.uniforms; f.then.value = ease(ms / 2200); f.leaf.value.set(...this.leaf());
    if (!going && o.phase === "going") { o.phase = "there"; this.tell_("there", o.page); }
    o.guests.make ??= guests.make; o.live.at(going ? o.page.t - BEFORE : now); place.dt = dt; tellSleeper(place, { guests: o.live.guests, gate: this.here.live.gate }, going ? o.live.t : now); place.tell(now, going ? -dt * 14 * Math.sin(Math.PI * ms / BACK) : dt); o.guests.tell(o.live.t, place.seconds, dt); o.guests.bodies(place.camera.position); camera.tell(o.live.t, dt, place.seconds); place.draw(); sound?.tell(o.live.t, dt); this.shown?.({ shown: going ? o.page.t + (o.from - o.page.t) * (1 - ease(ms / BACK)) : o.phase === "over" ? now : o.page.t, t: o.live.t, now: this.here.live.now(), rite: o.live.rite, going });
    if (o.phase === "there" && now > o.live.rite.ends + 5000) { o.phase = "over"; this.tell_("over", o.page); }
    // What came after wasn't kept: then there's only where they stood, seen from the same place, so that their tune goes on to its end there.
    if (o.phase === "over" && !o.live.done && now > o.live.rite.ends + AFTER) { place.dissolve(3); o.live.done = true; o.live.guests.clear(); o.guests.sync(); }
    return true;
  }
  // Nothing moves till the opening has been read and they're all there to be seen; but nobody's kept waiting for long.
  opened(o) { const t = performance.now(); if (t > 3500 && [...o.guests.all.values()].every(b => !b.body.stand) || t > 14_000) { o.linked = false; this.tell_("opened", o.page); return true; } return false; }
  /** Home: everything as it was. */
  leave() {
    const o = this.on; if (!o) return; const { place, live, guests, camera, sound } = this.here; place.dissolve(1.6); this.on = null; place.finish.material.uniforms.then.value = 0; place.cranes.userData.without = false;
    for (const id of [...o.guests.all.keys()]) o.guests.lose(id); o.guests.gone = true; for (const b of guests.all.values()) b.body.object.visible = true; guests.folk(); Guests.sights(guests);
    camera.guests = guests; camera.mode = o.was.mode; camera.now(o.was.view); if (sound) { sound.guests = guests; sound.live = live; for (const k of ["people", "music"]) if (sound[k]) { sound[k].guests = guests; sound[k].live = live; } } this.tell_("home", o.page);
  }
}
