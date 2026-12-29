// 缺字 A verse on paper with one word missing, seven it could be, and then what the poet put, what Reeve would
// have, and what's yours for it.
import { el, fullName } from "/ui/dom.js";
import { han, word, ask, Panel, GAP } from "./shared.js";

const HOW = {
  flower: "You and Reeve would have said it together.",
  silk: "Reeve would only have wondered. The word is yours.",
  taught: "Reeve would never have thought of it, so you've taught them a word. They give you a line of their own.",
  own: "This one is yours: the verse with your word in it.",
};
export class Verse extends Panel {
  opened() { if (!this.v || !this.live.me) this.fetch("yes"); }
  fetch(which) { return this.busy(async () => { const r = await ask(this.live, { verse: which }); if (r.game?.verse) this.v = r.game.verse; this.show(r.game?.verse ? null : r.text); }); }
  choose(w) { return this.busy(async () => { const r = await ask(this.live, { verse: w.zh }); if (r.game?.verse) this.v = r.game.verse; this.show(r.game?.verse ? null : r.text); this.el.querySelector(".gafter")?.focus({ preventScroll: true }); this.el.querySelector(".gafter")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }); }
  show(note) {
    const v = this.v; if (!v) return this.draw(el("p", { class: "soft" }, note || "…"));
    const d = v.done, w = z => v.words.find(x => x.zh === z), poet = d && w(d.poet), reeves = d && w(d.reeves), yours = d && w(d.yours);
    const zh = v.zh.split(/(?<=[，。？])/).map(c => el("span", {}, c.split(GAP).flatMap((s, i) => (i ? [el("mark", { class: d ? "found" : "" }, d ? d.poet : ""), s] : [s]))));
    const en = (x, cls) => el("p", { class: cls }, v.en.split(GAP).flatMap((s, i) => (i ? [el("em", {}, x ?? "\u2003\u2003\u2003"), s] : [s])));
    const paper = el("div", { class: "gpaper" }, el("p", { class: "gverse", lang: "zh-Hant", translate: "no" }, zh), en(poet?.en, d ? "" : "gopen"), d && el("small", {}, d.by));
    if (!d) return this.draw(paper, el("div", { class: "gwords" }, v.words.map(x => word(x, { onclick: () => this.choose(x) }))), el("p", { class: "soft" }, "Choose the word you think is missing. Then you'll see what the poet wrote, and what Reeve would have said."), note && el("p", { class: "soft" }, note));
    const three = [["You", yours], ["The poet", poet], ["Reeve", reeves]].map(([who, x]) => el("div", { class: x === poet ? "same" : "" }, el("small", {}, who), word(x, {}, "div")));
    const who = d.who && this.live.guests.get(d.who), others = d.others > 0 && el("p", { class: "soft" }, who ? [fullName(who), " put ", han(d.yours), " here too."] : d.others > 1 ? [`${d.others} others have put `, han(d.yours), " here."] : ["Somebody else has put ", han(d.yours), " here."]);
    this.draw(paper, el("div", { class: "gthree" }, three),
      el("div", { class: "gafter", tabindex: "-1" }, reeves !== poet && el("div", { class: "ghers" }, el("small", {}, "Reeve's verse"), en(reeves.en)), d.after && el("p", {}, d.after), others, d.gift && gift(d)),
      el("button", { type: "button", class: "main", onclick: () => this.fetch("another") }, "Another verse"));
  }
}
const gift = d => el("div", { class: `ggift ${d.gift.what === "verse" ? "gline" : d.gift.what === "silk" ? "gslip" /* .silk is the ribbon's, in the corner of the page */ : d.gift.what}` }, el("p", {}, HOW[d.how]),
  el("div", { style: d.gift.colour ? `--dye:${d.gift.colour}` : null }, el("b", { lang: "zh-Hant", translate: "no" }, d.gift.zh), el("span", {}, d.how === "silk" ? `${d.gift.pinyin}, ${d.gift.en}` : d.gift.en)), el("small", {}, "It's in your chest."));
