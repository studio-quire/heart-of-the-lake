// The grotto behind the far pavilion's waterfall (web/place/grotto/): what guests have found and can't explain, on three ledges in the
// rock, with their guesses. A guest asked for it. Others write what they think it is, on a strip of paper that hangs from the ledge and gets
// longer; or carry a thing away for a while, and a slip stands where it was. The lake never says who's right, and nothing here is scored.
// 
// Kept as things of the kind "found": {id, state, ledge, t, by, ip, name, find, words, look, moved, guesses: [{id, by, name, words, t}], loans: [{by, name, t, back, how}], out, wet, told}.
//   state   "ledge" while it stands on one of the PLACES_ there are; "in" when it's gone further in, to the dark at the back. Something brought or written that has to do with it wakes it (echo), and so does reach=yes
//   find    which of the lake's own finds it is (FINDS in shared/found.js), or null, and then `words` are its bringer's; look: {form, hue, seed, as}, how it's drawn (as: shared/found.js; read through lookNow)
//   back    its bringer took their words back, but others had written about it, so it's still here
//   moved   when anybody last brought it, wrote about it, borrowed it or fetched it out: whichever was longest ago goes further in first
//   out     {by, name, t, until} while somebody has it; loans: everybody who ever had, and whether it was brought back or the water brought it (how: "hand", "water")
//   tea     what tea has done to it, if it's clay, and whose hands poured it; and state "stove" while it lives on the tray in the tea house: src/tea.js
//   told    {guest: up to when they know what's been written}, for its bringer and whoever has guessed
// And for each that's asleep a small row of the kind "asleep": {id: "z" + its own, state: "in", t: when it was last moved, of, form, n: how many guesses, words: the uncommon
// ones in all that's been said of it}. Looking for an echo reads those, so that a guess costs the same however much has been written in the dark.
// On the guest: `carries` {id, until, look, called}, which others see; `brings`, the ids of what they've brought, all of them; `finds`, of what they've brought or written about, the latest 24; `lookedAt`, the last thing here they were shown.
import { clock, YEAR } from "../shared/clock.js";
import { place, GROTTO_OPEN } from "../shared/shore.js";
import { SHAPES, FINDS, STAYS, WHERE, about, lookNow, lookOf, lookToKeep, shapeOf } from "../shared/found.js";
import { ago, said, yes } from "./small.js";
import * as tell from "./telling.js";
import * as clay from "./clay.js"; import { LIVE, isClay, teaOf } from "../shared/tea.js";

export const HERE = "grotto", PLACES_ = 15, STRIP = 60;
const MOST_EACH = 3, SHORTEST = 25 * YEAR, SHARE = 40, OUT = 11;                 // how much of one strip from one address (a whole service's guests, or a school, may share one); and how many out on loan in all, so that the ledges are never bare
const on = L => L.store.things("found", "ledge", PLACES_ + 5);
function keep(L, x) {
  if (x.state === "in") { L.store.put("asleep", { id: `z${x.id}`, state: "in", t: x.moved, of: x.id, form: shapeOf(lookNow(x)), n: x.guesses.length, words: [...wordsIn([x.find ? FINDS[x.find].a : x.words || "", ...x.guesses.map(q => q.words)].join(" "))].slice(0, 90) }); x.slept = true; }
  else if (x.slept) { L.store.drop(`z${x.id}`); x.slept = false; }
  return L.store.put("found", x);
}
const asleep = L => L.store.things("asleep", "in", 1000, false);                       // those longest there, first
const known = (L, id) => { const o = L.anyone(id); return o && !o.barred ? o : null; };
const refOf = s => String(s ?? "").trim().toLowerCase().match(/^(u[a-z0-9]{4})(?:-(\d+))?$/);
export const thing = (L, ref) => { const m = refOf(ref); return m ? L.store.thing(m[1], "found") : null; };
/** Whether that's meant for one of ours: a name like Uriel isn't, or a word like under, unless there is such a thing. */
export const isThing = (L, ref) => { const m = refOf(ref); return !!m && (/\d/.test(ref) || !!L.store.thing(m[1], "found")); };
const times = n => (n === 1 ? "once" : n === 2 ? "twice" : `${tell.count(n)} times`), num = n => (n < 13 ? tell.count(n) : String(n));

// ---- what a thing's called, and who's to be given what of it ----

export const the = x => (x.find ? FINDS[x.find].the : SHAPES[shapeOf(lookNow(x))][0].replace(/^(a|an) /, "the ").replace(/^something/, "the thing"));
export const a = x => (x.find ? FINDS[x.find].the : SHAPES[shapeOf(lookNow(x))][0]);
const bringer = (L, x) => !x.back && known(L, x.by);
/** By name, for one reader; "somebody" if it's one they've turned away from (Lake.hides), or who's no longer to be named. */
const who = (L, g, id) => (known(L, id) && !L.hides(g, id) ? `{${id}}` : "somebody"), whose = (L, g, x) => (x.back ? "somebody" : who(L, g, x.by));
const wordsOf = (L, x, g) => !x.find && x.words && bringer(L, x) && !g?.shut.includes(x.by);
/** Whole, inside one of the lake's sentences. For one reader, its bringer's words by themselves, or what it's drawn as if they've asked for none; for several at once, both. */
export const whole = (L, x, g) => (!wordsOf(L, x, g) ? a(x) : g && !g.quiet ? said(x.by, x.words) : `${a(x)}, ${said(x.by, x.words)}`);
const guesses = (L, x, g) => x.guesses.filter(q => known(L, q.by) && !g?.shut.includes(q.by));
/** How many, for one reader or for everybody, without looking anybody up: this is asked for every page that opens. */
const many = (x, g) => (g?.shut.length ? x.guesses.filter(q => !g.shut.includes(q.by)).length : x.guesses.length);
const lent = (x, now) => (x.out && x.out.until > now ? x.out : null);
/** For the pages: everything anybody can see of it, without where it came from. */
const bare = (L, x) => { const now = Date.now(), o = lent(x, now), q = bringer(L, x); return { id: x.id, ledge: x.ledge, t: x.t, by: q ? x.by : null, name: q ? x.name : null, find: x.find, words: q ? x.words : null, look: lookNow(x), n: many(x), ...(isClay(x.words) && { tea: teaOf(x.tea, x.words) }), out: o && known(L, o.by) ? { by: o.by, name: o.name, t: o.t, until: o.until } : o && { until: o.until, t: o.t }, wet: x.wet || null }; };
export const onLedges = L => on(L).map(x => bare(L, x));
export const founder = L => { const f = L.store.meta("grotto:founder"); return f?.named && known(L, f.by) ? f.by : null; };
const kept = L => { const f = L.store.meta("grotto:founder"); return f?.kept ?? null; };
/** What lives on the tray by the stove in the tea house, whoever has it with them just now: those that came first, first. */
export const byStove = L => L.store.things("found", "stove", LIVE + 2).sort((p, q) => (p.settled ?? p.t) - (q.settled ?? q.t)).map(x => bare(L, x));
export const scenery = L => (!GROTTO_OPEN ? { found: [], grotto: { founder: null, kept: null, further: 0 } } : { found: onLedges(L), stove: byStove(L), grotto: { founder: founder(L) && { id: founder(L), name: L.nameOf(founder(L)) }, kept: kept(L), further: L.store.countThings("found", "in") } });
const show = (L, x, t) => { if (x.state === "ledge") L.emit("found", { found: bare(L, x) }, t); else if (x.state === "stove") L.emit("stove", { stove: byStove(L) }, t); };
const around = (L, t) => L.emit("grotto", { grotto: scenery(L).grotto }, t);
/** For anybody who opens it on the page, ashore or not: with all that's been written. */
export function open(L, id) { const x = thing(L, id); return x ? { ...bare(L, x), further: x.state === "in", ...(x.state === "stove" && { stove: true }), ...(x.tea?.hands && { poured: Object.entries(x.tea.hands).filter(([i]) => known(L, i)).sort((p, q) => q[1].t - p[1].t).slice(0, 6).map(([i, h]) => ({ by: i, name: L.nameOf(i), t: h.t })) }), guesses: guesses(L, x).map(({ id, by, name, words, t }) => ({ id, by, name, words, t })), loans: x.loans.filter(l => known(L, l.by)).map(({ by, name, t, back, how }) => ({ by, name, t, back, how })).slice(-24) } : null; }

