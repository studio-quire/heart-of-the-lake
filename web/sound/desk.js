// The desk: one audio context, its loudness, its rooms, and what's been loaded. Everything heard goes through here.
//   near / music / stage   where sounds are sent: things and people, the lake's own music, the opera
//   at(pos, {...})         a place in the world to play from: nearer is louder and brighter, and rooms answer
const OPEN = 21000; // Hz: nothing taken off
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), BANK = new URL("./bank/", import.meta.url).href;

const half = () => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000); } catch { return null; } };
// Where things are, and how bright, reckoned once every 128 samples (a few ms) and not for each sample. The ear moves in every frame, and then every place there is works out its angle and
// distance 48,000 times a second. All of a panner's own have to be so, which way it faces too: one left as it was, and Chrome does the whole of it for each sample as before.
const PLACED = ["positionX", "positionY", "positionZ", "forwardX", "forwardY", "forwardZ", "upX", "upY", "upZ", "orientationX", "orientationY", "orientationZ"], coarse = (o, keys) => { for (const k of keys) try { if (o[k]) o[k].automationRate = "k-rate"; } catch { /* only the one rate here */ } return o; };
const RISE = Float32Array.from({ length: 33 }, (_, i) => Math.sin(i / 32 * Math.PI / 2)), FALL = RISE.slice().reverse();
export class Desk {
  constructor(context, { phone = false } = {}) {
    const c = (this.c = context); this.phone = phone; this.own = {}; this.ear = { x: 0, y: 1.6, z: 0 }; this.files = new Map(); this.places = new Set(); coarse(c.listener, PLACED);
    this.out = c.createGain(); this.out.gain.value = 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25; const level = c.createGain(); level.gain.value = 1.35; this.lid = [0, 1].map(() => { const f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.55; f.frequency.value = OPEN; return coarse(f, ["frequency", "Q"]); }); this.out.connect(this.lid[0]).connect(this.lid[1]).connect(lim).connect(level).connect(c.destination);   // a compressor quietly adds back about what this takes off
    this.alone = c.createGain(); this.alone.hall = this.alone.hills = c.createGain(); this.alone.connect(lim); this.alone.to = () => this.alone.gain.setTargetAtTime(this.own.rest ?? 1, c.currentTime, 0.15); /* past `out`, for what's heard while the lake itself isn't (calls.js): the rooms are the lake's, so they don't answer */
    // Two rooms: the hall, wood and tile, open on the lake side; and the mountains, which answer late and softly.
    this.hall = this.room(this.shape(phone ? 0.7 : 0.95, { dark: 3800, gap: 0.004, first: 9 }), 0.9); this.hills = this.room(this.shape(phone ? 1.8 : 3.2, { dark: 1500, gap: 0.24, first: 5, spread: 0.5 }), 0.8);
    // A bus carries its own share of both rooms, so turning it down turns its echoes down too.
    const bus = (g, kind = "rest") => { const [b, hall, hills] = [this.out, this.hall, this.hills].map(to => { const n = c.createGain(); n.gain.value = g; n.connect(to); return n; }); b.hall = hall; b.hills = hills; let at = 1; b.kind = kind; b.to = (v = at, k = 1) => { at = v; for (const n of [b, hall, hills]) n.gain.setTargetAtTime(g * v * (this.own[kind] ?? 1), c.currentTime, k); }; return b; };
    this.air = bus(1); this.wild = bus(1); this.near = bus(1); this.music = bus(0.12, "music"); this.stage = bus(0.09, "music"); this.songs = bus(1, "music");
  }
  /** How loud somebody would rather have the music, or everything else: 1 is as it is (web/ui/sounds.js). */
  hear(own) { this.own = own; for (const b of [this.air, this.wild, this.near, this.music, this.stage, this.songs, this.alone]) b.to(undefined, 0.15); }
  /** Under the water everything there is becomes a murmur, at one moment: a drum's left, and no words. And all of it's back the moment their head is out. */
  sink(on) { if (on === !!this.sunk) return; this.sunk = on; const t = this.c.currentTime; for (const f of this.lid) { f.frequency.cancelScheduledValues(t); f.frequency.setTargetAtTime(on ? 270 : OPEN, t, on ? 0.045 : 0.09); } }
  room(buffer, g) { const c = this.c, i = c.createGain(), v = c.createConvolver(), o = c.createGain(); v.normalize = false; v.buffer = buffer; o.gain.value = g; i.connect(v).connect(o).connect(this.out); return i; }
  // An echo made of noise that dies and dulls, after a few separate early answers.
  shape(seconds, { dark, gap, first, spread = 0.03 }) {
    const c = this.c, n = Math.floor((seconds + gap) * c.sampleRate), b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k), g0 = Math.floor(gap * c.sampleRate); let lp = 0, e = 0;
      for (let i = g0; i < n; i++) { const t = (i - g0) / c.sampleRate / seconds, w = 1 - Math.exp(-6.283 * dark * (1 - 0.7 * t) / c.sampleRate); lp += (Math.random() * 2 - 1 - lp) * w; d[i] = lp * Math.exp(-6.9 * t) * Math.min(1, (i - g0) / (spread * c.sampleRate)); e += d[i] * d[i]; }
      const s = 0.8 / Math.sqrt(e); for (let i = g0; i < n; i++) d[i] *= s;
      for (let i = 0; i < first; i++) d[g0 + Math.floor(Math.random() * spread * c.sampleRate)] += (Math.random() < 0.5 ? -1 : 1) * 0.16;
    }
    return b;
  }

  // ---- what's loaded ----
  async index() {
    for (let wait = 2; !this.bank; wait = Math.min(60, wait * 2)) try { const r = await fetch(BANK + "bank.json"); if (!r.ok) throw new Error(r.status); this.bank = await r.json(); } catch (e) { console.warn("sound: its list", e.message); await new Promise(ok => setTimeout(ok, wait * 1000)); }
    return this.bank;
  }
  // A file's sound and where its tick is: time in it is counted from the tick.
  file(name) {
    let f = this.files.get(name); if (f) return f; f = { ready: false }; this.files.set(name, f);
    f.promise = fetch(BANK + name + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => this.decode(b)).then(b => {
      const d = b.getChannelData(0), n = Math.floor(0.16 * b.sampleRate); let best = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[best])) best = i;
      Object.assign(f, { buffer: b, zero: best / b.sampleRate, ready: true }); return f;
    }).catch(e => { console.warn("sound:", name, e.message); setTimeout(() => this.files.delete(name), 30000); });
    return f;
  }
  // Decoded, a sound is four bytes for every sample of it, however small its file: at a phone's own rate the lake's would come to 260 MB in an evening. There it's kept at half.
  decode(b) { const c = this.phone ? (this.half ??= half() ?? this.c) : this.c; return new Promise((ok, no) => c.decodeAudioData(b, ok, no)); }
  forget(name) { this.files.delete(name); }

  // ---- places ----
  listen(p, f, u) {
    const L = this.c.listener, t = this.c.currentTime; Object.assign(this.ear, p);
    if (L.positionX) for (const [k, v] of [["positionX", p.x], ["positionY", p.y], ["positionZ", p.z], ["forwardX", f.x], ["forwardY", f.y], ["forwardZ", f.z], ["upX", u.x], ["upY", u.y], ["upZ", u.z]]) L[k].setTargetAtTime(v, t, 0.04);
    else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  // near: how far off it's at its own loudness. fall: how fast it goes after that. hall, hills: how much each room hears of it.
  // muffled 0..1: something in the way. to: which bus. Close it when done, or give once: then it closes when what's cut into it is over, or after that many seconds if nothing was.
  at(pos, { near = 2.5, fall = 1.1, hall = 0, hills = 0.05, muffled = 0, to = this.near, once = 0, plain = this.phone } = {}) {
    const c = this.c, i = c.createGain(), lp = coarse(c.createBiquadFilter(), ["frequency"]), P = coarse(c.createPanner(), PLACED); lp.type = "lowpass"; lp.Q.value = 0.3; P.panningModel = plain ? "equalpower" : "HRTF"; P.distanceModel = "inverse"; P.refDistance = near; P.rolloffFactor = fall; i.connect(lp).connect(P).connect(to);
    const send = (room, g) => { const s = c.createGain(); s.gain.value = g; lp.connect(s).connect(room); return s; }, place = { in: i, pos: { ...pos }, hall: send(to.hall, 0), hills: send(to.hills, 0) };
    place.move = (p, how = {}, soft = 0.05) => {
      Object.assign(place.pos, p); if (how.muffled !== undefined) muffled = how.muffled; if (how.hall !== undefined) hall = how.hall; if (how.hills !== undefined) hills = how.hills;
      const t = c.currentTime, d = Math.hypot(p.x - this.ear.x, p.y - this.ear.y, p.z - this.ear.z), g = near / (near + fall * Math.max(0, d - near)), set = (a, v) => (soft ? a.setTargetAtTime(v, t, soft) : a.setValueAtTime(v, t));
      if (P.positionX) { set(P.positionX, p.x); set(P.positionY, p.y); set(P.positionZ, p.z); } else P.setPosition(p.x, p.y, p.z);
      set(lp.frequency, clamp(19000 * Math.exp(-d / 60) * (1 - 0.94 * muffled), 420, 19000)); set(place.hall.gain, hall * Math.sqrt(g)); set(place.hills.gain, hills * Math.pow(g, 0.35)); place.far = d; place.level = g;   // rooms fall off slower than the thing itself
    };
    place.close = (after = 0) => { const end = () => { this.places.delete(place); for (const n of [i, lp, P, place.hall, place.hills]) n.disconnect(); }; if (after) { place.over = c.currentTime + after; this.places.add(place); } else end(); };
    place.move(pos, {}, 0); if (once) { i.place = place; place.held = 0; place.close(once); } return place;
  }
  sweep() { const t = this.c.currentTime; for (const p of [...this.places]) if (p.over < t && !p.held) p.close(); }

  // ---- playing ----
  // Part of a file, into a node, at a time on the context's clock. Gives {stop, gain, rate} or null if it isn't loaded.
  cut(name, start, length, { to, when = 0, gain = 1, rate = 1, fade = 0.02, from = 0, swell = 0 } = {}) {
    const f = this.file(name); if (!f.ready) return null; const c = this.c, s = c.createBufferSource(), g = c.createGain(), t = Math.max(c.currentTime, when), left = (length - from) / rate; if (left <= 0) return null; s.buffer = f.buffer; s.playbackRate.value = rate;
    g.gain.setValueAtTime(from || swell ? 0 : gain, t); if (from || swell) g.gain.linearRampToValueAtTime(gain, t + (swell || 0.6)); s.connect(g).connect(to); s.start(t, f.zero + start + from, length - from + 0.02); const at = to.place; if (at) at.held++; s.onended = () => { s.disconnect(); g.disconnect(); if (at && !--at.held) at.close(0.1); };
    return { ends: t + left, rate: s.playbackRate, stop: (soft = fade) => { const n = c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, soft / 3); try { s.stop(n + soft * 1.6); } catch { /* it has already */ } } };
  }
  // One of a set of short sounds, never the same twice running.
  one(sheet, name, { pick, ...how } = {}) {
    const all = this.bank?.sheets?.[sheet]?.[name]; if (!all) return null; this.last ??= {}; let i = pick !== undefined ? Math.floor(pick * all.length) % all.length : Math.floor(Math.random() * all.length); if (pick === undefined && all.length > 1 && i === this.last[name]) i = (i + 1) % all.length; this.last[name] = i;
    return this.cut(sheet, ...all[i], { rate: 0.94 + Math.random() * 0.12, ...how });
  }
  // A bed that never ends and never comes round: a stretch of a loop, from anywhere in it, melting after some seconds into another
  // stretch from somewhere else, on each side by itself. (Played straight round, twice, half a turn apart, a 14 s loop was a wave every 7 s.)
  bed(name, { to = this.air, wide = 0.85, single = false } = {}) {
    const c = this.c, g = c.createGain(), lp = coarse(c.createBiquadFilter(), ["frequency"]); lp.type = "lowpass"; lp.frequency.value = 20000; lp.Q.value = 0.2; g.gain.value = 0; lp.connect(g).connect(to); const bed = { level: 0, gain: g.gain, tone: lp.frequency, live: false, name }, MELT = 1.8;
    const stretch = side => {
      const t = c.currentTime, s = c.createBufferSource(), e = c.createGain(), [from, long] = this.bank.loops[name], f = this.file(name); s.buffer = f.buffer; s.loop = true; s.loopStart = f.zero + from; s.loopEnd = s.loopStart + long; s.playbackRate.value = 0.95 + Math.random() * 0.1;
      e.gain.value = 0; e.gain.setValueCurveAtTime(RISE, t, side.now ? MELT : 0.05); s.connect(e).connect(side.to); s.start(t, s.loopStart + Math.random() * long); s.onended = () => { s.disconnect(); e.disconnect(); };
      const was = side.now; if (was) { was.e.gain.setValueCurveAtTime(FALL, t, MELT); was.s.stop(t + MELT + 0.05); } side.now = { s, e }; side.next = t + MELT + 3 + Math.random() * 8;
    };
    bed.to = (v, k = 0.8) => {
      bed.level = v; g.gain.setTargetAtTime(v, c.currentTime, k); if (v < 0.0008) { if (bed.live && !(bed.quiet > 0)) bed.quiet = c.currentTime + 12; if (bed.live && c.currentTime > bed.quiet) { bed.live.forEach(o => { o.now.s.stop(); o.to.disconnect(); }); bed.live = false; } return; } bed.quiet = 0; if (bed.live) { for (const o of bed.live) if (c.currentTime > o.next) stretch(o); return; }
      const at = this.bank?.loops?.[name], f = at && this.file(name); if (!f?.ready) return; bed.live = (single ? [0] : [-wide, wide]).map(pan => { const to = !single && c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (to.pan) to.pan.value = pan; to.connect(lp); const o = { to }; stretch(o); return o; });
    };
    return bed;
  }
}
export { clamp };
