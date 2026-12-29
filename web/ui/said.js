// The page in another language. The panels go on being written in English; this watches what's put on the page and, before
// it's drawn, puts the language's own words (a folder like shared/chinese/, by lang.js) in place of our English, giving a
// sentence's pieces the order that language has them in. What guests wrote is in <bdi> or a field, or under a language of its
// own, and is never touched.
import { el, tongue, plainly } from "./dom.js";
import { answers } from "/shared/said.js";

const ATTRS = ["aria-label", "title", "placeholder", "alt"], LATIN = /[a-z]{2}/i, HAN = /^([\u3400-\u9fff]+) [a-z]/i;
// What no language is put in place of: the character somebody's told apart by (dom.js, mark; at the head of a kept page there's another .mark, which is ours). (A character of ours has translate="no" too, for browsers that translate by themselves, and is written the way the reader writes it all the same.)
const KEPT = "i.mark, [translate=no]:not([lang|=zh])";

export class Page {
  constructor(ui, language) {
    const L = this.L = language; this.root = ui.root; this.live = ui.live; this.c = new L.Said(...L.page); this.titles = new L.Said(L.titles); this.missing = new Set(); this.lake = answers(L, plainly, this.missing);
    this.ran = new WeakMap(); this.had = new WeakMap(); this.version = 0; this.on = false; this.spent = 0;
    this.watch = new MutationObserver(rs => this.changed(rs));
    document.head.append(el("link", { rel: "stylesheet", href: L.css }));
  }
  // which: the script, for a language that has two; null puts the English back.
  set(l) {
    const which = l?.split("-")[1]; this.on = !!l; this.version++; this.watch.disconnect(); this.title ??= document.title;
    if (this.on) for (const c of [this.c, this.titles]) c.set(which);
    this.lake.set(which); this.live.before = this.on ? m => this.heard(m) : null; for (const r of this.live.ceremonies.values()) this.heard({ ceremony: r }); this.live.inParts?.(this.on);
    tongue.say = this.on ? s => this.c.text(s) ?? s : s => s; tongue.named = this.on && this.L.named ? n => this.L.named(n, this.c) : n => n; tongue.told = this.on ? t => { const ours = this.c.one(t); return ours === null ? this.lake.told(t) : this.c.in(ours); } : null;
    document.title = this.on ? this.title.split(" · ").map(t => this.titles.text(t) ?? this.c.text(t) ?? t).join(" · ") : this.title;
    this.walk(this.root); if (this.on) this.watch.observe(this.root, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  }
  ours(e) { if (e.closest(`bdi, [dir=auto]:not(.titled, input, textarea), svg, script, style, ${KEPT}`)) return false; const l = e.closest("[lang]"); return !l || l === document.documentElement || !!this.L.own?.test(l.lang); }
  // Whatever the lake says comes with its pieces (parts): kept by, till it's shown.
  heard(m) {
    const all = [...(m.did ?? []), ...(m.became ?? []), ...(m.news ?? []), ...(m.card?.saw ?? []), ...[m.ceremony, ...(m.ceremonies ?? []), ...(m.events ?? []).map(e => e.ceremony)].flatMap(r => r?.steps ?? [])].filter(x => x.parts);
    for (const x of all) this.lake.heard(x.text, x.parts); if (m.did?.length > 1 && m.did.every(d => d.parts)) this.lake.heard(m.text, m.did.flatMap((d, i) => (i ? [" ", ...d.parts] : d.parts)));
  }
  changed(records) {
    const t0 = performance.now(), at = new Set(), names = this.root.querySelector(":scope > .names");
    for (const r of records) {
      if (r.type === "attributes") { if (this.ours(r.target)) this.attr(r.target, r.attributeName); continue; }
      // Names in the air come and go all the time in a crowd, and only "Away" and the like under them is ours.
      if (r.target === names) { for (const n of r.addedNodes) for (const s of n.children) if (s.className === "slip" || /^(SMALL|B)$/.test(s.tagName) && !s.firstElementChild) this.run(s); continue; }
      if (r.addedNodes.length) { at.add(r.target); for (const n of r.addedNodes) if (n.nodeType === 1) at.add(n); }
    }
    for (const e of at) if (e.isConnected && this.ours(e)) if ([...at].some(o => o !== e && o === e.parentElement)) continue; else this.walk(e);
    this.spent += performance.now() - t0;
  }
  walk(e) {
    if (e.matches(`bdi:not(.titled), [dir=auto]:not(.titled, input, textarea), svg, script, style, ${KEPT}, .hers, .card > p[lang]`) || e !== this.root && e.lang && !this.L.own?.test(e.lang)) return;
    for (const a of ATTRS) if (e.hasAttribute(a)) this.attr(e, a);
    // The century's line stays as it was written. A word's own tile is its character; an address is an address; a verse with its Chinese over it needs no English.
    if (e.matches("textarea, .keyword, .card > [lang] + p")) return; if (e.matches(".tile, .gword")) return this.run(e.querySelector("b"));
    this.run(e);
    for (const x of [...e.children]) this.walk(x);
    this.labels(e);
  }
  attr(e, a) {
    const had = this.had.get(e) ?? {}, is = e.getAttribute(a), was = had[a]?.now === is ? had[a].was : is; if (had[a]?.now === is && had[a].v === this.version || !was) return;
    const now = this.on ? (a === "title" && this.L.looks[was] ? this.c.in(this.L.looks[was][1]) : this.c.text(was) ?? was) : was;
    this.had.set(e, { ...had, [a]: { was, now, v: this.version } }); if (now !== is) e.setAttribute(a, now);
  }
  english(e, a) { const h = this.had.get(e)?.[a]; return h && h.now === e.getAttribute(a) ? h.was : e.getAttribute(a); }

  // What an element holds, as one sentence made of text and whatever else stands in it.
  run(e) {
    const kids = [...e.childNodes].filter(n => n.nodeType === 1 || n.nodeType === 3), r = this.ran.get(e), same = r && r.now.length === kids.length && r.now.every((n, i) => n === kids[i] && (n.nodeType !== 3 || n.data === r.text[i]));
    if (same && r.v === this.version) return;
    const was = same ? r.was : kids.map(n => (n.nodeType === 3 ? n.data : n)); if (!was.some(x => typeof x === "string" && x.trim())) return;
    const out = this.on ? this.put(e, was) : was; if (!same && out === was) return;
    const now = out.filter(x => x !== "").map(x => (typeof x === "string" ? document.createTextNode(x) : x)); e.replaceChildren(...now);
    this.ran.set(e, { was, now, text: now.map(n => n.data), v: this.version });
  }
  put(e, was) {
    const br = was.findIndex(x => x.tagName === "BR"); if (br >= 0) return [...this.put(e, was.slice(0, br)), was[br], ...this.put(e, was.slice(br + 1))];
    const c = e.classList.contains("lake") && !was.some(x => x.tagName === "A") ? this.lake.c : this.c;
    const text = was.length === 1 && typeof was[0] === "string" ? was[0].trim() : null;
    if (e.lang) return !this.L.how.script ? was : was.map(x => (typeof x === "string" ? this.c.in(x) : x));                 // that language already, beside the English
    if (e.classList.contains("titled")) { const t = this.titles.text(text ?? ""); return t === null ? was : [t]; }
    // Words that mean what they mean by where they stand.
    const there = text && this.L.within?.[e.parentElement?.classList[0]]?.[text]; if (there) return [this.c.in(there)];
    if (text && e.tagName === "BUTTON" && this.L.looks[this.english(e, "title")]) return [this.c.in(this.L.looks[this.english(e, "title")][0])];
    if (text && e.tagName === "SMALL" && e.parentElement?.tagName === "SUMMARY") { const x = this.L.folds[this.ran.get(e.parentElement)?.was.findLast(x => typeof x === "string" && x.trim())?.trim()]?.[text]; if (x) return [this.c.in(x)]; }
    // Sung or told in both, where one is the reader's: that one is enough.
    if (this.L.own && e.parentElement?.classList.contains("sung") && HAN.test(text ?? "")) return [this.c.in(text.match(HAN)[1])];
    const both = was.some(x => x.nodeType === 1 && this.L.own?.test(x.lang)); if (both && (e.matches(".sung, .slip, h1, .when > span, .blessings h2") || e.tagName === "SMALL" && e.closest(".list"))) return was.filter(x => typeof x !== "string" || !LATIN.test(x));
    if (!was.some(x => typeof x === "string" && LATIN.test(x))) return was;
    const texts = was.flatMap((x, i) => (typeof x === "string" && LATIN.test(x) ? [i] : [])), first = texts[0], last = texts.at(-1);
    if (was.length > 1 && was.length < 160) for (let i = 0; i <= first; i++) for (let j = was.length; j > last; j--) {
      if (i === first && j === last + 1 && texts.length === 1) break;                              // that's the text by itself: below
      const x = c.parts(was.slice(i, j)); if (x) return [...was.slice(0, i), ...x, ...was.slice(j)];
    }
    let some = false; const each = was.map(x => { if (typeof x !== "string" || !LATIN.test(x)) return x; const t = c.text(x); if (t === null) { if (both && e.classList.contains("grow")) return ""; if (!/[\u3400-\u9fff]/.test(x)) this.missing.add(x); return x; } some = true; return /^\s/.test(x) ? " " + t : t; });
    return some || each.includes("") ? each : was;
  }
  // The character beside a label goes when the label now says the same.
  labels(e) {
    for (const [z, t] of [[e.querySelector(":scope > .over"), e], [e.parentElement?.classList.contains("list") && e.querySelector(":scope > .zh"), e.querySelector(":scope > .grow")]]) {
      if (!z || !t) continue; const a = z.textContent.trim(), b = [...t.childNodes].filter(n => n !== z).map(n => n.textContent).join(""); z.classList.toggle("said-already", this.on && (t === e ? b.includes(a) : a === b));
    }
  }
}
