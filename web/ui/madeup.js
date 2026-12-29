// Dances that guests make up (src/madeup.js, shared/made.js): made a press at a time, with one's own body doing each step as it's pressed and whoever's in the ring doing it too; found by name, or where one was made; read, and danced.
// A name is a stranger's words, so it's in quotes and whose it is stands by it. (Claude Opus 5.6.)
import { clock } from "/shared/clock.js";
import { place } from "/shared/shore.js";
import { COUNT } from "/shared/dance.js";
import { STEPS, NAMES, LEAST, MOST, listed, past, stepNow } from "/shared/made.js";
import { el, zh, part, row, btn, aName } from "./dom.js";
import { quoted } from "./spots.js";
import { plain } from "./grotto.js";

/** Whoever's ashore asks on their own line. */
const ask = (ui, q) => (ui.live.me ? ui.live.madeUp(q) : fetch(`/api/dances?${new URLSearchParams(q)}`).then(r => (r.ok ? r.json() : null)).catch(() => null)), beats = ui => ui.live.now() / 1000 / COUNT;
const had = new Map(), asked = new Map() /* when, by performance.now() */, here = { place: null, at: 0, list: [] };                    // those that have been read, by their ids (null: not there); and those made at the place one's in
const read = async (ui, id, again) => { if (again || !had.has(id)) { asked.set(id, performance.now()); const r = await ask(ui, { id }); if (r) had.set(id, r.dance ?? null); } return had.get(id) ?? null; };
const shown = (ui, xs) => (ui.quiet ? [] : xs.filter(x => !ui.turned?.has(x.by))), at = x => place(x.place)?.name ?? "the lake", when = t => { const c = clock(t); return `year ${c.of}, century ${c.century}`; };
/** What the ring one's in is doing of somebody's making: {key, next, i, round, of} or null. */
const doing = ui => (ui.dances ? stepNow(ui.me?.act?.made, beats(ui)) : null);
/** Into the dance, or on with it, by the lake: `dance` one that's kept or some steps, or makedance. */
const go = (ui, fields, how) => ui.do({ ...fields, ...(!ui.dances && { seconds: 1200, here: ui.guests.dance().floor ?? "yes" }) }, { quiet: true, ...how });

// ---- come upon ----

export const danceLine = (ui, x, back) => el("button", { type: "button", class: "spot", onclick: () => madeUp(ui, x.id, { back }) }, el("span", { class: "grow" }, quoted(x.called), el("small", {}, x.by === ui.live.me ? "Yours" : ["Made up by ", aName(x.name)], ` · at ${at(x)}`)));
/** For Find: a part of its own that fills as somebody types. */
export function soughtDances(ui, open) {
  const list = el("div", { class: "list" }), e = el("div", { hidden: true }, part("Dances guests have made up", list)); let turn = 0, soon, heard = "";
  const look = words => {
    clearTimeout(soon); const mine = ++turn, q = words.trim(); if (!ui.live.madeup || ui.quiet || [...q].length < 2) { e.hidden = true; return; }
    soon = setTimeout(async () => { const r = await ask(ui, { q }); if (mine !== turn) return; const xs = shown(ui, r?.list ?? []); ui.keeps(e, () => list.replaceChildren(...xs.map(x => { const b = danceLine(ui, x); return el("button", { type: "button", class: "spot", onclick: () => open(x) }, ...b.childNodes); }))); e.hidden = !xs.length; const key = xs.map(x => x.id).join(); if (key && key !== heard) ui.heardOnly("Dances guests have made up: ", ...xs.flatMap((x, i) => [i ? ", " : "", quoted(x.called)])); heard = key; }, 230);
  };
  return { e, look };
}
/** Those made where one is, the nearest first; asked for again once a minute. */
function about(ui) {
  const me = ui.me, m = ui.guests.mine; if (!ui.live.madeup || !me || !m || ui.quiet) return []; const t = performance.now();
  if (here.place !== me.place || t - here.at > 60_000) { if (here.place !== me.place) here.list = []; here.place = me.place; here.at = t; const p = me.place; ask(ui, { place: p }).then(r => { if (r?.list && here.place === p) here.list = r.list; }); }
  const far = x => Math.hypot(x.x - m.x, x.z - m.z) + Math.abs((x.y ?? 0) - (x.y === undefined ? 0 : m.y)); return shown(ui, here.list).map(x => [far(x), x]).filter(([d]) => d < 9).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}
