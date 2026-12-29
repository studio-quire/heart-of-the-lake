// The listening arbour's sound: next to nothing. A vine's light goes up through its teller's five colours while their words are given, and five
// words are five notes (shared/tones.js); so as it comes to each colour, that colour's note, once, one string up among the
// flowers. Small, but bright: dulled to make it soft, it's something moaning in the wind. Five in a telling, however long. Between them there's only the lake. (Claude Opus 5.6.)
import { phraseOf } from "/shared/tones.js";

const APART = 1.5;                                                             // seconds, at the least: a very short telling doesn't get all five
export class Vines {
  constructor(desk, place, music) { Object.assign(this, { d: desk, place, music, of: null, next: 0, last: -9 }); }
  tell() {
    const l = this.place.arbour?.lit; if (!l) { this.of = null; return; }
    // Whoever comes in the middle hears it from where it's got to.
    if (this.of !== l.id) { this.of = l.id; this.next = Math.floor(l.far * 5 + (l.far > 0.04 ? 1 : 0)); this.notes = phraseOf(l.wearing); }
    const t = this.d.c.currentTime, n = this.notes[this.next]; if (!n || l.far * 5 < this.next || t < this.last + APART) return;
    const at = this.d.at(l.at, { near: 3.2, fall: 1.2, hills: 0.30, hall: 0.05, once: 9 }); at.in.gain.value = 0.065; this.music.pluck(at.in, n.midi + 12, 0.85, t + 0.03, 3, n.rises); this.last = t; this.next = Math.max(this.next + 1, Math.floor(l.far * 5) + (l.far * 5 % 1 > 0.7 ? 1 : 0));
  }
}
