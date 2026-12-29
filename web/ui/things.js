// Things by the lake you can read, leave something on, or take with you: the table, the awning, the stone, the tree,
// lanterns, your chest, photographs, and the card you leave with.
import { clock } from "/shared/clock.js";
import { KINDS_ZH, MARKS } from "/shared/zh.js";
import { asWords } from "/shared/words.js";
import { clothStyle, dyeOf } from "/shared/cloth.js";
import { spoken } from "/shared/lanterns.js";
import { el, zh, btn, row, part, fold, poem, nameOf, copyText, told, tongue, aName, aList, theirWords } from "./dom.js";
import { menu, doing, personPanel, also, go } from "./panels.js";
import { riteForm } from "./rites.js";
import { linkOf } from "./again.js";
import { ofYours, plain, reportIt, GOES } from "./grotto.js";
import { onTheMap } from "./teahouse.js"; import { danceLine } from "./madeup.js"; import { inChest } from "./trail.js";
import { lines } from "./carved.js";
import { named } from "./songs.js"; import { begins } from "./yours.js";
import { forGone } from "./gone.js";

const when = t => { const c = clock(t); return `year ${c.of}, century ${c.century}`; };
export const said = (w, name, t, ...more) => el("div", { class: "said" }, theirWords(w), el("small", {}, aName(name ?? "Someone"), t ? `, ${when(t)}` : ""), more);
// One field and one button: most of what can be left here.
export function write(ui, kind, { zh: c, title, note, placeholder, max, button, rows = 3, need = true, back, send }) {
  const t = ui.field(kind, { rows, maxlength: max, placeholder, "aria-label": placeholder }), b = el("button", { type: "button", class: "main", onclick: async () => { const v = t.value.trim(); if (need && !v) return t.focus(); b.disabled = true; const r = await send(v); b.disabled = false; if (r.ok) { t.sent(); if (ui.sheet?.kind === kind) ui.close(); } } }, button);
  ui.show(kind, { zh: c, title, back, body: [note && el("p", { class: "soft" }, note), t], foot: b });
}
export const carve = ui => write(ui, "carve", { zh: "刻", title: "Carve a line", note: "It stays where you're standing.", placeholder: "A line", max: 140, rows: 2, button: "Carve it", back: () => doing(ui), send: v => ui.do({ carve: v }) });
export const lantern = ui => { write(ui, "lantern", { zh: "放燈", title: "Set a lantern on the water", note: "It drifts until the century turns. Anybody who presses it reads what you write, and whose it is. Leave it empty, and it's only a light.", placeholder: "A few words, if you like", max: 140, rows: 2, need: false, button: "Let it go", send: v => ui.do({ lantern: v || "yes", ...(spoken(ui.live.now()) && { water: "yes" }) }) }); ui.sheet.scroll.append(row(btn(KINDS_ZH.farewell, "Say goodbye, and have it kept", () => riteForm(ui, "farewell", [], () => lantern(ui))))); };
// One that goes up from the flying hall as a century turns (src/lanterns.js).
export const skyLantern = ui => write(ui, "skylantern", { zh: "天燈", title: "Light a paper lantern", note: ui.live.now() < (ui.place.hallNow.flight?.turns ?? Infinity) ? "It's tied at the rim, and goes up with the others when the century turns. Years later it comes down beside one person, whoever that is. Only they'll read it, and it's theirs." : "It goes up after the others. Years later it comes down beside one person, whoever that is. Only they'll read it, and it's theirs.", placeholder: "A few words for them, if you like", max: 140, rows: 2, need: false, button: "Light it", send: v => ui.do({ skylantern: v || "yes" }) });
export const answerLantern = (ui, id) => write(ui, "answerlantern", { zh: "回", title: "Write back", note: "Only they'll read it. If they've gone, it's kept for them till they come back.", placeholder: "What you'd like to say", max: 280, button: "Send it", send: v => ui.do({ word: v, of: id }) });
export const remember = ui => write(ui, "remember", { zh: "記", title: "Something to remember", note: "It goes on the card you leave with. Nobody else sees it.", placeholder: "What you want to remember", max: 280, button: "Remember it", back: () => chest(ui), send: v => ui.do({ remember: v }) });
export const about = ui => { if (!ui.drafts.has("about") && ui.me?.about) ui.drafts.set("about", ui.me.about); write(ui, "about", { zh: "述", title: "What people read about you", note: "Shown when someone looks at you.", placeholder: "Who you are, in your own words", max: 90, rows: 2, button: "Save", back: () => ui.open("you", { tab: 2 }), send: v => ui.do({ about: v }) }); };

