// What's been said to you, over the field you write in, till you've answered it or put it off: the other talk rolls on, and it doesn't. Whoever's spoken to is often in the middle of typing something else, and by the time they've done, what was said would be in Chat, and what they wrote next would go to nobody by name.
// The field's own To (speaking.js) says whom one's writing to, and what stands here is that one's; whoever else has spoken stands over it in a row, and a press on it turns to them. Nothing's counted, nobody's
// told that it's been seen, and it says no more than that: "A moment" is there for whoever would like to let them know. (Claude Opus 5.6.)
import { el, theirWords, labelled } from "./dom.js";
import { reading } from "./captions.js";
import { SAYS } from "./speaking.js";
import { goesTo, together, togetherTo } from "./along.js";

const LASTS = 10 * 60_000, GONE = 90_000, LINES = 3;              // how long one stays that's never answered; and once whoever said it has gone; and how many of one person's lines
const FOLDS = 8000, ALOFT = 12_000, OPENED = 60_000; // on a phone, how long after it's had time to be read one folds to its first line; how long it's whole at most as the hall flies, or up on the crane; and how long once a press has opened it again
const fresh = x => performance.now() - Math.max(x.t, x.seen ?? 0) < 4500 + reading(x.said.at(-1).words) * (x.seen ? 140 : 70);       // as long as it takes to read, it's given more room

export class ToYou {
  constructor(ui) { this.ui = ui; this.all = new Map(); this.shut = new Map(); this.e = labelled(el("div", { class: "toyou", role: "group", hidden: true }), "Said to you"); }
  here(id) { const g = this.ui.live.guests.get(id); return !!g && !g.away; }
  get(id) { return this.all.get(id); }
  /** n: which line of the lake's talk it is. sure: it was said to them, and not only near them by somebody they're in talk with. about: "under the line you left", for what isn't talk. over: whoever it is may be anywhere, so there's a way over to them. */
  add(by, words, { n, sure, about, over } = {}) {
    const was = this.all.get(by), x = was && !was.about === !about ? was : { by, said: [] }; Object.assign(x, { t: performance.now(), sure: sure || !!was?.sure, about, over, moment: false });
    x.said = [...x.said, { n, words }].slice(-LINES); x.folded = x.opened = 0; x.whole = performance.now(); this.all.delete(by); this.all.set(by, x); this.draw();
  }
  /** They've said something to that one, or put them off. */
  done(id) { if (this.all.delete(id)) this.draw(); }
  /** Put away by their row's own ×: for two minutes what that one says is among the other talk, though it's to them. So nobody can keep a line over somebody's field who doesn't want it there. */
  off(id) { const t = performance.now(); this.shut.set(id, t); this.ui.speaking.let.set(id, t); this.done(id); }
  // Not by the field's ×, which is to speak to everybody: a friend who answers a moment later is still seen to, in a row.
  isOff(id) { return performance.now() - this.shut.get(id) < 120_000; }
  /** Something said was taken back. */
  gone(n) { for (const [id, x] of this.all) if (x.said.some(s => s.n === n)) { x.said = x.said.filter(s => s.n !== n); if (!x.said.length) this.all.delete(id); this.draw(); } }
  clear() { this.all.clear(); this.draw(); }
  /** The latest to say something to them that hasn't been answered nor put off. */
  get waiting() { return [...this.all.values()].findLast(x => x.sure)?.by ?? null; }
  speaks(id) { const x = this.all.get(id); return !!x && fresh(x) && !this.e.hidden; }

