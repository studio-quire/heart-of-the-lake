// The page as a browser's own translator has it. Many read all of it that way. Names, characters and what's in some third language are marked translate="no" where they're made
// (dom.js), which is all that Firefox, Safari and Edge need. Chrome's, which is Google's script, says that it's at work by a class on <html>, a quarter of a second before it touches anything, and two things are seen to for it here, before and as the page changes:
//   - it cuts a sentence at whatever isn't to be translated and trims the pieces, so that "To" and "Crane" were "ZuCrane". Only an ordinary space is trimmed: there's one of another kind put in its place, as wide, at which a line can break as well. A comma or a full stop just after a name went the same way, and is kept with it.
//   - names inside a plain sentence of ours ("You danced with Crane"), or in what a guest has said, are set apart, or they'd be translated with it.
// (Claude Opus 5.6)
import { apart } from "./dom.js";
import { meansAnybody } from "/shared/names.js";

const AT = /(^|\s)translated-(ltr|rtl)(\s|$)/, SPACE = "\u2005", KEPT = "[translate=no], .notranslate", LEAVE = `${KEPT}, script, style, svg, textarea, select, [contenteditable=true]`;
export const byBrowser = () => AT.test(document.documentElement.className);

const INLINE = /^(SMALL|B|I|EM|SPAN|BDI|A)$/, ROUNDS = 60;

/** root: what's watched. names(): what anybody here is called. changed(on): when it's begun, or been put back as it was.
 *  Nothing in here may keep the page from opening, or from going on: the translator can begin at any moment, before there's a name or a button, and one line that threw then was no lake at all for somebody new. So whatever goes wrong is told and passed over. */
export class Translated {
  constructor(root, names, changed = () => {}) {
    this.root = root; this.names = names; this.on = false; this.rounds = 0;
    // Made before the translator has one of its own, so that this one hears of what's new first.
    this.watch = new MutationObserver(rs => this.safely(() => {
      // What's done here comes round again as news, and nothing's to be done a second time. If ever something is, over and over, the page would stand still: then it's left as it is for a second, and begun again.
      if (!this.rounds++) setTimeout(() => (this.rounds = 0)); if (this.rounds > ROUNDS) { this.watch.disconnect(); setTimeout(() => this.safely(() => { this.rounds = 0; if (this.on) { this.all([this.root]); this.watch.observe(this.root, { childList: true, subtree: true }); } }), 1000); throw new Error("the same words over and over"); }
      const at = new Set(); for (const r of rs) for (const n of r.addedNodes) if (!/^FONT$/.test(n.nodeName)) at.add(n); this.all(at);
    }));
    this.safely(() => { new MutationObserver(() => this.look(changed)).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); this.look(changed); });
  }
  look(changed) {
    const on = byBrowser(); if (on === this.on) return; this.on = on;
    if (on) { this.safely(() => this.all([this.root])); this.safely(() => this.watch.observe(this.root, { childList: true, subtree: true })); } else this.safely(() => this.watch.disconnect()); this.safely(() => changed(on));
  }
  safely(f) { try { f(); } catch (e) { if (!this.told) { this.told = true; console.warn("read through a translator:", e?.message ?? e); } } }
  all(nodes) {
    let known = []; this.safely(() => (known = [...new Set(this.names())].filter(n => n && [...n].length > 1 && !meansAnybody(n)).sort((a, b) => b.length - a.length)));
    const some = known.length ? new RegExp(known.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")) : null;
    for (const n of nodes) this.safely(() => this.one(n, known, some));
  }
  one(n, known, some) {
    if (!n.isConnected) return; if (n.nodeType === 3) return this.text(n, known, some); if (n.nodeType !== 1) return; if (n.closest(LEAVE)) return this.beside(n);
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, x => (x.nodeType === 1 && x.matches(LEAVE) ? NodeFilter.FILTER_REJECT : x.nodeType === 3 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)), ts = []; while (w.nextNode()) ts.push(w.currentNode); for (const t of ts) this.text(t, known, some);
  }
  text(t, known, some) {
    if (!t.parentElement || t.parentElement.closest(LEAVE)) return;
    // "Year 9" is a class at school in German and Japanese, and 93 was 1993: the number by itself is only a number.
    const year = /^Year (\d+)$/.exec(t.data.trim()); if (year) { const n = Object.assign(document.createElement("span"), { translate: false, textContent: year[1] }); t.after(n); t.data = `Year${SPACE}`; return this.beside(n); }
    // A name that's all there is of a text of ours is a word of ours, on a button: somebody may be called Dance. (By itself a name has been marked already, where it was made.)
    if (some?.test(t.data) && !(known.includes(t.data.trim()) && !t.parentElement.closest("bdi"))) {
      // What isn't a name there goes back into the words on either side: put back by itself it would come round again, and be one.
      const said = !!t.parentElement.closest("bdi"), now = []; apart(t.data, known).forEach((b, i, bits) => { const x = b.nodeType && said && !this.means(bits, i) ? b.textContent : b; if (typeof x === "string" && typeof now.at(-1) === "string") now[now.length - 1] += x; else now.push(x); });
      if (now.some(b => b.nodeType)) { const put = now.map(b => (b.nodeType ? b : document.createTextNode(b))); t.replaceWith(...put); for (const x of put) this.spaces(x); return; }
    }
    this.spaces(t);
  }
  // Whether a word a guest wrote is somebody's name there, and not May, Will or Grace: at the head of a sentence, only if it's called out by itself ("Crane, look").
  means(bits, i) { const before = bits.slice(0, i).map(b => b.textContent ?? b).join(""), after = bits.slice(i + 1).map(b => b.textContent ?? b).join(""); return !/(^|[.!?…。！？“”"\n]\s*)$/.test(before) || /^\s*([,!?.…:]|$)/.test(after); }
  spaces(t) {
    if (t.nodeType !== 3) return this.beside(t); let s = t.data; if (!/\S/.test(s)) return;
    // What stands next to it on the line, also when one of the two is in a <small> or the like by itself.
    const next = way => { let n = t; while (n && !n[way] && INLINE.test(n.parentNode?.nodeName)) n = n.parentNode; return n?.[way]; }, kept = n => n?.nodeType === 1 && (n.matches(KEPT) || n.childNodes.length > 0 && [...n.childNodes].every(c => c.nodeType === 1 && c.matches(KEPT)));
    if (kept(next("nextSibling"))) s = s.replace(/\s+$/, SPACE);
    if (kept(next("previousSibling"))) { const m = /^([,.;:!?…”)»]+)(\s*)(?=\S|$)/.exec(s); if (m) { const mark = Object.assign(document.createElement("span"), { translate: false, textContent: m[1] + (m[2] && SPACE) }); s = s.slice(m[0].length); if (!s) return void t.replaceWith(mark); t.before(mark); } else s = s.replace(/^\s+/, SPACE); }
    if (s !== t.data) t.data = s;
  }
  // Something not to be translated has come by itself: the words on either side of it.
  beside(e) { for (let n of [e.previousSibling, e.nextSibling]) { const last = n === e.previousSibling; while (n?.nodeType === 1 && INLINE.test(n.nodeName) && !n.matches(LEAVE)) n = last ? n.lastChild : n.firstChild; if (n?.nodeType === 3) this.spaces(n); } }
}