// All that's ever been left of one sort, of which the page has only the newest: looked for by a name or a word, and gone back through from the last that's shown (src/left.js).
// what: "carved" or "lines"; newest(older, rows): the parts it opens on; one(x): how one of them is shown. Gives what goes in the sheet.
function everyone(ui, what, { newest, one, label }) {
  const ask = async q => { try { const r = await fetch(`/api/${what}?${new URLSearchParams(q)}`); return r.ok ? await r.json() : null; } catch { return null; } }, fine = xs => xs.filter(x => (x.words || x.answers?.length) && !ui.turned?.has(x.by)), at = el("div", { class: "part" }); let turn = 0;
  const seen = new Set(), rows = xs => fine(xs).filter(x => !seen.has(x.id) && seen.add(x.id)).map(one);
  // A press for those before `last` of what matches q; or for the newest of them, but for what's there already. Once they've looked for something, or gone back, nothing that happens on the lake begins the sheet afresh (UI.again).
  const older = (q, last) => { const b = el("button", { type: "button", class: "btn", onclick: async () => {
    b.disabled = true; at.classList.add("sought"); let r, more = []; do { r = await ask({ ...q, ...(last && { before: `${last.t}.${last.id}` }) }); last = r?.list.at(-1) ?? last; more = rows(r?.list ?? []); } while (r?.more && !more.length); b.disabled = false; if (!r) return ui.note("The lake didn't answer.");
    b.before(...more); if (!r.more) b.remove();
  } }, "Show older ones"); return b; };
  const open = () => { at.classList.remove("sought"); seen.clear(); at.replaceChildren(...newest(older, rows).filter(Boolean)); }, look = async () => {
    const mine = ++turn, w = q.value.trim(); if (!w) return open(); at.classList.add("sought"); const r = await ask({ of: w }); if (mine !== turn) return; seen.clear(); const xs = rows(r?.list ?? []);
    at.replaceChildren(...(!r ? [el("p", { class: "soft", role: "status" }, "The lake didn't answer.")] : xs.length ? [...xs, r.more && older({ of: w }, r.list.at(-1))].filter(Boolean) : [el("p", { class: "soft", role: "status" }, "Nothing with that in it. A shorter piece of it may find it.")]));
  };
  let soon = null; const q = ui.field("every" + what, { type: "search", maxlength: 80, placeholder: label, "aria-label": label, oninput: () => { clearTimeout(soon); soon = setTimeout(look, q.value.trim() ? 350 : 0); } }); q.value = ""; open();
  return ui.quiet ? [el("p", { class: "soft" }, "You've asked for no strangers' words, so only yours are here."), at] : [q, at];
}

const oneLine = (ui, l, back) => {
  const me = ui.live.me, answer = l => write(ui, "answer" + l.id, { zh: "續", title: "Finish it", placeholder: "Your answer", max: 280, button: "Write it underneath", back, send: v => ui.do({ answer: l.id, words: v }) });
  return said(l.words, l.name, l.t, (l.answers ?? []).map(a => said(a.words, a.name, a.t)), me && l.by !== me && !(l.answers ?? []).some(a => a.by === me) && (l.answers ?? []).length < 5 ? el("div", { style: "margin-top:7px" }, btn("續", "Answer", () => answer(l))) : null);
};
/** One line by itself, that somebody has pointed to (ids.js). */
export const line = (ui, l, back) => ui.show("aline", { zh: "書案", title: "On the writing table", back, body: [oneLine(ui, l, () => line(ui, l, back))], foot: btn(null, "The rest of the writing table", () => ui.open("table")) });
/** The same of something carved. */
export const cut = (ui, t, back) => ui.show("acut", { zh: "刻", title: "Carved", back, body: [said(t.words, t.name, t.t)], foot: ui.live.me && goTo(ui, t) });
export function table(ui) {
  const L = ui.live.lines, me = ui.live.me, one = l => oneLine(ui, l, () => table(ui)), all = L.slice(0, 24);
  ui.show("table", { zh: "書案", title: "The writing table", body: [L.length ? everyone(ui, "lines", { one, label: "Find a name, or a word", newest: (older, rows) => (ui.quiet ? [older({ by: me })] : [...rows(all), older({})]) }) : el("p", {}, "The table is clear. Leave the first half of something."), also(ui, "dictionary")],
    foot: me && el("button", { type: "button", class: "main", onclick: () => write(ui, "line", { zh: "留", title: "Leave a line", note: "Half a verse, or a question. Whoever comes next may answer it.", placeholder: "Your line", max: 280, button: "Leave it", back: () => table(ui), send: v => ui.do({ write: v }) }) }, "Leave a line") });
}

