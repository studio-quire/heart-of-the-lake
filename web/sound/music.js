// The lake's music, on the lake's clock, so everyone hears the same bar at the same moment and whoever comes late comes in
// where it is. Ceremonies; dancing; the lanterns being lit; the turn of a century; and a stage for the opera to use.
import { lampsAt, strokes, lastTurn, STROKES, TEMPLE } from "/shared/heard.js";
import { SONGS } from "/shared/songs.js";
import { clock, CENTURY } from "/shared/clock.js";
import * as Opera from "/shared/opera.js";
import { place as placeOf, GOODBYE } from "/shared/shore.js";
import { score } from "./rites.js"; import { danceFloor } from "/shared/dance.js";
import { clamp } from "./desk.js"; import { sungHere } from "/shared/songstage.js";

const AHEAD = 350, PAVILION = { x: -6.5, y: 2.2, z: 0 };
export class Music extends EventTarget {
  constructor(desk, { live, guests, place }) { super(); this.d = desk; this.live = live; this.guests = guests; this.place = place; this.rites = new Map(); this.stages = new Set(); this.duck = 1; live?.addEventListener?.("kept", e => this.kept(e.detail)); }
  get lengths() { return Object.fromEntries(Object.entries(this.d.bank?.music ?? {}).map(([k, v]) => [k, v[1]])); }
  when(t, now) { return this.d.c.currentTime + Math.max(0, (t - now) / 1000); }

  // ---- playing ----
  // A few players side by side, about a point: close by they're spread out, far off they're one sound over the water.
  band(at, { near = 7, fall = 0.9, hall = 0.10, hills = 0.10, apart = 1.7, gain = 1, to = this.d.music } = {}) {
    const c = this.d.c, split = c.createChannelSplitter(2), in_ = c.createGain(), sides = [-1, 1].map(() => this.d.at(at, { near, fall, hall, hills, to })); in_.gain.value = gain; in_.channelCount = 2; in_.channelCountMode = "explicit"; in_.connect(split); sides.forEach((s, i) => split.connect(s.in, i));
    const band = { in: in_, sides, level: 1, gain: in_.gain, move: p => { const e = this.d.ear, dx = p.x - e.x, dz = p.z - e.z, l = Math.hypot(dx, dz) || 1, w = Math.min(apart, l * 0.6); sides.forEach((s, i) => { const k = i ? 1 : -1; s.move({ x: p.x - dz / l * w * k, y: p.y, z: p.z + dx / l * w * k }, {}, 0.12); }); band.level = sides[0].level; band.pos = p; }, close: () => { sides.forEach(s => s.close()); split.disconnect(); in_.disconnect(); } }; band.move(at); return band;
  }
  piece(name, band, t, now, gain = 1) { const m = this.d.bank?.music?.[name]; if (!m) return "gone"; const f = this.d.file(name); if (!f.ready) return null; const late = Math.max(0, now - t) / 1000; if (late > m[1] - 1) return "gone"; const p = this.d.cut(name, m[0], m[1], { to: band.in, when: this.when(t, now), from: late < 0.06 ? 0 : late, gain, swell: late < 0.06 ? 4 : 0 });     // it comes up out of the lake; begun at its full voice, it was a hand on the shoulder
    if (p) { p.name = name; p.t = t; p.until = t + m[1] * 1000; p.band = band; if (SONGS[name]) this.singing = p; } return p; }
  // One plucked string. A word that rises, dips or falls in the saying bends the way the left hand would.
  pluck(to, midi, v, when, long = 3, rises = 0) {
    const d = this.d, all = d.bank?.notes?.zheng, z = d.bank?.zheng; if (!all) return; let i = 0; z.forEach((m, k) => { if (Math.abs(m - midi) < Math.abs(z[i] - midi)) i = k; }); const r = 2 ** ((midi - z[i]) / 12), c = d.c, lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400 + 11000 * v; lp.connect(to); const s = d.cut("notes", ...all[i], { to: lp, when, gain: v * 0.68, rate: r }); if (!s) return; setTimeout(() => lp.disconnect(), (when - c.currentTime + 6) * 1000);
    const T = when, a = s.rate, bend = (t, st) => a.linearRampToValueAtTime(r * 2 ** (st / 12), T + t); if (rises === 2) { a.setValueAtTime(r * 2 ** (-2 / 12), T); bend(0.05, -2); bend(0.21, 0); } if (rises === 3) { a.setValueAtTime(r, T); bend(0.10, 0); bend(0.22, -0.9); bend(0.42, 0); } if (rises === 4) { a.setValueAtTime(r * 2 ** (1.4 / 12), T); bend(0.14, 0); }
  }
  hit(to, what, v, when, midi) { const d = this.d, n = d.bank?.notes; if (!n) return; if (midi === undefined) return d.cut("notes", ...n[what][0], { to, when, gain: v }); const base = midi < 58 ? [n.bell[0], 50] : [n.bell[1], 62]; d.cut("notes", ...base[0], { to, when, gain: v, rate: 2 ** ((midi - base[1]) / 12) }); }

