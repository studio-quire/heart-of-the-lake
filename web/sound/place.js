// The place itself: water, wind in the willows, rain that changes under a roof, what lives here, the bells on the eaves,
// flames up close. It all follows the hour, season and weather that everyone shares.
import { Vector3 } from "three";
import { breath, calls, chorus } from "/shared/heard.js"; import { callsAt } from "/shared/riding.js";
import { floorAt, deckAt } from "/place/built.js";
import { shoreAt } from "/place/land.js";
import { storeyAt } from "/place/pavilion/ground.js";
import { FAR_PAVILION, FALL, GROTTO, ferryAt } from "/shared/shore.js";
import { TEAHOUSE_OPEN, roofed } from "/shared/teahouse.js";
import { clamp } from "./desk.js";

const R = (a, b) => a + Math.random() * (b - a), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const LOUD = { oriole: 0.14, cuckoo: 0.10, swallow: 0.10, crane: 0.15, goose: 0.17, owl: 0.15, magpie: 0.12, fish: 0.24, boom: 0.15 };
const NEAR = { oriole: 9, cuckoo: 22, swallow: 6, crane: 11, goose: 18, owl: 18, magpie: 9, fish: 5, boom: 26 };
// Nobody wild sits down at your elbow: if you're nearer than this to where one would call from, it calls from further on, the same way.
// And the air and the leaves between take the edge off it (0 to 1).
const AWAY = { oriole: 28, cuckoo: 70, swallow: 13, crane: 42, goose: 44, owl: 50, magpie: 30, fish: 9, boom: 80 }, AIR = { oriole: 0.45, cuckoo: 0.5, swallow: 0.3, crane: 0.75, goose: 0.86, owl: 0.5, magpie: 0.6 };
const WILLOWS = [[36, 6, 49], [16, 5, 53], [54, 6, 34], [-14, 6, 62]], LOTUS = [[2, 0.2, 27], [-22, 0.2, 5]];

// How much roof is over a point, 0 to 1 (softly, so rain doesn't switch as you cross the edge), and which storey it's on.
const within = p => Math.hypot(p.x - GROTTO.x, p.z - GROTTO.z) < 2.2 && p.y < 5;          // in behind the waterfall
const ROUND = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
export const under = p => ROUND.reduce((a, [x, z]) => a + (storeyAt(p.x + x, p.y, p.z + z) ? 0.2 : 0), 0) || (Math.hypot(p.x - FAR_PAVILION.x, p.z - FAR_PAVILION.z) < 2.7 && p.y < 5 || within(p) || TEAHOUSE_OPEN && roofed(p.x, p.y, p.z) ? 1 : 0);
export const storey = p => (storeyAt(p.x, p.y, p.z) === 2 ? 2 : 1);

const STEPS = [[23.1, "creatures", "bugle", 3, 0.07, 1], [60.1, "creatures", "bugle", 3, 0.055, 1], ...[28.03, 30.43, 32.37, 42.03].map(c => [c, "feet", "boards", 2.2, 0.09, 1.2])];
const P = new Vector3();
export class Surroundings {
  constructor(desk, place) {
    this.d = desk; this.place = place; this.next = {}; this.asked = null; const wide = n => desk.bed(n);
    this.beds = Object.fromEntries(["lake", "waves", "rain-lake", "rain-leaves", "rain-roof", "air", "boughs", "reeds", "cicadas", "crickets"].map(n => [n, wide(n)]));
    const spot = (n, [x, y, z], near) => { const at = desk.at({ x, y, z }, { near, fall: 1, to: desk.air, hills: 0, plain: true }); return Object.assign(desk.bed(n, { to: at.in, single: true }), { at, x, z, home: { x, y, z } }); };
    this.leaves = WILLOWS.map(p => spot("leaves", p, 14)); this.frogs = LOTUS.map(p => spot("frogs", p, 9)); this.fall = spot("fall", [FALL.x + 0.3, FALL.y + 0.8, FALL.z], 2.6);
  }
  // true about once every `mean` seconds, for things that needn't be the same for everyone
  due(k, mean) { const t = this.d.c.currentTime; if (!(mean < 1e4)) { delete this.next[k]; return false; } this.next[k] = Math.min(this.next[k] ?? t + R(0, mean), t + 1.65 * mean); if (t < this.next[k]) return false; this.next[k] = t + mean * R(0.35, 1.65); return true; }