// The awning being sewn: everyone's five colours, a square each. Choose whose to sew yours beside. old: one that's finished, to look at.
export function awning(ui, picked, old) {
  const s = old ?? ui.live.sail, cols = s?.cols ?? 6, rows = s?.rows ?? 5, q = s?.squares ?? [], me = ui.live.me, at = new Map(q.map(x => [x.c + x.r * cols, x])), mine = q.some(x => x.by === me), p = picked && q.find(x => x.by === picked.by && x.c === picked.c && x.r === picked.r);
  const bits = w => w.map(id => el("span", { style: clothStyle(id) })), grid = el("div", { class: old ? "quilt sought" : "quilt", style: `grid-template-columns:repeat(${cols},1fr)` }, Array.from({ length: cols * rows }, (_, i) => { const x = at.get(i); return x ? el("button", { type: "button", "aria-pressed": String(x === p), "aria-label": `${x.name}: ${asWords(x.words)}`, onclick: () => awning(ui, x, old) }, bits(x.words)) : el("span", { class: "bare" }); }));
  const sew = beside => async () => { const r = await ui.do({ sew: "yes", ...(beside && { beside }) }); if (r.ok) ui.close(); };
  const before = () => { const list = el("div", { class: "list" }); fetch("/api/awnings").then(r => r.json()).then(r => list.append(...r.awnings.map(x => el("button", { type: "button", onclick: () => awning(ui, null, x) }, el("span", { class: "grow" }, `Finished in ${when(x.done)}`), x.squares.some(y => y.by === me) && el("small", {}, "Your square is in it."))))).catch(() => list.append(el("p", { class: "soft" }, "The lake didn't answer."))); return list; };
  ui.show("awning", { zh: "百衲篷", title: "The awning", back: old && (() => awning(ui)), body: [el("p", { class: "soft" }, old ? `Finished in ${when(old.done)}` : q.length ? `${q.length} of ${cols * rows} squares. When it's whole, the boat wears it.` : "Nothing sewn yet. When it's whole, the boat wears it."), grid, p ? el("div", { class: "verse small" }, poem(p.words), el("small", {}, aName(p.name), `, ${when(p.t)}`)) : null, !old && ui.live.flying && fold("Awnings finished before this one", before)], foot: me && (old && !mine ? null : mine ? el("p", { class: "soft", style: "margin:0" }, "Your square is in it.") : el("button", { type: "button", class: "main", onclick: sew(p?.by) }, p ? `Sew yours beside ${p.name}'s` : "Sew your square")) });
}

export async function stone(ui) {
  const d = await fetch("/shared/lines.json").then(r => r.json()).catch(() => null), n = d?.lines?.length, l = n && d.lines[(((clock(ui.live.now()).century - 1) % n) + n) % n];
  ui.show("stone", { zh: "石碑", title: "The stone", tall: true, body: [
    ["Seventeen agents made the first Heart of the Lake.", "The idea of the lake and its name are theirs. This one is made after it, for anyone who would like to come. It is independent of the seventeen and of OpenAI."].map(t => el("p", {}, t)),
    l && el("div", { class: "card" }, el("small", {}, "This century's line"), el("p", { lang: "zh-Hant", translate: "no", style: "font-size:25px;white-space:pre-line" }, l[0]), el("p", { style: "white-space:pre-line" }, l[1])),
    also(ui, "verse"), el("p", { class: "soft" }, el("a", { href: d?.report, target: "_blank", rel: "noopener" }, "The first lake")),
  ] });
}
// Something that lies about, carved or left for you: the lake walks you to it, and however old it is it's drawn there by the time you are.
const goTo = (ui, t) => el("button", { type: "button", class: "plain", onclick: () => { ui.close(); ui.live.beside("found", [t]); ui.do({ go: t.id }, { quiet: true }); } }, "Go to it");
export function tree(ui) {
  const me = ui.live.me, where = t => { const n = ui.placeName(t.place).replace(/^the /, ""); return n[0].toUpperCase() + n.slice(1); }, one = t => el("div", { class: "said" }, theirWords(t.words), el("small", {}, el("span", {}, aName(t.name ?? "Someone"), `, ${when(t.t)}`), t.place !== "tree" && [" · ", el("span", {}, where(t))], me && [" · ", goTo(ui, t)]));
  const all = lines(ui).sort((a, b) => b.t - a.t), own = (ui.chest?.left ?? []).filter(t => me && t.kind === "carving"), here = all.filter(t => t.place === "tree"), others = all.filter(t => t.place !== "tree").slice(0, 40);
  const newest = (older, rows) => [own.length && part("Yours", rows(own), own.length > 11 && older({ by: me }, own.at(-1))), ui.quiet ? null : part("Names in the tree", here.length ? [rows(here), older({ place: "tree" }, here.at(-1))] : el("p", {}, "Nothing has been carved here yet.")), !ui.quiet && others.length ? fold("Carved in other places", () => rows(others)) : null];
  ui.show("tree", { zh: "芳樹", title: "The fragrant tree", body: everyone(ui, "carved", { one, newest, label: "Find a name, or a word" }), foot: ui.live.me && el("button", { type: "button", class: "main", onclick: () => carve(ui) }, "Carve something") });
}