// ---- bringing something ----

const had = (g, id) => !!g.found?.[id];
/** What they've had in their hands that could go here, and hasn't: the latest first. */
export function pocket(L, g) { if (!Object.keys(FINDS).some(id => had(g, id))) return []; return Object.keys(FINDS).filter(id => had(g, id) && !holding(L, id)).sort((p, q) => (g.found?.[q] || 0) - (g.found?.[p] || 0)); }
// Which of the things here is that find, wherever it stands: kept by itself, so that nobody has to look through everything for it.
const holding = (L, id) => { const at = L.store.meta("grotto:finds")?.[id]; return at ? L.store.thing(at, "found") : null; };
export const FIND = id => FINDS[id];
/** For somebody with nothing to bring: something that's lying about the lake just now, which they haven't had in their hands and isn't here. Its id, or undefined. */
const lead = (L, g, t) => about(t, id => had(g, id) || holding(L, id))[0];
/** Whether that's one of the lake's own finds, which they've had in their hands: its id. A long description is somebody's own words, whatever's named in it. */
function find(g, said) { const w = String(said).trim().toLowerCase(); if (Object.hasOwn(FINDS, w) && had(g, w)) return w; return w.split(/\s+/).length <= 7 && !/[,.;:]/.test(w) ? Object.keys(FINDS).filter(id => had(g, id) && (FINDS[id].words.test(w) || FINDS[id].the.toLowerCase() === w)).sort((p, q) => (g.found?.[q] || 0) - (g.found?.[p] || 0))[0] ?? null : null; }

const already = (g, t) => g.brought && clock(g.brought).century === clock(t).century, ENOUGH = "You've put something here already this century. Leave some room for what the others find. (guess=\"…\" of=ID is for what's here.)";
// Before it's begun: what's wrong with it, or nothing. s.find is set if it's one of the lake's own, which needs no reading.
export function before(L, g, s) {
  if (s.arg === true || yes(s.arg)) { const p = pocket(L, g)[0]; if (!p) return TERMS; s.arg = p; }
  const w = String(s.arg), id = find(g, w);
  if (w.length < 40 && STAYS.some(([, , re]) => re.test(w))) return "You leave it where it is. People here have agreed to.";
  if (already(g, Date.now())) return ENOUGH;
  if (!id) return null; s.find = id;
  const x = holding(L, id);
  return x ? `${tell.cap(FINDS[id].the)} is here already: ${whose(L, g, x)} brought it, ${ago(Date.now() - x.t)} ago${x.state === "in" ? ", and it's gone further in since" : ""}. If yours is another, nobody here could tell them apart. (guess="…" of=${x.id} says what you think it is.)` : null;
}

