// The tea house on the page: the map on its wall, near enough to read, with what guests call the spots they've stood on; putting a name there; the notebook on the low table; and tea.
// The drawing is the wall's own (web/place/teahouse/map.js), fetched when somebody first opens it. (Claude Opus 5.6.)
import { supperAt } from "/shared/supper.js";
import { clock } from "/shared/clock.js";
import { TEAHOUSE_OPEN, HOUSE, MAP, TABLE, NOTEBOOK, NAMED, CUP, aboard, into, out } from "/shared/teahouse.js";
import { BITES, PLATE, TIN, onTray, spotOn, wetNow } from "/shared/tea.js";
import { asks } from "/shared/asks.js";
import { called, whereabouts } from "/shared/onmap.js";
import { el, btn, nameOf, aName, theirWords } from "./dom.js";
import { one, plain, reportIt } from "./grotto.js";
import { write, said } from "./things.js";
import { ofMark } from "./trail.js";

const when = t => { const c = clock(t); return `year ${c.of}, century ${c.century}`; }, cap = s => s[0].toUpperCase() + s.slice(1);
const shown = ui => (ui.live.marks ?? []).filter(m => !ui.turned?.has(m.by)), inside = p => !!p && aboard(p.x, p.z) && Math.abs(p.y - HOUSE.y) < 1.2;