  // ---- each frame ----
  // song: what's being played at the song stage, if they can hear it (web/ui/songs.js).
  tell(now, S, song) {
    const d = this.d; this.now = now; this.song = song ?? (now >= this.song?.until ? this.song : null); /* over, and not stopped: the next may be about to begin */ if (!d.bank) return; const e = d.ear; let loud = 0;
    // Ceremonies.
    for (const c of this.live?.ceremonies?.values?.() ?? []) { let r = this.rites.get(c.id); if (c.state === "broken off") { if (r) this.drop(r); this.rites.delete(c.id); continue; } if (r || !c.steps?.length || now > c.steps[0].t + 240000) continue; const all = this.live.guests; r = { c, i: 0, cues: score(c, id => all.get(id)?.wearing, this.lengths), playing: [] }; r.band = this.band(this.middle(c), c.kind === "farewell" ? { near: 5, hills: 0.2, hall: 0 } : {}); r.ends = Math.max(...r.cues.map(q => q.t)) + 12000; this.rites.set(c.id, r); for (const q of r.cues) if (q.kind === "piece") d.file(q.name); }
    for (const [id, r] of this.rites) {
      const at = this.middle(r.c); if (r.c.kind !== "farewell" || !r.playing.length) r.band.move(at); else r.band.move(this.lantern(r, now));
      this.run(r, now);
      if (now > (r.c.steps[0]?.t ?? 0) && now < r.ends) loud = Math.max(loud, r.band.level); if (now > r.ends + 8000) { this.drop(r); for (const q of r.cues) if (q.kind === "piece" && ![...this.rites.values()].some(x => x !== r && x.cues.some(y => y.name === q.name))) d.forget(q.name); this.rites.set(id, { ...r, band: { move() {}, level: 0 }, cues: [], i: 0, playing: [] }); if (now > r.ends + 300000) this.rites.delete(id); }
    }
    // The opera has the evening to itself.
    const opera = Opera.operaAt?.(now)?.playing || [...this.stages].some(s => !s.over); 
    if (!(this.looked > now - 2000)) { this.looked = now; this.lit = lampsAt(now); }
    this.once("lamps", this.lit, now, opera || loud > 0.4 ? null : "lamps-" + clock(this.lit ?? now).season, () => this.band(PAVILION, { near: 9, hall: 0.2, hills: 0.14, gain: 0.7 }));
    // The turn.
    const turn = lastTurn(now), next = turn + CENTURY; if (next - now < 90000) { d.file("century"); this.struck ??= 0; for (const t of this.place?.steady ? [] : strokes(now)) if (t > this.struck && t < now + AHEAD) { this.struck = t; if (t > now - 1500) { const n = STROKES - Math.round((next - t) / 6000), b = d.at({ x: TEMPLE[0] * 0.25, y: 12, z: TEMPLE[2] * 0.25 }, { near: 30, hall: 0, hills: 0.8, to: d.music, once: 14 }); this.hit(b.in, "bell", 0.5 + 0.045 * n, this.when(t, now), 50); } } }
    const before = (SONGS.century.before ?? 0) * 1000, begun = next - now < before + AHEAD ? next - before : turn - before; this.once("century", begun, now, "century", () => this.band(PAVILION, { near: 24, fall: 0.6, hall: 0.14, hills: 0.18, apart: 3.5, gain: 1.15 }));
    // While there's singing in the hall, the opera's or the century's own song, it's all there is to hear of music round it, for whoever's dancing too
    const sung = (opera || now < this.century?.p?.until) && Math.hypot(e.x - PAVILION.x, e.z - PAVILION.z) < 32;
    this.dancing(now, e, sung || opera && this.live?.guests?.get(this.live.me)?.act?.ring === undefined); for (const k of ["lamps", "century"]) if (this[k]?.p) loud = Math.max(loud, 0.8 * this[k].band.level);
    for (const s of this.stages) { s.tell(); if (s.level > 0) loud = Math.max(loud, s.level); }
    // Music near you, and the lake draws back, hardly: it's quiet as it is, and with it gone the gaps in a song were holes.
    const mine = d.own.music ?? 1; /* nothing gives way to what isn't heard */ loud *= mine; const stage = mine * Math.max(0, ...[...this.stages].map(s => s.level)), air = 1 - 0.12 * clamp(loud) - 0.08 * clamp(stage), other = 1 - 0.75 * clamp(stage); if (Math.abs(air - this.duck) > 0.01) { this.duck = air; d.air.to(air, air > 0.95 ? 3.5 : 1.2); d.wild.to(1 - 0.8 * clamp(Math.max(loud, stage)), 1.5); } if (Math.abs(other - (this.yield ?? 1)) > 0.01) { this.yield = other; d.music.to(other, 0.8); }
    this.captions(now);
  }
  // After a time away: whatever's playing is left, and joined again where it has got to. present: the lake's own time, when now is a year that's gone.
  rejoin(now, present = now) {
    const at = t => (Math.abs(now - t) <= Math.abs(present - t) ? now : present), again = (p, band) => { p.stop(0.05); const q = this.piece(p.name, band, p.t, at(p.t)); return q && q !== "gone" ? q : null; };
    for (const r of this.rites.values()) r.playing = r.playing.map(p => again(p, r.band) ?? p);
    for (const k of ["lamps", "century"]) { const w = this[k]; if (!w?.p) continue; const p = again(w.p, w.band); if (p) w.p = p; else { w.band.close(); this.d.forget(w.name); this[k] = { t: w.t }; } }
    if (this.dance) { this.dance.s.stop(); this.dance.band.close(); this.dance = null; }
    for (const s of this.stages) s.rejoin(at(s.at));
  }
  // Whatever of a ceremony's music is due.
  run(r, now) {
    if (!r.hand) { r.hand = this.d.c.createGain(); r.hand.gain.value = 0.4; r.hand.connect(r.band.in); }     // one string or one bell comes out of nothing, so it's less than half what a whole band would be
    while (r.i < r.cues.length && r.cues[r.i].t < now + AHEAD) {
      const q = r.cues[r.i], w = this.when(q.t, now); if (q.kind === "piece") { const p = this.piece(q.name, r.band, q.t, now); if (p === null) break; if (p !== "gone") r.playing.push(p); } else if (q.t > now - 250) { if (q.kind === "note") this.pluck(r.hand, q.midi, q.v, w, q.long, q.rises); if (q.kind === "ring") this.hit(r.hand, "bell", q.v, w, q.midi); if (q.kind === "hit") this.hit(r.hand, q.what, q.v, w); } r.i++;
    }
  }
  // Something that happens once at a moment t and is over: joined part way if that's when you came.
  once(k, t, now, name, band) { const was = this[k]; if (was?.p && now > was.p.until + 3000) { was.band.close(); this.d.forget(was.name); this[k] = { t: was.t }; } if (was?.p) return was.band.move(was.band.pos); if (!name || !t || was?.t === t || now < t - AHEAD || now - t > (this.lengths[name] ?? 0) * 1000 - 4000) return; const b = (was?.waiting ?? band()), p = this.piece(name, b, t, now); if (p === null) { this[k] = { ...was, waiting: b }; return; } this[k] = { t, p: p === "gone" ? null : p, band: b, name }; }
  drop(r) { r.playing.forEach(p => p.stop?.(1.5)); setTimeout(() => r.band.close?.(), 2500); r.playing = []; }
  middle(c) { const p = (c.people ?? []).map(id => this.guests?.all.get(id)?.pos).filter(Boolean); if (p.length) return { x: p.reduce((a, q) => a + q.x, 0) / p.length, y: p[0].y + 1.3, z: p.reduce((a, q) => a + q.z, 0) / p.length }; const w = placeOf(c.place) ?? PAVILION; return { x: w.x, y: (w.y ?? 0.8) + 1.3, z: w.z }; }
  // The tune of a farewell goes out with its lantern.
  lantern(r, now) { const t = [...(this.live?.traces?.values?.() ?? [])].filter(x => x.kind === "lantern" && r.c.people.includes(x.by) && x.t >= r.c.at).pop(), o = t && this.place?.left?.items?.get?.(t.id), g = o?.group ?? o?.object ?? o, s = (now - r.playing[0].t) / 1000; if (g?.position?.x) return { x: g.position.x, y: 0.4, z: g.position.z }; return { x: GOODBYE.x - 1.5 - Math.max(0, s - 6) * 0.45, y: 0.6, z: GOODBYE.z + Math.sin(s * 0.06) * 3 }; }
  kept(k) { if (this.d.c.state !== "running" && !this.d.c.startRendering) return; /* muted or hidden, or every ceremony meanwhile rings at once when it comes back */ const b = this.d.at(this.middle([...(this.live?.ceremonies?.values?.() ?? [])].find(c => c.page === k?.id || c.title === k?.title) ?? {}), { near: 7, hall: 0.2, hills: 0.4, to: this.d.music, once: 14 }), T = this.d.c.currentTime + 0.3; b.in.gain.value = 0.55; if (k?.kind === "farewell") return this.hit(b.in, "bell", 0.26, T, 62); [86, 83, 81, 78, 74].forEach((m, i) => this.hit(b.in, "bell", 0.18, T + i * 0.17, m)); this.hit(b.in, "bell", 0.42, T + 1.05, 62); }

