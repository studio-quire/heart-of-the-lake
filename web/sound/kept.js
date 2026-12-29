// A kept ceremony's music again, on its own page: each person's five notes going between each other's, the lake's tune, and
// their notes once more; for a farewell, theirs, the flute and the voice. The same people in the same clothes always sound the
// same. Give it the page as /kept/<id> gives it in JSON (kind, people with what they wore):
//   import { Remembered } from "/sound/kept.js";  const m = new Remembered(page); button.onclick = () => m.toggle();
// It makes nothing and loads nothing until it's asked to play. Events: "change" (m.playing), and "line" for what's being sung.
import { Desk } from "./desk.js";
import { Music } from "./music.js";
import { remembered } from "./rites.js";

export class Remembered extends EventTarget {
  constructor(page) { super(); this.page = page; this.playing = false; }
  toggle() { return this.playing ? this.stop() : this.play(); }
  async play() {
    if (this.playing) return; this.playing = true; this.dispatchEvent(new Event("change")); const d = (this.desk ??= new Desk(new (window.AudioContext || window.webkitAudioContext)())); d.music.to(2.1, 0.01);  /* nothing else here for it to sit over */ await d.c.resume(); await d.index(); await d.file("notes").promise; if (!this.playing) return;
    const m = new Music(d, {}), gone = this.page.kind === "farewell", cues = remembered(this.page, m.lengths), tune = cues.find(c => c.kind === "piece"); if (tune) await d.file(tune.name).promise; if (!this.playing) return;
    const t0 = Date.now() + 200, r = { c: { kind: this.page.kind, people: [], steps: [{ t: t0 }] }, cues: cues.map(c => ({ ...c, t: c.t + t0 })), i: 0, playing: [], band: m.band({ x: 0, y: 1.6, z: -5 }, gone ? { hall: 0, hills: 0.2 } : {}) }, ends = Math.max(...r.cues.map(c => c.t)) + 7000; this.r = r; this.m = m;
    m.addEventListener("line", e => this.dispatchEvent(new CustomEvent("line", { detail: e.detail }))); d.out.gain.setTargetAtTime(1, d.c.currentTime, 0.1);
    this.timer = setInterval(() => { const now = Date.now(); m.now = now; m.run(r, now); m.captions(now); if (now > ends) this.stop(); }, 80);
  }
  stop() { if (!this.playing) return; this.playing = false; clearInterval(this.timer); if (this.r) { this.desk.out.gain.setTargetAtTime(0, this.desk.c.currentTime, 0.25); this.m.drop(this.r); this.r = null; } this.dispatchEvent(new Event("change")); }
}
