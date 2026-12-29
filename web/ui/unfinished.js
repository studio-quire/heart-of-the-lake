// A line somebody has left on the writing table, offered on a slip of paper to whoever has just come ashore and is looking on: it's answered from where they stand, and what became of it is
// told them, here or as they come back. Agents are offered the same table's lines (Doings.can). (Claude Opus 5.6.)
import { el, btn, nameOf, tongue, aName, theirWords } from "./dom.js";
import { reading } from "./captions.js";
import { far } from "/world/far.js";
import { asks } from "/shared/asks.js";

const FIRST = 18_000, STAYS = 60_000, REST = 6 * 60_000, SHUT = 60 * 60_000, MOST = 3, STILL = 1500, LONG = 170; // how long till the first; how long one stays; till the next, if it went by itself, or was put away; how many in one sitting
const kept = { get(k) { try { return JSON.parse(localStorage.getItem("lake.slip") || "{}")[k]; } catch { return undefined; } }, set(x) { try { localStorage.setItem("lake.slip", JSON.stringify({ ...JSON.parse(localStorage.getItem("lake.slip") || "{}"), ...x })); } catch { /* not kept, then */ } } };
const open = w => !/[.!。！…]["”’'」』)]*\s*$/.test(w.replace(/\s*[—–-]+\s*[\p{L} ]{2,24}$/u, "")), named = w => /^\s*\p{L}{2,20}[:：]/u.test(w); // a question, or left off in the middle (a name under it is no end); and one that begins with somebody's name is for them
const KNOWS = /\b(here|lake|ashore|shore|crane|rope|pulls?|sleeper|centur(y|ies)|table|stone)\b|湖|岸|鶴|鹤|繩|绳|世紀|這裡|这里/i; // what somebody a few seconds ashore has nothing to say to
// And what a stranger's first minute shouldn't open on, however good a line it is: it's on the table for whoever goes there.
const HEAVY = /\b(?:die[ds]?|dying|dead|death|kill\w*|grave|funeral)\b|死|墳|坟/i;

// What's asked, by itself, of something long, unless it leans on what was said before it.
const LEANS = /^(and|but|so|or|then)\b|\b(yours|it|its|that|this|these|those|them|they|their|one|ones|same|too|either|he|she|his|her|him)\b|[它他她那這这]/i;
const brief = w => { const last = reading(w) > 75 && asks(w) && w.trim().match(/[^.!?。！？…]+[?？]["”’'」』)]*$/)?.[0].replace(/^["”’'」』)\s]+/, ""); return last && last.length > 14 && !LEANS.test(last) ? last : w; };

export class Unfinished {
  constructor(ui) {
    Object.assign(this, { ui, up: null, shown: 0, free: 0, due: Infinity, mine: new Set() }); const seen = Date.now() - (kept.get("written") ?? kept.get("shown") ?? Infinity) > 30 * 60_000 ? kept.get("written") ? "back written" : "back shown" : null;
    ui.live.addEventListener("you", e => { if (!e.detail.id) return this.down(); if (this.due === Infinity) this.due = performance.now() + FIRST; if (seen) far(seen); });
    ui.live.addEventListener("lines", () => { const l = this.up && ui.live.lines.find(l => l.id === this.up.l.id); if (this.up && !this.fits(l)) this.down(); }); // taken back, or full
  }

  // Which one: something that asks to be answered, short enough for a phone, from somebody else, that they haven't been shown. Best of all one whose writer is ashore to be told of it.
  fits(l) { const { ui } = this, as = l?.answers ?? [], me = ui.live.me; return !!l && l.by !== me && !ui.turned?.has(l.by) && as.length < 5 && !as.some(a => a.by === me) && reading(l.words) <= LONG && !named(l.words) && !HEAVY.test(l.words) && (asks(l.words) || open(l.words)); }
  here(id) { const g = this.ui.live.guests.get(id); return g && !g.away ? g : null; }
  // The best goes to half of those who land and the next to half of the rest, and so on: if it went to everybody, it would be one line for hours, and the others would lie there. One about the lake is only drawn if its writer's ashore, or there's nothing else.
  pick() {
    const seen = kept.get("seen") ?? [], now = this.ui.live.now(), worth = l => (this.here(l.by) ? 3 : 0) + (l.answers?.length ? 0 : 2) + (asks(l.words) ? 1 : 0) - (KNOWS.test(l.words) ? 2.5 : 0) - reading(brief(l.words)) / 45 - (now - l.t) / 4 / 3_600_000;
    const all = this.ui.live.lines.filter(l => this.fits(l) && !seen.includes(l.id)).sort((a, b) => worth(b) - worth(a)), some = all.filter(l => !KNOWS.test(l.words) || this.here(l.by)), from = some.length ? some : all;
    return from.find(() => Math.random() < 0.5) ?? from[0] ?? null;
  }

  /** Whether they're free to be offered anything: standing there looking, and nobody speaking to them or asking them something. beside: something of the lake's is in reach. company: it's of somebody who's there, so strolling about is no reason against it. */
  quiet(beside, company, strolling) {
    const { ui } = this, m = ui.guests.mine, a = ui.me?.act; if (!m || ui.quiet || ui.easy && !company || ui.sheet || ui.rite || ui.attending || ui.aiming || ui.asks.size || ui.asking || ui.speaking.busy || ui.root.matches(".bare, .hushed, .calm") || ui.cam.mode !== "self" || ui.me?.place === "ferry" || ui.place.hallNow.flight || ui.flies || ui.place.below || ui.riding || ui.riteSeen()) return false;
    if (ui.air.lines.some(l => l.kind === "tome" || l.kind === "rite" || l.kind === "note") || ui.toyou.all.size || [...ui.withs.values()].some(t => performance.now() - t < 45_000)) return false; if (this.up) return true;
    return (strolling || !(m.speed > 0.05) && !ui.steer.goal) && !beside && !(a?.with?.length) && !ui.sleeves.beside.some(id => this.here(id)) /* in the dance, there's somebody to say hello to */ && !ui.root.querySelector(":scope > :is(.offered, .undo)");
  }
  /** A few times a second. */
  tell(beside) {
    const t = performance.now(), ok = this.quiet(beside); if (this.up) { if (!ok) this.down(this.ui.sheet ? 20_000 : 30_000); else if (t > this.up.till) this.down(REST); return; }
    if (!ok) { this.free = 0; return; } this.free ||= t; if (t < this.due || t - this.free < STILL || this.shown >= MOST || Date.now() < (kept.get("shut") ?? 0)) return; const l = this.last && this.fits(this.ui.live.lines.find(x => x.id === this.last)) ? this.ui.live.lines.find(x => x.id === this.last) : this.pick(); if (l) this.show(l); else this.due = t + 20_000;
  }
  // It lies among what's in reach (.near), over nothing: only what they're asked, and the whole of it on the sheet it opens.
  show(l) {
    const g = this.here(l.by), again = this.last === l.id, q = asks(l.words); this.last = null;
    const e = el("div", { class: "paper", role: "status" }, el("button", { type: "button", class: "asks", onclick: () => this.write(l) }, el("small", {}, aName(g ? nameOf(g) : l.name), g ? q ? ", who's here, asks" : ", who's here, began this" : q ? " asked" : " began this"), theirWords(brief(l.words)), el("small", {}, q ? "Answer" : "Finish it")),
      el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: () => { far("line shut"); kept.set({ shut: Date.now() + SHUT }); this.down(Infinity); this.ui.around(); } }));
    this.up = { l, e, till: performance.now() + STAYS }; if (!again) { this.shown++; kept.set({ shown: Date.now(), seen: [l.id, ...(kept.get("seen") ?? [])].slice(0, 60) }); } far("line shown");
  }
  // rest: till there may be another. One that had to make way for something is the next one, when that's over.
  down(rest = REST) {
    const u = this.up; if (!u) return; this.up = null; u.e.remove(); this.free = 0; this.due = performance.now() + rest; if (rest < REST) this.last = u.l.id;
  }

  write(l) {
    const { ui } = this; far("line opened"); this.down(REST); const t = ui.field("answer" + l.id, { rows: 3, maxlength: 280, placeholder: "A few words will do", "aria-label": "Your answer" });
    const b = el("button", { type: "button", class: "main", onclick: async () => { const v = t.value.trim(); if (!v) return t.focus(); b.disabled = true; const r = await ui.do({ answer: l.id, words: v, here: "yes" }); b.disabled = false; if (!r.ok) return; t.sent(); far("line written"); kept.set({ written: Date.now() }); this.mine.add(l.id); if (ui.sheet?.kind === "unfinished") ui.close(); } }, "Write it underneath");
    ui.show("unfinished", { zh: "書案", title: "The writing table", body: [el("div", { class: "said" }, theirWords(l.words), el("small", {}, aName(l.name), { agent: " says they're an AI", person: " says they're a person" }[ui.live.guests.get(l.by)?.kind])), t, el("p", { class: "soft" }, "It goes under theirs, with your name, and anybody can read it.")], foot: b }); t.focus();
  }

  // ---- what became of it ----

  /** News of a line, theirs or one they wrote under: in the page's own way, and with a word back if whoever it's from is ashore. True if it's been shown. */
  news(n) {
    const { ui } = this; if (!n.line) return false; const on = this.mine.has(n.line); if (!n.words) { if (on) far("line read"); return on && ui.withs.has(n.from); /* they've said so themselves by now */ } if (on) far("line answered");
    const g = ui.live.guests.get(n.from), own = ui.live.lines.some(l => l.id === n.line && l.by === ui.live.me); if (!ui.noted([n.text])) return false;
    // Ashore, they're a press away; gone, it's only told.
    const whose = own ? " wrote under the line you left: " : " wrote below what you wrote: ", said = theirWords(`“${n.words.replace(/[“”"]/g, "'")}”`);
    if (this.here(n.from)) { ui.heardOnly(aName(nameOf(g)), whose, said.cloneNode(true)); ui.toyou.add(n.from, n.words, { n: n.line, sure: true, about: own ? "under the line you left" : "below what you wrote", over: true }); ui.speaking.spokenTo(n.from); }
    else ui.air.add({ kind: "news", words: [aName(nameOf(g ?? ui.live.lines.find(l => l.id === n.line)?.answers?.find(a => a.by === n.from))), whose, said] }); return true;
  }
  /** Somebody has spoken to them: over what they wrote, if it's one of those they wrote to; or over their hello. */
  spokenTo(id) { if (this.hailed?.has(id)) far("hello answered"); if (this.ui.live.lines.some(l => this.mine.has(l.id) && (l.by === id || l.answers.some(a => a.by === id)))) far("line answered"); }

  // ---- in the dance ----

  /** A word to whoever's beside them, with one press; the next thing between them can be a sleeve. */
  async hello(id) { const g = this.ui.live.guests.get(id); if (!g) return; (this.hailed ??= new Map()).set(id, performance.now()); far("hello"); this.ui.speaking.address(id); const r = await this.ui.do({ say: tongue.say(`Hello, ${nameOf(g)}`), to: id }, { quiet: true }); if (!r.ok) this.hailed.delete(id); }
  greeting(id) { return performance.now() - (this.hailed?.get(id) ?? -Infinity) < 4800; }
  greeted(id) { return !!this.hailed?.has(id) || this.ui.withs.has(id); }
}
