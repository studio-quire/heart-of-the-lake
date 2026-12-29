// 舞袖 A love poem with eleven words gone, and two sleeves of words for whichever one you're at. What isn't in the
// raised sleeve falls away. With somebody else there are two sides to it: what you're looking for, and what you know
// and they don't, which you dance to them.
import { el, fullName } from "/ui/dom.js";
import { word, ask, Panel } from "./shared.js";

const SIDES = [["left", "左", "Left sleeve"], ["right", "右", "Right sleeve"]];
export class Sleeves extends Panel {
  constructor(ui) {
    super(ui);
    // Something moved in our dance (a sleeve raised, a word found): fetch how it stands for us.
    this.live.addEventListener("sleeves", e => { const x = e.detail; if (x.people?.includes(this.live.me) && !this.waiting) { this.raised = x.side && { gap: x.gap, side: x.side }; clearTimeout(this.soon); this.soon = setTimeout(() => (this.seen ? this.send("show") : (this.d = null)), 250); } });
  }
  opened() { this.look(); }
  look() { return this.busy(async () => { const r = await ask(this.live, { sleeves: "look" }); this.d = r.game?.sleeves; this.poems = r.game?.poems; this.show(this.live.me ? null : r.text); }); }
  send(what, more = {}) {
    return this.busy(async () => {
      const before = this.d, r = await ask(this.live, { sleeves: what, ...more }), d = r.game?.sleeves;
      if (d) { await this.fall(before, d); this.d = d; }
      this.show(d ? null : r.text);
    });
  }
  // The sleeve that rose keeps its words; the other's fall.
  async fall(was, d) {
    const k = this.at, a = was?.gaps[k], b = d.gaps[k], side = b?.steps[a?.steps.length ?? 0]; if (!a || !b || was.id !== d.id || b.steps.length <= a.steps.length) return;
    const s = this.el.querySelectorAll(".gsleeve"); s.forEach(x => x.classList.add(x.dataset.side === side ? "raised" : "fallen"));
    if (s.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) await new Promise(ok => setTimeout(ok, 750));
  }
  // Once, as a dance begins: look at the two of you from the side.
  beside() {
    const d = this.d, cam = this.ui.cam, at = id => this.ui.guests.all.get(id)?.pos, me = at(this.live.me), o = at(d?.people?.find(id => id !== this.live.me)); if (!me || d?.state !== "on" || this.saw === d.id || cam.mode !== "self") return; this.saw = d.id;
    if (o && Math.hypot(o.x - me.x, o.z - me.z) < 6) cam.yaw = Math.atan2(o.x - me.x, o.z - me.z) + Math.PI / 2; else if (!o) cam.yaw = (this.ui.guests.mine?.facing ?? 0) + 0.5; cam.beside = o && this.d.people.find(id => id !== this.live.me); cam.pitch = 0.08; cam.dist = o ? 4.4 : 3.6;
  }
  show(note) {
    this.el.closest(".panel")?.classList.toggle("low", this.d?.state === "on"); this.beside();
    const d = this.d, say = note && el("p", { class: "soft", role: "status" }, note);
    if (!d) return this.draw(el("p", {}, "A love poem has lost eleven of its words. For each, sixteen that might fit are shared between two sleeves. The dance raises the sleeve the word is in, the others fall away, and so on until you know it."),
      el("p", { class: "soft" }, "Reeve shared them out: the better they could guess a word, the less the dance has to say. To dance it with somebody, choose them on the lake and ask."),
      el("div", { class: "list" }, (this.poems ?? []).map(p => el("button", { type: "button", onclick: () => this.send("begin", { poem: p.id }) }, el("span", { class: "grow" }, el("span", { lang: "zh-Hant", translate: "no" }, p.title[0]), ` · ${p.title[1]}`)))), say);
    const mine = d.gaps.map((x, k) => k).filter(k => !d.gaps[k].done && d.gaps[k].role === "read"), give = d.gaps.map((x, k) => k).filter(k => !d.gaps[k].done && d.gaps[k].role === "dance");
    const other = d.people.map(id => this.live.guests.get(id)).find(g => g && g.id !== this.live.me), two = d.people.length > 1, over = d.state !== "on";
    if (this.of !== d.id) { this.of = d.id; this.side = two ? "dance" : "read"; this.at = null; }
    if (two && !(this.side === "read" ? mine : give).length) this.side = mine.length ? "read" : "dance";
    const list = this.side === "read" ? mine : give; if (!list.includes(this.at)) this.at = list.find(k => k > (this.at ?? -1)) ?? list[0];
    const k = this.at, x = d.gaps[k], reading = this.side === "read";

    const slot = (n, en) => { const g = d.gaps[n], open = g.word, on = !over && n === k; return el(mine.includes(n) ? "button" : "span", { class: `gslot${on ? " on" : ""}${open ? " found" : ""}${g.role === "dance" && !g.done ? " known" : ""}`, ...(mine.includes(n) && { type: "button", "aria-label": `Missing word ${n + 1}`, onclick: () => { this.side = "read"; this.at = n; this.show(); } }) }, open ? (en ? g.word.written : g.word.zh) : en ? "\u2003\u2003" : ""); };
    const paper = el("div", { class: "gpaper gpoem" }, d.lines.map(l => el("p", { class: over || l.zh.some(s => s.gap === k) ? "here" : "" }, el("span", { lang: "zh-Hant", translate: "no" }, l.zh.map(s => (typeof s === "string" ? s : slot(s.gap)))), el("span", {}, l.en.map(s => (typeof s === "string" ? s : slot(s.gap, true)))))), over && el("small", {}, `${d.title.join(" · ")}. ${d.by}`));
    if (over) return this.draw(paper, el("p", {}, `The poem has come back. It's in your chest${two ? ", and in theirs" : ""}, written out whole.`),
      el("div", { class: "row" }, el("button", { type: "button", class: "main", onclick: () => this.ui.open("dictionary") }, "Say what a word is to you"), el("button", { type: "button", class: "btn", onclick: () => { this.d = null; this.look(); } }, "Dance another")));

    const tabs = two && el("div", { class: "tabs", role: "tablist" }, [["read", "To find", mine], ["dance", "To dance", give]].map(([id, t, l]) => el("button", { type: "button", role: "tab", class: "tab", "aria-selected": String(this.side === id), disabled: !l.length, onclick: () => { this.side = id; this.at = null; this.show(); } }, l.length ? `${t} · ${l.length}` : `${t} · done`)));
    const sleeves = x && !x.done && el("div", { class: "gsleeves" }, SIDES.map(([s, c, name]) => {
      const words = x[s].filter(w => !reading || !w.out);
      const inner = [el("h3", {}, el("span", { lang: "zh-Hant", translate: "no" }, c), ` ${name}`), el("div", {}, words.map(w => (reading ? word(w, { onclick: () => this.send(`${k + 1}:${w.zh}`) }) : word(w, { class: `gword${w.zh === x.word.zh ? " it" : ""}` }, "span"))))];
      return reading ? el("section", { class: "gsleeve", "data-side": s }, inner) : el("button", { type: "button", class: "gsleeve give", "data-side": s, "aria-label": `Raise your ${s} sleeve`, onclick: () => this.send(s) }, inner);
    }));
    const them = other ? fullName(other) : "They";
    const lead = !x ? el("p", {}, them, " still has words to dance or to find. Yours are done.") : reading ? el("p", { class: "soft" }, two ? ["Watch ", them, "'s sleeves, and choose the word when you know."] : "Choose the word, or watch the dance.")
      : el("p", {}, "Raise the sleeve that has ", el("b", { lang: "zh-Hant", translate: "no" }, x.word.zh), ` ${x.word.en}`, " in it.", el("span", { class: "gmore" }, " Only you can see the word."));
    this.draw(tabs, paper, lead, sleeves,
      el("div", { class: "row gfoot" }, reading && x && (!two || d.lakeMay) && el("button", { type: "button", class: "main", onclick: () => this.send(`step ${k + 1}`) }, two ? "Let the lake dance it" : "Show me the next sleeve"),
        !reading && x && el("button", { type: "button", class: "btn", onclick: () => this.send("dance") }, "Dance the whole word"),
        el("button", { type: "button", class: "plain", onclick: () => this.send("stop") }, "Stop dancing")), say);
  }
}