/** Follows what's on the map, for the wall and the sheet. Gives what main.js calls each frame. */
export function teahouse(place, live, ui) {
  const show = () => { place.marks(shown(ui).map(({ id, x, z, words, called }) => ({ id, x, z, called: ui.quiet ? "" : called ?? words }))); ui.sheet?.kind === "map" && ui.sheet.redraw?.(); };
  for (const t of ["all", "mark", "unmark"]) live.addEventListener(t, show); for (const t of ["all", "lines"]) live.addEventListener(t, () => ui.sheet?.kind === "notebook" && notebook(ui)); let came = false; const offers = offer(ui);
  // Where they last stood is the lake's to say, so it's asked for as they come in.
  return now => { offers(now); const there = inside(ui.guests.mine); if (there === came) return; came = there; if (there) { live.news(); show(); } else if (["map", "notebook"].includes(ui.sheet?.kind)) ui.close(); };
}
// Told of once in a browser, and lightly, to somebody it might suit: near by, across the sleeper's court, or with nobody else about; standing still, and with nothing else before them. Otherwise one could only come on it by its name.
const KEY = "lake.tea", NEAR = 14, ALONE = 40, STAYS = 40, had = () => { try { return !!localStorage.getItem(KEY) || JSON.parse(localStorage.getItem("lake.been") || "[]").includes("teahouse"); } catch { return true; } };
function offer(ui) {
  if (!TEAHOUSE_OPEN) return () => {}; let box = null, stood = 0, up = 0, last = performance.now(), done = had(); const shut = () => { box?.remove(); if (ui.offered === box) ui.offered = null; box = null; };
  return now => {
    const t = performance.now(), dt = Math.min(1, (t - last) / 1000), me = ui.me, m = ui.guests.mine; last = t; if (box && (t - up > STAYS * 1000 || !me || ui.sheet || ui.rite || me.path.at(-1)[2] > now + 1500)) shut(); if (done || !me || !m) return;
    const at = me.path.at(-1)[2] < now ? me.place : null, near = ["sleeper", "balcony"].includes(at), alone = () => ![...ui.live.guests.values()].some(g => g.id !== me.id && !g.own && g.id !== "g0" && !g.away);
    const free = at && !["teahouse", "songs", "arbour", "grotto", "ferry", "round"].includes(at) && !(m.speed > 0.05) && !me.act && !ui.sheet && !ui.rite && !ui.attending && !ui.aiming && !ui.offered && !ui.unfinished?.up && !ui.aloud?.first && !ui.asks.size && !ui.asking && !ui.place.hallNow.flight && !ui.place.below && !(near && ui.live.supper && supperAt(ui.live.now()).on) /* nobody's sent away from a laid table */ && ui.cam.mode === "self" && !ui.root.querySelector(":scope > .offered") && (near || !["terrace", "stage"].includes(at) /* where people land: they've the rope, the crane and the lamps */ && alone());
    stood = free ? stood + dt : 0; if (stood < (near ? NEAR : ALONE)) return; done = true; if (had()) return; /* been since, or told of in another tab */ up = t; try { localStorage.setItem(KEY, "1"); } catch { /* not kept, then */ }
    box = ui.offered = el("div", { class: "offered", role: "status" }, el("span", {}, near ? "There's a tea house along the shore" : "There's a tea house across the water"), btn(null, "Go for tea", () => { shut(); ui.do({ go: "teahouse", act: "drink" }, { quiet: true }); }), el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: shut })); ui.captions.before(box); ui.air.turn();
  };
}
// What's on the tray by the stove just now, as this page may show it.
const tray = ui => (ui.live.stove && ui.guests.carried?.tray(ui.live.now()) || []).filter(p => !ui.turned?.has(p.bearer));
const V3 = (ui, x, y, z) => ui.place.camera.position.clone().set(x, y, z), room = (ui, x, y, z) => { const [a, b] = out(x, z); return V3(ui, a, HOUSE.y + y, b); };
// What the lake has them doing now that it has answered: that comes by the other way in, a moment before or after. test: whether it's the one that's meant.
const doing = async (ui, test) => { for (let i = 0; i < 40; i++) { const a = ui.me?.act; if (a && test(a)) return a; await new Promise(ok => setTimeout(ok, 50)); } return null; };
/** Tea over what's on the tray, and a closer look at it meanwhile: from behind whoever pours there'd be only their back. */
export async function pour(ui, id) {
  ui.close(); const r = await ui.do({ pour: id }), a = r.ok && await doing(ui, a => a.name === "pour" && a.over), p = tray(ui).find(p => p.id === id); if (!a || !p) return;
  const [x, y, z] = spotOn(p.place), [u, v] = into(x, z), tall = ui.place.camera.aspect < 0.8, end = ui.me.path.at(-1), [mx, mz] = into(end[0], end[1]);
  const [ex, ez] = [[0.66, 0.38], [-0.30, 0.72], [0.12, 0.80]].map(([a, b], i) => ({ e: [u + a, v + b], d: Math.hypot(u + a - mx, v + b - mz) - (i ? 0.12 : 0) })).sort((p, q) => q.d - p.d)[0].e; // wherever they stand to pour, it's from the other side
  ui.cam.closer({ eye: () => room(ui, ex, 0.92, ez), at: () => V3(ui, x, y + (tall ? 0.07 : 0.10), z), fov: 42, who: [ui.live.me], from: a.since - 400, till: a.since + 11500 });
}
/** A cup for somebody, seen from beside the two of them. */
export async function pourFor(ui, id) {
  const r = await ui.do({ pour: id }), a = r.ok && await doing(ui, a => a.name === "pour"), o = ui.guests.all.get(id)?.pos, end = ui.me?.path.at(-1); if (!a || !o) return;
  const x = (o.x + end[0]) / 2, z = (o.z + end[1]) / 2, l = Math.hypot(end[0] - o.x, end[1] - o.z) || 1, nx = (end[1] - o.z) / l, nz = -(end[0] - o.x) / l, side = [1, -1].map(s => [x + nx * s * 1.35, z + nz * s * 1.35]).sort((p, q) => q0(q) - q0(p))[0]; ui.cam.closer({ eye: () => V3(ui, side[0], HOUSE.y + 1.42, side[1]), at: () => V3(ui, x, HOUSE.y + 1.02, z), fov: 50, who: [ui.live.me, id], from: a.since - 300, till: a.since + 7500 });
}
// How much room there is about a point for an eye: how far it is from the walls, the front being open.
const q0 = ([x, z]) => { const [a, b] = into(x, z); return Math.min(2.5 - Math.abs(a), b + 1.8, 1.2); };
/** The jasmine: they look down into the cup in their hands while its flowers open. */
export async function jasmine(ui) {
  ui.close(); const t = ui.live.now() - 1500, r = await ui.do({ drink: "jasmine" }), a = r.ok && await doing(ui, a => a.name === "sit" && a.cup > t && a.tea === "jasmine"); if (!a) return;
  const hands = () => { const b = ui.guests.all.get(ui.live.me), rig = b?.body.rig ?? b?.body.mover?.rig, L = rig?.at("handL"), R = rig?.at("handR"); return L && R && { at: V3(ui, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 + 0.05, (L[2] + R[2]) / 2), h: b.heading }; };
  ui.cam.closer({ eye: () => { const q = hands(); return q && q.at.add(V3(ui, Math.sin(q.h) * 0.22 + Math.cos(q.h) * 0.08, 0.40, Math.cos(q.h) * 0.22 - Math.sin(q.h) * 0.08)); }, at: () => { const q = hands(); return q && q.at.add(V3(ui, Math.sin(q.h) * 0.05, -0.05, Math.cos(q.h) * 0.05)); } /* so that it's above the words */, fov: 30, who: [ui.live.me], from: a.cup + 700, till: a.cup + 9600 });
}
const cookie = ui => ui.do({ eat: "cookie" });
/** Under Do, for whoever's in there: what's on the shelf and on the table. */
export const onTheShelf = ui => (TEAHOUSE_OPEN && ui.live.stove && inside(ui.guests.mine) ? [btn("茉", "Jasmine tea", () => jasmine(ui)), btn("酥", "A walnut cookie", () => { ui.close(); cookie(ui); })] : []);
/** The buttons beside whoever's in there. A phone has room for two: the map and tea, which they sit down with (Doings.act); and for whoever has sat down with it, the notebook. */
export function besideTea(ui, m) {
  if (!TEAHOUSE_OPEN || !inside(m)) return []; const sits = ui.me?.act?.name === "sit", tea = ["The kettle's on", "Have some tea", () => ui.do({ act: "drink" }, { quiet: true })], seat = ["The benches", "Sit down", () => ui.do({ act: "sit" }, { quiet: true })];
  const chart = ["The map on the wall", shown(ui).length ? "Read it" : "Nobody has written on it yet", () => map(ui)], book = ["The notebook", waiting(ui).some(l => asks(l.words)) ? "Questions nobody has answered" : "Open it", () => notebook(ui)], cup = ui.me?.act?.cup, has = cup && ui.live.now() < cup + CUP;
  // What can be done for somebody beside them, or for what's on the tray, if it's dry, comes first. Whoever sits without a cup further off isn't pointed to: they may be quite happy.
  const now = ui.live.now(), eats = ui.me?.act?.bite && now < ui.me.act.bite + BITES, dry = tray(ui).find(p => !wetNow(p.tea, now)), without = ui.live.stove && [...ui.live.guests.values()].find(g => g.id !== ui.live.me && !g.away && !g.still && !ui.turned?.has(g.id) && g.act?.name === "sit" && g.act.since < now - 4000 && !(now < g.act.cup + CUP) && (p => inside(p) && Math.hypot(p.x - m.x, p.z - m.z) < 2.3)(ui.guests.all.get(g.id)?.pos));
  const pet = dry ? [["The tea pet by the stove", "Pour tea over it", () => pour(ui, dry.id), "pour" + dry.id]] : [], cup_ = without ? [[[ui.called(without), " has no tea"], "Pour them a cup", () => pourFor(ui, without.id), "cup" + without.id]] : [], tin = ui.live.stove ? [["The tin behind the cups", "Jasmine tea", () => jasmine(ui)]] : [], plate = eats || !ui.live.stove ? [] : [["The plate on the table", "Have a cookie", () => cookie(ui)]];
  return sits ? (has ? [...cup_, ...pet, book, chart, ...plate, ...tin, tea] : [tea, ...cup_, ...pet, book, chart, ...plate, ...tin]) : dry || without ? [...cup_, ...pet, tea, chart, book, seat, ...plate, ...tin] : [chart, tea, book, seat, ...plate, ...tin];
}
/** Pressed on the map, or on the notebook, or on what's on the tray: that opens it; and on the plate, or the tin on the shelf, one has some. ray: from the eye, in the lake's numbers. */
export function pressed(ui, ray) {
  if (!TEAHOUSE_OPEN || !inside(ui.guests.mine)) return null; const o = ray.origin, d = ray.direction, a = into(o.x, o.z), b = into(o.x + d.x, o.z + d.z), at = k => [a[0] + (b[0] - a[0]) * k, o.y + d.y * k - HOUSE.y, a[1] + (b[1] - a[1]) * k];
  for (const p of tray(ui)) { const [x, y, z] = spotOn(p.place); if (ray.distanceToPoint(V3(ui, x, y + 0.06, z)) < 0.10) return () => one(ui, p.id, null); }
  if (ui.live.stove && ray.distanceToPoint(room(ui, TIN.x, TIN.y + 0.05, TIN.z)) < 0.10) return () => jasmine(ui); if (ui.live.stove && ray.distanceToPoint(room(ui, PLATE.x, TABLE.y + 0.05, PLATE.z)) < 0.09) return () => cookie(ui);
  const top = (HOUSE.y + TABLE.y + 0.04 - o.y) / d.y, wall = (MAP.z - a[1]) / (b[1] - a[1]); if (top > 0) { const [x, , z] = at(top); if (Math.hypot(x - NOTEBOOK.x, z - NOTEBOOK.z) < 0.21) return () => notebook(ui); }
  if (!(wall > 0)) return null; const [x, y] = at(wall); return Math.abs(x - MAP.x) < MAP.w && Math.abs(y - MAP.y) < MAP.h ? () => map(ui) : null;
}

