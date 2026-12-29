// The grotto on the page: what's on its ledges, one thing at a time with everybody's guesses, a guess of one's own, and bringing
// something, which is drawn as its words are typed. (Claude Opus 5.6.)
import { clock } from "/shared/clock.js";
import { GROTTO as G, GROTTO_OPEN, FALL } from "/shared/shore.js";
import { decade } from "./touching.js";
import { SHINE, stage, wetNow } from "/shared/tea.js"; import { pour } from "./teahouse.js";
import { FINDS, SHAPES, WHERE, about, lookOf, shapeOf } from "/shared/found.js";
import { picture } from "/place/grotto/picture.js";
import { el, btn, row, part, fold, tongue, aName, aList, theirWords } from "./dom.js";

const when = t => { const c = clock(t); return `year ${c.of}, century ${c.century}`; }, cap = s => s[0].toUpperCase() + s.slice(1);
const inside = p => p && Math.hypot(p.x - G.x, p.z - G.z) < 2.2 && p.x > 73 && Math.abs(p.y - G.y) < 1;
export const calls = x => FINDS[x.find]?.the ?? SHAPES[shapeOf(x.look)][0];
const shown = (ui, look, props = {}) => el("img", { class: "thing", alt: "", width: 110, height: 110, src: picture(ui.place.renderer, look), ...props });
const strangers = ui => !ui.quiet;

/** Follows what's there, and turns whoever comes in to the ledges. Gives what main.js calls each frame. */
export function grotto(place, live, ui) {
  const show = () => { place.finds(live.found ?? [], live.grotto); ui.again("grotto"); const o = ui.sheet; if (o?.kind?.startsWith("found") && !(live.found ?? []).some(x => "found" + x.id === o.kind) && !o.further) ui.close(); else if (o?.kind?.startsWith("found")) o.reload?.(); };
  for (const t of ["all", "found", "unfound", "grotto", "stove"]) live.addEventListener(t, show); let came = false;
  return () => { const m = ui.guests.mine, there = inside(m); if (there === came) return; came = there; if (there && ui.cam.mode === "self") { ui.cam.yaw = Math.atan2(-2.9, (m.z - G.z) * 0.4); ui.cam.pitch = innerWidth < innerHeight ? 0.10 : 0.07; } if (!there && /^(grotto|found)/.test(ui.sheet?.kind ?? "")) ui.close(); };
}
// What the lake has given them that isn't here yet; and whether they've left something already this century, since it's one each.
const pocket = ui => (ui.chest?.pocket ?? []).filter(id => FINDS[id] /* or it's newer than this page */ && !(ui.live.found ?? []).some(x => x.find === id));
const left = ui => (ui.live.found ?? []).some(x => x.by === ui.live.me && clock(x.t).century === clock(ui.live.now()).century);
/** They've put a hand on something, or are on their way to: if that gives them one of the finds that could go in the grotto, there's a way to take it there for a
 *  minute or two. (Which it is, is known when it's in their pocket: what's to be found may have changed by the time they've walked there.) */
