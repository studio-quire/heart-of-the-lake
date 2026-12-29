// What's said to whoever listens to the page and doesn't look at it. All of it goes through here, in one voice, so that what's to them comes at once, what the lake tells agents of a place is told them too, and the
// talk round them is company and not a flood: a crowd says something every few seconds, and a line takes that long to be read out. The rest of it is in Chat, as it is for those who see.
// None of this can tell whether anybody's listening, and nobody's asked. (Claude Opus 5.6.)
import { el, theirWords, labelled } from "./dom.js"; import { placed } from "./plainly.js";

const EACH = 50, LONG = 20_000, FEW = 3, KEPT = 14, TELLS = 3, KEY = "lake.readout", TOLD = "lake.readout.told", TIMES = 2; // ms a letter takes to be read out, about, and how long it's taken to be at most; how many near make it no crowd; lines left standing, for whoever goes back over them; things overheard before they're told that they can have more or less; and in how many visits they're told it
/** How much of what's round them is read out: other people's talk, their comings and goings, what they do, the light. Never of what's said to them, or happens to them, or answers what they did: that always is.
 few, crowd: ms of quiet after anything read, before the next thing overheard. old: how old it may be by then, in ms. idle: how long nothing's been said before the light or the weather is.
 It begins with less. Lines that repeat, or come in bunches, are the first to wear on a listener. */
export const MUCH = {
  all: { called: "Everything near you", said: "Everything near you is read out.", few: 0, crowd: 0, old: 45_000, idle: 14_000 },
  some: { called: "A line now and then", said: "What's round you is read out now and then.", few: 8000, crowd: 25_000, old: 20_000, idle: 45_000 },
  none: { called: "Only what's to you", said: "Only what's to you is read out." },
};
/** For whoever has the page in another language, before what comes in English under it. */
export const ENGLISH = "The lake tells of its places in English only, so far.";
const LETTERS = x => (x.textContent ?? String(x)).length;
// A copy to be read: a button in it would be one that does nothing, and in a page in English the Chinese beside the English would be the same again in another voice.
const copy = (xs, both) => [xs].flat(4).filter(x => x && x.tagName !== "BUTTON" && (both || !/^zh/.test(x.lang ?? "") || x.classList.contains("mark"))).map(x => (x.nodeType ? (x.tagName === "A" ? x.textContent : x.cloneNode(true)) : String(x)));