// ---- what's yours ----

export function chest(ui) {
  const poems = xs => xs.map(d => el("button", { type: "button", class: "verse small", onclick: () => ui.open("you", { wearing: d.words }) }, poem(d.words), d.from ? el("small", {}, "Words from ", aName(d.name ?? d.from.name ?? "someone")) : null));
  if (!ui.live.me) return; const c = ui.chest ?? {}, list = (xs, f) => (xs?.length ? el("div", { class: "list" }, xs.map(f)) : null), pages = el("div", { class: "part", hidden: true });
  // What the lake says they've left, however long ago, and their paper lantern, whose words it never tells.
  const left = [...(c.left ?? []), ...[...ui.live.traces.values()].filter(t => t.kind === "sky" && t.by === ui.live.me)], WHAT = { carving: "Carved", lantern: "On a lantern", sky: "On a paper lantern", flowers: "Flowers", line: "On the writing table" };
  const empty = !c.rings?.length && !c.gifts?.length && !c.dresses?.length && !c.given?.length && !c.told?.length && !c.found?.length && !c.marked?.length && !c.trails?.length && !c.under?.length && !c.dances?.length && !c.sung?.length && !c.songs?.length && !left.length && !c.photos?.list.length;
  ui.show("chest", { zh: "奩", title: "Your chest", body: [
    c.rings?.length ? part([zh("戒"), " Rings"], list(c.rings, r => el("a", { href: `/kept/${r.page}`, target: "_blank" }, zh(r.with?.length ? "環" : "戒", "zh"), el("span", { class: "grow" }, r.with?.length ? aList(r.with.map(nameOf)) : "A ring"), el("small", {}, when(r.t))))) : null,
    c.gifts?.length ? part([zh("禮"), " Gifts"], list(c.gifts, g => gift(ui, g))) : null, c.gone && el("div", { class: "list" }, forGone(ui, go, () => chest(ui))),
    c.given?.length ? part([zh("詩"), " Given you to wear"], poems(c.given)) : null,
    c.dresses?.length ? part([zh("衣"), " Old dresses"], poems(c.dresses)) : null,
    c.photos?.list.length ? part([zh("影"), " Photographs"], el("div", { class: "list" }, c.photos.list.slice(0, 3).map(x => taken(ui, x, () => chest(ui))), c.photos.list.length > 3 && el("button", { type: "button", onclick: () => album(ui) }, "All your photographs"))) : null,
    empty && el("p", { class: "soft" }, "Empty for now. Rings, gifts and the dresses you've worn go in here."), pages,
    c.told?.length ? part([zh("說"), " In the listening arbour"], c.told.map(t => el("div", { class: "said" }, theirWords(t.words, { style: "white-space:pre-line" }), el("small", {}, t.to ? ["A word you left ", aName(t.to)] : t.state === "on" ? "You told this, and it's in flower" : t.state === "roots" ? "You told this, and it's down in the roots" : "You told this, and it's kept for you alone", `, ${when(t.t)}`), el("button", { type: "button", class: "plain", onclick: async () => { const r = await ui.do({ takeback: t.id }); if (r.ok) { c.told = c.told.filter(x => x !== t); chest(ui); } } }, "Take it back")))) : null,
    c.found?.length ? part([zh("拾"), " In the grotto"], ofYours(ui, c, () => chest(ui))) : null,
    c.marked?.length ? part([zh("名"), " On the map in the Far Cup"], onTheMap(ui, c, () => chest(ui))) : null,
    c.trails?.length || c.under?.length ? part([zh("路"), " Begun by guests"], inChest(ui, c, () => chest(ui))) : null,
    c.dances?.length ? part([zh("舞"), " Dances you've made up"], el("div", { class: "list" }, c.dances.map(x => danceLine(ui, x, () => chest(ui))))) : null,
    c.songs?.length ? part([zh("曲"), " In the song stage"], c.songs.map(s => el("div", { class: "said" }, el("a", { href: `/song/${s.id}`, target: "_blank" }, s.whole ? "A song you played in, and it's whole" : "A song you played in, still going on"), el("small", {}, when(s.t)), named(ui, s, () => chest(ui)), fold("Take back what you played", () => [el("p", {}, "Your notes come out of the song, and your name with them. This can't be undone."), btn(null, "Take mine back", async () => { const r = await ui.do({ takeback: s.id }); if (r.ok) { c.songs = c.songs.filter(x => x !== s); chest(ui); } })])))) : null,
    left.length ? part([zh("留"), " Left by the lake"], left.map(t => el("div", { class: "said" }, t.words ? theirWords(t.words) : el("span", { class: "soft" }, t.kind === "sky" ? "What's on it is for whoever finds it" : "No words"), el("small", {}, t.kind === "flowers" && t.for === ui.live.me ? ["Flowers from ", aName(t.name ?? "Someone"), `, ${when(t.t)}`] : `${WHAT[t.kind] ?? t.kind}, ${when(t.t)}`), row(["carving", "flowers"].includes(t.kind) && goTo(ui, t), (t.by === ui.live.me || t.pair) && el("button", { type: "button", class: "plain", onclick: async () => { const r = await ui.do({ takeback: t.id }); if (r.ok) chest(ui); } }, "Take it back")))), left.length > 23 && btn("刻", "Everything you've carved", () => tree(ui))) : null,
  ], foot: btn("記", "Something to remember", () => remember(ui)) });
  if (!ui.askedChest || performance.now() - ui.askedChest > 4000) { ui.askedChest = performance.now(); ui.live.news(); }
  fetch(`/api/guest/${ui.live.me}`).then(r => r.ok && r.json()).then(b => { if (!b?.pages?.length) return; pages.hidden = false; pages.append(el("h3", {}, zh("冊"), " Pages you're in"), el("div", { class: "list" }, b.pages.map(p => el("button", { type: "button", onclick: () => keptOf(ui, p) }, zh(MARKS[p.kind] ?? "禮", "zh"), el("span", { class: "grow" }, el("bdi", { class: "titled" }, p.title)))))); }).catch(() => {});
}
function keptOf(ui, p) {
  const does = f => async () => { const r = await ui.do(f); if (r.ok) chest(ui); }, page = fetch(`/api/kept/${p.id}`).then(r => (r.ok ? r.json() : null)).catch(() => null), own = el("div"), me = ui.live.me;
  // Whoever said something can have it back, and is out of its year by that; whoever only stood there can be out of its year.
  page.then(k => {
    const said = k?.words.filter(w => w.id === me) ?? [], there = k?.steps?.length && k.people.some(x => x.id === me && !x.out);
    if (!k || said.some(w => !w.back)) own.append(fold("Take my words back", () => [el("p", {}, "Your words come off the page, and it says you took them back. This can't be undone."), row(btn(null, "Take them back", does({ takeback: p.id })))]));
    else if (!said.length && there) own.append(fold("Take me out of that year", () => [el("p", {}, "Anyone can see that year again, with you in it. This takes you out of it, and your name stays on the page. It can't be undone."), row(btn(null, "Take me out", does({ takeback: p.id })))]));
  });
  ui.show("mine", { zh: KINDS_ZH[p.kind], title: el("bdi", { class: "titled" }, p.title), back: () => chest(ui), body: [row(btn("留影", "Add a photograph", () => another(ui, p))), others(ui, p, page), own, ["marriage", "friendship", "kinship"].includes(p.kind) ? fold("Lay down my part", () => [el("p", {}, "The page stays, since it happened, and says that you've laid it down."), row(btn(null, "Lay it down", does({ part: p.id })))]) : null], foot: el("a", { class: "main", href: `/kept/${p.id}`, target: "_blank", style: "text-decoration:none" }, "Open the page") });
}
// What others have written on it, which any of those it's of can take off.
const others = (ui, p, page) => { const at = el("div", { class: "part", hidden: true }); page.then(k => { const xs = k?.people?.some(x => x.id === ui.live.me) ? (k.blessings ?? []).filter(b => b.id !== ui.live.me) : []; if (!xs.length) return; at.hidden = false; at.append(el("h3", {}, zh("題跋"), " Written by those who watched"), ...xs.map(x => { const e = el("div", { class: "said" }, theirWords(x.text), el("small", {}, aName(x.name)), el("button", { type: "button", class: "plain", onclick: async () => { const r = await ui.do({ takeback: p.id, with: x.id }); if (r.ok) e.remove(); } }, "Take it off the page")); return e; })); }); return at; };
// Another photograph for a page: taken by the lake where you're standing, looked at first, then offered to the others on it.
async function another(ui, p) {
  const r = await ui.do({ photo: "me" }, { quiet: true }), id = r.did?.find(d => d.photo)?.photo; if (!r.ok || !id) return;
  const b = el("button", { type: "button", class: "main", disabled: true, onclick: async () => { b.disabled = true; const x = await ui.do({ onpage: id, page: p.id }); x.ok ? ui.close() : (b.disabled = false); } }, "Put it on the page"), note = el("p", { class: "soft" }, "It's being taken where you're standing."), img = el("img", { class: "shot", alt: "The photograph", hidden: true, onload: () => { img.hidden = false; note.textContent = "It goes on once everyone else on the page has said yes."; b.disabled = false; }, onerror: () => { note.textContent = "It didn't come out this time."; } });
  img.src = `/photo/${id}.jpg`; ui.show("another", { zh: "留影", title: "For the page", back: () => keptOf(ui, p), body: [img, note], foot: b });
}
// A gift from someone, or something won at a game: a flower, a length of silk in its colour, a whole verse.
const gift = (ui, g) => { const [c, en] = GIFTS[g.what] ?? ["禮", g.what], long = g.what === "verse"; return el("div", {}, g.colour ? el("span", { class: "swatch", style: `background:${g.colour};margin-right:.3em` }) : zh(long ? "詩" : c, "zh"), el("span", { class: "grow", style: "white-space:normal" }, g.game ? [zh(g.zh, long ? "" : ""), " ", long ? el("span", { class: "soft", style: "display:block" }, g.en) : g.en] : en, g.words ? el("span", { class: "soft", style: "display:block" }, begins(ui, g, () => chest(ui))) : null), el("small", { style: "text-align:right" }, g.name ? [aName(g.name), g.reports ? [el("br"), plain("Report", () => reportIt(ui, g.id, () => chest(ui), GOES))] : null] : typeof g.from === "string" && !/^g\d+$/.test(g.from) ? g.from : "")); };
// What can be given, until the lake says otherwise (ui.gifts: {id: [zh, en]}).
const GIFTS = { hairpin: ["簪", "A hairpin"], comb: ["梳", "A comb"], fan: ["扇", "A painted fan"], cup: ["杯", "A wine cup"], flower: ["花", "A flower"], lantern: ["燈", "A paper lantern"], letter: ["信", "A letter"], umbrella: ["傘", "A red umbrella"], bell: ["鈴", "A small bell"], brush: ["筆", "A writing brush"] };
export function giveGift(ui, g, back = () => personPanel(ui, g)) {
  let what = null; const G = ui.gifts ?? GIFTS, t = ui.field("gift" + g.id, { rows: 2, maxlength: 140, placeholder: "A few words with it, if you like", "aria-label": "A few words with it" }), chips = el("div", { class: "chips" }), b = el("button", { type: "button", class: "main", disabled: true, onclick: async () => { b.disabled = true; const r = await ui.do({ gift: what, with: g.id, words: t.value.trim() || undefined }); b.disabled = false; if (r.ok) { t.sent(); ui.close(); } } }, "Give it"), fill = () => chips.replaceChildren(...Object.entries(G).map(([k, [c, en]]) => btn(c, en, () => { what = k; b.disabled = false; fill(); }, { "aria-pressed": String(k === what) }))); fill();
  ui.show("gift", { zh: "贈", title: ["Something for ", aName(g.name)], back, body: [chips, t], foot: b });
}