  // e: the ear, where it really is. Sounds are placed where whoever's looking counts them from (Place.look), which on the hall in the air is another matter.
  tell(now, S, e, seconds) {
    const { d, beds: B } = this, w = S.weather, of = p => this.place.ofLake(P.copy(p)), blows = clamp(w.wind.speed / 9 * breath(now)), wind = blows / (1 + 0.7 * blows) /* a gale is felt more than it's heard */, roof = (this.roof = under(d.ear)), shore = shoreAt(e.x, e.z), land = smooth(-26, 6, shore), open = 1 - 0.55 * roof, ice = S.ice ?? 0, snow = S.snow ?? 0, high = smooth(10, 34, e.y);
    // The wind's lulls and swells (shared/heard.js) are seen in the willows too (web/place/light.js). Their quick sway, once in seven
    // seconds for ever, is only just let into the sound: heard, it's a machine.
    const dir = [Math.cos(w.wind.toward), Math.sin(w.wind.toward)], gust = (x, z) => 0.8 + 0.12 * Math.sin(seconds * 0.9 - (x * dir[0] + z * dir[1]) * 0.25), hush = 1 - 0.45 * snow, wet = 1 - 0.85 * ice;
    B.lake.to((0.05 + 0.09 * breath(now) + 0.05 * wind) * (1 - 0.5 * ice) /* it goes on moving under the ice and at its edges: with only wind left, a winter night was a roar */ * (1 - 0.5 * w.rain) * (1 - 0.8 * smooth(2, 22, shore)) * (1 - 0.35 * roof) * (1 - high)); B.waves.to(0.13 * smooth(0.24, 0.60, wind) * wet * smooth(-40, -2, shore) * (1 - 0.8 * smooth(3, 24, shore)) * open * (1 - high));
    B.air.to((0.008 + 0.15 * Math.pow(wind, 1.8) + 0.11 * high) * (1 - 0.6 * roof)); B.air.tone.setTargetAtTime(600 + 1700 * wind, d.c.currentTime, 0.6); B.boughs.to(0.22 * wind * wind * land * (1 - 0.7 * (S.leaf ?? 1)) * open);
    for (const l of this.leaves) { const g = gust(l.x, l.z); l.at.move(of(l.home)); l.to((0.003 + 0.34 * Math.pow(wind, 1.1) * g) * (0.12 + 0.88 * (S.leaf ?? 1)) * hush * open, 0.5); l.tone.setTargetAtTime(1400 + 3200 * wind, d.c.currentTime, 0.4); }
    B.reeds.to(0.2 * wind * (S.dry ?? 0) * smooth(-16, -2, shore) * (1 - smooth(2, 14, shore)) * open);
    const rain = Math.sqrt(clamp(w.rain)) * (0.25 + 0.65 * breath(now + 4e6)); /* it slackens and comes on again, in its own time */ B["rain-lake"].to(0.18 * rain * (1 - land * 0.75) * (1 - 0.72 * roof)); B["rain-leaves"].to(0.17 * rain * land * (1 - 0.8 * roof)); B["rain-roof"].to(0.24 * rain * roof, 0.5); for (const k of ["rain-lake", "rain-leaves"]) B[k].tone.setTargetAtTime(9000 - 6000 * roof, d.c.currentTime, 0.25);
    const c = chorus(now); B.cicadas.to(0.032 * c.cicadas * (0.25 + 0.75 * land) * (1 - 0.3 * roof)); B.crickets.to(0.06 * c.crickets * (0.2 + 0.8 * land)); for (const f of this.frogs) { f.at.move(of(f.home)); f.to(0.045 * c.frogs); }

    // The thin waterfall behind the far pavilion: fuller after rain, thinner when there's ice, and lifted off its pool by the same gusts that sway it.
    { const near = Math.hypot(e.x - this.fall.x, e.z - this.fall.z); this.fall.at.move(of(this.fall.home)); this.fall.to(near < 45 ? 0.19 * (1 + 0.5 * (S.wet ?? 0)) * (1 - 0.55 * ice) * (1 - 0.35 * wind * gust(this.fall.x, this.fall.z)) : 0, 0.6); }
    // And one drip in the grotto, further in than anybody can see, that never quite keeps time.
    if (within(e) && this.due("grotto", 2.6)) d.one("water", "drip", { to: d.at({ x: GROTTO.x + 3.4, y: GROTTO.y + 0.6, z: GROTTO.z + 0.8 }, { near: 1.6, hall: 0.5, once: 3 }).in, gain: R(0.06, 0.10) });
    // Water at whatever stands in it: posts, steps, hulls.
    if (wet > 0.3 && shore < 1.5 && e.y < 9 && this.due("lap", (9 - 4 * wind) * (1 + w.rain))) for (let i = 0; i < 6; i++) {
      const a = R(0, 6.283), r = R(5, 17), p = { x: e.x + Math.cos(a) * r, y: 0, z: e.z + Math.sin(a) * r }; if (deckAt(p.x, p.z) !== null || shoreAt(p.x, p.z) > -0.3) continue; const by = [0.9, -0.9].some(k => deckAt(p.x + k, p.z) !== null || deckAt(p.x, p.z + k) !== null || shoreAt(p.x + k, p.z) > 0); if (!by && i < 5) continue;
      d.one("water", "lap", { to: d.at(p, { near: 2.4, hall: 0.1, hills: 0.06, once: 3 }).in, rate: R(0.72, 1.2), gain: R(0.05, 0.20) * (0.7 + 0.6 * wind) }); break;
    }
    if (w.rain > 0.12 && this.due("drip", 0.5 / (0.3 + w.rain))) { const a = R(0, 6.283), r = R(1, 5), p = { x: d.ear.x + Math.cos(a) * r, y: Math.max(0, floorAt(d.ear.x, d.ear.z)), z: d.ear.z + Math.sin(a) * r }; if (roof > 0.3) d.one("water", "drip", { to: d.at(p, { near: 1.4, hall: 0.12, once: 2 }).in, gain: R(0.02, 0.07) }); }
    // The bells at the corners of the roof: a breath of wind now and then, all of them when it's a wind to fly on.
    const bells = this.place.pavilion?.bells ?? [], stir = w.aloft ? 1 : smooth(0.22, 0.8, blows) * 0.4; if (bells.length && this.due("eaves", stir > 0.01 ? 10 / stir : Infinity)) { const i = Math.floor(R(0, bells.length)), { x, y, z } = this.place.ofHall(P.set(...bells[i])).clone(); this.eaves({ x, y, z }, i, stir); if (Math.random() < 0.45) this.eaves({ x, y, z }, i, stir * 0.6, R(0.14, 0.42)); }
    // The awning boat, for whoever's in it or beside it: its rope at the stage, water along it as it goes, its cloth in a wind. No oar: nobody
    // rows it.
    const f = ferryAt(now), boat = of({ x: f.x, y: 0.3, z: f.z }).clone(), beside = Math.hypot(f.x - e.x, f.z - e.z); if (beside < 13) {
      if (f.at && this.due("rope", 40)) d.one("water", "rope", { to: d.at(boat, { near: 2.2, hall: 0.03, once: 3 }).in, gain: R(0.04, 0.10) }); if (!f.at && this.due("along", 4)) d.one("water", "lap", { to: d.at({ x: boat.x + R(-2, 2), y: 0, z: boat.z + R(-1, 1) }, { near: 2.4, once: 3 }).in, rate: R(0.7, 1.1), gain: R(0.05, 0.12) });
      if (wind > 0.3 && this.due("awning", 45)) d.one("water", "sail", { to: d.at({ ...boat, y: 2 }, { near: 3, once: 3 }).in, gain: 0.10 * wind }); }

    this.crane(); this.called(now);
    // Who calls, and from where: the same moment for everybody.
    const until = now + 400; if (!this.asked || until - this.asked > 5000 || until < this.asked) this.asked = until; for (const k of calls(this.asked, until)) this.call(k, (k.t - now) / 1000, e, hush * (this.place.arbour?.lit ? 0.3 : 1) /* they call as ever, but stand back while somebody's words are being given in the arbour */); this.asked = until;
  }
  // The tame crane in its dance (shared/crane.js; its count is the dance's, 0.65 s each): throws back its head and calls, twice; and comes down
  // on the boards after each leap. Its wings aren't heard: with them, it's a horse, snorting.
  crane() {
    const b = this.place.cranes?.userData?.tame, d = this.d, t = d.c.currentTime; if (b?.how !== "dances" || !(b.c >= 0)) return;
    for (const [count, sheet, name, near, gain, rate] of STEPS) {
      const soon = (count - b.c) * 0.65; if (soon < 0 || soon > 0.3 || t - ((this.danced ??= {})[count] ?? -99) < 9) continue; this.danced[count] = t;
      d.one(sheet, name, { to: d.at(this.place.ofHall(P.set(b.x, b.y + (name === "boards" ? 0 : 1.2), b.z)).clone(), { near, hall: 0.10, hills: name === "bugle" ? 0.15 : 0, once: 4 }).in, when: t + soon, gain, rate });
    }
  }
  // With somebody on its back it calls once, over the cloud, and that's heard from one end of the lake to the other (shared/riding.js): set nearer than it is, for whoever's far under it. Not over anybody's ceremony.
  called(now) {
    const { d } = this, r = this.place.cranes?.userData?.told?.ride, b = this.place.cranes?.userData?.tame, c = r && callsAt(r); if (!c || !b || this.last === c || now < c - 300 || now > c + 400 || [...(globalThis.lake?.live?.ceremonies?.values?.() ?? [])].some(c => c.state === "under way")) return; this.last = c; const at = this.place.ofLake(P.set(b.x, b.y + 1.6, b.z)).clone(), e = d.ear, x = at.x - e.x, y = at.y - e.y, z = at.z - e.z, far = Math.hypot(x, y, z) || 1, k = Math.min(1, 34 / far);
    const below = far > 34; // the far cranes' voice: its own from the dance, sent over the lake, was a ship's horn to both who listened
    d.one("creatures", "crane", { to: d.at({ x: e.x + x * k, y: e.y + y * k, z: e.z + z * k }, { near: below ? 9 : 4, fall: 1, hills: below ? 0.3 : 0.05, muffled: below ? 0.45 : 0, once: 9 }).in, when: d.c.currentTime + Math.max(0, (c - now) / 1000), gain: below ? 0.26 : 0.2, pick: 0.99 });
  }
  eaves(p, i, stir, after = 0) { const d = this.d, n = d.bank?.notes?.chime; if (!n) return; const [m, j] = [[64, 0], [66, 0], [69, 0], [71, 0], [74, 1], [76, 2], [78, 2], [69, 0]][i % 8]; d.cut("notes", ...n[j], { to: d.at(p, { near: 5, fall: 1, hall: 0.06, hills: 0.1, once: 4 }).in, rate: 2 ** ((m - [69, 73, 76][j]) / 12), when: d.c.currentTime + after, gain: R(0.015, 0.055) * (0.5 + 0.7 * stir) }); }
  call(k, inSeconds, e, hush) {
    const d = this.d, when = d.c.currentTime + Math.max(0, inSeconds);
    if (k.who === "bell") { const n = d.bank?.notes?.temple; if (n) d.cut("notes", ...n[0], { to: d.at(this.place.ofLake(P.set(k.at[0] * 0.3, 14, k.at[2] * 0.3)).clone(), { near: 20, hills: 0.3, once: 12 }).in, when, gain: 0.09 }); return; }     // set nearer than it is: across the whole lake the air takes its bronze and leaves a foghorn
    let at = k.at && vec(k.at); if (k.who === "crane") { const c = this.place.cranes?.userData, l = c?.flying && c.lead; at = l ? { x: l.x, y: l.y, z: l.z } : { x: -34, y: 1, z: 30 }; } if (!at) return; const there = at; at = this.place.ofLake(P.copy(at)).clone();
    { const e = d.ear, x = at.x - e.x, y = at.y - e.y, z = at.z - e.z, far = Math.hypot(x, y, z) || 1, out = Math.max(1, AWAY[k.who] / far); at = { x: e.x + x * out, y: e.y + y * out, z: e.z + z * out }; }
    const water = k.who === "fish" || k.who === "boom"; d.one(water ? "water" : "creatures", k.who, { to: d.at(at, { near: NEAR[k.who], fall: 1, hills: water ? 0.05 : 0.10, muffled: AIR[k.who] ?? 0, once: 7, to: d.wild }).in, when, pick: k.pick, rate: 0.97 + 0.06 * k.pick, gain: LOUD[k.who] * hush }); if (k.who === "fish") this.place.water?.ring?.(there.x, there.z, 0.8);
  }
}
const vec = ([x, y, z]) => ({ x, y, z });