// What's in the notebook is the writing table's: whatever was asked there, or left unfinished, and nobody has answered. What's written here is there, and whoever asked hears.
const waiting = ui => (ui.live.lines ?? []).filter(l => !l.answers?.length && l.words && l.by !== ui.live.me && !ui.turned?.has(l.by));
export function notebook(ui) {
  const me = ui.live.me, xs = ui.quiet ? [] : waiting(ui).sort((a, b) => asks(b.words) - asks(a.words)).slice(0, 8), back = () => notebook(ui);
  const answer = l => write(ui, "answer" + l.id, { zh: "續", title: "Write underneath", placeholder: "Your answer", max: 280, button: "Write it underneath", back, send: v => ui.do({ answer: l.id, words: v }) });
  ui.show("notebook", { zh: "簿", title: "The notebook", body: [
    el("p", { class: "soft" }, ui.quiet ? "You've asked for no strangers' words, so it stays shut." : xs.length ? "What's been asked on the writing table, and nobody has answered yet." : "Everything in it has been answered, just now. The page is clean."),
    xs.map(l => said(l.words, l.name, l.t, me ? el("div", {}, plain("Answer", () => answer(l))) : null)), plain("The rest of the writing table", () => ui.open("table"))],
    foot: me && el("button", { type: "button", class: "main", onclick: () => write(ui, "line", { zh: "留", title: "Leave a line", note: "Half a verse, or a question. Whoever comes next may answer it.", placeholder: "Your line", max: 280, button: "Leave it", back, send: v => ui.do({ write: v }) }) }, "Leave a line") });
}

