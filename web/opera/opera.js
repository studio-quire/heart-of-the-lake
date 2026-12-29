// 百家衣 on the page: the singers' bodies, the sail, the sound, the captions, and where to look. When everything happens
// comes from shared/opera.js and the scene's own times; what everyone does, from staging.js. Nothing here keeps any state that
// matters, so somebody who arrives in the middle of a line sees and hears the middle of the line.
import * as THREE from "three";
import { operaAt, SCENES, WHO } from "/shared/opera.js";
import { floorAt } from "/place/floor.js";
import { frameFor, clearBetween } from "/world/camera.js";
import { lotusAt } from "/shared/shore.js";
import { STAGING, E } from "./staging.js";
import { Sail, Oar, Lamp, Basin, Child, Boat } from "./props.js";

const REACH = 95, MAKE = 60, AHEAD = 45_000;                   // how far the words carry (m); how near to make bodies; how long before to get ready (ms)
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const small = matchMedia("(pointer: coarse)").matches;

// Where a path [[s, x, z, facing]...] has got to, walking no faster than somebody would and easing at each end.
function along(go, s) {
  let i = 0; while (i + 1 < go.length && go[i + 1][0] <= s) i++; const a = go[i], b = go[i + 1]; if (!b || s <= a[0]) return { x: a[1], z: a[2], facing: a[3], speed: 0 };
  const T = Math.max(0.01, b[0] - a[0]), k = clamp((s - a[0]) / T), e = k * k * (3 - 2 * k), far = Math.hypot(b[1] - a[1], b[2] - a[2]), v = (far / T) * 6 * k * (1 - k), dir = Math.atan2(b[1] - a[1], b[2] - a[2]);
  const turn = (p, q, u) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * u; let facing;
  if (far < 0.25 || far / T < 0.16) facing = turn(a[3], b[3], e);                       // drifting, as a boat does: she faces where she's told
  else { const inn = clamp((s - a[0]) / 0.7), out = clamp((b[0] - s) / 0.7); facing = turn(turn(a[3], dir, inn), b[3], 1 - out); }
  return { x: a[1] + (b[1] - a[1]) * e, z: a[2] + (b[2] - a[2]) * e, facing, speed: v };
}
// What a face does with a feeling, over which the mouth sings.
const HEART = { calm: { smile: 0.08, inner: 0.1, brows: 0, lids: 0.95, wet: 0 }, glad: { smile: 0.42, inner: 0.05, brows: 0.3, lids: 0.92 }, dry: { smile: 0.14, inner: 0, brows: -0.2, lids: 0.82 }, tender: { smile: 0.16, inner: 0.5, brows: 0.1, lids: 0.78 }, sad: { smile: -0.45, inner: 0.95, brows: 0.3, lids: 0.74, wet: 0.7 }, cold: { smile: -0.45, inner: 0.1, brows: -0.8, lids: 0.86 }, afraid: { smile: -0.35, inner: 0.9, brows: 1.4, lids: 1 }, lost: { smile: -0.15, inner: 0.6, brows: 0.7, lids: 0.95 } };
const step = (list, s) => { let i = -1; while (i + 1 < list.length && list[i + 1][0] <= s) i++; return i; };
const ramp = (pts, s) => { if (s <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (s < pts[i][0]) { const k = (s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k; } return pts.at(-1)[1]; };

// The house seats: from the terrace, on whichever side the great lotus isn't hanging.
const house = now => ({ from: V(9.6, 3.1, lotusAt(now).here ? 3.2 : -3.2), at: V(-1.6, 1.75, 0), fov: 39, drift: 0.7 });

/** One scene, ready to be shown at any second of itself. */
class Scene {
  constructor(opera, scene, score, began) {
    this.opera = opera; this.scene = scene; this.score = score; this.began = began; this.all = score.seconds; this.people = new Map(); this.line = -1;
    const L = score.lines, at = i => L[Math.min(i, L.length - 1)].at, end = i => at(i) + L[Math.min(i, L.length - 1)].ms / 1000, R = score.rounds ?? [], dance = R.length ? [R[0][0], R.at(-1)[1]] : [0, 0], beat = score.beat, steps = R.flatMap(([a, b]) => [[a, "steps", { beat }], [b, "clap"]]);   // the words' own steps, and clapping while the players have it
    this.plan = STAGING[scene.n]({ at, end, all: this.all, beat, dance, steps }); this.rounds = R; this.beat = beat;
  }
  secs(now) { return (now - this.began) / 1000; }

  dress(make) { return (this.making ??= this.dressed(make)); }
  async dressed(make) {                                          // the bodies, one after another so nothing stalls
    for (const [name, c] of Object.entries(this.plan.cast)) { if (this.gone) return; try { const p = await make({ build: c.body, wearing: c.wearing, age: c.age, name: `opera ${this.scene.n} ${name}` }); if (this.gone) return p.dispose(); p.object.visible = false; this.opera.place.scene.add(p.object); this.people.set(name, { ...c, name, p, pos: V(0, 0, 0), i: -2 }); this.mouth(name); } catch (e) { console.warn("opera: no body for", name, e?.message ?? e); } }
  }
  // The mouth follows the voice: how loud it is, twenty times a second, and only in this singer's own lines.
  mouth(name) {
    const a = this.people.get(name), tracks = [...(a.sings ?? []), ...(a.far ?? [])].filter(k => this.score.mouths[k]).map(k => this.score.mouths[k]), mine = a.line ? a.line.map(i => this.score.lines[i]).filter(Boolean).map(l => [l.at - 0.2, l.at + l.ms / 1000 + 0.3]) : null;
    const feels = this.plan.cast[name].feels; if (feels) a.heart = s => { const i = Math.max(0, step(feels, s)), p = HEART[feels[i][1]], q = HEART[feels[Math.max(0, i - 1)][1]], k = clamp((s - feels[i][0]) / 1.6), out = {}; for (const n in HEART.calm) out[n] = (q[n] ?? 0) + ((p[n] ?? 0) - (q[n] ?? 0)) * k; return out; };
    a.p.expression = t => {
      const s = this.now, k = s * 20, i = Math.floor(k); if (mine && !mine.some(([p, q]) => s > p && s < q)) return a.heart ? { much: 0.75, face: a.heart(s) } : null; let o = 0; for (const m of tracks) { const p = +(m[i] ?? 0), q = +(m[i + 1] ?? 0); o = Math.max(o, p + (q - p) * (k - i)); }
      const f = a.heart?.(s) ?? HEART.calm; return o < 0.3 && !a.heart ? null : { much: a.heart ? 0.85 : clamp(o / 2), face: { ...f, round: o < 0.3 ? 0 : clamp(((+(this.score.lips?.[i] ?? 0)) * (1 - k + i) + (+(this.score.lips?.[i + 1] ?? 0)) * (k - i)) / 9), open: o < 0.3 ? 0.02 : 0.12 + 0.072 * o, brows: (f.brows ?? 0) + 0.12 * o } };
    };
  }
  tell(now, dt) {
    const s = this.now = this.secs(now), y0 = floorAt(0, 0);
    for (const a of this.people.values()) {
      const here = !a.here || (s >= a.here[0] && s < a.here[1]), p = a.p; p.object.visible = here && s > -4; if (!p.object.visible) continue;
      const w = along(a.go, s), y = floorAt(w.x, w.z, y0 + 0.5); a.pos.set(w.x, y, w.z); a.heading = w.facing; a.speed = w.speed;
      const i = Math.max(0, step(a.do, s)); let [from, act, more = {}] = a.do[i]; if (["stand", "listen", "talk"].includes(act) && w.speed > 0.25) act = w.speed > 2.4 ? "run" : "walk"; else if (["walk", "run"].includes(act) && w.speed < 0.08) act = "stand";
      const partner = more.hold ? this.people.get(more.hold)?.p : null, key = i + act + !!partner;
      if (a.key !== key) { a.key = key; const { hold, ...rest } = more, next = a.do[i + 1]?.[0] ?? this.all; p.play(act, { ...rest, with: partner ? [partner] : [], elapsed: s - from, seconds: ["gift", "offer", "embrace", "vow", "hands", "wave"].includes(act) ? next - from : null }); }
      try { p.update(now / 1000, { position: a.pos, heading: w.facing, speed: w.speed, every: this.opera.guests.often(a.pos), where: ahead => { const q = along(a.go, s + ahead); return { x: q.x, y: floorAt(q.x, q.z, y0 + 0.5), z: q.z, facing: q.facing }; }, floor: (x, z) => floorAt(x, z, y0 + 0.5) }); } catch (e) { if (!a.broke) console.warn("opera: a body stumbled:", act, e?.stack ?? e); a.broke = true; }
      if (p.oar) { a.oar ??= new Oar(this.opera.place); a.oar.tell(p.oar); } else if (a.oar) a.oar.hide();
    }
    this.furnish(now, s, dt);
  }
  furnish(now, s, dt) {
    const P = this.plan, O = this.opera, props = P.props ?? {}; let n = P.sail; for (const [t, k] of P.grows ?? []) if (s >= t) n = k; else break; if (P.grows && s < P.grows[0][0]) n = P.from ?? P.sail;
    O.sail.tell(n, !!P.torn, now / 1000);
    if (props.lamp) { this.lamp ??= new Lamp(O.place, props.lamp[0], floorAt(props.lamp[0], props.lamp[1]), props.lamp[1]); this.lamp.tell(ramp(props.lamp[2], s), now / 1000); }
    if (props.basin) this.basin ??= new Basin(O.place, props.basin[0], floorAt(...props.basin), props.basin[1]);
    if (props.boat) { this.boat ??= new Boat(O.place); this.boat.tell(props.boat, s, now / 1000); }
    if (props.child) { const who = this.people.get(props.child); if (who) { this.child ??= new Child(O.place); const at = this.plan.cast[props.child].do.find(d => d[1] === "sing")?.[0] ?? 0; this.child.tell(who.p, s > at); } }
  }
  end() { this.gone = true; for (const a of this.people.values()) { a.oar?.end(); a.p.dispose(); } for (const k of ["lamp", "basin", "boat", "child"]) this[k]?.end(); this.people.clear(); }

  seen() { return [...this.people.values()].filter(a => a.p.object.visible).map(a => a.pos.clone()); }
  together() { return { ...frameFor(this.seen(), { fov: 42, far: 1.05, prefer: E, height: 2.1 }), drift: 0.6 }; }
  // Where to stand to see `who`: near enough for a face, or for two, and never through a post.
  shot(now) {
    const s = this.secs(now), i = Math.max(0, step(this.plan.shots, s)), [, how, ...who] = this.plan.shots[i]; if (this.shown === i) return null; this.shown = i;
    const people = who.map(n => this.people.get(n)).filter(a => a?.p.object.visible).map(a => a.pos.clone()), everyone = this.seen();
    const wide = house(now);
    if (how === "wide" || !people.length && how !== "all") return wide;
    if (how === "all") return everyone.length ? this.together() : wide;
    if (how === "pair" && people.length > 1) { const f = frameFor(people, { fov: 34, far: 1.15, prefer: E, height: 1.45 }); return { ...f, drift: 0.3 }; }
    const a = this.people.get(who[0]), low = a.do[Math.max(0, step(a.do, s))][2]?.low || ["sew", "aboard", "kneel", "sit"].includes(a.do[Math.max(0, step(a.do, s))][1]), h = low ? 0.98 : 1.42, close = how === "close", far = close ? 2.3 : 4.2, at = a.pos.clone().add(V(0, close ? h : h - 0.28, 0)); let best = null;
    for (const t of [0.45, -0.45, 0.15, -0.15, 0.8, -0.8, 1.2, -1.2]) { const g = a.heading + t, from = V(at.x + Math.sin(g) * far, at.y + (low ? -0.22 : close ? 0.06 : 0.25), at.z + Math.cos(g) * far), score = clearBetween(at, from) * 6 + Math.cos(g - E) * 1.2 - Math.abs(t) * 0.4 - (everyone.some(q => q.distanceTo(a.pos) > 0.3 && Math.hypot(q.x - from.x, q.z - from.z) < 0.9) ? 4 : 0); if (!best || score > best.score) best = { score, from }; }
    return { from: best.from, at, fov: close ? 30 : 36, drift: close ? 0.12 : 0.3 };
  }
}

export class Opera {
  constructor({ place, live, guests, camera, sound, ui, make }) { Object.assign(this, { place, live, guests, camera, sound, ui, make }); this.sail = new Sail(place); this.buffers = new Map(); this.watching = false; if (camera) camera.play = now => this.glimpse(now); /* the lake's eyes for guests (world/sight.js) have none */ }

  state(now = this.live.now()) {
    const o = operaAt(now), brief = (x, at) => x && { n: x.n, zh: x.zh, title: x.title, at }, s = o.playing ? (now - o.began) / 1000 : 0, D = o.scene?.dance ?? [];
    return { playing: o.playing, scene: brief(o.scene, o.began), began: o.began ?? null, ends: o.ends ?? null, next: o.next ? brief(o.next.scene, o.next.at) : null, dance: D.length ? s < D[1] : false, watching: this.watching };
  }
  watch() { this.watching = true; this.fresh = true; if (this.on) this.on.shown = null; }
  /** What a passer-by is shown of it: all who are in it, since a face alone says nothing to somebody who doesn't know there's a play. */
  glimpse(now) { const on = this.on; if (!on || this.camera.guests.past || on.seen().length < 2) return null; return { ...on.together(), play: true, there: () => (this.on === on ? on.seen() : []) }; }
  leave() { if (!this.watching) return; this.watching = false; this.camera.still = false; this.camera.watch(); }
  join() { return this.live.do({ join: "opera" }); }
  unjoin() { return this.live.do({ act: "stand" }); }

  /** What a guest who has joined is doing: they're one of the lakeside. For web/world/guests.js. */
  part(g, now) {
    const S = this.on; if (!S) return null; const s = S.secs(now), t0 = x => S.began + x * 1000;
    for (const [a, b] of S.rounds) if (s >= a - 0.2 && s < b) return { name: "steps", beat: S.beat, since: t0(a), until: t0(b) }; else if (s >= b && s < S.rounds.at(-1)[0]) return { name: "clap", since: t0(b), until: null };
    const L = S.score.lines; if (S.scene.n === 1 && s > L[14].at && s < L[17].at) return { name: "offer", since: t0(L[14].at), until: t0(L[17].at) };
    if (S.scene.n === 12 && s > L[7].at && s < L[10].at) return { name: "offer", since: t0(L[7].at), until: t0(L[10].at) };
    if (S.scene.n === 12 && s > L[20].at) return { name: "wave", far: true, since: t0(L[20].at), until: null };
    return { name: "listen", since: S.began, until: null };
  }

  tell(now, dt) {
    const o = operaAt(now), soon = o.playing ? { scene: o.scene, began: o.began } : o.next && o.next.at - now < AHEAD ? { scene: o.next.scene, began: o.next.at } : null, eye = this.place.camera.position, d = Math.hypot(eye.x, eye.z);
    if (this.on && soon?.began !== this.on.began) this.close();
    if (!this.on && soon && !this.fetching) { this.fetching = fetch(`/opera/scenes/${String(soon.scene.n).padStart(2, "0")}.json`).then(r => { if (!r.ok) throw new Error(`scene ${soon.scene.n} isn't here (${r.status})`); return r.json(); }).then(score => { this.on = new Scene(this, soon.scene, score, soon.began); this.fetching = null; }).catch(e => { console.warn("opera:", e.message); setTimeout(() => { this.fetching = null; }, 120_000); }); }
    // Between scenes the sail stands as the last one left it.
    if (!this.on) { const c = SCENES.length ? this.resting(now) : 0; this.sail.tell(c, false, now / 1000); if (this.watching && this.camera.mode === "watch" && this.fresh) { this.fresh = false; this.camera.cut(house(now)); this.camera.still = true; } return; }
    const S = this.on, make = this.make ?? this.guests.make; if (make && d < MAKE && !(this.guests.footing && globalThis.lake?.round?.bodies) /* on a phone, not while another show's are whole */) S.dress(make); const t0 = performance.now(); S.tell(now, dt); this.guests.took(performance.now() - t0);
    const s = S.secs(now); this.listen(S, now, s, d); this.words(S, s, d); if (this.watching) this.look(now);
  }
  /** Everything on the stage as it is at one moment, for a picture: whoever's there, once they're made and have come to rest. */
  async still(now, make) {
    const o = operaAt(now); if (this.on && this.on.began !== o.began) this.close(); if (!o.playing) { this.sail.tell(SCENES.length ? this.resting(now) : 0, false, now / 1000); return []; }
    if (!this.on) { const r = await fetch(`/opera/scenes/${String(o.scene.n).padStart(2, "0")}.json`); if (!r.ok) throw new Error(`scene ${o.scene.n} isn't here (${r.status})`); this.on = new Scene(this, o.scene, await r.json(), o.began); }
    const S = this.on; await S.dress(make); for (let i = 30; i >= 0; i--) S.tell(now - i * 1000 / 30, 1 / 30);
    const s = S.secs(now), line = S.score.lines.findLast(l => l.at <= s && s < l.at + l.ms / 1000 + 0.5), NAMES = { du: "A-Du", old: "Old A-Du", qing: "A-Qing", man: "Xiaoman" }, singing = WHO[line?.who]?.en;
    return [...S.people.values()].filter(a => a.p.object.visible).map(a => ({ name: NAMES[a.name], sings: singing === (NAMES[a.name] ?? "The lakeside") || singing === "Old A-Du" && NAMES[a.name] === "A-Du", pos: a.pos, head: a.p.headPosition?.() }));
  }
  resting(now) { const o = operaAt(now), i = SCENES.findIndex(x => x.id === o.next?.scene.id), last = SCENES[(i - 1 + SCENES.length) % SCENES.length]; return { 1: 1, 2: 1, 3: 4, 4: 7, 5: 9, 6: 9, 7: 9, 8: 11, 9: 15, 10: 15, 11: 15, 12: 1 }[last.n]; }

  // Each voice from where its singer stands; the players from beside the stage. One line for everything on a phone.
  listen(S, now, s, d) {
    if (this.sound?.state !== "on" || !this.sound.stage || S.sounding || s > S.all - 1 || d > REACH + 30 || s < -30) return; S.sounding = true;
    const n = String(S.scene.n).padStart(2, "0"), stage = this.sound.stage, url = f => `/opera/sound/${n}-${f}.mp3`, stems = small ? ["all-in-one"] : S.score.stems;
    const singer = f => [...S.people.values()].find(a => a.sings?.includes(f) || a.far?.includes(f)), y = floorAt(0, 0), where = f => f === "players" ? [-2.4, y + 0.8, -3.9] : f === "all-in-one" ? [0, y + 1.4, 0] : f === "far" ? [26, y + 2, -10] : f === "chorus" || f === "all" ? [-1.2, y + 1.4, 0.4] : () => { const a = singer(f); return a?.p.object.visible ? [a.pos.x, a.pos.y + 1.45, a.pos.z] : [0.5, y + 1.4, 0]; };
    Promise.all(stems.map(async f => ({ buffer: await stage.load(url(f)), place: where(f), gain: 1 }))).then(parts => { if (S.gone || this.sound.state !== "on") { S.sounding = false; return; } S.playing = stage.play(parts, { at: S.began, gain: 1.25 }); }).catch(e => { console.warn("opera's sound:", e.message); });
  }
  // Somebody being asked something, or in a ceremony of their own, or out on the terrace dancing, or gone across to the sleeper, has the lake to themselves: the opera stands back until it's done.
  elsewhere() {
    const me = this.live.me, ui = this.ui; if (!me) return false; if (ui?.asks?.size || ui?.asking || this.live.guests.get(me)?.act?.ring !== undefined) return true;
    if (["sleeper", "balcony", "arbour"].includes(this.live.guests.get(me)?.place)) return true;                                        // across the water, where it's quiet
    for (const c of this.live.ceremonies.values()) if (c.state === "under way" && c.people?.includes(me)) return true; return false;
  }
  words(S, s, d) {
    const away = this.elsewhere(); if (S.playing && away !== S.soft) { S.soft = away; S.playing.soften?.(away ? 0.16 : 1, away ? 1.2 : 3); }
    if (away) { if (S.line !== -1) { S.line = -1; this.ui?.caption?.(null); } return; }
    const L = S.score.lines, i = L.findLastIndex(l => l.at <= s + 0.05); if (S.playing && this.sound.state !== "on") { S.playing.stop?.(0.5); S.playing = null; S.sounding = false; }
    if (i === S.line) return; S.line = i; const l = L[i]; if (!l || d > REACH || s > l.at + l.ms / 1000 + 1) return;
    const w = WHO[l.who] ?? {}, both = [w.zh, w.en].filter(Boolean).join(" "), next = L[i + 1]?.at ?? S.all; this.ui?.caption?.({ who: both || null, zh: l.zh, en: l.en, ms: Math.max(1500, Math.min((next - l.at) * 1000 - 60, l.ms + 1600)), sung: true, seen: () => this.near() && !this.ui?.settling && !(this.ui?.flies && !this.ui.atPlay) || this.watching || this.pictured() });
  }
  // Ashore, and by the stage or in the hall round it, whichever way they're looking. From further off its words would come up under the picture from nobody one can see: there it's sung, and heard, and Watch is a press away.
  near() { const m = this.guests.mine; return !!m && Math.hypot(m.x, m.z) < 18 && !(this.place.apart && this.place.side !== "hall"); }
  // Whether any of the players is in the picture. To somebody who has only just come ashore (ui.settling), or who only looks, a line from a play they can't see seemed to be said by whoever they were shown; to a screen reader it's told all the same (captions.js).
  pictured() {
    const { place } = this, c = place.camera; if (!this.on || place.apart && place.side !== "hall") return false;
    return this.on.seen().some(p => { p.y += 1.3; const at = p.clone().project(c); return at.z < 1 && p.distanceTo(c.position) < 45 /* and near enough to be seen singing */ && Math.abs(at.x) < 0.95 && Math.abs(at.y) < 0.95 && clearBetween(p, c.position) === 1; });
  }
  look(now) { const c = this.camera; if (c.mode !== "watch") { this.watching = false; c.still = false; return; } const v = this.on.shot(now); if (v) { c.cut(v); c.still = true; } }
  /** Off the place for good, sail and all, where the place is kept and this isn't. */
  leave() { if (this.on) this.close(); this.sail.end(); }
  close() { const S = this.on; this.on = null; S.playing?.stop?.(2.5); S.end(); if (this.watching) this.fresh = true; }
}
