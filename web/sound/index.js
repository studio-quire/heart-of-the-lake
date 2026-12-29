// The sound of the lake. main.js makes one of these and calls tell every frame. Nothing sounds until the person has touched
// the page (browsers insist, and it's polite); then the lake comes up slowly out of nothing. A person who turned it off last
// time isn't given it again until they ask.
import { Desk } from "./desk.js";
import { Surroundings } from "./place.js"; import { SupperSound } from "./supper.js";
import { People } from "./people.js";
import { Music } from "./music.js";
import { Flight } from "./flight.js";
import { Vines } from "./arbour.js";
import { Calls } from "./calls.js"; import * as own from "./own.js";

const FIRST = ["lake", "feet", "water", "air"], THEN = ["hands", "leaves", "creatures", "notes"];
export class Sound extends EventTarget {
  constructor(place, guests, live) {
    super(); Object.assign(this, { place, guests, live, on: false }); try { this.wish = localStorage.getItem("lake.sound") !== "off"; } catch { this.wish = true; }
    const touched = () => { this.start(); const c = this.desk?.c; if (this.on && c.state !== "running") c.resume?.()?.catch?.(() => {}); if (!this.wish || this.on && c.state === "running") for (const k of KINDS) removeEventListener(k, touched, true); } /* begun again by itself and straight back ashore, the page has a context before anybody has touched it: it said "on", and was silent till it was turned off and on */, KINDS = ["pointerup", "touchend", "keydown", "click"]; for (const k of KINDS) addEventListener(k, touched, { capture: true, passive: true });
    this.calls = new Calls(this); document.addEventListener("visibilitychange", () => this.on && (document.hidden ? this.hush() : this.rise(0.6)));
  }
  // The music's own loudness and everything else's, 0 to 1, for whoever would rather have less of one: {music, rest}, kept on this device.
  get own() { if (!this.owned) { try { this.owned = JSON.parse(localStorage.getItem("lake.levels")) ?? {}; } catch { this.owned = {}; } } return this.owned; }
  level(kind, v) { this.owned = { ...this.own, [kind]: v }; try { localStorage.setItem("lake.levels", JSON.stringify(this.owned)); } catch { /* for this visit, then */ } this.desk?.hear(this.owned); }
  // "waiting" for the first touch, "on" or "off": for whatever shows it. A "change" event says when.
  get state() { return this.on ? "on" : this.wish && !this.desk ? "waiting" : "off"; }
  changed() { this.dispatchEvent(new Event("change")); }
  toggle() { this.wish = !(this.on || this.state === "waiting"); try { localStorage.setItem("lake.sound", this.wish ? "on" : "off"); } catch { /* a private window */ } this.wish ? this.start() : this.stop(); if (!this.on) this.changed(); return this.on; }
  start() {
    if (this.on || !this.wish) return; this.on = true; const first = !this.desk;
    if (first) { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch { /* fine */ } this.open(new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" /* nobody plays it like an instrument, and a longer buffer rides out a busy PC */ }), matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900); }
    if (first) this.desk.c.addEventListener?.("error", () => this.again());
    this.rise(first ? 1.7 : 0.6); this.changed();
  }
  // The device has gone (headphones pulled out, a driver begun again): the browser stops the sound and doesn't begin it again by itself. Asked again, less and less often, till it runs.
  again(wait = 1) {
    clearTimeout(this.asking); this.asking = setTimeout(async () => { const c = this.desk.c; if (!this.on || document.hidden || c.state === "running" || c.state === "closed") return; /* turned on again, or looked at again, rise() asks */ await Promise.race([c.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 1500))]); if (c.state !== "running") this.again(Math.min(30, wait * 2)); }, wait * 1000);
  }
  stop() { if (!this.on) return; this.on = false; this.hush(); this.changed(); }
  rise(slow) { clearTimeout(this.resting); this.desk.c.resume?.()?.catch?.(() => {}); this.desk.out.gain.setTargetAtTime(1, this.desk.c.currentTime + 0.05, slow); }
  hush() { const c = this.desk.c; this.desk.out.gain.setTargetAtTime(0, c.currentTime, 0.18); this.resting = setTimeout(() => c.suspend?.(), 1100); }
  // Everything that makes sound, on a context: the page's own, or one that only writes a file.
  async open(context, phone) {
    const d = (this.desk = new Desk(context, { phone })); if (!this.writing) d.hear(this.own); this.around = new Surroundings(d, this.place); this.supper = new SupperSound(d); this.flight = new Flight(d, this.place); this.people = new People(d, this.guests, this.live); this.music = new Music(d, { live: this.home ?? this.live, guests: this.guests, place: this.place }); this.music.live = this.live; /* the first touch may come while they're looking at a year that's gone (world/then.js): who comes, and what's kept, is still heard of from the lake */ this.music.addEventListener("line", e => this.dispatchEvent(new CustomEvent("line", { detail: e.detail })));
    this.vines = new Vines(d, this.place, this.music); this.stage = this.music.stageDeck(); (this.home ?? this.live)?.addEventListener?.("arrive", e => queueMicrotask(() => this.arrival(e.detail?.guest ?? e.detail?.g ?? e.detail)) /* once whoever else hears of it has */); await d.index(); if (phone && !this.writing) for (const n of [...FIRST, ...THEN]) await d.file(n).promise; /* one at a time: it's touched as somebody steps in, when a phone has most to do */ else { await Promise.all(FIRST.map(n => d.file(n).promise)); await Promise.all(THEN.map(n => d.file(n).promise)); }
    d.file("play-qin"); /* for whoever speaks to you (calls.js) */
  }
  /** Something told to whoever may be behind another page. The lake's stopped there, and stays so: this alone is heard. ring(to): makes it, on that bus, and gives whether it has. file: what it needs loaded. Not on a phone, where in a pocket it would be the telephone's. */
  async aside(ring, file) {
    const d = this.desk; if (!this.on || !d?.bank || document.hidden && d.phone) return false; if (file && !d.file(file).ready) await Promise.race([d.file(file).promise, new Promise(ok => setTimeout(ok, 8000))]);
    const hidden = document.hidden; if (hidden && d.phone) return false; if (hidden) { clearTimeout(this.resting); await Promise.race([d.c.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 1500))]); }
    const done = this.on && d.c.state === "running" && ring(hidden ? d.alone : d.near); if (hidden) this.resting = setTimeout(() => document.hidden && d.c.suspend?.(), 6000); return !!done;
  }
  /** One of their own people has come (web/ui/comers.js): that one's sound, and not the stone as well. */
  comes(g) { this.rolled = g.id; setTimeout(() => (this.rolled = null), 500); return this.aside(to => own.ring(this, g, to), own.FILE); }
  // Someone has come: one stone chime, from where they are. One of their own people has a sound of theirs (web/ui/comers.js).
  arrival(g) { if (document.hidden) return; /* the clock's stopped there, and it would sound as they came back */ const d = this.desk, n = d.bank?.notes?.stone; if (!n || !g?.path || g.id === this.live.me || this.rolled === g.id || !(d.c.currentTime > (this.chimed ?? -9) + 4)) return; this.chimed = d.c.currentTime; const [x, z, , y = 1] = g.path[0]; d.cut("notes", ...n[0], { to: d.at({ x, y: 1.6, z }, { near: 8, hall: 0.2, hills: 0.4, once: 5 }).in, gain: 0.10 }); }
  // Going under the water, or coming up out of it: the one stroke that takes them through. (Water running off them afterwards is a cartoon's glug.)
  through(under) {
    const d = this.desk; if (under === !!d.sunk) return; d.sink(under); const e = d.ear; d.one("feet", "stroke", { to: d.at({ x: e.x + Math.random() - 0.5, y: 0, z: e.z + Math.random() - 0.5 }, { near: 2, hills: under ? 0 : 0.03, once: 4, ...(under && { to: d.alone, muffled: 0.8 }) /* the last thing heard with ears that have air in them */ }).in, gain: under ? 0.6 : 0.75, rate: under ? 0.8 : 0.9 });
  }
  tell(now) {
    if (!this.desk || !this.on || !this.desk.bank || !["running", "suspended"].includes(this.desk.c.state) || (this.desk.c.state === "suspended" && !this.writing)) return; const d = this.desk, m = this.place.camera.matrixWorld.elements, S = this.place.state; if (!S) return;
    // Hidden or muted, the sound's clock stops and the lake's doesn't. By the wall's clock, not the lake's: in a year that's gone (world/then.js) that one stands still or runs back.
    if (!this.writing) { const behind = performance.now() / 1000 - d.c.currentTime; this.behind ??= behind; if (Math.abs(behind - this.behind) > 0.5) { this.behind = behind; this.music.rejoin(now, (this.home ?? this.live).now()); } }
    this.through(!!this.place.below); d.listen({ x: m[12], y: m[13], z: m[14] }, { x: -m[8], y: -m[9], z: -m[10] }, { x: m[4], y: m[5], z: m[6] }); this.people.tell(now, S, d.ear);
    if (d.c.currentTime - (this.last ?? -1) < 0.06) return; this.last = d.c.currentTime; this.around.tell(now, S, this.place.eye.value.y ? this.place.eye.value : d.ear, this.place.seconds ?? now / 1000); if (this.live.supper !== false) this.supper.tell(now, this.place.eye.value.y ? this.place.eye.value : d.ear); this.flight.tell(now); this.music.tell(now, S, this.song); this.vines.tell(); if (this.song && !this.songs) { this.songs = { tell() {} }; import("/sound/" + "songs.js").then(m => (this.songs = new m.SongSound(d))).catch(e => { this.songs = null; console.warn("the songs:", e.message); }); } this.songs?.tell(this.song, now); d.sweep();   // sixteen times a second is plenty for weather
  }
}
