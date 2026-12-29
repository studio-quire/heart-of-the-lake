// How finely the lake is drawn on this device: what it does by itself when it finds itself slow, and what somebody has chosen in the menu (ui/drawn.js). (Claude Opus 5.6)
// 
// Two things make a page slow, and what helps one does nothing for the other. The card has too much to draw: then fewer pixels help. Or the processor has: moving people, mostly, and telling the card what to draw. An old laptop in a crowd is nearly
// always the second, and used to be given a blurred picture that came no quicker. So pixels go only when the page's own work is little of what a picture takes, and come back if it was no use; people's care is seen to by Guests (`tight`).
import { LEVELS } from "/place/place.js";
import { phone, kind, footing } from "/world/footing.js";
import { quality } from "/place/gl.js";

const KEY = "lake.drawn", V = 1, MONTH = 2592e6, Q = new URLSearchParams(location.search);
const kept = (() => { try { const k = JSON.parse(localStorage.getItem(KEY)); return k?.v === V ? k : {}; } catch { return {}; } })();
const keep = x => { Object.assign(kept, x, { v: V }); try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* a private window */ } };

/** What can be chosen. "own": as suits this device. "fine": every edge and leaf. "light": plainer, so that it moves more easily. "still": lighter again and at an even thirty a second, for a hot lap or a battery. */
export const WAYS = ["own", "fine", "light", "still"];
const asked = LEVELS[Q.get("level")] ? Q.get("level") : null, said = WAYS.includes(Q.get("drawn")) ? Q.get("drawn") : null;
const way = () => said ?? (WAYS.includes(kept.way) ? kept.way : "own");

// Graphics built into the processor, a few years old, by the name the browser gives: they begin plainly, rather than find out over a quarter of a minute and forty more shaders. Firefox gives a like one's name; Safari none, so there it's found out.
// What's newer and quicker (Iris Xe, Arc, Intel's plain "Graphics" since 2023, Radeon with a number and an M, a Snapdragon laptop's Adreno X1) begins as any other.
export const SMALL = name => /swiftshader|llvmpipe|softpipe|basic render/i.test(name) || /intel/i.test(name) && !/\barc\b|\bxe\b|graphics 1[3-9]\d|intel(\(r\))? graphics\b/i.test(name) || /radeon(\(tm\))? (r\d |(rx )?vega \d+ )?graphics/i.test(name) || /\b(mali|adreno(?!\D*x\d)|powervr|videocore)\b/i.test(name);
const lately = kept.t && Date.now() - kept.t < MONTH, plainly = name => (way() === "light" || way() === "still" ? true : way() === "fine" ? false : lately ? kept.plain : SMALL(name));
/** No card at all: the processor draws, as in most browsers that a program looks through. */
export const SOFT = name => /swiftshader|llvmpipe|softpipe|basic render/i.test(name);
/** The level the place is made at, by the card's name. */
export const begins = name => asked ?? (footing || plainly(name) ? "low" : "mid");

// Each rung: how much is drawn; how many pixels to one of the page's; at most how many whole bodies, where that's fewer than Guests would have (a third of what a small card draws is people); and shadows and reflections every so many pictures, if not as the level has it. A phone's pixels are so small that it gets more of them, and never more leaves: what ends its page is memory,
// which no picture's length tells of (footing.js). On a computer "low" is with the plainer paints, too (Place.repaint).
const PHONE = [["low", 0.7, 3], ["low", 0.7, 6], ["low", 0.7], ["low", 1], ["low", 1.35], ["low", 1.75], ["mid", 1.75], ["mid", 2.2]], DESK = [["low", 0.6, 5, 4], ["low", 0.78, 8], ["low", 1, 12], ["mid", 1], ["mid", 1.3], ["high", 1.5], ["high", 2]], PLAIN = 2;
const EVEN = 1000 / 30, SOONEST = 25.7; // ms from one picture to the next, held: on most screens. One of 75 a second has no such turn, and gets every second (26.7) and not every third (40, and an odd one for ever slow); see skips

