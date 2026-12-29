// What somebody has just done that has room for another in it, offered to whoever's only standing about: "Wisteria has begun a song. There's room for four more in it." What's true, and of whom it may be said, is the
// lake's to say (src/aloud.js; it comes with the news, or nothing does); when to say it to this one is the page's. It has the lamps' place, and they wait for it: a live thing before a lovely one. (Claude Opus 5.6.)
import { el, btn, theirWords } from "./dom.js";
import { place } from "/shared/shore.js";

const SOON = 45_000, STOOD = { door: 5000, hello: 5000, dance: 5000, song: 8000 }, STROLLS = 20_000, STAYS = 40_000, REST = 3 * 60_000, SHUT = 30 * 60_000; // how long ashore before the first; standing there; or how long it has waited for that, after which somebody walking about has it as they go; how long it's up; till the next, and if it was put away
const SONG = ["", " has gone on with a song. One more would make it whole.", " has gone on with a song. There's room for two more in it.", " has gone on with a song. There's room for three more in it.", " has begun a song. There's room for four more in it."]; // by how many more it takes

export class Aloud {
  constructor(ui) { Object.assign(this, { ui, had: new Set(), next: 0, since: 0, last: -Infinity, box: null }); }
  /** What there is that they haven't been told, if it's still so and whoever it is hasn't gone. */
  get news() { const x = this.ui.live.me && this.ui.live.aloud; if (!x || this.had.has(x.id) || performance.now() < this.next || !this.so(x)) return null; const g = x.by && this.ui.live.guests.get(x.by); return x.by && (!g || g.away || this.ui.turned?.has(x.by) || x.kind === "hello" && this.ui.company.hushed(x.by) /* those words weren't to them */) ? null : { ...x, g }; }
  /** Whether it's so still, by what the page can see: the lake's word on it is up to half a minute old. */
  so(x) { const { live } = this.ui; if (x.kind === "dance") return !this.ui.dances && this.ui.guests.people(x.at).filter(d => !(d.act.until < live.now())).length > 1 && this.ui.me?.place !== x.place; if (x.kind === "hello") return !live.guests.get(x.by)?.away && live.guests.has(x.by) && !live.said.some(s => s.n > x.n && s.to === x.by); return x.kind === "door" ? [...live.guests.values()].some(g => g.place === "sleeper" && g.act?.name === "door" && !g.act.opens && !g.away) : live.song?.state === "open" && 5 - live.song.lines.length === x.n; }
  /** Whether whatever else would be offered them should wait: there's this to say, or it was said a little while ago. */
  get first() { return !!this.box || !!this.news || performance.now() - this.last < 5 * 60_000; }
  // Standing there, or dancing with nobody, with nobody speaking to them and nothing else before them (Unfinished.quiet has most of it).
  free(strolling) { const { ui } = this, a = ui.me?.act; return !ui.flies && !ui.unfinished.up && !ui.offered && ui.unfinished.quiet(false, true, strolling) && !ui.settling && performance.now() - ui.ashoreAt > SOON && (!a || a.name === "sit" && ui.me.place !== "arbour" || a.name === "dance" && ui.guests.dance().n < 2); }
  /** A few times a second. */
  tell() {
    const t = performance.now(), { ui } = this;
    if (this.box) { const is = ui.live.aloud?.id === this.up.id && this.so(ui.live.aloud), m = ui.guests.mine; if (!is || t > this.up.till || !m || ui.sheet || ui.rite || ui.flies || !this.up.strolling && (ui.steer.goal || m.speed > 0.05 && t > this.up.from + 1500)) this.down(); return; }
    const x = this.news; if (this.waits?.id !== x?.id) this.waits = x && { id: x.id, from: t }; const strolling = !!x && t - this.waits.from > STROLLS;
    if (!x || !this.free(strolling)) { this.since = 0; return; } this.since ||= t; if (strolling || t - this.since > STOOD[x.kind]) this.show(x, t, strolling);
  }
  show(x, t, strolling) {
    const { ui } = this, who = x.g ? ui.called(x.g) : "Somebody", door = x.kind === "door", hello = x.kind === "hello", dance = x.kind === "dance", n = dance ? ui.guests.people(x.at).length - 1 : 0;
    this.had.add(x.id); this.last = t; this.next = t + REST; this.up = { id: x.id, from: t, till: t + STAYS, strolling }; ui.unfinished.due = Math.max(ui.unfinished.due, t + REST); ui.live.send({ type: "aloud", id: x.id });
    this.box = ui.offered = el("div", { class: "offered news", role: "status" }, hello ? !x.words ? el("span", {}, who, ", who's new here, said something a little while ago.") : el("span", {}, who, ", who's new here, said a little while ago: “", theirWords(x.words.length > 160 ? x.words.slice(0, 160).replace(/[\s\ud800-\udbff]+$/, "") + "…" : x.words /* they've heard it; and four hundred letters is a third of a phone */), "”") : el("span", {}, who, door ? " has a hand on one of the sleeper's doors. They only open for two." : dance ? [n > 1 ? ` and ${n} others are dancing ` : " and somebody else are dancing ", `at ${place(x.place).name}. There's room for you.`].join("") : SONG[x.n]),
      btn(null, hello ? "Go and say hello" : door ? "Put a hand on the other" : dance ? "Go and dance" : "Go to the song stage", () => { this.down(); hello ? ui.talkTo(x.by) : ui.do(dance ? { go: x.place, join: "dance", seconds: 1200, here: x.at } : door ? { touch: "doors" } : { go: "songs" }, { quiet: true }); }), el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: () => { this.next = performance.now() + SHUT; this.down(); } }));
    ui.captions.before(this.box); ui.air.turn();
  }
  down() { this.box?.remove(); if (this.ui.offered === this.box) this.ui.offered = null; this.box = null; this.since = 0; }
}