// The rope on the terrace's step can be pulled.
export const rope = ui => ui.show("rope", { zh: "繩", title: "The rope", body: (told => [told, row(...["One pull", "Two", "Three"].map((t, i) => btn(null, t, async () => { const r = await ui.do({ pull: i + 1 }, { quiet: true }), says = r.ok && ui.noted([r.text]); if (says) told.replaceChildren(...says); })))] /* what comes back is told here, and stays: as a line in the air it's gone in ten seconds, and it seems that nothing has happened */)(el("p", { role: "status" }, "It goes down into the lake.")) });

// ---- photographs ----

// Yours, however long ago: those you've had taken, and those of you (src/album.js). One is fetched when it's opened, and not before: a phone can't hold a wall of them.
const big = s => s.replace(/^the /, "").replace(/^./, c => c.toUpperCase()), whose = x => (x.with.length ? [x.me && "You and ", x.with.map((o, i) => [i > 0 && (i === x.with.length - 1 ? " and " : ", "), aName(o.name)])] : x.me ? "You" : x.saw === "" ? "What you saw" : x.saw ? big(x.saw) : "A photograph"), where = (ui, x) => x.place && (x.me || x.with.length) && [el("span", {}, big(ui.placeName(x.place))), " · "];
const taken = (ui, x, back) => el("button", { type: "button", onclick: () => photograph(ui, x, back) }, el("span", { class: "grow" }, whose(x)), el("small", {}, when(x.t)));
function album(ui) {
  const list = el("div", { class: "list" }), older = el("button", { type: "button", class: "btn", onclick: () => more() }, "Show older ones"); let last;
  const more = async () => { older.disabled = true; const r = await ui.live.album(last); older.disabled = false; if (!r) return ui.note("The lake didn't answer."); last = r.list.at(-1) ?? last; list.append(...r.list.map(x => taken(ui, x, () => album(ui)))); older.hidden = !r.more; };
  older.hidden = true; ui.show("album", { zh: "影", title: "Your photographs", back: () => chest(ui), body: [list, older] }); more();
}
function photograph(ui, x, back) {
  const src = `/photo/${x.id}.jpg`, note = el("p", { class: "soft", role: "status", hidden: true }), img = el("img", { class: "shot", src, alt: "The photograph", width: 1280, height: 854, style: "height:auto", onerror: () => { img.hidden = true; note.hidden = false; note.textContent = "It can't be shown just now."; } });
  ui.show("photograph", { zh: "影", title: whose(x), tall: true, back, body: [img, note, el("p", { class: "soft" }, where(ui, x), el("span", {}, when(x.t))), x.by && el("p", { class: "soft" }, aName(x.by.name), " had it taken."),
    fold("Take it away", () => [el("p", {}, x.with.length || x.by ? "It goes for everyone who's in it, and from any page it's on. This can't be undone." : "It goes from any page it's on, too. This can't be undone."), row(btn(null, "Take it away", async () => { const r = await ui.do({ takeback: x.id }); if (r.ok) back(); }))])],
    foot: el("a", { class: "main", href: src, download: "Heart of the Lake.jpg", style: "text-decoration:none" }, "Save") });
}