export class Pace {
  /** size(): has the picture take its size again. */
  constructor({ place, guests, live, size }) {
    Object.assign(this, { place, guests, live, size, way: way(), slow: 16, since: 0, frames: 0, long: 0, drag: 0, fell: 0, tried: 0, hold: 0, beat: EVEN, turns: [] }); const fine = ["low", "mid", "high"];
    this.ladder = (footing ? PHONE.filter(([l, s]) => asked && asked !== "low" || l === "low" && s <= footing.most) : DESK).filter(([l]) => !asked || fine.indexOf(l) <= Math.max(0, fine.indexOf(asked)));
    this.top = this.ladder.length - 1; this.rung = footing ? Math.min(kind === "iPhone" ? 3 : 4, this.top) : place.level === "low" ? Math.min(PLAIN, this.top) : Math.max(PLAIN, this.ladder.findIndex(([l]) => l === place.level)); this.limits(); if (this.way === "own" && lately && kept.even) this.hold = EVEN; if (!footing) place.finer(place.level !== "low"); this.step(0);
  }
  /** Between which rungs it may go, for what's been chosen. */
  limits() { const L = this.ladder, w = this.way; this.top = Math.min(L.length - 1, w === "light" || w === "still" ? (footing ? 3 : PLAIN) : 99); this.least = w === "fine" && !footing ? Math.min(PLAIN + 1, L.length - 1) : 0; this.hold = w === "still" ? EVEN : 0; this.fell = this.tried = 0; this.was = null; }
  /** What there is to choose from here: a phone is never drawn finer than it can hold. */
  get ways() { return footing ? WAYS.filter(w => w !== "fine") : WAYS; }
  /** Chosen in the menu: at once, and kept on this device. */
  choose(w) { keep({ way: w }); this.way = w; this.limits(); if (w === "own" && !footing && !this.plain && (kept.plain ?? SMALL(this.place.card))) this.rung = Math.min(this.rung, PLAIN); if (w === "fine") this.rung = this.top; this.step(0); return this.changing ?? Promise.resolve(); }
  get plain() { return !footing && this.ladder[this.rung][0] === "low"; }
  step(d) {
    const { place, guests, ladder } = this, n = Math.min(this.top, Math.max(this.least, this.rung + d)); if (n === this.rung && d) return;
    if (d < 0 && !footing && n < PLAIN) this.fell++; else if (d < 0 && this.frames >= 600 /* while it's all still being made, a slow stretch says little of the machine */) { if (footing && ladder[n][2]) this.fell++; else this.top = Math.min(this.top, n + (this.since > 40 ? 1 : 0)); }
    this.rung = n; const [l, s, few, seldom = footing && few ? 4 : 0] = ladder[n], at = LEVELS[l]; guests.few = few; Object.assign(place.q, { detail: at.detail, dpr: Math.max(1, s), every: seldom || (at.every ?? 1) }); place.water.scale = at.mirror; place.scale = Math.min(1, s); if (this.plain && !quality.low) place.dissolve(0.4); /* while there's still a picture to come up through: another size wipes it */ this.size(); this.since = 0; if (l !== "low") place.refine();
    if (!footing && (this.changing || quality.low !== this.plain)) { this.repainted = true; const work = place.repaint(this.plain).finally(() => { if (this.changing === work) this.changing = null; this.since = 0; this.slow = Math.min(this.slow, 20); }); this.changing = work; }
    if (this.frames >= 600) this.note();
  }
  /** What this machine has come to, to begin from next time. */
  note() { if (!footing && !asked && this.way === "own") keep({ plain: this.plain, even: !!this.hold, t: Date.now() }); }
  /** Whether this turn of the screen's is let go by: at an even thirty a second, or because nobody's walking here and a slow drift over the lake is all there is to see. t: the browser's own time for it. */
  skips(t, last) {
    // How long the screen's own turn is, as the quicker of them come, and so how soon a picture can be when it's held (beat). What's measured on a slow machine is two or three turns, which comes to the same.
    const d = t - (this.turn ?? t); this.turn = t; if (d > 1 && d < 250 && this.turns.push(d) === 40) { const x = this.turns.sort((a, b) => a - b)[4]; this.beat = Math.min(42, Math.ceil(SOONEST / x) * x); this.turns = []; }
    const h = this.hold || (this.plain && !this.live.me && this.frames > 60 ? EVEN : 0); if (!!h !== !!this.even) { this.even = !!h; this.slow = h ? this.beat : 16; this.since = 0; } this.guests.even = this.even; return !!h && !this.place.bare && t - last < SOONEST;
  }
  /** One picture's been drawn, `ms` after the one before. busy: how much of that was the page's own work. */
  tell(ms, busy) {
    this.long = ms < 250 ? 0 : this.long + 1; this.drag = ms < 100 ? 0 : this.drag + 1; this.since += this.drag > 2 ? Math.min(1, ms / 1000) : Math.min(0.1, ms / 1000); /* a phone that drags is let off by the clock, not by its few frames; one long stop is only a stop */
    if (!this.long || this.long > 2) this.slow += (Math.min(ms, 250) - this.slow) * 0.04; /* one long stop is a stop; one after another is a machine that can't, and it was never let off */
    if (this.place.made && !document.hidden) this.settled = (this.opened ??= performance.now()) < performance.now() - 12_000; // while everybody's still being made, a quick machine is slow too, and to be repainted for that and back again is for nothing
    if (this.since < 2.5 || this.changing) return; if (this.repainted && performance.now() - (this.swept ?? 0) > 6000) { this.swept = performance.now(); this.place.strays(); } footing ? this.phones(busy) : this.desks(busy);
  }
  // The last two rungs are for a phone that can hardly move: under fourteen pictures a second with the fewest pixels, it isn't pixels, and it had up to sixteen whole bodies all the same (they're let go by our own time a frame, which says nothing of the card's).
  // With fewer whole, and shadows and reflections every fourth frame; and back once it moves well, waiting twice as long each time it has had to.
  phones(busy) {
    const { slow, since, rung, even } = this, few = this.ladder[rung][2]; if (slow > (rung <= 2 ? 70 : even ? 43 : 27)) this.step(-1); else if (rung < this.top && (few ? slow < 40 && since > 9 * 2 ** this.fell : slow < 17.6 && since > 9 && busy < 9)) this.step(1);
  }
  desks(busy) {
    const { slow, since, rung, even, beat } = this, card = slow > Math.max(even ? beat + 2.7 : 0, busy * 1.4 + 4); // it isn't the page's own work that's waited for, nor what the browser does besides
    // A step down that made it no quicker wasn't what it wanted: the picture is given back, and isn't taken again.
    if (this.was) { if (since < 4) return; const { slow: before, from } = this.was; this.was = null; if (slow > before * 0.93) { this.pixels = false; this.step(from - rung); return; } }
    if (slow > (even ? Math.min(47, beat + 7.7) : rung > PLAIN ? 27 : 23)) {
      if (rung > PLAIN + 1 || rung > PLAIN && (card || even)) { if (rung > PLAIN + 1 || this.settled) this.step(-1); return; }
      if (!even && this.way !== "light") { if (!this.settled) return; this.hold = EVEN; this.since = 0; this.slow = beat; this.tried++; return this.note(); } // forty uneven pictures a second look worse than thirty even ones, and a fan rests
      if (rung > 0 && card && this.settled && this.pixels !== false) { this.was = { slow, from: rung }; this.step(-1); } return;
    }
    if (rung < PLAIN) { if (slow < (even ? beat + 2.7 : 17.6) && busy < 22 && since > 15 * 2 ** this.fell) this.step(1); return; }
    if (this.hold && this.way !== "still") { if (slow < beat + 2.7 && busy < 17 /* more than there'd be to a picture at sixty: each has twice the moving in it */ && since > 12 * 2 ** this.tried) { this.hold = 0; this.since = 0; this.slow = 16; this.note(); } return; } // now and then it tries again, half as often each time
    if (rung < this.top && slow < 17.6 && busy < 9 && since > (rung === PLAIN ? 20 : 9)) this.step(1);
  }
}