  /** A few times a second. */
  tell() {
    const t = performance.now(), { ui } = this;
    for (const [id, x] of this.all) { if (this.here(id)) x.left = null; else x.left ??= t; if (ui.turned?.has(id) || t - x.t > LASTS || x.left && t - x.left > GONE && !(ui.to === id && ui.speaking.busy)) this.all.delete(id); }
    this.draw();
  }
  draw() {
    const { ui } = this, main = this.all.get(ui.to), rows = [...this.all.values()].filter(x => x !== main).slice(innerWidth <= 760 ? -1 : -2), g = id => ui.live.guests.get(id);
    const { tongues } = ui, one = x => [x.by, x.said.map(s => s.n ?? s.words), tongues.state(x.said.map(s => s.n)), x.moment, x.about, x === main && this.folds(x), x === main && goesTo(ui, x), this.here(x.by), ui.mark(g(x.by)), g(x.by)?.name], key = JSON.stringify([main && one(main), rows.map(one)]);
    if (key !== this.key) {
      this.key = key; this.e.hidden = !this.all.size; const who = x => (x.name ??= g(x.by)?.name, ui.called(g(x.by) ?? { name: x.name }));
      this.ui.keeps(this.e, () => this.e.replaceChildren(...rows.map(x => this.row(x, who(x), () => this.turnTo(x.by))), ...(main ? [this.folds(main) ? this.row(main, who(main), () => this.opens(main)) : this.main(main, who(main), g(main.by))] : [])));
      const all = this.e.querySelector(".words"); if (all) requestAnimationFrame(() => { const last = all.lastElementChild, read = last.offsetHeight > all.clientHeight && last.querySelector(".read, .unread"), to = read || (all.children.length > 1 ? last : null); if (to) all.scrollTop = to.offsetTop - all.offsetTop; }); // the newest of them, if they don't all fit; and what it says in theirs, if that one alone doesn't, or a press on a long line seemed to do nothing
    }
    this.e.classList.toggle("fresh", !!main && fresh(main)); const w = this.e.querySelector(".words"), h = this.e.offsetHeight; w?.classList.toggle("more", w.scrollHeight - w.scrollTop - w.clientHeight > 6); if (h !== this.h) { this.h = h; ui.root.style.setProperty("--toyou", h ? `${h + 8}px` : "0px"); }
  }
  // All of what they've said that hasn't been answered, from its beginning
  row(x, who, f) { const { tongues } = this.ui, s = x.said.at(-1); return el("div", { class: "other" }, el("button", { type: "button", onclick: f }, el("span", {}, who), tongues.waits({ n: s.n, id: x.by, words: s.words }) && tongues.mark(), theirWords(x.said.map(s => s.words).join(" "))), el("button", { type: "button", class: "close", "aria-label": "Put it away", title: "Put it away", onclick: () => this.off(x.by) })); }
  /** Whether the one the field's to lies folded, to one line with all of it a press away. Once it's had time to be read; or as they press "A moment". Never for whoever goes by the keyboard or has the page read to them, nor while it's being read in another language, or a finger's on it, or they're writing back. */
  folds(x) {
    const { ui } = this, t = performance.now(), aloft = ui.flies || ui.riding; if (x.about || !ui.handed || ui.aided || ui.speaking.busy || ui.rite || /[^|]/.test(ui.tongues.state(x.said.map(s => s.n))) || !(innerWidth <= 760 || aloft)) return false; if (x.folded) return true; if (x.opened) return x.folded = t - x.opened > (aloft ? ALOFT : OPENED);
    const read = x.said.reduce((n, s) => n + reading(s.words), 0) * 70 + 4500; return x.folded = t - x.whole > (aloft ? Math.min(ALOFT, read) : read + FOLDS);
  }
  opens(x) { x.folded = false; x.opened = performance.now(); this.draw(); }
  main(x, who, g) {
    const { ui } = this, answer = () => this.turnTo(x.by), here = this.here(x.by), goes = here && goesTo(ui, x), { tongues } = ui, lines = x.said.map(s => ({ n: s.n, id: x.by, words: s.words })), read = tongues.button(...lines), act = (label, f) => el("button", { type: "button", class: "plain", onclick: f }, label);
    return el("div", { class: "saying" },
      el("small", {}, who, SAYS[g?.kind] && `, ${SAYS[g.kind]}`, x.about ? `, ${x.about}` : x.sure && ", to you"),
      el("div", { class: "words", onclick: answer, onscroll: () => { x[x.opened ? "opened" : "whole"] = performance.now(); this.draw(); } }, lines.map(s => { const under = tongues.under(s); if (under) x.seen ??= performance.now(); return el("p", {}, theirWords(s.words), under); })),
      el("div", { class: "do" }, read, act("Answer", answer), goes && act(togetherTo(x), () => { together(ui, x); this.draw(); }), x.over && here && act("Go to them", () => ui.do({ go: x.by }, { quiet: true })), !read && !goes /* first things first, and there isn't the width on a phone */ && x.sure && !x.about && here && !x.moment && act("A moment", async () => { x.moment = true; x.folded = ui.handed && !ui.aided; this.draw(); const r = await ui.do({ moment: x.by }, { quiet: true }); if (!r.ok) x.moment = false; })));
  }
  turnTo(id) { this.ui.close(); this.ui.talkTo(id, true); this.draw(); }
}