export function felt(ui, { place, thing }) { if (GROTTO_OPEN && Object.values(FINDS).some(f => f.at === place && f.thing === thing)) ui.finding = { place, thing, until: ui.live.now() + 150_000 }; }
export function finding(ui, m) {
  const f = ui.finding, id = f && f.until > ui.live.now() && !inside(m) && !left(ui) && pocket(ui).find(id => FINDS[id].at === f.place && FINDS[id].thing === f.thing); if (!id) return [];
  return [[cap(FINDS[id].the), "Take it to the grotto", () => ui.do({ ...(Math.hypot(m.x - G.x, m.z - G.z) > 25 && { act: "fly" }), go: "grotto" }, { quiet: true }), "take" + id]];
}
/** The buttons beside whoever's in there, or by the waterfall outside. */
export function besideGrotto(ui, m) {
  const c = ui.me?.carries?.until > ui.live.now() && ui.me.carries, out = []; if (!GROTTO_OPEN) return out;
  if (!inside(m)) return m.y < 2.6 && m.x > 62 && Math.hypot(m.x - FALL.x, m.z - FALL.z) < 9 ? [["The waterfall", "Go in behind it", () => ui.do({ go: "grotto" }, { quiet: true })]] : out;
  if (c) out.push([cap(c.called), "Put it back", async () => { ui.close(); ui.do({ return: "yes" }); }, "back" + c.id]);
  const p = !left(ui) && pocket(ui)[0]; out.push(ui.live.found?.length ? ["The ledges", "Look at what's here", () => ledges(ui)] : ["The grotto", "What it's for", () => ledges(ui)], p ? [cap(FINDS[p].the), "Leave it here", () => bring(ui), "leave" + p] : ["Something you've found", "Leave it here", () => bring(ui)], ["The waterfall", "Go out again", () => ui.do({ go: "far-pavilion" }, { quiet: true })]); return out;
}
/** Pressed on one of the things, or on the slip that keeps a place: what that opens. ray: from the eye. */
export function pressed(ui, ray, at) {
  const m = ui.guests.mine; if (!inside(m)) return null; let best = null; const k = ui.live.grotto?.kept, slip = k != null && at(k); if (slip && ray.distanceToPoint(slip) < 0.24) return () => ledges(ui); for (const x of ui.live.found ?? []) { const p = at(x.ledge); if (!p) continue; const d = ray.distanceToPoint(p); if (d < 0.24 && (!best || d < best.d)) best = { d, x }; } return best && (() => one(ui, best.x.id));
}

// For whoever has nothing to leave: something that's lying about the lake just now, and the way to it.
function lead(ui) {
  if (!ui.live.me || left(ui) || pocket(ui).length) return null; const now = ui.live.now(), id = about(now, id => (ui.live.found ?? []).some(x => x.find === id))[0]; if (!id) return null;
  return part(null, el("p", { class: "soft" }, "Nothing with you? There's something lying about at the lake just now that nobody has explained."), row(btn(null, `Look at ${WHERE[id]}`, () => { ui.close(); ui.feel({ place: FINDS[id].at, thing: FINDS[id].thing }, decade(now)); })));
}
/** What they've left there themselves, wherever it is now: in the dark at the back, it might be thought lost. */
const WHERE_IS = { in: "In the dark at the back", out: "Borrowed", ledge: "On a ledge", stove: "By the stove, in the tea house" };
function ours(ui) {
  const mine = (ui.chest?.found ?? []).filter(f => f.brought && f.look /* a lake from before this doesn't say, for some minutes of an update */); if (!mine.length) return null;
  return part("What you've left here", el("div", { class: "things" }, mine.map(f => el("button", { type: "button", onclick: () => one(ui, f.id) }, shown(ui, f.look, f.at === "ledge" ? {} : { style: "opacity:.45" }), /* in their own words: what it's drawn as may be nothing they'd know it by */ el("span", {}, f.words ? theirWords(f.words.length > 44 ? `${f.words.slice(0, 42).trimEnd()}…` : f.words) : cap(calls(f))), el("small", {}, WHERE_IS[f.at])))));
}
export function ledges(ui) {
  const all = [...(ui.live.found ?? [])].sort((a, b) => a.ledge - b.ledge), g = ui.live.grotto ?? {}, mine = g.kept !== null && g.kept !== undefined;
  ui.show("grotto", { zh: "拾遺洞", title: "The grotto", clear: true, body: [
    el("p", { class: "soft" }, all.length || g.further ? "Things people have found and don't understand. Write what you think one is, or carry it off for a while. Nobody here will say who's right." : "For things people find and don't understand. Leave one, and whoever comes next writes what they think it is. Nobody here will say who's right."),
    ours(ui),
    all.length && (ui.chest?.found ?? []).some(f => f.brought && f.look) ? el("h3", {}, "On the ledges") : null,
    all.length ? el("div", { class: "things" }, all.map(x => el("button", { type: "button", onclick: () => one(ui, x.id) }, shown(ui, x.look, x.out ? { style: "opacity:.35" } : {}), el("span", {}, cap(calls(x))), el("small", {}, x.out ? "Borrowed" : x.n ? `${x.n} ${x.n === 1 ? "guess" : "guesses"}` : "No guesses yet")))) : el("p", {}, "There's nothing on the ledges yet."),
    mine && el("p", { class: "said" }, "One place is bare, with a slip: for whoever asked for this place."),
    g.further ? row(btn(null, "Reach into the dark at the back", async e => { const r = await ui.do({ reach: "yes" }, { quiet: true }), id = r.ok && r.did?.find(d => d.found)?.found; if (id) one(ui, id); else ui.note(r.text); })) : null,
    all.length < 4 ? lead(ui) : null,
    el("p", { class: "soft" }, g.founder ? [aName(g.founder.name), " asked for this place, and it was made."] : "A guest asked for this place, and it was made."),
  ], foot: ui.live.me && el("button", { type: "button", class: "main", onclick: () => bring(ui) }, "Leave something you've found") });
}