export const dancesFor = ui => about(ui).length > 0 || (ui.chest?.dances?.length ?? 0) > 0;
/** Beside them: in the dance, what's being danced, or a way to steps of one's own; and standing where one was made up, that one. As the others are: [what, what it does, f, id]. */
export function besideDance(ui) {
  if (!ui.live.madeup || ui.easy && !ui.dances) return null; const a = ui.me?.act;
  if (ui.dances) {
    if (a.since > ui.live.now()) return null; const id = past(a.made, beats(ui)) ? null : a.made?.id /* begun already, or about to be */; if (id && !ui.quiet) { const x = had.get(id); if (!(performance.now() - asked.get(id) < 60_000)) read(ui, id, true); /* its name may have been taken away since */ if (x === undefined) return null; if (x && !ui.turned?.has(x.by)) return [quoted(x.called), "Its steps", () => madeUp(ui, id), `dance ${id}`]; }
    return ["The dance", "Steps of your own", () => panel(ui), "dance own"];
  }
  if (["stage", "terrace"].includes(ui.me?.place)) return null; const [x, ...more] = about(ui); return !x ? null : more.length ? [[quoted(x.called), " and others"], "Dances made up here", () => panel(ui), `dance here ${x.id}`] : [quoted(x.called), "A dance made up here", () => madeUp(ui, x.id), `dance ${x.id}`];
}
/** What there is to dance: to make one up, those made here, one's own; and the lake's own again. */
export function panel(ui, back) {
  const xs = about(ui), again = () => panel(ui, back), mine = shown(ui, ui.chest?.dances ?? []).filter(x => !xs.some(y => y.id === x.id)), on = doing(ui);
  ui.show("dances", { zh: "舞", title: "Dances", back, body: [
    el("p", { class: "soft" }, "The lake has a dance of its own. Guests make up others, out of its steps, and whoever's in the ring dances them together."),
    xs.length ? part("Made up here", el("div", { class: "list" }, xs.slice(0, 12).map(x => danceLine(ui, x, again)))) : null, mine.length ? part("Yours", el("div", { class: "list" }, mine.map(x => danceLine(ui, x, again)))) : null,
    el("p", { class: "soft" }, "Any other is in Find, by its name."), on && row(btn(null, "The lake's own dance again", () => own(ui)))],
    foot: el("button", { type: "button", class: "main", onclick: () => compose(ui, again) }, "Make up a dance") });
}
const own = async ui => { ui.close(); await ui.do({ dance: "own" }, { quiet: true }); };

// ---- one of them ----

const stepsOf = (keys, on) => el("ol", { class: "way steps" }, keys.map((k, i) => el("li", { class: i === on ? "on" : null }, el("span", {}, zh(STEPS[k].zh, "zh"), " ", el("b", {}, STEPS[k].say)), el("small", {}, STEPS[k].does))));
export async function madeUp(ui, id, { back } = {}) {
  const x = await read(ui, id, true); if (!x || ui.turned?.has(x.by)) return ui.note("It isn't here any more. Whoever made it up may have taken it back."); const me = ui.live.me, keys = listed(x), is = () => { const d = doing(ui); return d?.of.id === id ? d.i : -1; }, way = stepsOf(keys, is()), on = is() >= 0;
  const p = ui.show("madeup", { zh: "舞", title: ui.quiet ? "A dance" : quoted(x.called), back, clear: on, onclose: () => clearInterval(turns), body: [
    el("p", { class: "soft" }, "Made up by ", aName(ui.quiet && x.by !== me ? "Someone" : x.name), `, ${when(x.t)}, at ${at(x)}.`), me && x.by !== me && reports(ui, id), way,
    el("p", { class: "soft" }, "Round and round, every other time in a mirror. Whoever's in the ring dances it with you, and whoever steps in is in step."),
    row(me && !(ui.me?.place === x.place) && plain("Go to where it was made", () => { ui.close(); ui.do({ go: id }, { quiet: true }); }), me && x.by === me && plain("Take it back", async () => { if ((await ui.do({ takeback: id })).ok) { had.set(id, null); here.at = 0; ui.close(); } }))],
    foot: !me ? el("button", { type: "button", class: "main", onclick: () => { ui.close(true); ui.bar.querySelector(".main")?.click(); } }, "Step in, and dance it") : on ? el("button", { type: "button", class: "main", onclick: () => own(ui) }, "The lake's own dance again") : el("button", { type: "button", class: "main", onclick: async e => { const b = e.currentTarget; b.disabled = true; const r = await go(ui, { dance: id }); b.disabled = false; if (r.ok) ui.close(); } }, "Dance it here") });
  // The one they're at is marked, for whoever reads along.
  let was = is(); const turns = setInterval(() => { if (ui.sheet !== p) return clearInterval(turns); const n = is(); if (n === was) return; was = n; [...way.children].forEach((li, i) => { li.classList.toggle("on", i === n); i === n ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); }); }, 200);
}