  /** Whether there's a ceremony going on close by, whose music is its own: the tune of a dance begun anywhere but on the two floors waits. */
  beside(now, e) { for (const c of this.live?.ceremonies?.values?.() ?? []) if (c.state === "under way") { const p = this.middle(c); if (Math.hypot(p.x - e.x, p.z - e.z) < 16) return true; } return false; }
  // Whoever is dancing has music, from where they are: the nearest of them. The tune goes by the lake's clock, as their steps do (web/people/moves/dances.js): beat 0 is when now / 1000 % 41.6 is 0.
  dancing(now, e, quiet) {
    let best = null, near = 60; const hush = this.beside(now, e); if (sungHere(this.song, now, e)) quiet = true; /* the feet keep the dance's beat all the same */ for (const b of this.guests?.all.values() ?? []) { const a = b.g.act; if (a?.name !== "dance" || hush && (a.alone || danceFloor(a.at)?.here) || a.since > now || (a.until && a.until < now + 500) || sungHere(this.song, now, b.pos)) continue; const q = Math.hypot(b.pos.x - e.x, b.pos.z - e.z); if (q < near) { near = q; best = b; } }
    const c = this.d.c, D = this.dance; if (best && !quiet) { const m = this.d.bank.music?.dance, f = m && this.d.file("dance"); if (!f?.ready) return; if (!D) { const s = c.createBufferSource(), band = this.band(best.pos, { near: 6, gain: 0 }), phase = (now / 1000) % m[1]; s.buffer = f.buffer; s.loop = true; s.loopStart = f.zero + m[0]; s.loopEnd = s.loopStart + m[1]; s.connect(band.in); s.start(0, s.loopStart + phase); this.dance = { s, band }; band.gain.setTargetAtTime(0.85, c.currentTime, 0.5); } else { D.band.move({ x: best.pos.x, y: best.pos.y + 1.2, z: best.pos.z }); if (D.ending) { D.ending = 0; D.band.gain.setTargetAtTime(0.85, c.currentTime, 0.4); } } }
    else if (D) { if (!D.ending) { D.ending = now; D.band.gain.setTargetAtTime(0, c.currentTime, 0.8); } else if (now - D.ending > 5000) { D.s.stop(); D.band.close(); this.dance = null; this.d.forget("dance"); } else D.band.move(D.band.pos); }
  }