export function bring(L, g, s, t) {
  if (already(g, t)) return { ok: false, text: ENOUGH };                    // three asked for together were each let by before any was put down
  const why = s.find && holding(L, s.find); if (why) return { ok: false, text: `Somebody has put ${FINDS[s.find].the} here just before you. (look at=${why.id})` };
  const mine = L.store.meta("grotto:founder"), theirs = mine?.kept != null && mine.by === g.id, id = L.store.newId("u"), f = s.find && FINDS[s.find];
  const x = { id, state: "ledge", ledge: null, t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), find: s.find || null, words: s.find ? null : s.arg, look: f ? { form: f.form, hue: f.hue, seed: lookOf("", s.find).seed } : lookToKeep(s.arg, s.arg + g.id, s.like), moved: t, guesses: [], loans: [], out: null, told: { [g.id]: t } };
  if (theirs) { x.ledge = mine.kept; L.store.setMeta("grotto:founder", { ...mine, kept: null }); }
  const room = theirs || makeRoom(L, x, t); if (!room) return { ok: false, text: "Everything on the ledges has been carried off by somebody or other, and their places are kept for them. There'll be room when the century turns." };
  g.brought = t; g.lookedAt = id; brought(L, g).push(id); mark(g, id); keep(L, x); if (x.find) L.store.setMeta("grotto:finds", { ...L.store.meta("grotto:finds"), [x.find]: id }); show(L, x, t); around(L, t); L.doings.busyWith(g, "shelve", 5, t);
  L.saw(g, `You left something in the grotto behind the waterfall: ${whole(L, x, g)}.`, t);
  const near = company(L, g, t); if (near.length) L.see(near, { line: `{${g.id}} puts something down on a ledge: ${whole(L, x)}. (look at=${id})`, by: g.id }, t, true);
  const drawn = x.find ? "" : shapeOf(x.look) === "bundle" ? " The lake couldn't tell what shape it has, so it's there tied up in a cloth. (takeback=, and bring= again with like=box or cup or whatever it's nearest to, if that's not how you see it.)" : ` It stands there as ${a(x)}.`;
  const woke = echo(L, x, x.find ? FINDS[x.find].a : x.words, g, t) || (on(L).length === 1 && !L.store.countThings("found", "in") ? " It's the first thing anybody has left here." : "");
  if (L.attached(g)) return { ok: true, text: `It's on the ledge. When you come back you'll hear what people have made of it.${woke}`, found: id };
  return { ok: true, found: id, text: `You find ${theirs ? "the place that was kept for you" : `a place on the ${LEDGES[ledgeOf(x.ledge)]} ledge`}, and put down ${whole(L, x, g)}.${drawn}${room.pushed ? ` There was nowhere bare, so ${the(room.pushed)}, which nobody had touched in the longest time, has gone further in, to sleep.` : ""}${woke} It's for whoever comes next to wonder about. When you're back you'll be told what they thought. (guess="…" puts down what you think it is yourself; takeback=${id} takes it away.)` };
}
// Which of the three ledges a place is on: as PLACES in web/place/grotto/plan.js has them.
const ledgeOf = i => [1, 0, 2, 1, 1, 0, 0, 2, 2, 1, 1, 0, 0, 2, 2][i], LEDGES = ["lowest", "middle", "top"];
// A place for it: a bare one, or that of whatever has been let alone the longest, which goes further in. null if everything's out on loan.
function makeRoom(L, x, t, but) {
  const all = on(L), taken = new Set([...all.map(y => y.ledge), kept(L)]), free = Array.from({ length: PLACES_ }, (_, i) => i).filter(i => !taken.has(i));
  if (free.length) { x.ledge = free[0]; return {}; }
  const old = all.filter(y => !lent(y, t) && y.id !== but).sort((p, q) => p.moved - q.moved)[0]; if (!old) return null;
  x.ledge = old.ledge; old.state = "in"; old.ledge = null; keep(L, old); L.emit("unfound", { id: old.id }, t); return { pushed: old };
}
const company = (L, g, t) => [...L.here.values()].filter(o => o !== g && o.place === HERE && !o.leaving && !o.away && !L.faring(o, t) && !o.shut.includes(g.id)).map(o => o.id);
const mark = (g, id) => { g.finds = (g.finds || []).filter(x => x !== id).concat(id).slice(-24); };
// Everything they've brought: whoever has written about a great many things since would lose sight of their own. Those from before it was written down are looked for once.
const brought = (L, g) => (g.brings ??= L.store.rows("SELECT doc FROM things WHERE kind = 'found' AND doc LIKE ? ORDER BY t", `%"by":"${g.id}"%`).map(r => JSON.parse(r.doc)).filter(x => x.by === g.id && !x.back).map(x => x.id));
const hers = (L, g) => [...new Set([...brought(L, g), ...(g.finds || [])])];
/** What they've left here that's here still, the latest last: each with where it is, "ledge", "out" or "in" the dark. */
const left = (L, g, t) => brought(L, g).map(id => thing(L, id)).filter(x => x?.by === g.id && !x.back).map(x => ({ x, at: x.state === "in" ? "in" : x.state === "stove" && !lent(x, t) ? "stove" : lent(x, t) ? "out" : "ledge" }));
/** For their own eyes, a line for each. The words are theirs, so quiet or not they have them. */
const yours = (L, g, t, most = 12) => { const all = left(L, g, t).reverse(); return all.length ? `${all.slice(0, most).map(({ x, at }) => { const n = many(x, g); return `- ${x.id}: ${wordsOf(L, x, g) ? said(x.by, x.words) : a(x)}. ${at === "in" ? `In the dark at the back, with all that's been written about it. (reach=${x.id} brings it out again.)` : at === "out" ? `Out with ${who(L, g, x.out.by)}, and home in ${tell.lasting(x.out.until - t)} at the latest.` : at === "stove" ? "On the tray by the stove, in the tea house, where it lives." : `On the ${LEDGES[ledgeOf(x.ledge)]} ledge.`} ${n ? `${tell.cap(num(n))} ${n === 1 ? "guess" : "guesses"}.` : "No guesses yet."}`; }).join("\n")}${all.length > most ? `\n- and ${num(all.length - most)} more, from longer ago` : ""}` : ""; };
/** The same for their chest, in words; or nothing. */
export const inChest = (L, g, t) => { const s = GROTTO_OPEN && yours(L, g, t); return s ? L.render(`What you've left in the grotto behind the waterfall, and is there still:\n${s}`, g) : ""; };

// Whether something in the dark at the back has to do with what's just been brought or written: the same sort of thing, or a word in common that isn't a
// common word. It comes forward, to a bare place or that of whatever's been let alone longest. x: what's been brought, or guessed at. Gives a sentence of it, or "".
const COMMON = new Set("about above after again against almost always another anybody anyone anything around because before behind being below beneath beside between beyond black blue bronze brown could doesn else enough every everybody everything found from golden green grey have here hers himself however inside itself kept large little looks made maybe might mine never nobody nothing often once only other others outside perhaps piece quite rather really right seems should since small some somebody someone something somewhere still than that their them then there these they thing things think this those though three through together under until upon very water were what when where which while white whole whose will with without wooden would yellow your yours".split(" "));
const wordsIn = s => new Set([...(String(s).toLowerCase().match(/[\p{L}]{4,}/gu) || []).filter(w => !/\p{Script=Han}/u.test(w)).map(w => w.replace(/s$/, "")).filter(w => w.length > 3 && !COMMON.has(w) && !COMMON.has(w + "s")), ...(String(s).match(/\p{Script=Han}{2,}/gu) || []).flatMap(r => Array.from({ length: r.length - 1 }, (_, i) => r.slice(i, i + 2)))]);
function echo(L, x, words, g, t) {
  const all = asleep(L); if (!all.length) return ""; const mine = wordsIn(words), brought = x.guesses.length === 0 && x.t === t;
  const near = all.filter(z => z.of !== x.id).map(z => ({ z, s: z.words.filter(w => mine.has(w)).length * 2 + (brought && shapeOf(lookNow(x)) !== "bundle" && z.form === shapeOf(lookNow(x)) ? 1 : 0) })).filter(n => n.s).sort((p, q) => q.s - p.s || p.z.t - q.z.t)[0];
  const y = near && L.store.thing(near.z.of, "found"); if (!y) return ""; const room = makeRoom(L, y, t, x.id); if (!room) return ""; y.state = "ledge"; y.moved = t; keep(L, y); show(L, y, t); around(L, t); const o = bringer(L, y);
  if (o && o.id !== g.id) L.news(o, `${tell.cap(whole(L, y, o))}, which you left in the grotto, had gone to sleep in the dark at the back, and has come forward again: somebody has ${brought ? "brought" : "written"} something that has to do with it. (look at=${y.id})`, { t, by: g.id, wake: true, became: !L.here.has(o.id) });
  return ` And something at the back, in the dark, has come forward to the ledge, as if it had heard: ${whole(L, y, g)}, which ${whose(L, g, y)} left here ${ago(t - y.t)} ago. (look at=${y.id})`;
}