/** What goes with a report of somebody, or of words of theirs for one reader (src/keeper.js). */
export const GOES = "Whoever looks after the lake will read this, with what they've lately said and anything they've written to you alone. They won't be told.";
export const reportIt = (ui, id, back, goes = "Whoever looks after the lake will read this. They won't be told.") => { const t = ui.field("report" + id, { rows: 3, maxlength: 280, placeholder: "What's wrong with it", "aria-label": "What's wrong with it" }), b = el("button", { type: "button", class: "main", onclick: async () => { b.disabled = true; const r = await ui.do({ report: id, why: t.value.trim() }); b.disabled = false; if (r.ok) { t.sent(); ui.close(); } } }, "Send"); ui.show("report", { title: "Report these words", back, body: [el("p", {}, goes), t], foot: b }); };
export const plain = (text, f) => el("button", { type: "button", class: "plain", onclick: f }, text);

const onTheTray = (ui, id) => (ui.guests.carried?.tray(ui.live.now()) ?? []).some(p => p.id === id);
/** One thing, with all that's been written about it. */
export async function one(ui, id, back = () => ledges(ui)) {
  const kind = "found" + id, me = ui.live.me, here = () => (ui.live.found ?? []).find(x => x.id === id), x0 = here(), again = () => one(ui, id, back);
  const body = el("div", { class: "found" }), t = ui.field("guess" + id, { rows: 2, maxlength: 240, placeholder: "What do you think it is?", "aria-label": "What do you think it is?" });
  const b = el("button", { type: "button", class: "main", onclick: async () => { const v = t.value.trim(); if (!v) return t.focus(); b.disabled = true; const r = await ui.do({ guess: v, of: id }, { quiet: true }); b.disabled = false; if (r.ok) { t.sent(); t.value = ""; const id = r.did?.find(d => d.guess)?.guess; if (id) p.mine = [...(p.mine ?? []), { id, by: me, name: ui.me?.name, words: v, t: ui.live.now() }]; p.reload(); } } }, "Write it down");
  const p = ui.show(kind, { title: cap(x0 ? calls(x0) : "something"), clear: true, back, body: [body, me && t], foot: me && b, onclose: () => ui.cam.regard(null) }); p.further = !x0;
  if (x0 && inside(ui.guests.mine)) ui.cam.regard(ui.place.grotto?.at(x0.ledge));
  p.reload = async () => {
    // An answer is kept three seconds for everybody who asks, so what's just been written here, or taken back, may not be in it yet.
    const x = await fetch(`/api/found/${id}`).then(r => (r.ok ? r.json() : null)).catch(() => null); if (ui.sheet !== p) return; if (x) x.guesses = [...x.guesses, ...(p.mine ?? []).filter(g => !x.guesses.some(y => y.id === g.id))].filter(g => !ui.turned?.has(g.by) && !p.gone?.has(g.id)); if (!x) return body.childElementCount ? null : body.replaceChildren(el("p", {}, "It isn't here now."));
    const q = strangers(ui), name = n => aName(q ? n : "Someone"), mine = me && x.by === me, off = by => ui.turned?.has(by), out = x.out, further = x.further && !here() /* it may have been brought out in those three seconds */, had = (x.loans ?? []).filter(l => !off(l.by)).slice(-6), done = me && x.guesses.filter(g => g.by === me).length >= 3; t.hidden = b.hidden = !!done;
    p.querySelector("h2").replaceChildren(cap(calls(x))); body.replaceChildren(...[el("div", { class: "one" }, shown(ui, x.look), el("div", {},
      x.find ? el("p", {}, cap(FINDS[x.find]?.a ?? calls(x)), ".") : x.words && q ? el("p", { class: "said" }, theirWords(x.words)) : el("p", { class: "soft" }, "Whoever brought it has taken back what they said of it."),
      el("small", { class: "soft" }, x.name ? ["Left by ", name(x.name), `, ${when(x.t)}`, x.words && me && !mine ? [" · ", plain("Report", () => reportIt(ui, id, again))] : null] : `Left ${when(x.t)}`), mine ? plain("Take it back", async () => { if ((await ui.do({ takeback: id })).ok) back ? back() : ui.close(); }) : null)),
      further ? el("p", { class: "slip" }, "It's in the dark at the back, where things go that nobody has touched in a long while.") : null, further && mine ? row(btn(null, "Bring it out again", async () => { const r = await ui.do({ reach: id }, { quiet: true }); if (r.ok && r.did?.some(d => d.found === id)) one(ui, id, back); else { ui.close(); if (r.text) ui.note(r.text); } })) : null,
      out ? el("p", { class: "slip" }, out.by === me && me ? "You have it with you. The water brings it home when the century turns, if you don't." : out.name && !off(out.by) ? [name(out.name), " has it just now. It'll be home when the century turns, at the latest."] : "Somebody has it just now.") : null,
      x.tea ? el("p", {}, `${wetNow(x.tea, ui.live.now()) ? "It's still dark from its tea. " : ""}${SHINE[stage(x.tea.s)]}`) : null, x.stove && !out ? el("p", { class: "soft" }, "It lives by the stove, in the tea house.") : null,
      (w => (w.length ? el("p", { class: "soft" }, "Tea poured over it by ", aList(w.map(l => (q || l.by === me ? l.name : "Someone"))), ".") : null))((x.poured ?? []).filter(l => !off(l.by))),
      me && x.tea && onTheTray(ui, id) ? row(btn(null, "Pour tea over it", () => pour(ui, id))) : null,
      mine && x.tea && !further ? row(x.stove ? btn(null, "Take it back to the grotto", async () => { if ((await ui.do({ settle: id, place: "grotto" })).ok) one(ui, id, back); }) : btn(null, "Have it live by the stove, in the tea house", async () => { if ((await ui.do({ settle: id })).ok) ui.close(); })) : null,
      had.length ? el("p", { class: "soft" }, "Borrowed by ", had.map((l, i) => [i ? ", " : "", name(l.name), l.how === "water" ? " (the water brought it back)" : ""]), ".") : null,
      x.guesses.length ? el("div", { class: "strip" }, x.guesses.map(g => el("div", { class: "said" }, theirWords(q ? g.words : "(words, kept back)"), el("small", {}, name(g.name), `, ${when(g.t)}`, me ? [" · ", g.by === me ? plain("Take it back", async () => { if ((await ui.do({ takeback: g.id })).ok) { (p.gone ??= new Set()).add(g.id); p.reload(); } }) : plain("Report", () => reportIt(ui, g.id, again))] : null)))) : el("p", { class: "soft" }, "Nobody has said what they think it is."),
      me && !out && !further && !(ui.me?.carries?.until > ui.live.now()) ? row(btn(null, "Borrow it", async () => { if ((await ui.do({ borrow: id })).ok) ui.close(); })) : null].filter(Boolean));
    p.classList.remove("waiting");
  };
  p.reload();
}