/** Near enough to read. id: the one that's meant. */
// also: one that's been found some other way, and may be on an older sheet.
export async function map(ui, id, { also, back: to } = {}) {
  const { SIZE, draw, onMap } = await import("/place/teahouse/" + "map.js"), me = ui.live.me, c = el("canvas", { width: SIZE[0], height: SIZE[1], class: "chart", role: "img", "aria-label": "The lake, north at the top, with a red dot wherever somebody has named a spot. The names are listed below." }), list = el("div", { class: "strip" }); let on = id ?? null, sheets = 1, more = null /* till they have asked for one, it's the lake's to say (live.moreMarks): how many are on the wall doesn't tell, since one taken off isn't made up from the older ones */; const older = [], stood = also ? [also] : [];
  // What's on the wall, and their own though it's long gone from there, and whatever older sheets they've asked for.
  const everything = () => { const had = new Set(); return [...shown(ui), ...(me && ui.chest?.marked || []).map(m => ({ ...m, by: me, name: nameOf(ui.me) })), ...[...stood, ...older].filter(m => !ui.turned?.has(m.by))].filter(m => !had.has(m.id) && had.add(m.id)); };
  const back = el("button", { type: "button", class: "btn", onclick: async () => { back.disabled = true; const r = await fetch(`/api/marks?n=${sheets + 1}`).then(r => (r.ok ? r.json() : null)).catch(() => null); back.disabled = false; if (!r) return ui.note("The lake didn't answer."); sheets++; older.push(...r.list); more = r.more; if (ui.sheet === p) p.redraw(); } }, "Show older ones");
  const one = m => el("div", { class: `said${m.id === on ? " on" : ""}`, onclick: () => { on = m.id; p.redraw(); } }, theirWords(ui.quiet && m.by !== me ? "(words, kept back)" : m.words), el("small", {}, cap(whereabouts(m)), " · ", aName(ui.quiet && m.by !== me ? "Someone" : m.name), `, ${when(m.t)}`, me && [" · ", plain("Go there", () => { ui.close(); ui.do({ go: m.id }, { quiet: true }); }), " · ", m.by === me ? plain("Take it back", async () => { if (!(await ui.do({ takeback: m.id })).ok) return; const c = ui.chest; if (c?.marked) c.marked = c.marked.filter(x => x.id !== m.id); older.splice(0, older.length, ...older.filter(x => x.id !== m.id)); p.redraw(); }) : plain("Report", () => reportIt(ui, m.id, () => map(ui, m.id)))]), m.id === on && ofMark(ui, m, () => map(ui, m.id)));
  const p = ui.show("map", { zh: "茶", title: "The map in the Far Cup", clear: true, back: to, body: [el("p", { class: "soft" }, "The names on it are what guests call the spots they've stood on. The lake has written none."), c, list, back, el("p", { class: "soft" }, NAMED)], foot: me && el("button", { type: "button", class: "main", onclick: () => name(ui) }, "Put a name on it") });
  p.redraw = () => {
    back.hidden = !(more ?? ui.live.moreMarks); const all = everything(), mine = me && ui.chest?.stood, g = c.getContext("2d"); draw(g, all.map(m => ({ ...m, called: ui.quiet && m.by !== me ? "" : called(m.words) })), { on, here: mine });
    list.replaceChildren(...(all.length ? [...all].sort((a, b) => (b.id === on) - (a.id === on)).map(one) : [el("p", {}, "Nobody has put a name on it yet.")]));
  };
  // A press on a dot is that one; the nearest within a finger's width.
  c.addEventListener("click", e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SIZE[0], y = (e.clientY - r.top) / r.height * SIZE[1], near = everything().map(m => { const [a, b] = onMap(m.x, m.z); return { m, d: Math.hypot(a - x, b - y) }; }).sort((p, q) => p.d - q.d)[0]; if (near?.d < 26 / r.width * SIZE[0]) { on = near.m.id; p.redraw(); } });
  Promise.all([document.fonts?.load('italic 600 25px "Baskervville"')]).then(() => ui.sheet === p && p.redraw()).catch(() => {}); p.redraw();
}

