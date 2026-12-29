// When what somebody wrote sounds like a goodbye to their own life, what the lake says (src/care.js), in a panel that
// stays until they close it: the words, somewhere to turn, and their own writing, still theirs. Nothing else changes:
// no dimming, no music, no picture. The lake is as it was, and so are they in it. One press says it was misread.
import { el, btn, needHan, theirWords } from "./dom.js";

const linked = t => t.split(/(https:\/\/findahelpline\.com)/).map(x => (x.startsWith("https://") ? el("a", { href: x, target: "_blank", rel: "noopener" }, x.slice(8)) : x));

// bare: their own words aren't put on the screen again, where somebody in the room may see them (src/believe.js).
export function answered(ui, { text, lang, find, yours, not, bare }) {
  const own = { lang, dir: lang === "ar" ? "rtl" : "ltr" }; if (/^(zh|ja)/.test(lang)) needHan();
  const theirs = () => {
    const words = theirWords(yours.words, { dir: "auto" }), copy = btn(null, yours.copy, async () => { try { await navigator.clipboard.writeText(yours.words); copy.append(" ✓"); } catch { getSelection().selectAllChildren(words); } });
    return el("section", { class: "part", ...own }, el("h3", {}, yours.title), el("div", { class: "said" }, words), el("div", { class: "row", style: "margin-top:10px" }, copy));
  };
  const panel = (text, foot) => ui.show("care", { title: "Heart of the Lake", tall: true, stays: true, body: [text.split("\n\n").map(t => el("p", own, linked(t))), !bare && theirs()].filter(Boolean), foot });
  const find_ = el("a", { class: "main", style: "flex:1 0 100%;text-align:center", href: find.at, target: "_blank", rel: "noopener", ...own }, find.say);
  const misread = not && btn(null, not.say, async () => {
    misread.disabled = true; const r = await ui.do(not.send, { quiet: true }); if (r.care) return answered(ui, r.care);
    const m = r.did?.find(d => d.misread)?.misread; if (!m) { misread.disabled = false; return; }
    // Theirs to say again, by a press of its own: whoever would rather it hadn't shown can just close this.
    const again = m.again && btn(null, m.again.label, async () => { again.disabled = true; const r = await ui.do(m.again.send); if (r.care) return answered(ui, r.care); if (r.ok) ui.close(true); else again.disabled = false; }, own);
    const first = panel(m.text, again).scroll.querySelector("p"); first.tabIndex = -1; first.focus({ preventScroll: true });
  }, own);
  // Where to turn has a row to itself, however narrow the page.
  panel(text, el("div", { style: "display:flex;flex-wrap:wrap;gap:10px;flex:1" }, find_, misread));
}
