// Which of your own people has just come ashore, for whoever has the lake open and may not be looking: a sound of theirs (web/sound/own.js), and behind another page the page's title says who, till it's looked at.
// (A guest's wish. Claude Opus 5.6.)
//   - It says that they've come and nothing else: not that they haven't, nor that they've gone, nor how long it's been. Some won't be back.
//   - The lake says of whom (`theirs`; Lake.comes).
//   - Somebody whose line drops, or who comes and goes again and again, has come once (VISIT, src/lake.js). So has an agent that looks in every few minutes.
import { nameOf, tongue } from "./dom.js";

const SOON = 60_000;            // ms: between their being seen to come and the lake's word of it, whichever's first
const EACH = 30 * 60_000;       // the same one's again. Each that nothing was done after doubles it, up to two hours
const APART = 5 * 60_000;       // between any two but those one's married to, doubled so too, up to five hours: somebody may have sixty friends
const ROOM = 5000;              // before one of those: the last is still sounding
/** For whom it sounds, as somebody has chosen (sounds.js). */
export const FOR = { none: [], family: ["marriage", "kinship"], all: ["marriage", "kinship", "friendship"] }, USUAL = "family";
const doubled = (n, most) => 2 ** Math.min(most, Math.max(0, n - 1));

export class Comers {
  constructor(ui, now = () => performance.now()) {
    Object.assign(this, { ui, now, here: new Set(), seen: new Map() /* when somebody was seen to come */, word: new Map() /* and when the lake said that they're theirs */, rung: new Map(), any: { t: -Infinity, n: 0 }, titled: [] });
    const { live } = ui, on = (t, f) => live.addEventListener(t, e => f(e.detail)), looked = () => this.looking && this.title([]);
    on("arrive", g => this.is(g)); on("guest", ({ g, changed }) => "away" in changed && this.is(g)); on("leave", g => this.gone(g.id)); on("all", () => this.all()); on("theirs", ids => { for (const id of ids) { this.word.set(id, this.now()); this.both(id); } }); if (live.guests.size) this.all();
    addEventListener("focus", looked); document.addEventListener("visibilitychange", looked);
  }
  get looking() { return !document.hidden && document.hasFocus(); }
  // The line dropped, and is back: whoever came meanwhile has come. The first time, everybody was here already.
  all() { const { guests } = this.ui.live, first = !this.begun; this.begun = true; for (const id of [...this.here]) if (!guests.has(id)) this.gone(id); for (const g of guests.values()) first ? !g.away && this.here.add(g.id) : this.is(g); }
  gone(id) { this.here.delete(id); this.seen.delete(id); if (this.titled.some(g => g.id === id)) this.title(this.titled.filter(g => g.id !== id)); }
  is(g) { if (g.away) return this.gone(g.id); /* the lake may bring somebody's body in for what they'd agreed to, without them */ if (this.here.has(g.id)) return; this.here.add(g.id); this.seen.set(g.id, this.now()); this.both(g.id); }
  both(id) { const t = this.now(), g = this.ui.live.guests.get(id); if (!g || !(t - this.seen.get(id) < SOON && t - this.word.get(id) < SOON)) return; this.seen.delete(id); this.word.delete(id); this.came(g); }
  came(g) {
    const { ui } = this, x = ui.live.me && !ui.rite && !ui.turned?.has(g.id) && (ui.chest?.people ?? []).find(x => x.id === g.id); if (!x || !FOR[ui.sound.own?.comes ?? USUAL]?.includes(x.is)) return;
    const t = this.now(), wed = x.is === "marriage", had = this.rung.get(g.id), heeded = ui.sound.calls?.stirred ?? -Infinity, n = r => (r.t > heeded ? r.n : 0), any = this.any;
    if (had && t - had.t < EACH * doubled(n(had), 2) || t - any.t < (wed ? ROOM : APART * doubled(n(any), 6))) return;
    this.rung.set(g.id, { t, n: (had ? n(had) : 0) + 1 }); this.any = { t, n: n(any) + 1 }; const says = !this.looking, undo = () => { if (!says && this.any.t === t) { had ? this.rung.set(g.id, had) : this.rung.delete(g.id); this.any = any; } };
    if (says) this.title([g, ...this.titled.filter(y => y.id !== g.id)]); Promise.resolve(ui.sound.comes?.(g)).then(heard => heard || undo(), e => { undo(); console.warn("whoever has come:", e.message); });
  }
  // Whoever one's married to stays first, and there's only ever the one name, since a tab has no room for more.
  title(all) {
    if (!this.titled.length && all.length) this.plain = document.title; this.titled = all; if (this.plain === undefined) return;
    const wed = new Set((this.ui.chest?.people ?? []).filter(x => x.is === "marriage").map(x => x.id)), g = all.find(g => wed.has(g.id)) ?? all[0]; document.title = g ? `${tongue.say(`${nameOf(g)} is here`)} · ${this.plain}` : this.plain; if (!g) this.plain = undefined;
  }
}