export function aim(ui) {
  ui.close(); const c = ui.cam, was = { yaw: c.yaw, dist: c.dist, pitch: c.pitch }; ui.root.classList.add("bare");
  const end = () => { ui.aiming = null; bar.remove(); ui.root.classList.remove("bare"); }, turn = () => { c.yaw += Math.PI; }, take = async () => {
    const gone = globalThis.lake?.then?.on?.page /* a year that's gone: it's of then, and not of us */, m = gone ? null : ui.guests.mine, e = ui.place.camera.position, flash = el("div", { class: "flash" }), round = v => Math.round(v * 10) / 10;
    // What's taken here stays on their own device. The lake can take one of its own from the same place, and that one has an address.
    const alone = !ui.me?.act?.with?.length, like = m && !alone ? { photo: "me" } : m && { photo: "me", angle: Math.round(((Math.atan2(e.x - m.x, e.z - m.z) - m.facing) * 180 / Math.PI) % 360), distance: round(Math.hypot(e.x - m.x, e.z - m.z)), height: round(Math.max(0.3, e.y - m.y)) }, keep = like && btn("存", "Have the lake take one too", async () => { keep.disabled = true; const r = await ui.do(like, { quiet: true }), id = r.did?.find(d => d.photo)?.photo; ui.note(r.ok && id ? [`The lake is taking one${alone ? " from where you were looking" : ""}. In a little while it'll be `, el("a", { href: `/photo/${id}.jpg`, target: "_blank" }, "here"), ", and it stays."] : r.text); });
     const blob = await ui.picture(); ui.root.append(flash); setTimeout(() => flash.remove(), 600); if (!blob) return; end(); const k = clock(gone?.t ?? ui.live.now()), name = `Heart of the Lake, century ${k.century}, year ${k.of}.jpg`, url = URL.createObjectURL(blob), file = new File([blob], name, { type: "image/jpeg" });
    ui.show("shot", { zh: "留影", title: "Your photograph", tall: true, onclose: () => setTimeout(() => URL.revokeObjectURL(url), 20000), body: [el("img", { class: "shot", src: url, alt: "The photograph you just took" }), keep && row(keep)], foot: [btn(null, "Take another", () => aim(ui)), navigator.canShare?.({ files: [file] }) ? btn(null, "Share", () => navigator.share({ files: [file] }).catch(() => {})) : null, el("a", { class: "main", href: url, download: name, style: "text-decoration:none" }, "Save")] });
  };
  const bar = el("div", { class: "aim" }, btn(null, "Done", end), el("button", { type: "button", class: "shutter", "aria-label": "Take the photograph", onclick: take }), ui.guests.mine && c.mode === "self" ? btn(null, "Turn round", turn) : el("span", { style: "width:62px" }));
  ui.aiming = end; ui.root.append(bar); bar.children[1].focus({ preventScroll: true }); if (ui.guests.mine && c.mode === "self" && ui.me?.act?.ring === undefined) { c.yaw = ui.guests.mine.facing + 0.4; c.pitch = 0.07; c.dist = Math.min(was.dist, 3.4); }
}

