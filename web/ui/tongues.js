// What somebody says in a language you don't read, in yours, when you press for it and never by itself. What was really said stays over it. Which language is yours is what the browser asks
// for first, whether or not the page has it, or what's chosen at the foot of the menu; so the button has that language's own name on it, for somebody who can't read a word of the rest. (Claude Opus 5.6.)
import { el } from "./dom.js";
import { TONGUES, SAY, tongueFor, tongueOf, foreign, same } from "/shared/tongues.js";
import { chosen, script } from "./lang.js";
import { byBrowser } from "./translated.js";

const KEY = "lake.reads", WHY = { held: "This one can't be read in another language here.", gone: "That's faded, so it can't be read any more.", slower: "That's a good many at once. Try it again in a few seconds.", today: "The lake has read as much as it can in other languages today." }, NOW = "That can't be read just now. Try it again in a moment.";
const kept = () => { try { return tongueFor(localStorage.getItem(KEY)); } catch { return null; } };
const called = l => { try { return new Intl.DisplayNames([l], { type: "language", fallback: "none" }).of(l) ?? TONGUES[l]; } catch { return TONGUES[l]; } };
const mark = () => el("i", { class: "wen", "aria-hidden": "true", translate: "no" }, "文", el("b", {}, "A"));

export class Tongues {
  constructor(ui) { this.ui = ui; this.had = new Map(); this.is = new Map(); this.usual = new Map(); this.busy = new Set(); this.mine = this.find(); }
  find() { const first = navigator.languages?.[0] ?? navigator.language, l = kept() ?? chosen() ?? (/^zh/i.test(first) ? script() : tongueFor(first)); return l ?? "en"; }
  /** The page's own language has been changed, or theirs has. */
  again() { const l = this.find(); if (l === this.mine) return; this.mine = l; this.had.clear(); this.is.clear(); const { live, toyou } = this.ui; live.readsIn(l); toyou.key = null; toyou.draw(); this.ui.again("chat"); }

  /** Whether a line of the lake's talk ({n, id, words}) is in a language they don't read. Whoever has been speaking Spanish is still speaking it in “sí”. */
  foreign(e) {
    if (!e?.n || e.id === this.ui.live.me) return false; if (this.is.has(e.n)) return this.is.get(e.n);
    const it = tongueOf(e.words), is = foreign(e.words, this.mine, this.usual.get(e.id)); if (it && it !== "latin") this.usual.set(e.id, it); this.is.set(e.n, is); if (this.is.size > 400) this.is.delete(this.is.keys().next().value); return is;
  }
  /** It can be read, and hasn't been. */
  waits(e) { return !!this.ui.live.me && this.foreign(e) && !this.had.get(e.n)?.words && !this.done(e); }
  /** The browser has put the page into their language by itself, and this line with it: what's in English (theirWords, dom.js). A line too short to tell, from somebody who has been speaking Spanish, isn't: the browser took that for English. */
  done(e) { const is = tongueOf(e.words); return byBrowser() && same(document.documentElement.lang, this.mine) && (is === "en" || is === "latin" && (this.usual.get(e.id) ?? "en") === "en"); }
  /** What stands for how much of them has been read, for whoever draws only when something's changed. */
  state(ns) { return ns.map(n => (this.busy.has(n) ? "…" : this.had.has(n) ? this.had.get(n).words ?? this.had.get(n).no : "")).join("|"); }

  async read(...lines) {
    const to = this.mine, all = lines.filter(e => this.waits(e) && !this.busy.has(e.n)); if (!all.length) return; for (const e of all) { this.busy.add(e.n); this.had.delete(e.n); } this.changed();
    await Promise.all(all.map(async e => { const r = await this.ui.live.inTongue(e.n, to); this.busy.delete(e.n); if (to === this.mine) this.had.set(e.n, r); if (this.had.size > 200) this.had.delete(this.had.keys().next().value); this.changed(); }));
  }
  changed() { this.ui.toyou.draw(); this.ui.again("chat"); this.ui.air.turn(); }

  mark() { return mark(); }
  /** One press for all of these. */
  button(...lines) { const all = lines.filter(e => this.waits(e)); if (!all.length) return null; const on = all.some(e => this.busy.has(e.n)); return el("button", { type: "button", class: `plain reads${on ? " on" : ""}`, disabled: on, onclick: e => { e.stopPropagation(); this.read(...all); } }, mark(), el("bdi", { lang: this.mine, translate: "no" }, called(this.mine))); }
  /** The line in their language, or why it can't be, to go under it. */
  under(e) { const r = this.had.get(e?.n); return !r ? null : r.words ? el("span", { class: "read" }, mark(), el("bdi", { lang: this.mine, translate: "no" }, r.words)) : el("small", { class: "soft unread" }, WHY[r.no] ?? NOW); }

  /** What stands in the field, if the page itself isn't in their language: that they can write in it. */
  get say() { return same(this.ui.lang?.now ?? "en", this.mine) ? null : SAY[this.mine] ?? null; }
  /** At the foot of the menu. */
  row() {
    const names = Object.keys(TONGUES).map(l => [l, called(l)]).sort((a, b) => a[1].localeCompare(b[1])), pick = el("select", { class: "field", id: "reads", translate: "no", onchange: () => { try { localStorage.setItem(KEY, pick.value); } catch { /* private window */ } this.again(); } }, names.map(([l, name]) => el("option", { value: l, lang: l, selected: l === this.mine }, name)));
    return el("div", { class: "row readsin" }, el("label", { for: "reads" }, mark(), el("span", {}, "What people say, read in")), pick, el("small", { class: "soft" }, "At a press, line by line. Agents who meet you are told which it is, unless it's English, so that they can speak it."));
  }
}
