// Whose talk is yours, of all that's said at the lake: what's to you, what you've said, and what those you're in talk with say to each other or to nobody by name. For Chat (panels.js), so that nobody has to hunt for their friends' lines with their eyes. A company is as often three or four as two, so it goes by who has spoken to whom lately and never by one person. Whoever has only spoken to you, and had no
// answer, has just those lines among yours, so nobody gets into it by calling to you. (Claude Opus 5.6.)
const LATELY = 15 * 60_000, SINCE = 30 * 60_000;                  // how long somebody's still in it after the last word between you all; and after the last of yours to them, however much they talk to each other
const ANSWERED = 3 * 60_000, GROUP = 2 * 60_000;                  // how far back what you answer may have been said to nobody by name; and who's meant when you say something to nobody by name
const HUSH = 6 * 3_600_000, KEY = "lake.hushed";                  // an evening
const MINE = "lake.talk.mine";                                    // one's own talk, for a page that's loaded again: in this tab, and gone with it, since other people's words aren't to stay on somebody's computer

export class Company {
  constructor(ui) { this.ui = ui; this.of = new Map(); this.me = null; globalThis.addEventListener?.("pagehide", () => this.save()); }
  /** Whether they were in it at t. */
  has(id, t = this.ui.live.now()) { const x = this.of.get(id); return !!x && t - x.last < LATELY && t - x.mine < SINCE; }

  /** Each line of the lake's talk (ui.log), in the order it was said: x.ours, whether it's yours. */
  hear(x) {
    const { ui, of } = this, me = ui.live.me, at = (id, mine) => { const p = of.get(id); if (p) { p.last = Math.max(p.last, x.t); if (mine) p.mine = Math.max(p.mine, x.t); } }; if (x.kind !== "said") return;
    x.name ??= ui.live.guests?.get(x.id)?.name; if (x.to) x.toName ??= ui.live.guests?.get(x.to)?.name; if (!me) return; // they may have gone home by the time it's read
    if (x.id === me) {
      x.ours = true; if (!x.to) { x.among = [...of].filter(([, p]) => x.t - p.last < GROUP).map(([id]) => id); for (const id of x.among) at(id, true); return; }
      if (!this.has(x.to, x.t)) { of.set(x.to, { last: x.t, mine: x.t }); for (const e of ui.log) if (e.id === x.to && !e.to && e.t <= x.t && x.t - e.t < ANSWERED) e.ours = true; } else at(x.to, true);
    } else if (ui.meant(x)) { x.ours = true; at(x.id); }
    else if (x.ours = this.has(x.id, x.t) && (!x.to || this.has(x.to, x.t))) { at(x.id); if (x.to) at(x.to); }
  }
  /** Who this page is for has changed. */
  begin() {
    const { ui } = this, was = this.me; this.me = ui.live.me; this.of.clear(); if (was) { const here = new Set(ui.live.said.map(x => x.n)); ui.log = ui.log.filter(x => here.has(x.n)); } // whoever comes next in this tab has none of what the lake told the last one, nor of their talk from before the turn
    const back = this.back(); if (back.length) ui.log = [...back, ...ui.log].sort((a, b) => a.t - b.t);
    for (const x of ui.log) { x.ours = false; this.hear(x); } for (const x of back) x.ours = true;
  }
  // What this tab had before it was loaded again. Of the lines the lake still sends, one that isn't among them has been taken back; of those from before them the page can't know.
  back() {
    let had = null; try { had = JSON.parse(sessionStorage.getItem(MINE)); } catch { /* none, or none allowed */ } if (!this.me || had?.me !== this.me || !Array.isArray(had.lines)) return [];
    const has = new Set(this.ui.log.map(x => x.n)), first = this.ui.live.said?.[0]?.n ?? Infinity; return had.lines.filter(x => !has.has(x.n) && (x.n < first || this.ui.live.aired?.has(x.n))).map(x => ({ ...x, kind: "said" }));
  }
  save() {
    clearTimeout(this.saving); this.saving = null; if (!this.me || this.me !== this.ui.live.me) return; const lines = this.ui.log.filter(x => x.ours && x.kind === "said").map(({ n, t, id, to, words, name, toName }) => ({ n, t, id, to, words, name, toName }));
    try { sessionStorage.setItem(MINE, JSON.stringify({ me: this.me, lines })); } catch { try { sessionStorage.removeItem(MINE); } catch { /* none allowed: it lasts as long as the page */ } }
  }
  /** Taken back: what this tab has put by goes too, whoever's it is and whether or not they're ashore. */
  gone(f) { if (this.me && this.me === this.ui.live.me) return this.save(); try { const had = JSON.parse(sessionStorage.getItem(MINE)); const its = x => f({ ...x, ours: true }); if (had?.lines?.some(its)) sessionStorage.setItem(MINE, JSON.stringify({ ...had, lines: had.lines.filter(x => !its(x)) })); } catch { /* none, or none allowed */ } }
  saveSoon() { this.saving ??= setTimeout(() => this.save(), 1000); }
  /** Whether a line is of that one's talk: all they've said, and what you've said to them. */
  theirs(x, id) { return x.id === id || x.id === this.ui.live.me && (x.to === id || !!x.among?.includes(id)); }

  // Hushed: what they say to others is left out of this page, and what's to you isn't. They aren't told, the lake doesn't know, and it's over by itself. For the one who asked, and not whoever else uses this browser.
  get hushes() { if (!this.quiet) try { this.quiet = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { this.quiet = {}; } return this.quiet; }
  hushed(id) { return this.hushes[`${this.ui.live.me} ${id}`] > Date.now(); }
  hush(id, on) { const it = `${this.ui.live.me} ${id}`, all = Object.fromEntries(Object.entries(this.hushes).filter(([k, t]) => k !== it && t > Date.now())); if (on) all[it] = Date.now() + HUSH; this.quiet = all; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* a private window: for as long as it's open */ } }
  /** Whether a line's left out of the page. */
  leaves(x) { return this.hushed(x.id) && x.id !== this.ui.live.me && !this.ui.meant(x); }
}