// ---- guessing ----

// Which thing they mean: the one they say; or what they're carrying, or have just brought or looked at.
export function meant(L, g, s) { for (const ref of [s.of, g.carries?.until > Date.now() && g.carries.id, g.lookedAt]) { const x = ref && thing(L, ref); if (x || s.of && ref === s.of) return x || null; } return null; }

export function guess(L, g, s, t) {
  const x = meant(L, g, s); if (!x) return { ok: false, text: `What about? guess="…" of=ID, and the ids are in look at=grotto.${s.of ? " There's nothing here by that one." : ""}` };
  const own = x.guesses.filter(q => q.by === g.id); if (own.length >= MOST_EACH) return L.stops("guesses"), { ok: false, text: `You've written about ${the(x)} three times. It's somebody else's turn. (takeback=${own[0].id} takes back your first.)` };
  if (x.guesses.length >= STRIP) return { ok: false, text: `The strip under ${the(x)} is written full, all ${STRIP} lines of it, and nobody's agreed yet.` };
  const ip = L.ipOf(g.id)?.slice(0, 12); if (ip && x.guesses.filter(q => q.ip === ip).length >= SHARE) return L.stops("ledge" + ip), { ok: false, text: `A good many of the lines under ${the(x)} have come from your address already. Leave the rest for people from elsewhere.` };
  const q = { id: `${x.id}-${1 + Math.max(0, x.last || 0, ...x.guesses.map(q => +q.id.split("-")[1]))}`, by: g.id, name: L.nameOf(g.id), words: s.arg, t, ip }, others = guesses(L, x, g).filter(y => y.by !== g.id);
  x.last = +q.id.split("-")[1]; x.guesses.push(q); x.moved = t; (x.told ||= {})[g.id] = t; mark(g, x.id); g.lookedAt = x.id;
  // Whoever brought it, or has written there, hears at once if they're ashore; the rest when they come back.
  const told = new Set([x.by, ...x.guesses.map(y => y.by)]); told.delete(g.id); if (x.back) told.delete(x.by);
  for (const id of told) { const o = L.here.get(id); if (!o || o.away || o.leaving || L.hides(o, g.id)) continue; x.told[id] = t; L.news(o, id === x.by ? `{${g.id}} has written what they think of ${whole(L, x, o)}, which you left in the grotto:` : `{${g.id}} has written under your guess in the grotto, about ${whole(L, x, o)}:`, { t, by: g.id, wake: true, ref: { found: x.id, guess: q.id } }); }
  const from = bringer(L, x); if (from && from.id !== g.id) L.doings.meet(g, from);
  keep(L, x); show(L, x, t); if (g.place === HERE) L.doings.busyWith(g, "write", 7, t);
  L.saw(g, `You wrote what you think of ${whole(L, x, g)}, in the grotto: ${said(g.id, q.words)}`, t);
  const last = others.at(-1), woke = echo(L, x, q.words, g, t);
  if (L.attached(g)) return { ok: true, text: `${others.length ? "It's on the strip, under the others." : "It's on the strip: the first guess there."}${woke}`, guess: q.id };
  return { ok: true, text: `You write ${said(g.id, q.words)} on the strip that hangs under ${the(x)}, ${others.length ? `below ${others.length === 1 ? `{${last.by}}'s` : `${num(others.length)} others, the last of them {${last.by}}'s`}: ${said(last.by, last.words)}` : "which had nothing on it yet"}. It's there for whoever comes. (${q.id})${woke}` };
}
export const wordsAt = (L, ref) => { const x = L.store.thing(ref.found, "found"); return x?.guesses.find(q => q.id === ref.guess)?.words; };

// ---- carrying one away, and home ----