  // Sung lines, in both languages, for the page to show as they come: "line" {zh, en, seconds, near 0..1, song}, and null after the last.
  captions(now) { const p = this.singing; if (!p) return; const at = (now - p.t) / 1000, song = SONGS[p.name], L = song.lines, i = at > song.sung[1] ? L.length : L.findLastIndex(l => l.at <= at + 0.1); if (i !== p.line) { p.line = i; if (i >= 0) this.dispatchEvent(new CustomEvent("line", { detail: L[i]?.zh ? { ...L[i], near: p.band.level, song: song.title, songZh: song.zh } : null })); } if (i >= L.length) this.singing = null; }

  // ---- the stage ----
  // play([{buffer, place: {x,y,z} | [x,y,z] | () => either, gain}], {at: ms on the lake's clock when its first moment is due, gain}) -> {stop(seconds), level, over}. Whoever comes late comes in where it is.
  stageDeck() {
    const d = this.d, xyz = p => { p = typeof p === "function" ? p() : p; return Array.isArray(p) ? { x: p[0], y: p[1], z: p[2] } : p ?? { x: 0, y: 2, z: 0 }; };
    return { context: d.c, load: async url => d.decode(await (await fetch(url)).arrayBuffer()), play: (parts, { at = this.now, gain = 1 } = {}) => {
      parts = [parts].flat(); let late, T; const begin = (h, now) => { late = Math.max(0, now - at) / 1000; T = d.c.currentTime + Math.max(0, (at - now) / 1000) + 0.05; const s = (h.s = d.c.createBufferSource()); s.buffer = h.p.buffer; s.connect(h.g); if (late < h.p.buffer.duration) s.start(T, late); }, held = parts.map(p => { const w = d.at(xyz(p.place), { near: 8, fall: 0.8, hall: 0.20, hills: 0.24, to: d.stage }), g = d.c.createGain(), h = { p, w, g }; g.gain.value = 0; g.connect(w.in); begin(h, this.now ?? at); { const full = (p.gain ?? 1) * gain; g.gain.setTargetAtTime(late ? full : 0.4 * full, T, late ? 0.3 : 0.004); if (!late) g.gain.setTargetAtTime(full, T + 0.1, 9); }     /* it opens as if from further off, and has come up in a quarter of a minute */ return h; }), long = Math.max(...parts.map(p => p.buffer.duration));
      const it = { at, level: 0, over: false, rejoin: now => { for (const h of held) { try { h.s.stop(); } catch { /* never begun */ } h.s.disconnect(); begin(h, now); h.g.gain.cancelScheduledValues(d.c.currentTime); h.g.gain.setTargetAtTime((h.p.gain ?? 1) * gain * it.k, T, 0.3); } }, tell: () => { if (d.c.currentTime > T + long - late + 1) return it.stop(0.1); it.level = Math.max(...held.map(h => (h.w.move(xyz(h.p.place), {}, 0.1), h.w.level))) * it.k; }, k: 1, soften: (k, over = 1) => { it.k = k; for (const h of held) h.g.gain.setTargetAtTime((h.p.gain ?? 1) * gain * k, d.c.currentTime, over / 3); }, stop: (fade = 1) => { if (it.over) return; it.over = true; it.level = 0; const n = d.c.currentTime; for (const h of held) { h.g.gain.cancelScheduledValues(n); h.g.gain.setTargetAtTime(0, n, fade / 3); try { h.s.stop(n + fade * 1.5); } catch { /* never begun */ } setTimeout(() => h.w.close(), fade * 1500 + 200); } this.stages.delete(it); } }; this.stages.add(it); return it; } };
  }
}
