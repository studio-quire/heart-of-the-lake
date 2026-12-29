// Small things every panel is made of. Guests' words only ever go in as text (append and textContent), never as HTML.
import { WORDS } from "/shared/words.js";
import { dyeOf, inkOn } from "/shared/cloth.js";
import { plainly } from "./plainly.js";
import { tongueOf } from "/shared/tongues.js";
export { plainly };

export const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") e.className = v; else if (k === "style") e.style.cssText = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== "string") e[k] = v; else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat(3).filter(x => x !== null && x !== undefined && x !== false));
  return e;
};
/** What something is called for whoever has it read out, when what's in it comes and goes: kept in a place of its own (`labels`, put on the page by ui.js), and not in an aria-label. Google's translator passes over whatever's put later into an element whose
 *  aria-label or title it has translated, for good: so what was said to somebody, what's beside them and the talk stayed English on a page that was German from its first moment. */
let kept, count = 0; const spoken = new WeakMap(); export const labels = () => (kept ??= el("div", { hidden: true }));
export function labelled(e, words) {
  let l = spoken.get(e); if (!l) { for (const x of [...labels().children]) if (labels().isConnected && !document.querySelector(`[aria-labelledby="${x.id}"]`)) x.remove(); spoken.set(e, l = el("span", { id: `label${++count}` })); e.setAttribute("aria-labelledby", l.id); }
  if (l.parentNode !== labels()) labels().append(l); if (l.said !== words) l.textContent = l.said = words; return e;
}
/** e holds these, in this order, and whatever was there already isn't taken out and put back unless it must be; the one the keyboard's on never is, since then a reader would say it over again. */
export function arrange(e, list) {
  for (const x of [...e.childNodes]) if (!list.includes(x)) x.remove();
  let at = e.firstChild; const on = list.find(x => x.contains(document.activeElement)), next = () => { const x = at; at = at.nextSibling; return x; };
  for (const x of list) { if (x === on && x.parentNode === e) while (at !== x) next().remove(); if (x === at) next(); else e.insertBefore(x, at); }
}
// Text of ours with guests' names in it, in pieces, each name an element by itself. A name inside a longer word isn't one: somebody may be called An, and
// the lake says And. (Chinese has no such edges, so there it's wherever it stands.)
export function apart(text, names) {
  const L = /[\p{L}\p{N}]/u, H = /\p{Script=Han}/u, joined = (a, b) => !!a && !!b && L.test(a) && L.test(b) && !H.test(a) && !H.test(b), out = []; let rest = text, was = "";
  const first = n => { for (let i = rest.indexOf(n); i >= 0; i = rest.indexOf(n, i + 1)) if (!joined(rest[i - 1] ?? was, n[0]) && !joined(n.at(-1), rest[i + n.length])) return i; return -1; };
  while (rest) { const [at, n] = names.filter(Boolean).map(n => [first(n), n]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0] || b[1].length - a[1].length)[0] ?? [rest.length, ""]; out.push(rest.slice(0, at), n && aName(n)); was = n.at(-1) ?? ""; rest = rest.slice(at + n.length); }
  return out.filter(Boolean);
}
// Where another language comes in (lang.js, said.js): `say` for text of ours that goes somewhere other than the page, `named` for the
// name offered to somebody new, their own script first.
export const tongue = { say: t => t, told: null, named: n => n };
export const zh = (text, cls = "") => (text ? el("span", { lang: "zh-Hant", translate: "no", class: cls }, text) : null);
// Many read all this through their browser's own translator (translated.js), which leaves alone what has translate="no" on it. A character is one: 湖心 comes out as "Hughu", and the word beside a character is lost with it.
/** A guest's name, the same for everybody. Whatever else belongs with it goes after its props. */
export const aName = (name, props = {}, ...more) => el("bdi", { translate: /^someone$/i.test(name ?? "") ? null : "no", ...props }, name, ...more);
/** Several, as one thing in a sentence: "Crane, Rook and 2 others", where only the names are names. */
export const aList = xs => el("bdi", {}, xs.flatMap((x, i) => [i ? (i === xs.length - 1 ? " and " : ", ") : null, /^\d+ others$/.test(x) ? x : aName(x)]));
/** What a guest wrote. A browser takes the whole page for English, and makes nonsense of a line that isn't: that has a way of its own to be read (tongues.js). */
export const theirWords = (words, props = {}) => { const e = el("bdi", { translate: ["en", "latin", null].includes(tongueOf(String(words ?? ""))) ? null : "no", ...props }, words); theirWords.look?.(e, words); return e; }; // look: ids in them that can be pressed (ids.js)
// Chinese and English side by side, the way everything here is labelled.
export const both = (c, en) => [zh(c, "zh"), c ? " " : null, el("span", {}, en)];

// Every other Chinese character, for what guests write: slices, each fetched only when it's wanted.
export function needHan() { if (!needHan.done) { needHan.done = true; document.head.append(el("link", { rel: "stylesheet", href: "/fonts/wenkai.css" })); } }

// A character on its dyed square, how it's said, and the word.
export const glyph = ({ zh: c, pinyin, en, colour, ink = "#fbfaf4" }, { tag = "div", ...props } = {}) => el(tag, { class: "tile", ...props }, el("b", { lang: "zh-Hant", translate: "no", style: `background:${colour};color:${ink}` }, c), pinyin && el("i", {}, pinyin), el("span", {}, en));
export const tile = (id, { pinyin = false, ...props } = {}) => { const w = WORDS[id] ?? { zh: "", word: id }; return glyph({ zh: w.zh, pinyin: pinyin && w.pinyin, en: w.word, colour: dyeOf(id), ink: inkOn(id) }, { title: w.dye, ...props }); };
export const poem = (wearing, opts) => el("div", { class: "tiles" }, (wearing ?? []).map(id => tile(id, opts)));

export const btn = (c, en, onclick, props = {}) => el("button", { type: "button", class: "btn", onclick, ...props }, both(c, en));
export const row = (...list) => el("div", { class: "row" }, list);
export const part = (title, ...kids) => el("section", { class: "part" }, title && el("h3", {}, title), kids);
// A part that opens and shuts.
export const fold = (title, make, open = false) => {
  const body = el("div", { class: "folded" }), d = el("details", { open }, el("summary", {}, title), body);
  let made = false; const fill = () => { if (d.open && !made) { made = true; body.append(...[make()].flat(3).filter(Boolean)); } };
  d.addEventListener("toggle", fill); fill(); return d;
};

// A guest's name in their own script, and the other beside it.
export const nameOf = g => g?.name ?? "Someone";
export const fullName = g => (g?.name2 ? [aName(g.name), aName(g.name2, { class: "name2" })] : [aName(nameOf(g))]);
/** The word somebody's told apart by from another of their name (shared/apart.js), as it's seen on them: its character on its dye. */
export const mark = id => el("i", { class: "mark", lang: "zh-Hant", translate: "no", role: "img", "aria-label": WORDS[id].word, title: WORDS[id].word, style: `background:${dyeOf(id)};color:${inkOn(id)}` }, WORDS[id].zh);
export const listed = xs => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or not a secure page */ }
  const t = el("textarea", { style: "position:fixed;opacity:0" }); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand?.("copy"); t.remove(); return !!ok;
}

// What the lake said, as the person reading should have it.
export const told = t => tongue.told?.(t) ?? plainly(t);