const SUCH = ["The dry stone", "Halfway", "The place with the echo", "Where we waited", "The third-best view"];
export function name(ui) {
  // Whoever walked here has just come through the town, and it's as likely that as the last spot they stood on.
  const at = ui.chest?.stood, town = ui.chest?.through, spots = [town && ["town", "The town, on your way in", town], at && [null, town ? "Where you stood before that" : "Where you last stood", at]].filter(Boolean); let where = spots[0]?.[0];
  const t = ui.field("map", { maxlength: 40, placeholder: SUCH[(parseInt(String(ui.live.me).slice(1), 10) || 0) % SUCH.length], "aria-label": "What you call it" }), more = ui.field("mapline", { rows: 2, maxlength: 116, "aria-label": "A line about it, if you like" });
  // On the wall there's as much as comes before the first stop (called, shared/onmap.js), so the two go as one.
  const whole = () => { const n = t.value.trim().replace(/[.。\s]+$/, ""), l = more.value.trim(); return n && l ? n + (/[!?！？…]$/.test(n) ? " " : /\p{Script=Han}$/u.test(n) ? "。" : ". ") + l : n; };
  const b = el("button", { type: "button", class: "main", onclick: async () => { const v = whole(); if (!v) return t.focus(); b.disabled = true; const r = await ui.do({ map: v, ...(where && { place: where }) }); b.disabled = false; if (r.ok) { t.sent(); more.sent(); map(ui, r.did?.find(d => d.marked)?.marked); } } }, "Put it on the map");
  const which = el("div", { class: "list ways", role: "group", "aria-label": "Which spot" }), fill = () => which.replaceChildren(...spots.map(([k, en, p]) => el(spots.length > 1 ? "button" : "div", spots.length > 1 ? { type: "button", "aria-pressed": String(k === where), onclick: () => { where = k; fill(); } } : {}, el("span", { class: "grow" }, el("span", {}, en), el("small", {}, cap(whereabouts(p))))))); fill();
  ui.show("mapname", { zh: "名", title: "Put a name on the map", back: () => map(ui), body: spots.length ? [
    which, el("label", { class: "part" }, el("small", {}, "What you call it"), t), el("label", { class: "part" }, el("small", {}, "A line about it, if you like"), more),
    el("p", { class: "soft" }, "It's read first, as everything kept here is. Then it's there for everybody, with your name, for as long as the lake is, and you can take it back."),
  ] : [el("p", {}, "The map is for spots you've stood on, and you've come straight here. Go and stand somewhere for a moment, and come back.")], foot: spots.length > 0 && b });
}
/** For the chest: what of theirs is on it. */
export const onTheMap = (ui, c, redraw) => c.marked?.map(m => el("div", { class: "said" }, theirWords(m.words), el("small", {}, cap(whereabouts(m)), `, ${when(m.t)}`), plain("Take it back", async () => { if ((await ui.do({ takeback: m.id })).ok) { c.marked = c.marked.filter(x => x !== m); redraw(); } })));
