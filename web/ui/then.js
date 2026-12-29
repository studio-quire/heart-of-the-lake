// What's written round a year that's gone: on the mount of the painting, as people used to write on the silk beside one. Which year and
// what was kept, what those who watched wrote, the words as they're given, and the way home, with the lake's own year going on beside it.
import { clock, SEASONS, YEAR } from "/shared/clock.js";
import { yearZh, SEASONS_ZH, MARKS, placeZh } from "/shared/zh.js";
import { byNight, calledThen, there } from "/shared/then.js";
import { el, zh, btn, apart, aName, aList, theirWords } from "./dom.js";

const nth = n => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const cap = s => s[0].toUpperCase() + s.slice(1);

export function leaf(ui, then) {
  let e = null, key = "", yearKey = "", lineKey = "", on = null;
  const made = page => {
    const year = el("p", { class: "leaf-zh", lang: "zh-Hant", translate: "no", "aria-hidden": "true" }), years = el("p", { class: "leaf-year", translate: "no" }), ashore = !!ui.live.me, home = el("button", { type: "button", class: "leaf-home", onclick: () => then.leave() }, zh("歸"), el("span", {}, el("b", {}, ashore ? "Come back" : "The lake today"), el("small", {}))), name = calledThen(page);
    const what = el("div", { class: "leaf-what" }, el("h2", {}, name === page.title ? el("bdi", { class: "titled" }, name) : name), el("p", {}, `${cap(page.placeName.replace(/^the /, ""))}, ${page.light}, ${page.weather}`));
    const words = el("div", { class: "leaf-words", role: "log", "aria-live": "polite" }), margin = el("div", { class: "leaf-margin" }), after = el("div", { class: "leaf-after", hidden: true }, btn("再", "Again", again), el("a", { class: "btn", href: `/kept/${page.id}` }, zh("頁"), " ", el("span", {}, "The page")));
    e = el("section", { class: byNight(page) ? "leaf night" : "leaf", "aria-label": "A year that's gone" }, el("div", { class: "leaf-when" }, year, el("div", {}, el("span", { class: "seal", lang: "zh-Hant", translate: "no", "aria-hidden": "true" }, MARKS[page.kind] ?? MARKS.own), years, what)), margin, words, after, home); Object.assign(e, { year, years, home, words, margin, after }); ui.root.append(e); ui.root.classList.add("then");
  };
  // Its page may have been taken away meanwhile.
  const again = async () => { if (!await then.go(on.id)) e?.words.replaceChildren(el("p", { class: "lake" }, "That can't be seen just now. Its page may have been taken away.")); };
  // What came after, as the page has it.
  const since = page => { for (const l of page.laid ?? []) if (there(page).some(x => x.id === l.id)) e.margin.append(el("p", {}, aName(l.name), ` laid down their part of this on ${new Date(l.t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.`)); };
  const margin = page => {
    const wrote = page.blessings ?? [], n = page.others ?? 0, watched = (page.witnesses ?? []).filter(x => !wrote.some(b => b.id === x.id)).map(x => aName(x.name)), more = wrote.length + watched.length;
    if (n) watched.push(`${n} ${more ? "more" : n === 1 ? "person" : "people"}`);
    e.margin.replaceChildren(...wrote.map(b => el("blockquote", {}, theirWords(b.text), el("cite", {}, aName(b.name)))), ...(watched.length ? [el("p", {}, "Watched by ", listedNodes(watched), ".")] : []));
  };
  then.addEventListener("going", x => { e?.remove(); on = x.detail; key = yearKey = lineKey = ""; made(on); });
  addEventListener("keydown", x => { if (!then.on || x.ctrlKey || x.metaKey || x.altKey) return; if (ui.aiming || ui.sheet) return; if (x.key === "Escape") then.leave(); if (x.key === "Escape" || x.key.length === 1 && x.key !== " ") x.stopImmediatePropagation(); /* the lake's own keys are for the lake */ }, true);
  then.addEventListener("opened", () => { const o = ui.root.querySelector(".opening"); if (!o) return; o.classList.add("read"); setTimeout(() => o.remove(), 1700); });
  then.addEventListener("there", () => e?.classList.add("there")); then.addEventListener("over", () => { if (e) { e.after.hidden = false; since(on); } });
  then.addEventListener("home", () => { e?.remove(); e = on = null; ui.root.classList.remove("then"); if (!ui.live.me) { ui.root.classList.remove("known"); ui.outside(); } });
  // shown: the year to write (while they go by, not yet the painting's own); t: the moment in the painting; now: the lake's
  return ({ shown, t, now, rite, going }) => {
    if (!e) return; const c = clock(shown), y = `${c.century}.${c.of}`; if (y !== yearKey) { yearKey = y; e.year.textContent = yearZh(c); e.years.replaceChildren(el("b", {}, `Year ${c.of}`), ` of the ${nth(c.century)} century`); }
    const h = clock(now), k = `${h.century}.${h.of}`; if (k !== key) { key = k; e.home.querySelector("small").textContent = `${ui.live.me ? "to" : "It's"} year ${h.of}, ${h.season}`; }
    const s = going ? null : rite.steps.filter(s => s.text && s.t <= t && s.t + Math.max(s.ms, 5000) > t).pop(), l = s ? String(s.t) : ""; if (l === lineKey) return; lineKey = l; if (!s) return e.words.replaceChildren();
    const said = s.do === "words"; e.words.replaceChildren(el("p", { class: said ? `given${s.text.length > 170 ? " long" : ""}` : "lake" }, said && el("small", {}, aList(s.who.map(id => rite.names[id]).filter(Boolean))), said ? theirWords(s.text.replace(/\n\s*\n/g, "\n")) : apart(s.text, on.people.flatMap(x => [x.name2 && `${x.name} ${x.name2}`, x.name])))); if (s.do === "witness" || s.do === "close") margin(on);
  };
}
const listedNodes = xs => xs.flatMap((x, i) => (i ? [i === xs.length - 1 ? " and " : ", ", x] : [x]));