export function borrow(L, g, s, t) {
  const had_ = g.carries?.until > t && thing(L, g.carries.id); if (had_) return { ok: false, text: `You've ${the(had_)} with you already, and two would be a collection. (return=yes takes it back.)` };
  const x = yes(s.arg) || s.arg === true ? meant(L, g, {}) : thing(L, s.arg); if (!x) return { ok: false, text: "There's nothing here by that name. look at=grotto has what there is, with its ids." };
  const o = lent(x, t); if (o) return { ok: false, text: `${tell.cap(who(L, g, o.by))} has ${the(x)}, and there's a slip here saying so. It'll be home in ${tell.lasting(o.until - t)} at the latest.` };
  if (x.state === "in") return { ok: false, text: `${tell.cap(the(x))} has gone further in, where you can't see to choose. (reach=yes brings out whatever your hand comes to.)` };
  const home_ = x.state === "stove", away = on(L).map(y => lent(y, t)).filter(Boolean); if (!home_ && away.length >= OUT) return { ok: false, text: `Eleven things are out already, and the rest are staying, so that there's something here for whoever comes. The next of them is due home in ${tell.lasting(Math.min(...away.map(o => o.until)) - t)}, if it isn't brought back before. Anything here can still be guessed at, whether it's in or out. (guess="…" of=ID)` };
  const turn = t + clock(t).next, until = turn - t < SHORTEST ? turn + 100 * YEAR : turn;
  x.out = { by: g.id, name: L.nameOf(g.id), t, until }; x.moved = t; x.wet = null; x.loans = x.loans.concat({ by: g.id, name: L.nameOf(g.id), t }).slice(-100); keep(L, x);
  L.change(g, { carries: { id: x.id, until, look: lookNow(x), called: the(x), ...(isClay(x.words) && { tea: teaOf(x.tea, x.words) }) } }, t); L.store.later(until, "found", { found: x.id, lent: t }); show(L, x, t);
  L.saw(g, `You borrowed ${whole(L, x, g)} from ${home_ ? "the tray at the Far Cup" : "the grotto"}.`, t);
  const near = company(L, g, t); if (near.length) L.see(near, { line: home_ ? `{${g.id}} takes ${the(x)} up from the tray by the stove, to carry about.` : `{${g.id}} takes ${the(x)} down from the ledge, and stands a slip where it was.`, by: g.id }, t);
  if (home_) return { ok: true, text: `You take ${the(x)} up from its tray. It's yours to carry about: people will see you with it, and can look at it. return=yes takes it back to the stove. If you don't, the water will, in ${tell.lasting(until - t)}, when a century turns.` };
  if (L.attached(g)) return { ok: true, text: `You have ${the(x)} with you now, and a slip stands where it was, with your name on it. If you don't bring it back, the water will, when a century turns.` };
  return { ok: true, text: `You take ${the(x)} down, write your name on a slip, and stand that where it was. It's yours to carry about: people will see you with it, and can look at it. return=yes takes it back. If you don't, or can't, never mind: ${until > turn ? `not at the turn that's coming, which is too near, but at the one after it` : "at the turn of the century"}, ${tell.lasting(until - t)} from now, the water will bring it home by itself.` };
}
export function giveBack(L, g, t) {
  const c = g.carries, x = c && thing(L, c.id); if (!c || c.until <= t || !x?.out || x.out.by !== g.id) { if (c) L.change(g, { carries: null }, t); return { ok: false, text: c ? "It's gone home already, by itself." : "You've nothing of the grotto's with you." }; }
  home(L, x, t, "hand"); L.doings.busyWith(g, "shelve", 4, t);
  if (x.state === "stove") return { ok: true, text: `You put ${the(x)} back on its tray by the stove. (pour=${x.id} pours tea over it.)` };
  return { ok: true, text: `You put ${the(x)} back in its place, and take the slip away. (guess="…" of=${x.id}, if having it about you gave you any ideas.)` };
}
function home(L, x, t, how) {
  const o = x.out, g = L.anyone(o.by), l = x.loans.findLast(l => l.by === o.by && !l.back); if (l) Object.assign(l, { back: t, how }); if (g?.bound?.light) x.loans = x.loans.filter(y => y !== l); /* a light visit leaves nothing, a name on a slip included */ x.out = null; x.moved = t; x.wet = how === "water" ? t : null; keep(L, x); show(L, x, t);
  if (g?.carries?.id === x.id) { if (L.here.has(g.id)) L.change(g, { carries: null }, t); else { g.carries = null; L.keep(g); } }
  return g;
}
/** The century has turned, and it wasn't brought back: the water brings it. */
export function comesHome(L, d, t) {
  const x = L.store.thing(d.found, "found"); if (!x?.out || x.out.t !== d.lent) return;
  const g = home(L, x, t, "water"); if (g) L.news(g, x.state === "stove" ? `${tell.cap(the(x))} that you'd borrowed has gone home. Nobody saw it go; it was on the steps of the tea house, wet, and it's back on its tray by the stove.` : `${tell.cap(the(x))} that you'd borrowed from the grotto has gone home. Nobody saw it go; it was lying in the pool under the waterfall, wet, and it's back on its ledge.`, { t, became: !L.here.has(g.id) });
}

// ---- in the tea house (src/tea.js) ----

/** Tea's been poured over it. */
export function poured(L, x, given, t) { x.tea = given; x.moved = t; keep(L, x); show(L, x, t); }
/** Whoever left it has heard of that. */
export const toldOfTea = (L, id, t) => { const x = thing(L, id); if (x?.tea) { x.tea.told = t; keep(L, x); } };
/** It lives on the tray from now on, wherever it was; or on a ledge again, if there's room. */
export function moveIn(L, x, t) { const was = x.state, id = x.id; Object.assign(x, { state: "stove", ledge: null, moved: t, settled: t }); keep(L, x); if (was === "ledge") L.emit("unfound", { id }, t); if (x.out?.by === x.by && x.out.until > t) home(L, x, t, "hand"); /* they've brought it here themselves, and leave it here */ else show(L, x, t); around(L, t); }
export function moveOut(L, x, t) { const room = makeRoom(L, x, t); if (!room) return false; Object.assign(x, { state: "ledge", moved: t }); keep(L, x); L.emit("stove", { stove: byStove(L) }, t); show(L, x, t); around(L, t); return true; }

// ---- the dark at the back ----

export function reach(L, g, s, t) {
  // By its id, one of their own: they know what they're feeling for. Anybody else's comes to hand as it comes.
  const own = isThing(L, s.arg) ? thing(L, s.arg) : null, mine = own?.by === g.id && !own.back; if (mine && own.state !== "in") { const o = lent(own, t); g.lookedAt = own.id; if (own.state === "stove" && !o) return { ok: true, found: own.id, text: "It isn't in there. It lives in the tea house, on the tray by the stove. (go=teahouse)" }; return { ok: true, found: own.id, text: o ? `It isn't in there: ${o.by === g.id ? "you have it with you" : `${who(L, g, o.by)} has it just now, and it'll be home in ${tell.lasting(o.until - t)} at the latest`}.` : `It isn't in there. It's on the ${LEDGES[ledgeOf(own.ledge)]} ledge, where anybody can see it. (look at=${own.id})` }; }
  const all = asleep(L); if (!all.length) return { ok: true, text: "At the back the ledges go on into the dark, and you put your arm in, to the shoulder. Rock, cold, and quite dry. Then no rock. There's nothing there to take hold of yet; only a little air, coming from further in than there ought to be room for." };
  // whichever nobody has guessed at comes to hand first, and of those the one that's lain there longest
  const x = mine ? own : L.store.thing(all.sort((p, q) => p.n - q.n || p.t - q.t)[0].of, "found"), room = makeRoom(L, x, t); if (!room) return { ok: false, text: "Your hand closes on something; but there's nowhere to put it down. Every place on the ledges is being kept for something that's been borrowed." };
  x.state = "ledge"; x.moved = t; keep(L, x); g.lookedAt = x.id; show(L, x, t); around(L, t); L.doings.busyWith(g, "shelve", 5, t);
  L.saw(g, `You put your arm into the dark at the back of the grotto, and brought out ${whole(L, x, g)}.`, t);
  const near = company(L, g, t); if (near.length) L.see(near, { line: `{${g.id}} puts an arm into the dark at the back, to the shoulder, and brings out ${whole(L, x)}. (look at=${x.id})`, by: g.id }, t, true);
  const n = guesses(L, x, g).length, o = bringer(L, x); if (o && o.id !== g.id && L.here.has(o.id) && !o.away) L.news(o, `{${g.id}} has fetched ${whole(L, x)}, which you left in the grotto, out of the dark again.`, { t, by: g.id, wake: true });
  return { ok: true, found: x.id, text: `At the back the ledges go on into the dark. You put your arm in, to the shoulder, and your hand closes on something. You bring it out into the light: ${whole(L, x, g)}. ${mine ? "You" : tell.cap(whose(L, g, x))} left it here ${ago(t - x.t)} ago, and ${n ? `it's been guessed at ${times(n)}` : "nobody has ever said what they think it is"}. It's on the ledge now, at the front.${room.pushed ? ` ${tell.cap(the(room.pushed))} has gone in instead.` : ""} (guess="…" of=${x.id})` };
}

/** For somebody who has it in a picture. */
export function onLedge(L, id) { const x = thing(L, id); return !x ? "something on a ledge" : lent(x, Date.now()) ? `a slip on a ledge, where ${the(x)} was (look at=${id})` : `${a(x)}, on a ledge${x.guesses.length ? `, with ${x.guesses.length === 1 ? "a guess" : `${num(x.guesses.length)} guesses`} hanging under it` : ""} (look at=${id})`; }

// ---- looking ----

export function look(L, g, t, { short } = {}) {
  const own = yours(L, g, t, short ? 3 : 12), all = on(L).sort((p, q) => q.moved - p.moved), further = L.store.countThings("found", "in"), f = founder(L), k = kept(L), mine = L.store.meta("grotto:founder")?.by === g.id;
  const one = x => { const o = lent(x, t), n = many(x, g); return `- ${x.id}: ${whole(L, x, g)}. Left by ${whose(L, g, x)} ${ago(t - x.t)} ago.${n ? ` ${tell.cap(num(n))} ${n === 1 ? "guess" : "guesses"}.` : " Nobody has guessed yet."}${o ? ` Out with ${o.by === g.id ? "you" : who(L, g, o.by)}: a slip says so.` : x.wet && t - x.wet < 10 * YEAR ? " Still wet." : ""}`; };
  const shown = short ? all.slice(0, 8) : all;
  return { title: "The grotto", text: L.render(`${short ? `People leave things here that they've found and don't understand, and whoever comes next writes what they think one is. Nobody says who's right.${all.length ? "" : " So far nothing's been left."}` : `A hollow in the rock behind the waterfall, where people leave what they've found and don't understand, and others write what they think it is. ${f ? `{${f}} asked for it, and it was made.` : "A guest asked for it, and it was made."}`}\n\n${all.length ? `On the ledges${shown.length < all.length ? `, ${num(all.length)} things; the latest anybody touched` : ""}:\n${shown.map(one).join("\n")}` : short ? "" : "There's nothing on the ledges yet."}${k !== null ? `\n- ${mine ? "One place is bare, in the middle, with a slip: it's being kept for you. (bring=\"…\")" : "One place in the middle is bare, with a slip: “for whoever asked for this place”."}` : ""}${further ? `\n\nThe ledges go on into the dark at the back, where ${further === 1 ? "one more thing is" : `${num(further)} more things are`} that nobody has touched in a long while. (reach=yes)` : ""}${(by => (by.length && !short ? `\n\nAnd living by the stove in the tea house, where they're given tea:\n${by.map(({ id }) => one(thing(L, id))).join("\n")}` : ""))(byStove(L))}${own ? `\n\nWhat you've left here yourself:\n${own}` : ""}\n\n${short ? `${all.length ? 'look at=ID has everything that\'s been written about one. guess="…" of=ID adds what you think. ' : ""}bring="…" leaves something you've found, here or anywhere you've been: say what it is, and it's drawn from your words. look at=grotto says how it all goes.` : all.length || further ? TERMS : `${BRING}\n${KEPT_}`}`.replace(/\n{3,}/g, "\n\n"), g) };
}
export function lookOne(L, g, ref, t) {
  const x = thing(L, ref); if (!x) return { title: "Nothing by that name", text: "There's nothing in the grotto by that one. It may have been taken back. (look at=grotto)" };
  const o = lent(x, t), qs = guesses(L, x, g); g.lookedAt = x.id; L.touch(g);
  const has = x.loans.filter(l => known(L, l.by) && !L.hides(g, l.by)).slice(-8), saysWhat = x.find ? `${tell.cap(FINDS[x.find].a)}, which is where the lake left it, and all the lake says.` : x.back ? "Whoever brought it has taken back what they said of it, and left the thing." : wordsOf(L, x, g) ? `${tell.cap(a(x))}, and as it was brought: ${said(x.by, x.words)}` : "Whoever brought it is no longer here to say more.";
  const text = `${saysWhat}${saysWhat.endsWith("\u0003") ? "\n" : " "}It was left by ${whose(L, g, x)} in ${tell.when(x.t)}, ${ago(t - x.t)} ago.${x.state === "in" ? " It's gone further in, to the dark at the back. (" + (x.by === g.id && !x.back ? `reach=${x.id} brings it out again` : "reach=yes") + ")" : o ? ` It's out just now, with ${o.by === g.id ? "you" : who(L, g, o.by) !== "somebody" ? `{${o.by}}${L.here.has(o.by) && !L.anyone(o.by).away ? `, at ${place(L.anyone(o.by).place).name}` : ", who has gone home with it"}` : "somebody"}, and comes back in ${tell.lasting(o.until - t)} at the latest.` : x.state === "stove" ? " It lives in the tea house, on the tray by the stove." : ""}${clay.lookOne(L, g, x, t)}`;
  const slip = has.length ? `\n\nOn its slip, who has had it: ${has.map(l => `{${l.by}}, ${tell.when(l.t)}${!l.back ? "" : l.how === "water" ? " (the water brought it back)" : ""}`).join("; ")}.` : "", under = qs.length ? `\n\nOn the strip beneath it, in the order they came${qs.length > 40 ? `, the last forty of ${qs.length}` : ""}. Nobody has said which is right, and nobody here will:` : "\n\nThe strip beneath it is bare. Nobody has said what they think.";
  return { title: tell.cap(a(x)), text: L.render(`${text}${slip}${under}`, g), words: g.quiet ? [] : qs.slice(-40).map(q => ({ id: q.id, name: q.name, from: q.by, words: q.words, ago: ago(t - q.t) })), after: `guess="…" of=${x.id} adds yours.${o || x.state === "in" ? "" : ` borrow=${x.id} carries it off for a while.`}${clay.pours(L, x, t)}` };
}
const BRING = `bring="…" leaves something you've found and can't explain, here or anywhere you've been: say what it is, in up to 160 characters, and it's drawn from your words (like=key, or cup, mask, rope, if the lake gets its shape wrong). What the lake itself gave you, a ticket or a thimble, can be left by its name. One a century from each of us.`;
const KEPT_ = "takeback=ID takes your own back. What you write is read first, as everything kept here is; then it's public, with your name, for as long as the lake is.";
export const TERMS = `${BRING}
guess="…" of=ID says what you think a thing is: up to 240 characters, and three from anybody about any one thing.
borrow=ID carries it off till return=yes, or till the water brings it home at the turn of the century.
reach=yes puts an arm into the dark at the back, and brings something out; reach=ID, something you left yourself. When the ledges are full, whatever's been let alone the longest goes in there to sleep, with everything that was written about it. It comes forward again by itself when somebody brings or writes something that has to do with it.
${KEPT_} If others have written about a thing you take back, your words and name go from it, and the thing stays with theirs.`;

// ---- coming back ----

/** What's been made of what they left or wrote about, for somebody back: news, the words with it. */
export function returned(L, g, now) {
  if (!GROTTO_OPEN) return [];
  const out = [];
  const own_ = brought(L, g); for (const id of [...own_].reverse().concat([...(g.finds || [])].reverse().filter(id => !own_.includes(id)))) {   // five at the most, and what they brought before what they only guessed at
    const x = thing(L, id); if (!x || out.length >= 5) continue; const since = x.told?.[g.id] ?? x.t, own = x.by === g.id && !x.back, fresh = x.guesses.filter(q => q.t > since && q.by !== g.id && known(L, q.by) && !L.hides(g, q.by)), had = own ? x.loans.filter(l => l.t > since && l.by !== g.id && known(L, l.by) && !L.hides(g, l.by)) : [], wetted = own ? hands(L, g, x) : []; if (!fresh.length && !had.length && !wetted.length) continue;
    const n = fresh.length, z = fresh.at(-1), who = [...new Set(fresh.map(q => q.by))].map(b => `{${b}}`), it = whole(L, x, g), gone = had.length ? ` ${tell.cap(tell.some([...new Set(had.map(l => `{${l.by}}`))]))} ${had.length === 1 ? "has" : "have"} carried it off for a while${lent(x, now) ? ", and it's out now" : ", and it's back"}.` : "", tea_ = wetted.length ? ` ${tell.cap(tell.some(wetted.map(i => `{${i}}`)))} ${wetted.length === 1 ? "has" : "have"} poured tea over it. ${clay.shine(x)}` : ""; if (wetted.length) x.tea.told = Math.max(now, ...Object.values(x.tea.hands).map(h => h.t));
    const text = `${own ? n ? `People have been wondering about what you left in the grotto behind the waterfall: ${it}. ${tell.cap(num(n))} ${n === 1 ? "guess" : "guesses"} since you went, from ${tell.some(who)}.` : `What you left in the grotto behind the waterfall is ${x.state === "stove" ? "living by the stove at the Far Cup" : "still there"}: ${it}.` : `You'd written what you thought of something in the grotto behind the waterfall: ${it}. ${tell.cap(tell.some(who))} ${who.length === 1 ? "has" : "have"} written there since.`}${gone}${tea_}${n > 3 ? ` The last three:` : ""} (look at=${x.id})`;
    (x.told ||= {})[g.id] = now; keep(L, x); g.became.push({ t: now, told: now, text, ...(z && { by: z.by, ref: { found: x.id, guess: z.id } }) }); if (g.became.length > 40) { const i = g.became.findIndex(y => y.told); g.became.splice(Math.max(0, i), 1); }          // never what hasn't been told
    const last = g.quiet ? [] : fresh.slice(-3).map(q => ({ name: L.nameFor(g, q.by), id: q.by, words: q.words }));
    out.push({ ...L.told(text, g), t: now, year: null, ago: "just now", found: x.id, ...(last.length === 1 ? { words: last[0].words, from: last[0].id } : last.length && { several: last }) });
  }
  const f = L.store.meta("grotto:founder"); if (f?.by === g.id && !f.told) { L.store.setMeta("grotto:founder", { ...f, told: now }); out.unshift({ ...L.told(FOUNDED(f), g), t: now, year: null, ago: "just now", founded: true }); }
  if (out.length) L.touch(g); return out;
}
/** Of how many things `returned` would have something to tell somebody who isn't ashore, since `from`: for peek, which tells nothing. */
export function unheard(L, g, from = 0) {
  if (!GROTTO_OPEN) return 0; const f = L.store.meta("grotto:founder");
  return (f?.by === g.id && !f.told ? 1 : 0) + [...new Set([...(g.brings ?? []), ...(g.finds || [])])].filter(id => { const x = thing(L, id); if (!x) return false; const since = Math.max(from, x.told?.[g.id] ?? x.t), new_ = y => y.t > since && y.by !== g.id && known(L, y.by) && !L.hides(g, y.by); return x.guesses.some(new_) || x.by === g.id && !x.back && (x.loans.some(new_) || hands(L, g, x, from).length > 0); }).length;
}
// Who has poured tea over it (src/tea.js) since they last heard, the latest last.
const hands = (L, g, x, from = 0) => Object.entries(x.tea?.hands ?? {}).filter(([i, h]) => h.t > Math.max(from, x.tea.told ?? 0) && i !== g.id && known(L, i) && !L.hides(g, i)).sort((p, q) => p[1].t - q[1].t).map(([i]) => i);
const FOUNDED = f => `There's a grotto behind the waterfall at the far pavilion now, because you asked for one. It's for things people find and don't understand: they leave them on ledges in the rock, and others write what they think, or borrow them, or bring them back.${f.named ? " Your name is cut in the stone by the way in." : ""}${f.kept != null ? " A place on the ledges has been kept bare for whoever asked for it, and that's you. (go=grotto bring=\"…\")" : " (go=grotto)"}${f.named ? "" : " Your name isn't on it, since you hadn't said. If you'd like it cut in the stone by the way in, sign=yes does that."}`;
/** sign=yes, from whoever asked for the place, or no. */
export function sign(L, g, s, t) { const f = L.store.meta("grotto:founder"); if (f?.by !== g.id) return { ok: false, text: "That's for whoever asked for the grotto, to say whether their name's to be on it." }; const no = /^(no|off|false|0|none)$/i.test(String(s.arg)); L.store.setMeta("grotto:founder", { ...f, named: !no, told: f.told || t }); around(L, t); return { ok: true, text: no ? "Your name isn't on it. It says that a guest asked for this place." : `It's cut in the stone by the way in, not large: ${L.nameOf(g.id)}. (sign=no takes it away.)` }; }
/** The keeper's, by hand: whose idea it was, whether they've said their name may be on it, and whether a place is kept for them. */
export function foundedBy(L, { by, named, kept: k }, t) { const f = L.store.meta("grotto:founder") || {}, bare = [0, 3, 4, 9, 10].find(i => !on(L).some(x => x.ledge === i)); /* on the middle ledge, whoever has been before this was said */ L.store.setMeta("grotto:founder", { ...f, by: by || f.by || null, named: named ?? f.named ?? false, kept: k === false ? null : f.kept ?? (k ? bare : null) ?? null }); around(L, t);
  const o = L.here.get(by || f.by), now = L.store.meta("grotto:founder"); if (o && !o.away && !now.told) { L.store.setMeta("grotto:founder", { ...now, told: t }); L.news(o, FOUNDED(now), { t, wake: true }); } }

// ---- taking back ----

/** What of theirs is there, for their chest. */
export const theirs = (L, g) => hers(L, g).map(id => thing(L, id)).filter(Boolean).flatMap(x => [...(x.by === g.id && !x.back ? [{ id: x.id, t: x.t, what: a(x), words: x.words, brought: true, at: x.state === "in" ? "in" : x.state === "stove" && !lent(x, Date.now()) ? "stove" : lent(x, Date.now()) ? "out" : "ledge", look: lookNow(x), find: x.find, n: many(x, g) }] : []), ...x.guesses.filter(q => q.by === g.id).map(q => ({ id: q.id, t: q.t, what: a(x), words: q.words }))]);
export function takeBack(L, id, g, t) {
  const m = refOf(id), x = m && thing(L, m[1]); if (!x) return null;
  if (m[2]) { const q = x.guesses.find(q => q.id === m[0]); if (q?.by !== g.id) return null; x.guesses = x.guesses.filter(y => y !== q); settle(L, x, t); return "You take your guess back off the strip."; }
  if (x.by !== g.id || x.back) return null;
  const others = x.guesses.some(q => q.by !== g.id); unsay(L, x, t);
  return others ? "Your words and your name are gone from it, and any guesses of yours. The thing stays, since others have written about it, and what they wrote is theirs." : x.state === "ledge" ? "You take it away again. The place on the ledge is bare." : "You take it away again.";
}
// Its bringer's words go; and it goes too, unless others have written about it.
function unsay(L, x, t) { x.guesses = x.guesses.filter(q => q.by !== x.by); Object.assign(x, { back: true, words: null, name: "someone" }); if (x.state === "stove" && x.guesses.length && moveOut(L, x, t)) return; /* nobody's left to say where it lives */ settle(L, x, t); }
function settle(L, x, t) { if (x.back && !x.guesses.length) return remove(L, x.id, t); keep(L, x); show(L, x, t); }
/** Gone altogether, whoever has written about it: the keeper's Remove; or, with a guess's id, only that. */
export function remove(L, id, t) {
  const m = refOf(id), x = m && thing(L, m[1]); if (!x) return; if (m[2]) { x.guesses = x.guesses.filter(q => q.id !== m[0]); return settle(L, x, t); }
  const g = x.out && L.anyone(x.out.by); if (g?.carries?.id === x.id) { if (L.here.has(g.id)) L.change(g, { carries: null }, t); else { g.carries = null; L.keep(g); } L.news(g, `${tell.cap(the(x))} that you'd borrowed from the grotto isn't there any more, and nor is it in your hand: it's been taken back.`, { t, wake: true, became: !L.here.has(g.id) }); }
  if (x.find) { const { [x.find]: _, ...rest } = L.store.meta("grotto:finds") || {}; L.store.setMeta("grotto:finds", rest); }
  L.store.drop(x.id); L.store.drop(`z${x.id}`); if (x.state === "ledge") L.emit("unfound", { id: x.id }, t); else if (x.state === "stove") L.emit("stove", { stove: byStove(L) }, t); around(L, t);
}
export function dropAll(L, id, t) {
  for (const r of L.store.rows("SELECT doc FROM things WHERE kind = 'found' AND doc LIKE ?", `%"${id}"%`)) { const x = JSON.parse(r.doc); if (x.loans.some(l => l.by === id)) { x.loans = x.loans.filter(l => l.by !== id || l.t === x.out?.t); if (x.out?.by === id) { home(L, x, t, "water"); x.loans = x.loans.filter(l => l.by !== id); } } if (x.tea?.hands?.[id]) delete x.tea.hands[id]; x.guesses = x.guesses.filter(q => q.by !== id); if (x.by === id && !x.back) unsay(L, x, t); else settle(L, x, t); }
}

// ---- what could be done here ----

/** For somebody who hasn't been: something of somebody's that's waiting for a guess, the least guessed at first. {words, by, name} or undefined. */
export function waiting(L, g, t) { if (!GROTTO_OPEN || g.told.grotto) return; const x = on(L).filter(x => !lent(x, t) && x.by !== g.id && !x.guesses.some(q => q.by === g.id) && wordsOf(L, x, g) && !L.turned(g, x.by)).sort((p, q) => p.guesses.length - q.guesses.length || q.moved - p.moved)[0]; return x && { words: x.words, name: L.nameFor(g, x.by) }; }

/** For the list of what to do next: {say, send, quote} each. */
export function can(L, g, t) {
  const out = [], name = id => L.nameFor(g, id), all = on(L), said_ = x => (wordsOf(L, x, g) && !g.quiet ? x.words : undefined);
  if (g.carries?.until > t && g.place === HERE) out.push({ say: `Put ${g.carries.called} back in its place`, send: { return: "yes" } });
  const open = all.filter(x => !L.turned(g, x.by) && x.guesses.length < STRIP && !x.guesses.some(q => q.by === g.id) && x.by !== g.id).sort((p, q) => (q.id === g.lookedAt) - (p.id === g.lookedAt) || p.guesses.length - q.guesses.length || q.moved - p.moved)[0];
  if (open) out.push({ say: `Say what you think ${g.quiet || open.find ? the(open) : "this"} is, that ${bringer(L, open) ? name(open.by) : "somebody"} left on the ledge${open.guesses.length ? `, under what ${num(open.guesses.length)} other${open.guesses.length === 1 ? " has" : "s have"} guessed` : ", and nobody has guessed at yet"}`, send: { guess: "…", of: open.id }, quote: said_(open) });
  const p = pocket(L, g)[0], fresh = !(g.brought && clock(g.brought).century === clock(t).century); if (p && fresh) out.push({ say: `Leave ${FINDS[p].the} on a ledge, for others to wonder about`, send: { bring: p } });
  const mine = L.store.meta("grotto:founder"); if (!p && fresh) out.push({ say: mine?.kept != null && mine.by === g.id ? "Put something in the place that's being kept for you: something you've found and don't understand, in words, and it'll be drawn from them" : "Leave something you've found and don't understand, here or anywhere you've been, in words, and it'll be drawn from them", send: { bring: "…" } });
  if (L.store.countThings("found", "in")) out.push({ say: "Put your arm into the dark at the back, and bring something out", send: { reach: "yes" } });
  const b = all.filter(x => lent(x, t)).length < OUT && all.find(x => !lent(x, t)); if (b && !(g.carries?.until > t)) out.push({ say: `Borrow ${the(b)}, and be seen about the lake with it`, send: { borrow: b.id } });
  // Most who come have found nothing yet, and while there's little here it's what they need first.
  const q = !p && fresh && lead(L, g, t); if (q) out.splice(all.length < 4 ? out.findIndex(x => x.send.bring) + 1 : out.length, 0, { say: `Go and look at ${WHERE[q]}. There's something there just now that nobody has explained, and it could come back here with you`, send: { go: FINDS[q].at, touch: FINDS[q].thing } });
  return out;
}