/** Asked once more, since there's no taking it back and a thumb in the middle of a dance finds it by mistake. */
const reports = (ui, id) => { const e = row(), first = () => plain("Report", () => ui.keeps(e, () => e.replaceChildren(el("span", { class: "soft" }, "Report this dance's name? You won't be shown it again."), plain("Report it", () => report(ui, id)), plain("Not now", () => ui.keeps(e, () => e.replaceChildren(first())))))); e.append(first()); return e; };
/** It's told of, and its name is gone from everything here at once. The lake keeps it from them after that too (unsay, src/madeup.js). */
const report = async (ui, id) => {
  const { called } = had.get(id) ?? {}; if (!(await ui.do({ report: id })).ok) return; const says = e => ["“”", "「」", "『』"].some(([a, b]) => e.textContent.includes(a + called + b)); // and out of what was said of it, which would have come back when the thanks had gone
  for (const l of ui.air.lines.filter(l => l.kind !== "hum" && says(l.e))) ui.air.end(l); for (const e of [...ui.listening.e.children]) if (says(e)) e.remove();
  had.set(id, null); asked.set(id, performance.now()); here.list = here.list.filter(x => x.id !== id); here.at = 0; ui.close(true);
};

// ---- making one up ----

/** Press a step, and you do it, and so does the ring; and it's the next one of yours. What's been pressed is kept while the page is open, whatever else is opened meanwhile. */
export function compose(ui, back) {
  const mine = (ui.stepping ??= []), so = el("ol", { class: "mysteps", "aria-label": "Your dance so far" }), hint = el("p", { class: "soft" }, "Press a step and you dance it, with whoever's in the ring you're in. Two to eight make a dance."), count = keys => keys.length >= LEAST;
  const all = btn(null, "Dance it through", async () => { all.disabled = true; await go(ui, { dance: mine.join(", ") }); draw(); }), next = el("button", { type: "button", class: "main", onclick: () => name(ui, back) }, "Give it a name");
  const draw = () => {
    ui.keeps(so, () => so.replaceChildren(...mine.map((k, i) => el("li", {}, el("button", { type: "button", class: "btn", "aria-label": `Take out ${STEPS[k].say}, step ${i + 1}`, onclick: () => { mine.splice(i, 1); ui.listening.here("Taken out"); draw(); } }, zh(STEPS[k].zh, "zh"), el("span", {}, STEPS[k].say), el("i", { "aria-hidden": "true" }, "×")))))); so.hidden = !mine.length; hint.hidden = mine.length > 0;
    all.disabled = next.disabled = !count(mine); for (const b of tiles.children) b.disabled = mine.length >= MOST; so.scrollLeft = 1e5;
  };
  const press = async k => { if (mine.length >= MOST) return; mine.push(k); draw(); ui.listening.here(mine.length === MOST ? "In. That's eight, the most a dance has" : "In"); const r = await go(ui, { dance: k }, { unless: () => told }); if (!r.ok) told = true; }; let told = false;
  const tiles = el("div", { class: "steptiles", role: "group", "aria-label": "Steps" }, NAMES.map(k => el("button", { type: "button", title: `${STEPS[k].does}.`, onclick: () => press(k) }, zh(STEPS[k].zh, "zh"), el("span", {}, STEPS[k].say))));
  ui.show("compose", { zh: "編舞", title: "A dance of your own", back, clear: true, stays: true, body: [hint, so, tiles], foot: [all, next] }).classList.add("composes"); draw();
}
function name(ui, back) {
  const mine = ui.stepping ?? [], n = ui.field("dancename", { maxlength: 40, "aria-label": "What the dance is called", onkeydown: e => { if (e.key === "Enter" && !e.isComposing) b.click(); } });
  const b = el("button", { type: "button", class: "main", onclick: async () => {
    if (!n.value.trim()) return n.focus(); b.disabled = true; const r = await go(ui, { makedance: n.value.trim(), steps: mine.join(", ") }); b.disabled = false; if (!r.ok) return; const id = r.did?.find(d => d.madeup)?.madeup; n.sent(); ui.stepping = []; here.at = 0; if (id) had.delete(id); ui.close(true);
    ui.note("It's kept here, under its name, for anybody to find and dance.");
  } }, "Keep it, and dance it");
  ui.show("dancename", { zh: "名", title: "What's it called?", clear: true, stays: true, back: () => compose(ui, back), body: [n, el("p", { class: "soft" }, `Your name goes with it. It's found by what it's called, or by whoever stands here, at ${ui.placeName(ui.me?.place ?? "terrace")}. You can take it back.`), stepsOf(mine, -1)], foot: b }); if (ui.handed !== false) n.focus({ preventScroll: true });
}

/** For whoever listens: each step as it comes, the first time through after they've begun or stepped in, and then it's let be. */
export function tellSteps(ui) {
  const a = ui.me?.act, d = doing(ui); if (!d || a.since > ui.live.now()) return; const of = `${d.of.from} ${d.of.id ?? ""}`, S = (ui.stepped ??= {}); if (S.of !== of || S.since !== a.since) Object.assign(S, { of, since: a.since, n: 0, last: null }); const now = `${d.round} ${d.i}`; if (now === S.last) return; S.last = now; if (S.n++ < listed(d.of).length) ui.heardOnly(STEPS[d.key].say);
}

