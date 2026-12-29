// Something guests have begun under a name, with what's in it in order (src/trail.js): in Find, read, gone by, signed, gone on with. All of its words are strangers', so its name is in quotes wherever ours are round it, and
// whose each part is stands by it. Whoever hasn't asked for one by its name, pressed a spot that's in one, or been sent its address meets none of this. (Claude Opus 5.6.)
import { clock } from "/shared/clock.js";
import { called as calledOf, whereabouts } from "/shared/onmap.js";
import { el, part, row, btn, aName, theirWords, copyText } from "./dom.js";
import { quoted, rest } from "./spots.js";
import { plain, reportIt } from "./grotto.js";
import { write } from "./things.js";
import { personPanel } from "./panels.js";

const when = t => { const c = clock(t); return `year ${c.of}, century ${c.century}`; }, cap = s => s[0].toUpperCase() + s.slice(1), KEPT_BACK = "(words, kept back)";
const ask = q => fetch(`/api/trails?${new URLSearchParams(q)}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
const had = new Map();                                                            // those they've opened or are going by, as they last were: id → {x, t}
const read = async id => { const r = await ask({ id }); if (r) had.set(id, { x: r.trail, t: performance.now() }); return r ? r.trail : had.get(id)?.x; };
const where = s => (s.kind === "line" ? "on the writing table" : whereabouts(s));
/** What's for this one to see of it: nobody they've turned away from. */
const theirs = (ui, x) => ({ ...x, stops: x.stops.filter(s => !ui.turned?.has(s.by) && !ui.turned?.has(s.put)), names: x.names.filter(u => !ui.turned?.has(u.by)), here: x.here.filter(id => id !== ui.live.me && !ui.turned?.has(id) && ui.live.guests.has(id)) });
const shown = (ui, xs) => xs.filter(x => !ui.turned?.has(x.by)), going = (ui, id) => (ui.chest?.trail?.id === id ? ui.chest.trail : null);
const line = (x, does) => el("button", { type: "button", class: "spot", onclick: does }, el("span", { class: "grow" }, quoted(x.called), el("small", {}, x.name ? ["Begun by ", aName(x.name)] : "Begun by somebody who has gone from it", x.begins && ` · begins ${where(x.begins)}`)));

// ---- come upon ----

/** For Find: a part of its own, before the spots, that fills as somebody types. */
export function soughtTrails(ui, open) {
  const list = el("div", { class: "list" }), e = el("div", { hidden: true }, part("Begun by guests", list)); let turn = 0, soon, heard = "";
  const look = words => {
    clearTimeout(soon); const mine = ++turn, q = words.trim(); if (ui.quiet || [...q].length < 2) { e.hidden = true; return; }
    soon = setTimeout(async () => { const r = await ask({ q }); if (mine !== turn) return; const xs = shown(ui, r?.list ?? []); ui.keeps(e, () => list.replaceChildren(...xs.map(x => line(x, () => open(x))))); e.hidden = !xs.length; const key = xs.map(x => x.id).join(); if (key && key !== heard) ui.heardOnly("Begun by guests: ", ...xs.flatMap((x, i) => [i ? ", " : "", quoted(x.called)])); heard = key; }, 200);
  };
  return { e, look };
}
/** In Find, for whoever's going by one: the way back to it, wherever they've wandered off to. */
export const goingOn = (ui, go, back) => { const g = ui.chest?.trail; return g?.called && !ui.quiet && ui.live.now() - g.t < 24 * 3600_000 ? go("路", quoted(g.called), () => trail(ui, g.id, { back }), "Where you'd got to") : null; };
/** Beside them, at a stop they were brought to: what's written there, and what's next. */
export function besideTrail(ui, m) {
  const g = ui.chest?.trail; if (!g || ui.quiet || ui.live.now() - g.t > 60 * 60_000) return null; const x = had.get(g.id); if (!x) { had.set(g.id, { x: null, t: performance.now() }); read(g.id); return null; } if (!x.x) return null;
  const all = theirs(ui, x.x).stops, i = all.findIndex(s => s.id === g.stop), s = all[i]; if (!s || ui.me?.place !== s.place || s.kind !== "line" && Math.hypot(m.x - s.x, m.z - s.z) > 7) return null;
  return [quoted(x.x.called), all[i + 1] ? "What's here, and what's next" : "What's here, and the end of it so far", () => trail(ui, g.id), `trail ${g.id} ${i}`];
}
/** On the map: the ones a spot is a stop of, a press away. */
export function ofMark(ui, m, back) { const e = el("div"); ask({ stop: m.id }).then(r => { const xs = ui.quiet ? [] : shown(ui, r?.list ?? []); if (xs.length && e.isConnected) e.append(...xs.map(x => plain(["It's a stop of ", quoted(x.called)], () => trail(ui, x.id, { back })))); }); return e; }
/** Come by its address: it's before them at once, and again when they've stepped in. */
export function arrivedBy(ui, id) { if (!ui.live.me) trail(ui, id); let done = false; const again = () => { if (done || !ui.live.me) return; done = true; const t0 = performance.now(), wait = setInterval(() => { if (ui.guests.mine && !ui.sheet && performance.now() - t0 > 1500) { clearInterval(wait); trail(ui, id); } else if (performance.now() - t0 > 60_000) clearInterval(wait); }, 300); }; ui.live.addEventListener("you", () => again()); again(); }

// ---- the whole of one ----

// to: what of it they've come for, "names" or "end". Otherwise it opens at the stop they're at, since a phone shows two of them at once, and whoever's at the last had the first before them.
export async function trail(ui, id, { back, to } = {}) {
  const me = ui.live.me, again = to => trail(ui, id, { back, ...(typeof to === "string" && { to }) }); let x = await read(id); if (!x) return ui.note("It isn't here any more. Whoever began it may have taken it away."); x = theirs(ui, x);
  const g = going(ui, id), at = x.stops.findIndex(s => s.id === g?.stop), next = x.stops[at + 1], signed = ui.chest?.under?.find(u => u.of === id), quiet = ui.quiet, off = async s => { if (s.by === me && s.put !== me) return rather(ui, s, x, again); if ((await ui.do({ dropstop: s.id, of: id }, { quiet: true })).ok) again(); };
  const goTo = async s => { ui.close(); const r = await ui.do({ go: s.id, bytrail: id }, { quiet: true }); if (r.ok) read(id); };
  const sooner = i => async () => { const ids = x.stops.map(s => s.id); ids.splice(i - 1, 0, ids.splice(i, 1)[0]); if ((await ui.do({ trail: id, stops: ids.join(", ") }, { quiet: true })).ok) again(); };
  const stop = (s, i) => { const spot = s.kind === "spot", more = spot ? rest(s) : s.words; return el("li", { class: i === at ? "on" : null, "aria-current": i === at ? "step" : null },
    quiet ? KEPT_BACK : [spot && theirWords(calledOf(s.words), { class: "name" }), more && el("p", {}, theirWords(more))], el("small", {}, cap(where(s)), " · ", aName(quiet ? "Someone" : s.name), i === at ? " · you came here last" : null),
    me && row(plain("Go there", () => goTo(s)), i > 0 && x.by === me && plain("Move it up", sooner(i)), (s.put === me || s.by === me) && plain("Take this stop out", () => off(s)), s.by !== me && plain("Report", () => reportIt(ui, s.id, () => again())))); };
  const adds = !next && (signed || x.by === me);                                 // at the end, what's left for them: a name, or for whoever has theirs there, or began it, another stop
  const foot = !me ? el("button", { type: "button", class: "main", onclick: () => { ui.close(true); ui.bar.querySelector(".main")?.click(); } }, "Step in, and go there") : next ? el("button", { type: "button", class: "main", onclick: () => goTo(next) }, at < 0 ? "Go to where it begins" : "Go on to the next") : !adds ? el("button", { type: "button", class: "main", onclick: () => sign(ui, x, again) }, "Put your name under it") : el("button", { type: "button", class: "main", onclick: () => addStop(ui, x, again) }, "Add what comes next");
  const name = u => (u.words && !quiet ? el("div", { class: "said" }, theirWords(u.words), el("small", {}, who(u), more(u))) : el("div", { class: "said" }, who(u), el("small", {}, when(u.t), more(u)))), who = u => aName(quiet && u.by !== me ? "Someone" : u.name), more = u => [u.words && !quiet ? `, ${when(u.t)}` : null, me && [" · ", u.by === me ? plain("Take it off", async () => { if ((await ui.do({ takeback: u.id })).ok) again(); }) : plain("Report", () => reportIt(ui, u.id, again))]];
  const names = el("div", { class: "strip" }, x.names.map(name)); let page = 1; const old = el("button", { type: "button", class: "btn", hidden: !x.more, onclick: async () => { old.disabled = true; const r = await ask({ id, n: page + 1 }); old.disabled = false; if (!r?.trail) return ui.note("The lake didn't answer."); page++; names.append(...theirs(ui, r.trail).names.map(name)); old.hidden = !r.trail.more; } }, "Show older ones");
  const link = plain("Copy its address", async e => { const b = e.currentTarget, ok = await copyText(`${location.origin}/at/${id}`); b.textContent = ok ? "Copied" : `${location.origin}/at/${id}`; });
  const p = ui.show("trail", { zh: "路", title: quiet ? "Begun by guests" : quoted(x.called), back, foot, body: [
    el("p", { class: "soft" }, x.name ? ["Begun by ", aName(quiet ? "Someone" : x.name), `, ${when(x.t)}. `] : `Begun in ${when(x.t)} by somebody who has gone from it. `, "Guests made all of it."),
    x.stops.length ? el("ol", { class: "way" }, x.stops.map(stop)) : el("p", {}, "There's nothing in it just now."),
    el("p", { class: "soft" }, "That's the last of it so far. Nothing opens at the end: what comes after is whatever a guest makes next."),
    x.here.length ? part("Here now, of those in it", el("div", { class: "list" }, x.here.map(i => ui.live.guests.get(i)).map(o => el("button", { type: "button", onclick: () => personPanel(ui, o, again) }, el("span", { class: "grow" }, aName(o.name)), el("small", {}, cap(ui.placeName(o.place).replace(/^the /, ""))))))) : null,
    x.names.length ? part("Names under it", names, old) : null,
    me && row((next || adds) && btn(null, signed ? "Change your line" : "Put your name under it", () => sign(ui, x, again)), !adds && btn(null, "Add a stop", () => addStop(ui, x, again))),
    row(link, me && (x.by === me ? plain("Take all of it back", () => gone(ui, x, again)) : plain("Report", () => reportIt(ui, id, again))))] });
  const it = to === "names" ? names.parentElement : to === "end" ? p.querySelector(".way > li:last-child") : at > 0 ? p.querySelector(".way > li.on") : null, s = p.scroller(); if (it) s.scrollTop += it.getBoundingClientRect().top - p.scroll.getBoundingClientRect().top - 10;
}
/** What somebody left has been made a stop of another's trail, and they've been told: the way to say no, there beside it. */
export const stopOf = (ui, n) => (n.stop ? [" ", el("button", { type: "button", class: "plain", onclick: async () => { const x = await read(n.stop.of), s = x?.stops.find(s => s.id === n.stop.id); s ? rather(ui, s, x) : ui.note("It isn't a stop there any more."); } }, "I'd rather it weren't")] : []);
function rather(ui, s, x, back) {
  const say = of => async () => { const r = await ui.do({ dropstop: s.id, of }, { quiet: true }); if (!r.ok) return; back ? back() : ui.close(); ui.note(of === "any" ? "It isn't a stop of anything now, and nobody else can make it one." : "It's out of that one, and nobody else can put it back."); };
  ui.show("rather", { title: "Not a stop", back, body: [el("div", { class: "said" }, theirWords(s.words), el("small", {}, ["It's a stop of ", quoted(x.called)])), el("p", { class: "soft" }, "It stays where it is, for whoever comes by. Only this changes.")], foot: [el("button", { type: "button", class: "btn", onclick: say("any") }, "Never a stop of anything"), el("button", { type: "button", class: "main", onclick: say(x.id) }, "Not of this one")] });
}
const gone = (ui, x, back) => ui.show("trailgone", { title: ["Take ", quoted(x.called), " back?"], back, body: el("p", {}, "What its stops were stays where it is. If others have put their names or stops to it, only yours go, and its name stays with them."), foot: el("button", { type: "button", class: "main", onclick: async () => { if ((await ui.do({ takeback: x.id })).ok) ui.close(); } }, "Take it back") });
function sign(ui, x, back) {
  const mine = ui.chest?.under?.find(u => u.of === x.id); if (mine?.words && !ui.drafts.has(`under${x.id}`)) ui.drafts.set(`under${x.id}`, mine.words);
  write(ui, `under${x.id}`, { zh: "名", title: mine ? "Change your line" : ["Your name under ", quoted(x.called)], back, note: "Your name goes there, for anybody to read, with a line if you like: what you found, or something for whoever's next. You can take it off.", placeholder: "A line, if you like", max: 160, rows: 3, need: false, button: mine ? "Change it" : "Put my name there", send: async v => { const r = await ui.do({ under: x.id, ...(v && { words: v }) }, { quiet: true }); if (r.ok) setTimeout(back, 0, "names"); return r; } });
}

// ---- making one ----

// A stop's a spot they're standing on, named here, or something they've left already.
function spotFields(ui, id) {
  const t = ui.field(`${id}spot`, { maxlength: 40, placeholder: "The dry stone", "aria-label": "What you call this spot" }), l = ui.field(`${id}line`, { rows: 3, maxlength: 116, "aria-label": "What to do here, or what happened" });
  return { whole: () => { const n = t.value.trim().replace(/[.。\s]+$/, ""), m = l.value.trim(); return n && m ? n + (/[!?！？…]$/.test(n) ? " " : /\p{Script=Han}$/u.test(n) ? "。" : ". ") + m : n; }, t, sent: () => { t.sent(); l.sent(); }, body: [el("label", { class: "part" }, el("small", {}, "What you call this spot"), t), el("label", { class: "part" }, el("small", {}, "What to do here, or what happened"), l), el("p", { class: "soft" }, ui.me?.place === "teahouse" ? "It's put on the map in the Far Cup, where you stood before you came in." : "It's put on the map in the Far Cup, where you're standing.")] };
}
const left = (ui, but = []) => [...(ui.chest?.marked ?? []).map(m => ({ id: m.id, words: m.words, small: cap(whereabouts(m)) })), ...(ui.chest?.left ?? []).filter(t => ["carving", "line"].includes(t.kind) && t.by === ui.live.me && t.words).map(t => ({ id: t.id, words: t.words, small: t.kind === "line" ? "On the writing table" : "Carved" }))].filter(s => !but.includes(s.id)).slice(0, 16);
const choose = (ui, xs, does) => xs.length > 0 && part("Or something you've left already", el("div", { class: "list" }, xs.map(s => el("button", { type: "button", class: "spot", onclick: () => does(s.id) }, el("span", { class: "grow" }, theirWords(s.words), el("small", {}, s.small))))));
function addStop(ui, x, back) {
  const f = spotFields(ui, "addstop"), done = r => { if (r.ok) back("end"); return r; }, b = el("button", { type: "button", class: "main", onclick: async () => { const v = f.whole(); if (!v) return f.t.focus(); b.disabled = true; const r = await ui.do({ map: v, addstop: "yes", of: x.id }, { quiet: true }); b.disabled = false; if (r.ok) f.sent(); done(r); } }, "Add it at the end");
  ui.show("addstop", { zh: "續", title: ["A stop for ", quoted(x.called)], back, body: [f.body, choose(ui, left(ui, x.stops.map(s => s.id)), async id => done(await ui.do({ addstop: id, of: x.id }, { quiet: true })))], foot: b });
}
/** From Do: a name, and where it begins. */
export function begin(ui, back) {
  const n = ui.field("trailname", { maxlength: 40, "aria-label": "A name for it" }), f = spotFields(ui, "trail"), made = r => { const had = r.did?.find(d => d.had); if (had) ui.note(had.text); /* what they'd called the spot before stands, whatever they've written now */ if (r.ok) { n.sent(); const id = r.did?.find(d => d.trail)?.trail; id ? trail(ui, id) : ui.close(); } }, name = () => n.value.trim() || (n.focus(), null);
  // One by that name already is likelier what they meant than another beside it.
  const free = async anyway => { const r = await ask({ q: name() }), x = r?.whole && shown(ui, r.list)[0]; if (!x) return true;          // the lake says what's one name and what's another
    ui.show("trailsame", { title: "There's one by that name already", back: () => begin(ui, back), body: [el("div", { class: "list" }, line(x, () => trail(ui, x.id, { back: () => begin(ui, back) }))), el("p", { class: "soft" }, "You can put your name under it, or add a stop at its end. If it's another you mean, both stand.")], foot: el("button", { type: "button", class: "main", onclick: anyway }, "Begin another by this name") }); return false; };
  const start = x => async anew => { if (anew !== true && !(await free(() => start(x)(true)))) return; b.disabled = true; const r = await ui.do({ ...x, trail: name() ?? "", ...(anew === true && { another: "yes" }) }, { quiet: true }); b.disabled = false; if (r.ok) f.sent(); made(r); };
  const b = el("button", { type: "button", class: "main", onclick: () => { if (!name()) return; const v = f.whole(); if (!v) return f.t.focus(); start({ map: v })(); } }, "Begin it");
  ui.show("trailbegin", { zh: "路", title: "Begin a trail", back, body: [el("p", { class: "soft" }, "A house, a game, a story in parts: a name for others to find it by, and stops in order. Anybody can put their name under it, or add a stop at the end."), el("label", { class: "part" }, el("small", {}, "A name for it"), n), part("Where it begins", f.body), choose(ui, left(ui), id => { if (name()) start({ stops: id })(); })], foot: b });
}
/** For the chest. */
export const inChest = (ui, c, back) => el("div", { class: "list" }, [...(c.trails ?? []).map(x => ({ id: x.id, called: x.called, small: "You began it" })), ...(c.under ?? []).filter(u => !(c.trails ?? []).some(x => x.id === u.of)).map(u => ({ id: u.of, called: u.called, small: "Your name's under it" }))].map(x => el("button", { type: "button", class: "spot", onclick: () => trail(ui, x.id, { back }) }, el("span", { class: "grow" }, quoted(x.called), el("small", {}, x.small)))));