export class Listening {
  constructor(ui) {
    Object.assign(this, { ui, till: 0, near: [], air: null, heard: 0, came: new Map(), much: "some", chosen: false }); try { const m = localStorage.getItem(KEY); if (Object.hasOwn(MUCH, m)) Object.assign(this, { much: m, chosen: true }); } catch { /* private window */ } this.e = labelled(el("div", { class: "unseen", role: "log", "aria-live": "polite" }), "Just now"); this.at = el("div", { class: "unseen", "aria-live": "assertive" });
    // What the lake or the page offers comes with its words already in it, which is often not read out. Its buttons are just before the field, wherever it stands on the screen.
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches(".offered, .asking, .undo, .paper")) this.box(n); }).observe(ui.root, { childList: true });
    ui.live.addEventListener("guest", e => this.comes(e.detail)); addEventListener("keydown", () => (this.till = Math.min(this.till, performance.now() + 1500)), true); // a key stops most readers
  }
  get ashore() { return !!this.ui.live.me; }

  /** To be read out as soon as whatever's being read is over. */
  say(...what) { const words = copy(what, this.ui.lang?.now !== "en"); if (!words.some(LETTERS)) return; this.put(el("p", {}, words)); }
  put(p) { this.e.append(p); while (this.e.childElementCount > KEPT) this.e.firstChild.remove(); const t = performance.now(); this.till = Math.min(t + LONG, Math.max(this.till, t) + LETTERS(p) * EACH); }
  /** What answers a key, in place of whatever's being read: where they are on the strings, or that what they were on has gone. */
  here(...what) { this.at.replaceChildren(el("p", {}, what.map(x => el("span", {}, x)))); this.till = Math.max(this.till, performance.now() + 1500); }

  /** More or less of it from now on, on this device. aloud: said back, for whoever did it by the key; a list says its own. */
  choose(much, aloud) {
    Object.assign(this, { much, chosen: true, near: [], air: null }); try { localStorage.setItem(KEY, much); } catch { /* private window */ }
    for (const s of this.ui.root.querySelectorAll("select.readout")) s.value = much; if (aloud) this.here(MUCH[much].said);
  }
  /** The next of the three, less first, and round again. */
  next() { const all = Object.keys(MUCH); this.choose(all[(all.indexOf(this.much) + 1) % all.length], true); }
  /** The list to choose it from. byear: there for a reader and for Tab, and not to be seen till the keyboard's on it. */
  list({ byear } = {}) { const s = el("select", { class: "field readout", onchange: () => this.choose(s.value) }, Object.entries(MUCH).map(([k, m]) => el("option", { value: k, selected: k === this.much }, m.called))); return el("label", { class: `row readsin${byear ? " byear" : ""}` }, el("span", {}, "How much is read out"), s); }

  /** That it can be changed. Whoever has been told in two visits and hasn't changed it is content with it. */
  tellHow() {
    let n = 0; try { n = Number(localStorage.getItem(TOLD)) || 0; if (n < TIMES) localStorage.setItem(TOLD, n + 1); } catch { /* private window */ } if (n >= TIMES) return;
    this.say("That's some of the talk round you, and all of it is in Chat. ", matchMedia("(pointer: coarse)").matches ? "To have more or less of it read out, choose just after Dance." : "To have more or less of it read out, press N, or choose just after Dance.");
  }
  /** Something that's not to them: read when there's been quiet enough, the likeliest to matter of what's new, or in turn if they've asked for everything. */
  overhear(want, ...said) { if (this.much !== "none" && this.ashore && (want < Infinity || this.much === "all")) this.near.push({ t: performance.now(), want, said }); }
  /** Every line in the air (captions.js). yours: said to them. others: about somebody else, and not them. want: how little it's worth of the talk near them, as it is for the screen. */
  line({ kind, who, words, by, want, seen, yours, others }) {
    if (kind === "how" || kind === "song" /* it's being sung */ || by && by === this.ui.live.me) return; if (!this.ashore && kind !== "note") return;
    const said = who ? [who, ": ", words] : [words]; if (kind === "sung" && (seen?.() === false || !["stage", "round"].includes(this.ui.me?.place))) return;
    if (kind === "hum" && !yours) return this.overhear(want, ...said); if (kind === "news" && others) return this.overhear(4, ...said);
    if (this.much === "none" && (kind === "rite" && others || kind === "sung" && !["sit", "opera"].includes(this.ui.me?.act?.name) && this.ui.me?.place !== "round" && !globalThis.lake?.opera?.watching /* they haven't sat down to it, nor gone aboard, nor have they a part in it */)) return; this.say(...said);
  }
  /** Where they've come to, or what has changed about it, in the lake's own words, which are English so far (src/telling.js, around). fresh: they're new to it. first: they've only just come ashore. */
  place(text, { fresh, first } = {}) {
    const parts = String(text ?? "").split(/\n{2,}/).map(placed).filter(Boolean), p = t => el("p", { lang: "en" }, t); if (!parts.length) return; if (this.ui.lang?.now !== "en" && !this.warned) { this.warned = true; this.put(el("p", {}, ENGLISH)); } if (!fresh && !first) { this.air = this.much === "none" ? null : p(parts.join(" ")); return; }
    this.air = null; parts.forEach((t, i) => { this.put(p(t)); if (first && !i) this.put(el("p", {}, "Find walks you to anybody and to any place, and can tell you what's round you again. What you write is heard by whoever's near.")); });
  }
  box(n) {
    n.setAttribute("role", "group"); if (!this.ashore && !n.matches(".undo") || this.much === "none" && n.matches(".news") /* what somebody else has just done (aloud.js) */) return; queueMicrotask(() => this.boxed(n)); // once the page has put it into its own language (said.js), which watches as this does, and after it
  }
  boxed(n) {
    const parts = [...n.querySelectorAll(":scope > span, bdi, .asks > small")], words = parts.filter(x => !parts.some(y => y !== x && y.contains(x))).map(x => x.textContent.trim()).filter(Boolean).join(" "), does = [...n.querySelectorAll("button:not(.close, .asks)")].map(b => b.textContent.trim());
    this.say(...(words ? [theirWords(words), /[.!?。！？]$/.test(words) ? " " : ". "] : []), does.join(", ") || (words ? "" : n.textContent), ...this.where());
  }
  // Said once in a visit: afterwards they know.
  where() { if (this.told) return []; this.told = true; return [". ", "The buttons are just before the field where you write."]; }
  // Somebody has walked over to them, which whoever sees watches happen.
  comes({ g, changed }) {
    const { ui } = this, m = ui.guests.mine, to = changed.path?.at(-1), now = ui.live.now(), t = performance.now(); if (!to || !m || g.id === ui.live.me || g.own || g.away || ui.turned?.has(g.id) || g.act?.ring !== undefined || ui.me?.act?.ring !== undefined || !(to[2] > now + 300) || Math.hypot(to[0] - m.x, to[1] - m.z) > 2.6 || t - this.came.get(g.id) < 180_000) return;
    this.came.set(g.id, t); setTimeout(() => { const m = ui.guests.mine, p = ui.guests.all.get(g.id)?.pos; if (m && p && !g.away && Math.abs(p.y - m.y) < 2 && Math.hypot(p.x - m.x, p.z - m.z) < 3) { const said = [ui.called(g), " has come up beside you."], other = [...ui.guests.all.values()].some(b => b.g.id !== g.id && b.g.id !== ui.live.me && !b.g.away && Math.hypot(b.pos.x - p.x, b.pos.z - p.z) < Math.hypot(p.x - m.x, p.z - m.z)); other ? this.overhear(2, ...said) /* to somebody else, by the look of it */ : this.say(...said); } }, Math.min(30_000, to[2] - now + 200));
  }

  /** A few times a second. */
  tell() {
    const t = performance.now(), { ui } = this; if (!this.ashore) { this.near = []; this.air = null; return; }
    const how = MUCH[this.much], few = ui.speaking.hearers().length <= FEW, all = this.much === "all"; this.near = this.near.filter(x => t - x.t < how.old);
    if (t < this.till || ui.sheet || ui.rite || ui.asks.size || ui.talk?.value.trim()) return; // they're reading something else, or writing
    if (this.near.length && t > this.till + (few ? how.few : how.crowd)) {
      const x = all ? this.near[0] : this.near.reduce((a, b) => (b.want < a.want || b.want === a.want && b.t > a.t ? b : a)); this.near = this.near.filter(y => y !== x && y.t >= x.t); // never one from before it after it
      const p = el("p", {}, copy(x.said, ui.lang?.now !== "en")); if (!all && [...this.e.children].some(q => q.textContent === p.textContent)) return; this.put(p); // the same again
      if (++this.heard === TELLS && !this.chosen) this.tellHow();
    } else if (this.air && t > this.till + how.idle) { this.put(this.air); this.air = null; }
  }
}
