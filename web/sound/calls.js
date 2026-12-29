// Something's been said to you, or asked of you, and you may not be looking: a magnifier's held elsewhere, or the page is behind another. Whoever it is has one low string of the qin plucked for them, at the first
// word of what they're wearing (shared/tones.js), from where they stand. So it isn't one sound over and over, and somebody may come to be known by theirs. (Claude Opus 5.6.)
import { phraseOf } from "/shared/tones.js";

const TALK = 120_000, BETWEEN = 30_000, ASKED = 12_000, AWAY = 60_000;     // ms: since anything passed between the two of you; since the last note, whoever's; the same, for a question; and while you aren't looking
const NEAR = 12;                                                          // metres: further off than that, it's heard from there in their direction
export class Calls {
  constructor(sound) {
    Object.assign(this, { sound, last: -Infinity, left: -Infinity, stirred: -Infinity /* a key or a pointer, here */, passed: new Map(), unheeded: 0 });
    for (const t of ["pointerdown", "pointermove", "keydown", "wheel", "click"]) window.addEventListener(t, e => { if (t !== "pointermove" || e.movementX || e.movementY /* not what the browser makes up as things move under a mouse left lying */) { this.unheeded = 0; this.stirred = performance.now(); } }, { capture: true, passive: true });
    for (const [on, t] of [[window, "blur"], [document, "visibilitychange"]]) on.addEventListener(t, () => { if (!this.looking) { this.left = performance.now(); this.unheeded = 0; } });
  }
  get looking() { return !document.hidden && document.hasFocus(); }
  /** You've said something to them: what they say next is the talk going on. */
  answered(id, t = performance.now()) { this.passed.set(id, t); }
  rang(t) { this.last = t; this.unheeded++; }
  /** Whether it's to be heard. In the middle of a talk nobody needs telling; whoever has looked away is told once, and after that a minute later at the soonest. Each that nothing was done after makes the wait for
   *  the next twice as long, up to an hour or so: somebody who has gone from a page left open in a crowd isn't there to be told, and whoever is in the room with it is. */
  due(id, asks, t) {
    const quiet = (t - this.last) / 2 ** Math.min(6, Math.max(0, this.unheeded - 1)), since = t - (this.passed.get(id) ?? -Infinity); this.passed.set(id, t);
    return this.looking ? (asks ? quiet > ASKED : since > TALK && quiet > BETWEEN) : this.last < this.left || quiet > AWAY;
  }
  /** g: whoever has said something to you, or asked something of you. */
  async heard(g, asks) {
    const { sound } = this, d = sound.desk, due = this.due(g.id, asks, performance.now()); if (!due || !sound.on || !d?.bank || document.hidden && d.phone) return;
    const was = [this.last, this.unheeded]; this.rang(performance.now()); // before the wait below, or two who speak at once would both be heard
    if (!await sound.aside(to => this.ring(g, asks, to))) [this.last, this.unheeded] = was;
  }
  ring(g, asks, to = this.sound.desk.near) {
    const { guests, live, desk: d } = this.sound, B = d.bank.players?.qin, notes = phraseOf(g.wearing); if (!B || !notes.length || !d.file("play-qin").ready) return false;
    const b = guests.all.get(g.id), p = b && (document.hidden && guests.where?.(g, live.now()) || b.pos), e = d.ear, dx = p ? p.x - e.x : 0, dz = p ? p.z - e.z : 0, k = Math.min(1, NEAR / (Math.hypot(dx, dz) || 1));
    const at = d.at({ x: e.x + dx * k, y: p ? e.y + (p.y + 1.2 - e.y) * k : e.y, z: e.z + dz * k }, { near: 6, fall: 0.6, hall: 0.12, hills: 0.22, once: 6, to }), t = d.c.currentTime + 0.03; at.in.gain.value = 0.042;
    // The finger slides up to the note as the string is plucked, which is what tells it from a chime; and for a question it goes up a tone once more, as a voice does: hardly to be heard, and left so.
    const m = notes[0].midi - 12, i = B.notes.reduce((a, x, k) => (Math.abs(x - m) < Math.abs(B.notes[a] - m) ? k : a), 0), up = st => 2 ** ((m - B.notes[i] + st) / 12), lp = d.c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000; lp.connect(at.in);
    const q = d.cut("play-qin", B.at[i][0], 2.2, { to: lp, when: t, gain: 1.1, rate: up(0) })?.rate; setTimeout(() => lp.disconnect(), 6000); if (!q) return false; for (const [at, st] of [[0, -1.6], [0.09, -1.6], [0.24, 0], ...(asks ? [[0.55, 0], [0.72, 2]] : [])]) at ? q.linearRampToValueAtTime(up(st), t + at) : q.setValueAtTime(up(st), t); return true;
  }
}
