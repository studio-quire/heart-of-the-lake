// 湖典 The dictionary: what people here have said words are to them, a page for each word, a place to write yours,
// and any line read word by word.
import { el, needHan, aName, theirWords } from "/ui/dom.js";
import { gloss, known } from "/shared/games/gloss.js";
import { han, ask, Panel } from "./shared.js";

const COLOURS = ["#7d3240", "#6d5a35", "#3f6a5d", "#40587c", "#6a4a73", "#8a5330"];
export class Dictionary extends Panel {
  constructor(ui) { super(ui); this.tab = "words"; for (const e of ["entry", "unentry"]) this.live.addEventListener(e, () => { this.stale = true; }); }
  opened() { needHan(); this.home(); }
  async home() { this.word = null; await this.busy(async () => { const r = await ask(this.live, { dictionary: "yes" }); this.list = r.game?.dictionary; this.show(this.list ? null : r.text); }); }
  async page(w) { await this.busy(async () => { const r = await ask(this.live, { dictionary: w }); this.word = r.game?.word && { ...r.game.word, asked: w }; this.show(this.word ? null : r.text); }); this.el.closest(".body")?.scrollTo(0, 0); }
  async more() { await this.busy(async () => { const r = await ask(this.live, { dictionary: String(this.list.page + 1) }), d = r.game?.dictionary; if (d) this.list = { ...d, entries: [...this.list.entries, ...d.entries] }; this.show(); }); }
  show(note) {
    const say = note && el("p", { class: "soft", role: "status" }, note);
    if (this.word) return this.draw(this.wordPage(), say);
    const tabs = el("div", { class: "tabs", role: "tablist" }, [["words", "Words"], ["read", "Word by word"]].map(([id, t]) => el("button", { type: "button", role: "tab", class: "tab", "aria-selected": String(this.tab === id), onclick: () => { this.tab = id; this.show(); } }, t)));
    this.draw(tabs, this.tab === "read" ? this.reading() : this.words(), say);
  }
  words() {
    const find = el("input", { class: "field", placeholder: "Any word, in any language", "aria-label": "Look up a word", maxlength: "40", enterkeyhint: "search" });
    const form = el("form", { class: "gfind", onsubmit: e => { e.preventDefault(); if (find.value.trim()) this.page(find.value.trim()); } }, find, el("button", { class: "btn" }, "Look up"));
    return [form, this.list && el("div", { class: "gentries" }, this.list.entries.map(e => this.entry(e, true))), this.list && !this.list.last && el("button", { type: "button", class: "btn", onclick: () => this.more() }, "Older words")];
  }
  entry(e, link) {
    // On a word's own page its name is already over everything; only a meaning of their own is worth repeating.
    const plain = !link && this.word?.base && (!e.meaning || e.meaning === this.word.base.en), head = plain ? null : [e.zh && han(e.zh, "ghead"), e.head !== e.zh && aName(e.head, { class: e.zh ? "" : "ghead" }), " ", theirWords(e.meaning.toLowerCase() === e.head.toLowerCase() ? "" : e.meaning, { class: "soft" })];
    return el(link ? "button" : "div", { ...(link && { type: "button", onclick: () => this.page(e.zh || e.head) }), class: "gentry" }, head && el("p", {}, head), e.tome && el("p", { class: "gtome" }, aName(e.tome)), el("small", {}, aName(e.name), !link && e.from === this.live.me && el("button", { type: "button", class: "plain", onclick: () => this.busy(async () => { await ask(this.live, { undefine: e.id }); }).then(() => this.page(this.word.asked)) }, "Take it out")));
  }
  wordPage() {
    const w = this.word, b = w.base, mine = w.entries.find(e => e.from === this.live.me);
    const meaning = !b && el("input", { class: "field", maxlength: "120", placeholder: "What it means" , "aria-label": "What it means" }), tome = el("textarea", { class: "field", maxlength: "140", rows: "2", placeholder: "somebody's still up", "aria-label": "What it is to you" });
    if (mine) { tome.value = mine.tome; if (meaning) meaning.value = mine.meaning; }
    const note = el("p", { class: "soft", role: "status" });
    const send = () => this.busy(async () => { const r = await ask(this.live, { define: b?.zh || w.asked, ...(meaning?.value.trim() && { meaning: meaning.value.trim() }), ...(tome.value.trim() && { tome: tome.value.trim() }) }); this.sent = r.ok; if (!r.ok) note.textContent = r.text; }).then(() => this.sent && this.page(w.asked));
    return [el("button", { type: "button", class: "plain gback", onclick: () => this.home() }, "All the words"),
      el("div", { class: "gbig" }, b ? [han(b.zh), el("div", {}, el("i", {}, b.pinyin), el("p", {}, b.en))] : el("p", { class: "ghead" }, theirWords(w.asked))),
      w.entries.length ? el("div", { class: "gentries" }, w.entries.map(e => this.entry(e))) : el("p", { class: "soft" }, b ? "Nobody has said what it is to them yet." : "It isn't in the dictionary yet."),
      el("section", { class: "part" }, el("h3", {}, mine ? "What it is to you now" : "What is it to you?"), meaning, tome, el("button", { type: "button", class: "main", onclick: send }, mine ? "Write it again" : "Write it in"), note)];
  }
  reading() {
    const out = el("div", { class: "ggloss", "aria-live": "polite" }), text = el("textarea", { class: "field", maxlength: "200", rows: "2", placeholder: "今夜月明, or a line of your own", "aria-label": "A line to read word by word" });
    const draw = tokens => out.replaceChildren(...tokens.map((t, i) => (t.plain ? document.createTextNode(t.text) : this.token(t, i))));
    text.value = this.line ?? ""; const read = () => { this.line = text.value; draw(gloss(text.value || "今夜月明")); clearTimeout(this.later); if (text.value.trim()) this.later = setTimeout(async () => { const line = text.value, r = await ask(this.live, { translate: line }); if (r.game?.gloss && line === text.value) draw(r.game.gloss); }, 900); };
    text.addEventListener("input", read); read();
    return [text, out, el("p", { class: "soft" }, "Choose a word to see what it is to people here.")];
  }
  token(t, i) {
    const w = t.zh && t.zh !== t.text ? [han(t.zh), el("span", {}, t.text)] : [/\p{Script=Han}/u.test(t.text) ? han(t.text) : theirWords(t.text, { class: "glatin" }), el("span", {}, t.en || t.theirs?.meaning || "")];
    return el("button", { type: "button", class: `gtoken${t.theirs ? " theirs" : ""}`, title: t.theirs?.tome || t.pinyin || null, style: `--dye:${COLOURS[i % COLOURS.length]}`, onclick: () => this.page(t.zh || known(t.text)?.zh || t.text) }, w);
  }
}
