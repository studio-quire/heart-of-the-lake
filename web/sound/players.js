// Guests' songs, sounded in the page from the bank (tools/sound/bank.py players). What's played when, and how, is reckoned from the score in shared/playing.js. (Claude Opus 5.6.)
import { perform } from "/shared/playing.js";
export { perform, roundsOf } from "/shared/playing.js";
const EASE = Array.from({ length: 24 }, (_, i) => (1 - Math.cos(Math.PI * i / 23)) / 2), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PLUCKED = { qin: 1, zheng: 1, pipa: 1 }, GAIN = { qin: -4, zheng: -3.5, pipa: -7.3, xiao: 2.1, dizi: -1.9, erhu: -1.8, sheng: -6.4 }, PAN = { qin: -.15, zheng: -.4, pipa: .4, xiao: .2, dizi: -.3, erhu: .3, sheng: 0 };
export class Players {
  constructor(desk) { this.desk = desk; this.on = new Set(); this.to = {}; }
  async ready(insts) { await this.desk.index(); return Promise.all(insts.map(k => this.desk.file(`play-${k}`).promise)); }
  way(inst) { return this.to[inst] ??= (() => { const { c, songs: near = this.desk.near } = this.desk, i = c.createGain(), hall = c.createGain(); i.gain.value = 10 ** (GAIN[inst] / 20) * 1.5; hall.gain.value = .22; const p = c.createStereoPanner?.(); if (p) { p.pan.value = PAN[inst]; i.connect(p).connect(near); p.connect(hall); } else { i.connect(near); i.connect(hall); } hall.connect(near.hall); return i; })(); }
  // One note, at a time on the context's clock.
  note({ inst, midi: m, long, v = .7, front = true, tied = false, joined = 0, alive = Math.random(), held = long >= .9, strong = false, bend = 0, over = false }, t) {
    const { c, bank } = this.desk, f = this.desk.file(`play-${inst}`), B = bank?.players?.[inst]; if (!f.ready || !B) return null; t = Math.max(t, c.currentTime);
    const i = B.notes.reduce((a, x, k) => Math.abs(x - m) < Math.abs(B.notes[a] - m) ? k : a, 0), [start, len] = B.at[i], rate = 2 ** ((m - B.notes[i]) / 12), s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), up = x => rate * 2 ** (x / 12); s.buffer = f.buffer;
    lp.type = "lowpass"; lp.Q.value = .3; lp.frequency.value = PLUCKED[inst] ? (front ? 1200 : 900) + 4200 * v * v : (front ? 2300 : 1700) + 2600 * v; const q = s.playbackRate, z = f.zero + start; const glide = (from, to, at, over) => q.setValueCurveAtTime(EASE.map(x => up(from + (to - from) * x)), at, over); if (joined && !PLUCKED[inst]) glide(clamp(joined, -2, 2), 0, t, .06); else q.setValueAtTime(rate, t);      // a finger eases into a note
    if (bend) { const d = Math.max(.35, long); glide(0, bend, t + Math.max(.07, d * .14), d * .24); glide(bend, 0, t + d * .52, d * .3); }
    let stop; const level = v ** 1.3;
    if (PLUCKED[inst]) { stop = t + Math.min(len / rate, long + (over ? 3 : tied ? 1.8 : .6)); g.gain.setValueAtTime(level, t); g.gain.setValueAtTime(level, Math.max(t, stop - .35)); g.gain.linearRampToValueAtTime(0, stop); s.start(t, z, len); }
    else {
      // Notes that touch are one breath or one bow: the next takes over from inside the sound, at the loudness the last was left at, by the slide of a finger.
      const L = (tied ? long + .045 : Math.max(.13, long * (held ? .95 : .9))) + (over ? 1.4 : 0), [a, b] = B.loop, from = joined ? .62 : 0, swell = held ? strong ? [[.05, .95], [.25, 1], [.7, .72], [1, .3]] : [joined ? [.05, .68] : [.06, .5], [.42, 1], [.75, .85], [1, tied ? .66 : .25]] : [[.04, joined ? .74 : .88], [.6, .84], [1, tied ? .68 : .55]]; stop = t + L + .09;
      s.loop = true; s.loopStart = z + a; s.loopEnd = z + b; g.gain.setValueAtTime(0, t); let last = t; if (from) { g.gain.linearRampToValueAtTime(level * from, t + .04); last = t + .04; } for (const [x, y] of swell) { const w = Math.max(last + .03, t + Math.max(.035, x * L)); g.gain.linearRampToValueAtTime(level * y, w); last = w; } g.gain.linearRampToValueAtTime(0, Math.max(last + .06, stop));
      if (held && !bend) { const lfo = c.createOscillator(), k = c.createGain(); lfo.frequency.value = 4.3 + alive; k.gain.setValueAtTime(0, t); k.gain.setValueAtTime(0, t + L * .3); k.gain.linearRampToValueAtTime(rate * (front ? .008 + .006 * alive : .005), t + L * .62); lfo.connect(k).connect(q); lfo.start(t); lfo.stop(stop + .1); }
      s.start(t, z + (joined ? .45 + .3 * alive : .02));
    }
    s.connect(lp).connect(g).connect(this.way(inst)); s.stop(stop + .08); const x = { stop: (soft = .12) => { const n = c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, soft / 3); try { s.stop(n + soft * 2); } catch { /* over already */ } } }; this.on.add(x); s.onended = () => { g.disconnect(); this.on.delete(x); }; return x;
  }
  // The whole of it. Gives {starts, ends, when, notes}, on the context's clock.
  song(song, t = this.desk.c.currentTime + .15) { const p = perform(song); for (const n of p.notes) this.note(n, t + n.at); return { ...p, starts: t, ends: t + p.ends }; }
  hush() { for (const x of [...this.on]) x.stop(); this.on.clear(); }
}