// Said faintly where they'll write: what sort of thing it could be. A different one for each of us, or the ledges would fill with keys.
const SUCH = ["A key from a kitchen drawer, that fits nothing in the house…", "A photograph with one person too many in it…", "Half a ticket to a town that isn't on any map…", "A word my grandmother used, that nobody else has heard…", "One glove, left on a wall, with nearly my name in it…"];
export function bring(ui) {
  const t = ui.field("bring", { rows: 3, maxlength: 160, placeholder: SUCH[(parseInt(String(ui.live.me).slice(1), 10) || 0) % SUCH.length], "aria-label": "What is it, as far as you can tell?" }), pic = el("div", { class: "one drawn" }), like = el("select", { class: "field", "aria-label": "What it's most like" }, el("option", { value: "" }, "As the lake reads it"), Object.entries(SHAPES).map(([k, [en]]) => el("option", { value: k }, cap(en.replace(/^(a|an|the) /, "")))));
  let drawn = ""; const draw = () => { const w = t.value.trim(), L = lookOf(w, w + ui.live.me, like.value || undefined), key = JSON.stringify([L.form, L.hue, !w]); if (key === drawn) return; drawn = key; pic.replaceChildren(...(w || like.value ? [shown(ui, L), el("p", { class: "soft" }, L.form === "bundle" ? "The lake can't tell what shape it has, so it'll stand there tied up in a cloth." : "This is how it'll look, standing on the ledge.")] : [])); };
  t.addEventListener("input", draw); like.addEventListener("change", draw); draw();
  const mine = pocket(ui), send = async (f, field) => { b.disabled = true; const r = await ui.do(f); b.disabled = false; if (r.ok) { field?.sent(); const id = r.did?.find(d => d.found)?.found; id ? one(ui, id) : ui.close(); } }, b = el("button", { type: "button", class: "main", onclick: () => { const v = t.value.trim(); if (!v) return t.focus(); send({ bring: v, ...(like.value && { like: like.value }) }, t); } }, "Put it on the ledge");
  ui.show("bring", { zh: "拾", title: "Leave something you've found", back: () => ledges(ui), body: [
    mine.length ? part("What the lake has given you", el("div", { class: "things" }, mine.map(id => { const f = FINDS[id]; return el("button", { type: "button", onclick: () => send({ bring: id }) }, shown(ui, { form: f.form, hue: f.hue, seed: lookOf("", id).seed }), el("span", {}, cap(f.the))); }))) : null,
    part(mine.length ? "Or something of your own" : null, el("p", { class: "soft" }, "Something you've come across, here or anywhere, and can't explain. Say what it is, and it's drawn from your words."), t, pic, fold("It looks like something else", () => like)),
    el("p", { class: "soft" }, "It's read first, as everything kept here is. Then it's there for everybody, with your name, for as long as the lake is, and you can take it back. One a century from each of us."),
    lead(ui),
  ], foot: b });
}
/** For the chest: what of theirs is there. */
export const ofYours = (ui, c, redraw) => c.found?.map(f => el("div", { class: "said" }, f.words ? theirWords(f.words) : el("span", {}, cap(f.what)), el("small", {}, f.brought ? "You left this" : ["You guessed this, about ", f.what], `, ${when(f.t)}`), WHERE_IS[f.at] && el("small", {}, WHERE_IS[f.at]), f.brought && [plain("Look at it", () => one(ui, f.id, redraw)), " · "], plain("Take it back", async () => { if ((await ui.do({ takeback: f.id })).ok) { c.found = c.found.filter(x => x !== f); redraw(); } })));