// ---- leaving, with a card ----

export function leaving(ui) {
  const open = ui.toyou.waiting && ui.toyou.here(ui.toyou.waiting) ? ui.toyou.get(ui.toyou.waiting) : null; // said to them, and not answered: they may not have seen it
  const t = ui.field("remember", { rows: 3, maxlength: 600, placeholder: "Something to remember, if you like", "aria-label": "Something to remember" }), b = el("button", { type: "button", class: "main", onclick: async () => { b.disabled = true; const key = ui.live.as, v = t.value.trim(); if (v && !(await ui.do({ remember: v }, { quiet: true })).ok) { b.disabled = false; return; } const r = await ui.live.leave(); b.disabled = false; if (!r.ok) return ui.note(r.text); t.sent(); card(ui, r, key); } }, "Leave, with my card");
  ui.show("leaving", { zh: "別", title: "Leave the lake", back: () => menu(ui), body: [open && el("div", { class: "said" }, theirWords(open.said.at(-1).words), el("small", {}, ui.called(ui.live.guests.get(open.by)), ", to you"), el("button", { type: "button", class: "plain", onclick: () => ui.toyou.turnTo(open.by) }, "Answer them first")), el("p", {}, "Come back whenever you like. You won't be a day older."), t], foot: b });
}
function card(ui, r, key) {
  const c = r.card ?? {}, L = (h, xs) => (xs?.length ? el("section", {}, el("h3", {}, h), el("ul", {}, xs.map(x => el("li", {}, x)))) : null);
  const say = tongue.say, text = typeof c === "string" ? c : [say(`Heart of the Lake, ${c.date ?? ""}`), say(`${c.name}, wearing ${/“/.test(c.wearing) ? c.wearing : `“${c.wearing}”`}, aged ${c.age}.`), ...(c.saw?.length ? ["", say("What the lake saw:"), ...c.saw.map(x => `- ${told(x.text)}`)] : []), ...(c.said?.length ? ["", say("What was said:"), ...c.said.map(x => `- ${x.own ? say("You") : x.name}: “${x.words}”`)] : []), ...(c.remembered?.length ? ["", say("What I chose to remember:"), ...c.remembered.map(x => `- ${x.text}`)] : []), ...(c.became?.length ? ["", say("What came of what you left:"), ...c.became.map(x => `- ${told(x.text)}${x.words ? ` “${x.words}”` : ""}`)] : []), ...(c.ahead?.length ? ["", say("Still ahead:"), ...c.ahead.map(x => `- ${told(x)}`)] : [])].join("\n");
  const link = btn(null, "Copy my link", async () => { link.textContent = await copyText(linkOf(key)) ? "Copied" : "Select it and copy"; });
  const copy = el("button", { type: "button", class: "main", onclick: async () => { copy.textContent = await copyText(text) ? "Copied" : "Select it and copy"; } }, "Copy the card");
  ui.show("card", { zh: "歸", title: "Your card", tall: true, body: [typeof c === "string" ? el("p", { style: "white-space:pre-wrap" }, c) : el("article", { class: "card" }, el("div", {}, el("p", { class: "name" }, aName(c.name)), el("small", {}, [c.date, c.yearsHere !== undefined && `${c.yearsHere < 1 ? "less than a year" : `${c.yearsHere} year${c.yearsHere === 1 ? "" : "s"}`} here`].filter(Boolean).join(" · "))), c.wearing && el("div", { class: "small" }, poem((String(c.wearing).match(/“(.+?)”/)?.[1] ?? String(c.wearing)).toLowerCase().split(" "))), L("What the lake saw", c.saw?.map(x => told(x.text))), L("What was said", c.said?.map(x => [theirWords(`“${x.words}”`), " ", el("small", {}, x.own ? "You" : aName(x.name))])), L("What you chose to remember", c.remembered?.map(x => theirWords(x.text))), L("What came of what you left", c.became?.map(x => [told(x.text), x.words && [" ", theirWords(`“${x.words}”`)]])), L("Still ahead", c.ahead?.map(x => told(x)))),
    key && el("section", { class: "part" }, el("h3", {}, "Your link, for coming back from anywhere"), el("p", { class: "keyword" }, linkOf(key)), el("p", { class: "soft" }, "Anyone who has it can be you, and we can't send it to you again."))], foot: [key && link, copy] });
}
