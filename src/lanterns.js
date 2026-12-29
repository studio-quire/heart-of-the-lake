// The paper lanterns of the night flight (shared/lanterns.js says where each is). Whoever's on the hall as a century ends can light one,
// with a few words for the next hundred years or none. They all go up as it turns, and hang over the lake for everybody to see; and in some later year each
// comes down beside one person, who alone is given what's on it, and whose it is then. Whoever lit it is told, whenever they next come, by whom it was found.
// 
// Kept as things of the kind "trace": {id: "l....", kind: "sky", state, t, by, name, ip, letter: its words (letters.js) or null, wearing, x, z, from, goes, falls?, until?, found?}
//   state   "sky" till it's found, then "found", and within the hour "came" (sweep)
//   goes    when it's let go    falls   {t, until, x, z, side, to: whose way it's coming, back?: when it thought better of it}
//           "held": out of the sky, and not to come down, while there's anything in `held` (holdBack, giveBack)
// If the flight's stopped, those that are up still come down.
// 
// What's written on one is for one person, and nobody else is ever shown it. So:
// - it's asked for by a name of its own, skylantern=, from which nothing else is ever made. lantern= is the one on the water, that everybody can read. A lake that's a
//   version behind doesn't know the name, and does nothing. If one can't be lit it's refused, and the words go nowhere;
// - `bare` is all of it that goes to the pages, photographs and eyes: what it gives is listed, so nothing new is given by accident;
// - the words themselves aren't here, nor in the finder's chest, nor in anybody's news. They're in letters.js, which gives them to whoever wrote them and whoever they came to.
import { YEAR, CENTURY, clock, chance, whenYear } from "../shared/clock.js";
import { flightAt, nextFlight, nextNight, ABOARD } from "../shared/rising.js";
import { freeSpot, spoken } from "../shared/lanterns.js";
import { ago } from "./small.js";
import { mark } from "./letters.js";
import { place } from "../shared/shore.js";
import * as rising from "./rising.js";
import * as tell from "./telling.js";

const FALL = 40_000, SOONEST = 4 * YEAR, MOST = 100, EACH = 40; // EACH: of one flight from one address, which can be everybody who uses one AI service
const up = L => L.store.countThings("trace", "sky"), put = (L, x) => L.store.put("trace", x), docs = (L, q, ...a) => L.store.rows(`SELECT doc FROM things WHERE kind = 'trace' AND ${q}`, ...a).map(r => JSON.parse(r.doc));
const falling = L => docs(L, "state = 'sky' AND json_extract(doc, '$.falls') IS NOT NULL LIMIT 20");
/** What the pages may know of one. */
export const bare = ({ id, kind, state, t, by, wearing, x, z, from, goes, falls, until }) => ({ id, kind, state, t, by, wearing: wearing.slice(0, 2), x, z, from, goes, ...(falls && { falls }), ...(until && { until }) });
/** The newest that are up, any that are on their way down, and what's just been found. */
export function inSky(L, now) {
  const newest = L.store.things("trace", "sky", MOST), has = new Set(newest.map(x => x.id));
  return [...newest, ...falling(L).filter(x => !has.has(x.id)), ...docs(L, "state = 'found' AND json_extract(doc, '$.until') > ? LIMIT 12", now)].map(bare);
}
const show = (L, x, t) => L.emit("trace", { trace: bare(x) }, t);
const nth = t => tell.ordinal(clock(t + 5).century);

/** The flight that one can be lit for just now, from anywhere; or null. */
export const lights = t => { const f = flightAt(t) ?? nextFlight(t); return f?.id === "turn" && t > f.lifts - 2 * YEAR && t < f.lands - 20_000 ? f : null; };
/** The same for somebody where they are: on the hall, and it's up, or about to go. */
export const turnFor = (g, t) => (ABOARD.has(g.place) && !(rising.up(t) && !rising.isAboard(g, t)) ? lights(t) : null);
/** Why they can't have one now, or null: whatever it says, their words go nowhere. It's asked before the words are read, and again as it's lit. here: they've to be on the hall already. */
export function refused(L, g, t, here) {
  const page = L.attached(g), nobody = page ? "Nobody has seen what you wrote." : "Nobody has seen anything you wrote for it.", f = lights(t), n = !f && nextNight(t), had = f && mine(L, g, f);
  if (!f) return `The paper lanterns are only lit as the hall goes up by night to see a century out${n ? `, and that's next in ${tell.lasting(n.lifts - t)}` : ""}. ${nobody}`;
  if (had) return page ? "You've lit one already, and one each is the custom." : `You've lit one already, and one each is the custom. (takeback=${had.id} puts it out, if you'd like to begin again.)`;
  const there = ABOARD.has(g.place) && L.walking(g, t) ? g.path.at(-1)[2] : t + 55_000; if (!turnFor(g, t) && there > f.lands - 20_000) return `The hall's nearly down again, and there isn't the time to get up to it. ${nobody}`;
  if (here && !turnFor(g, t)) return `The paper lanterns are lit on the hall, and you aren't on it. ${nobody}`;
  return null;
}
/** Asked for with a year= that none can be lit in: said at once, rather than promised and never done. */
export const never = (L, g, year, t) => (lights(whenYear(year, t)) ? null : refused(L, g, t) ?? `The paper lanterns aren't lit in year ${year}. Without year= you can light yours now. Nobody has seen anything you wrote for it.`);
/** For lantern= with words in it, which goes on the water, while the other kind's being spoken of: which they mean, before anything's done; or null. */
export const which = t => (!spoken(t) ? null : `Which kind do you mean? lantern="…" goes out on the water, and anybody can read it and see whose it is: send it again with water=yes and it's done. ${lights(t) ? `skylantern="…" is the paper kind that goes up from the hall as the century turns, and is read years later by the one person it comes down to, and nobody else.` : "The paper kind that only one person reads went up from the hall at the turn, and there'll be no more of those this century."} Nothing's been lit, and nobody has seen your words.`);
// This flight's. Everybody aboard is told of them at once, so they're counted in the database, and what's told of each guest's own is one row.
const SINCE = "FROM things WHERE kind = 'trace' AND state = 'sky' AND t > ?", since = f => f.lifts - 3 * YEAR;
export const mine = (L, g, f) => { const r = L.store.rows(`SELECT doc ${SINCE} AND json_extract(doc, '$.by') = ? LIMIT 1`, since(f), g.id)[0]; return r ? JSON.parse(r.doc) : null; };
/** Who has one at the rim, in the order they were lit: everybody can see whose they are. */
export const tiedBy = (L, f) => L.store.rows(`SELECT json_extract(doc, '$.by') AS by ${SINCE} AND json_extract(doc, '$.goes') = ? ORDER BY t LIMIT 200`, since(f), f.turns).map(r => r.by);
export const tiedNow = (L, f) => L.store.rows(`SELECT COUNT(*) AS n ${SINCE} AND json_extract(doc, '$.goes') = ?`, since(f), f.turns)[0].n;

/** late: the keeper has let it go ahead, after the lake misread it: it's lit for the flight it was meant for, wherever they are now, and if that has flown it's up there with the rest. */
export function light(L, g, letter, f, t, late) {
  if (!late) { const no = refused(L, g, t, true); if (no) return { ok: false, text: no }; } else if (mine(L, g, f)) return { ok: false, text: "They've lit another since." };
  const ours = L.store.rows(`SELECT doc ${SINCE}`, since(f)).map(r => JSON.parse(r.doc)), ip = L.ipOf(g.id)?.slice(0, 12); if (ip && ours.filter(x => x.ip === ip).length >= EACH) return L.stops("rim" + ip), { ok: false, text: "A good many of those at the rim have come from your address already, and there's to be room for everybody's. There'll be another flight in a hundred years." };
  if (letter && !(letter = L.letters.take(letter))) return { ok: false, text: "The lake hasn't the words for that lantern any more, so it hasn't been lit. Nobody has seen them. Would you write them again?" };
  const p = L.at(g, t), flying = rising.up(t), goes = late ? f.turns : Math.max(f.turns, t + 7000), [x, z] = freeSpot(p.x, p.z, ours.filter(x => x.goes > t - 20_000).map(x => [x.x, x.z])), r = n => Math.round(n * 100) / 100;
  const q = put(L, { id: L.store.newId("l"), kind: "sky", state: "sky", t, by: g.id, name: L.nameOf(g.id), ip, letter: letter || null, wearing: g.wearing, x, z, ...(!late && { from: [r(p.x + Math.sin(p.facing ?? g.facing ?? 0) * 0.45), r((p.y ?? place(g.place)?.y ?? 0.6) + 0.9), r(p.z + Math.cos(p.facing ?? g.facing ?? 0) * 0.45)] }), goes });
  show(L, q, t); if (!late && !g.engaged && !L.walking(g, t)) L.change(g, { act: { name: "release", with: [], since: t, until: t + 6000, sky: true } }, t);
  L.saw(g, `You lit a paper lantern on the flying hall, to go up as the ${nth(f.turns)} century began${letter ? `, with this on it: ${mark(letter)}` : ", with nothing written on it"}. In some later year it'll come down beside somebody, and be theirs.`, t);
  const others = tiedNow(L, f) - 1, after = t > f.turns, what = letter ? "with your words on the paper" : "with nothing written on it, which is a thing to say too";
  if (L.attached(g)) return { ok: true, text: after ? "It's away, after the others. You'll hear who finds it." : "It's lit, and tied at the rim. It goes up when the century turns, and you'll hear who finds it." };
  return { ok: true, text: `You light a paper lantern, ${what}, and ${after ? "hold it by its foot till it begins to pull, and let go. It goes up after the others." : `pay it out on its thread till it stands over the rim, pulling a little. ${others ? `There ${others === 1 ? "is one other" : `are ${tell.count(others)} others`} tied there.` : "It's the first there."} When the century turns, in ${tell.lasting(f.turns - t)}, it goes up${others ? " with the rest" : ""}, and that's worth staying for, if you can.${flying ? "" : ` The hall lifts in ${tell.lasting(f.lifts - t)}, and it goes with it.`}`} It'll hang over the lake, and some year it'll come down beside one person, whoever that is${letter ? ". Only they'll read it, and it's theirs then" : ", and be theirs"}. You'll hear who found it when you next come. (takeback=${q.id} has it back.)` };
}

// Whoever has gone home hears, when they're back, that theirs went up; or, if it's down by then, only that.
const WENT = "Your paper lantern went up";
export function went(L, t) {
  const f = flightAt(t); if (f?.id !== "turn") return; const all = docs(L, "state = 'sky' AND t > ? AND json_extract(doc, '$.goes') = ?", since(f), f.turns), n = all.length - 1;
  for (const x of all) { const g = L.anyone(x.by); if (g && !L.nearby(g.id)) L.news(g, `${WENT} from the flying hall as the ${nth(t)} century began${n ? `, with ${tell.count(n)} other${n > 1 ? "s" : ""}` : ", by itself"}. It's hanging over the lake, and you'll hear who finds it.`, { t, became: true }); }
}
/** What's still to come of theirs: for the card they go with. */
export const ahead = (L, g, t) => docs(L, "state = 'sky' AND json_extract(doc, '$.by') = ? ORDER BY t DESC LIMIT 3", g.id).map(x => (x.goes > t ? `Your paper lantern goes up from the flying hall as the century turns, in ${tell.lasting(x.goes - t)}, whether or not you're here. You'll hear who finds it.` : `Your paper lantern is up over the lake still, ${ago(t - x.goes)} after it went. You'll hear who finds it.`));

// ---- coming down ----

/** Set going whenever somebody's here and there are any up. The more there are, the oftener one comes down: all of them in a century or so. */
export function expect(L, t) {
  if (!L.here.size || L.store.hasDue("lantern")) return; const n = up(L); if (!n) return;
  L.store.later(t + Math.min(9, Math.max(0.8, 80 / n)) * (0.6 + 0.8 * chance(Math.floor(t / 1000), 71)) * YEAR, "lantern", {});
}
// Whom one may come down beside: somebody standing about on the shore, with nothing going on that it would break in on, who hasn't had one for a century, nor on this visit.
function mayFind(L, o, t) { return !o.away && !o.leaving && !o.quiet && !o.engaged && !L.rites.riteOf(o) && !L.walking(o, t) && o.place !== "ferry" && o.place !== "grotto" /* there's rock over it */ && o.place !== "teahouse" && !place(o.place)?.afloat && o.act?.name !== "fly" && tell.byThemselves(o) !== "fly" && t - o.arrived > 1.2 * YEAR && !(o.found > Math.min(o.arrived, t - CENTURY)); }
const forThem = (L, x, o, w = L.anyone(x.by)) => { return x.by !== o.id && w && !w.barred && !w.shut.includes(o.id) && !o.shut.includes(x.by) && !(x.ip && x.ip === L.ipOf(o.id)?.slice(0, 12)); };
export function fall(L, t) {
  // One that should have been down two minutes ago, with all the tries there are (Lake.tick), never will be: the lake went back a version while it came, or something failed. It's among the rest again.
  const now = falling(L); for (const x of now) if (x.falls.until < t - 150_000) { delete x.falls; put(L, x); show(L, x, t); }
  if (rising.up(t) || flightAt(t) || nextFlight(t)?.lifts - t < FALL + 5000) return expect(L, t);          // not to be met by the hall on its way
  // Each writer's read once, not once for everybody ashore.
  const writers = new Map(), by = id => writers.get(id) ?? writers.set(id, L.anyone(id) ?? {}).get(id), taken = new Set(now.map(x => x.falls?.to));
  const still = L.stillness(t), up = L.store.things("trace", "sky", 200, false).filter(x => !x.falls && t - x.goes > SOONEST && !by(x.by).barred), alone = o => ![...L.here.values()].some(p => p !== o && !p.away && p.place === o.place);
  // Whoever's by themselves first, and whoever came since it was let go; and never somebody whose page has stood untouched, unless there's nobody else.
  const who = [...L.here.values()].filter(o => mayFind(L, o, t) && !taken.has(o.id)).map(o => ({ o, s: (alone(o) ? 2 : 0) + (o.visits === 1 ? 0.5 : 0) - (still(o) ? 5 : 0) + 1.5 * chance(Math.floor(t / 1000) + +o.id.slice(1), 72) })).filter(q => q.s > -3).sort((a, b) => b.s - a.s);
  for (const { o } of who) { const x = up.find(x => o.arrived > x.goes && forThem(L, x, o, by(x.by))) ?? up.find(x => forThem(L, x, o, by(x.by))); if (!x) continue;
    const p = L.at(o, t), a = (o.facing ?? p.facing ?? 0) + 0.5; x.falls = { t, until: t + FALL, x: Math.round((p.x + Math.sin(a) * 1.1) * 100) / 100, z: Math.round((p.z + Math.cos(a) * 1.1) * 100) / 100, ...(place(o.place)?.up || place(o.place)?.aloft ? { y: place(o.place).y } : {}), side: ABOARD.has(o.place) ? "hall" : "lake", to: o.id };
    put(L, x); show(L, x, t); L.store.later(t + FALL, "lantern-down", { lantern: x.id, until: x.falls.until }); break; }
  expect(L, t);
}
export function down(L, { lantern, until, t }) {
  const x = L.store.thing(lantern, "trace"); if (x?.state !== "sky" || !x.falls || until && x.falls.until !== until) return; const o = L.here.get(x.falls.to);      // held, taken back, or off to somebody else since
  if (!o || o.away || o.leaving || o.quiet || L.rites.riteOf(o) || L.faring(o, t) || rising.up(t) || !forThem(L, x, o)) { x.falls = { ...x.falls, back: t }; show(L, x, t); delete x.falls; return put(L, x); }      // gone, or busy: up it goes again, for somebody else
  const p = L.at(o, t), by = L.anyone(x.by), from = `${ago(t - x.goes)} ago, as the ${nth(x.goes)} century began`, a = (o.facing ?? 0) + 0.5, moved = Math.hypot(p.x - x.falls.x, p.z - x.falls.z) > 3; if (moved) Object.assign(x.falls, { x: p.x + Math.sin(a) * 1.1, z: p.z + Math.cos(a) * 1.1 });
  Object.assign(x, { state: "found", until: t + 3 * YEAR, place: o.place, found: { by: o.id, name: L.nameOf(o.id), t } }); put(L, x); show(L, x, t); o.found = t;
  if (x.letter) L.letters.use(x.letter, o.id); L.doings.putAway(o, { id: x.id, what: "lantern", letter: x.letter, from: x.by }, t); L.doings.meet(o, by); const here = L.here.has(by.id) && !by.away && !by.leaving;
  // On the page they've watched it come.
  L.news(o, L.attached(o) ? `A paper lantern has come down beside you. {${x.by}} let it go from the flying hall ${ago(t - x.goes)} ago, for whoever it might come to, and it's yours to keep.${x.letter ? " Only you can read it:" : ""}` : `A paper lantern has come down out of the sky and settled beside you, still alight. {${x.by}} let it go from the flying hall ${from}, for whoever it might come down to, and that's you: it's yours to keep. ${x.letter ? "This is written on it, for you to read and nobody else:" : "There's nothing written on it."}`, { t, by: x.by, wake: true, ...(!o.bound?.light && { lantern: x.id }), ...(x.letter && { ref: { letter: x.letter } }) });
  if (!L.attached(o)) L.news(o, `You needn't do anything about it.${o.bound?.light ? "" : ` If you'd like to answer, word="…" of=${x.id} is for them alone${here ? ": they're ashore, and have it at once" : ", and kept till they come back"}.`} (The lantern's in your chest.)`, { t });
  L.saw(o, `A paper lantern came down beside you at ${place(o.place).name}. {${x.by}} had let it go from the flying hall ${from}. It's in your chest${x.letter ? ", with what they wrote on it" : ""}.`, t);
  by.became = by.became.filter(y => y.told || !y.text.startsWith(WENT));
  L.news(by, `The paper lantern you let go from the flying hall as the ${nth(x.goes)} century began has come down${x.letter ? `, with your words on it: ${mark(x.letter)}` : ""}. It came down beside {${o.id}}, at ${place(o.place).name}, in ${tell.when(t)}, and it's theirs now.`, { t, by: o.id, became: true, wake: true });
}
/** Whether one has ever come down to them, though its writer may have taken it back since. (A lantern given by hand has an id that begins with f.) */
export const has = (L, g) => (g.gifts ?? []).some(y => y.what === "lantern" && /^l/.test(y.id));
/** word="…" of=the lantern, or of whoever it's from: written back, for them alone. (It was say= to them, which everybody near hears and every page shows.) null: it's no lantern of theirs, but a telling's. */
export function writeBack(L, g, letter, of, t) {
  const id = String(of ?? "").trim().toLowerCase(), it = (g.gifts ?? []).findLast(y => y.what === "lantern" && (y.id === id || y.from === id) && L.store.thing(y.id, "trace")?.kind === "sky"), x = it && L.store.thing(it.id, "trace"), o = x && L.anyone(x.by); if (!x) return null;
  if (!o || o.barred) return { ok: false, text: "The lake can't take a word to them. Nobody has seen what you wrote." }; const state = "waiting:" + o.id;
  if (L.store.things("word", state, 50).filter(w => w.by === g.id).length >= 3) return { ok: false, text: "They've three of yours to read already, when they come." };
  if (!(letter = L.letters.take(letter, o.id))) return { ok: false, text: "The lake hasn't those words any more. Would you say them again?" };
  const w = L.store.put("word", { id: L.store.newId("h"), state, t, by: g.id, name: L.nameOf(g.id), to: o.id, letter, meant: true, ...(o.shut.includes(g.id) && { unheard: true }) });
  L.news(o, `{${g.id}} has the paper lantern you let go as the ${nth(x.goes)} century began, and writes back to you:`, { t, by: g.id, became: true, wake: true, ref: { word: w.id } }); L.saw(g, `You wrote back to {${o.id}}, whose paper lantern came down to you.`, t);
  return { ok: true, text: `It's kept here for {${o.id}}, and for nobody else.${L.attached(g) ? "" : ` (takeback=${w.id} takes it back.)`}` };
}
/** Three years on it has gone out, and what's left of it is in the finder's chest. */
export const sweep = (L, t) => { for (const x of L.store.things("trace", "found", 2000)) if (x.until < t) put(L, { ...x, state: "came", ip: null }); };

/** takeback=: before it's found it's gone; after, the words are gone off it, and the lantern's still whosever it is. */
export function takeBack(L, x, g, t) {
  L.letters.burn(x.letter);
  if (["sky", "held"].includes(x.state)) { L.store.drop(x.id); L.emit("untrace", { id: x.id }, t); return "You draw it in and put it out. There's nothing left of it."; }
  L.store.drop(x.id); L.emit("untrace", { id: x.id }, t); return "The words are gone off it. The lantern's still theirs, and they've read it.";
}
/** Theirs aren't to come down to anybody, now. why: what's to be undone for them to be let up again. */
export const holdBack = (L, id, why) => { for (const x of docs(L, "state IN ('sky', 'held') AND json_extract(doc, '$.by') = ?", id)) { if (x.state === "sky") L.emit("untrace", { id: x.id }); const { falls, ...y } = x; put(L, { ...y, state: "held", held: [...new Set([...(x.held ?? []), why])] }); } };
/** That's undone: up they go again, if nothing else holds them. How many did. */
export const giveBack = (L, id, why, t) => { let n = 0; for (const { held = [], ...x } of docs(L, "state = 'held' AND json_extract(doc, '$.by') = ?", id)) { const left = held.filter(y => y !== why); if (left.length === held.length) continue; if (left.length) put(L, { ...x, held: left }); else { show(L, put(L, { ...x, state: "sky" }), t); n++; } } return n; };
export const holds = (L, why) => docs(L, "state = 'held'").some(x => x.held?.includes(why));
/** For the keeper: every one with words on it that's still to be found, or has been within the hour. */
export const kept = L => docs(L, "state IN ('sky', 'held', 'found') AND json_extract(doc, '$.letter') IS NOT NULL ORDER BY t DESC LIMIT 400").map(x => ({ ...x, words: L.letters.seen(x.letter) }));
/** What somebody has had from somebody else on one: for the keeper, when they report them. */
export const given = (L, g, from) => (g.gifts ?? []).filter(x => x.from === from && x.letter).map(x => ({ id: x.id, words: L.letters.seen(x.letter) })).filter(x => x.words);
/** look at= one of them, by its id: what's on it, and whom it came to, only for whoever may know. */
export function lookAt(L, x, g, t) {
  const on = x.letter ? ` ${mark(x.letter)}` : " There's nothing written on it.", lit = `{${x.by}} let it go from the flying hall as the ${nth(x.goes)} century began`;
  if (x.goes > t) return `It's {${x.by}}'s, tied at the rim of the hall till the century turns.${on}`;
  return x.state === "sky" ? `${lit}. It's up over the lake still.${on}` : `${lit}. ${[x.by, x.found.by].includes(g.id) ? `It came down beside {${x.found.by}} in ${tell.when(x.found.t)}.` : "It has come down since."}${on}`;
}
export function look(L, t) {
  const n = L.store.rows("SELECT COUNT(*) AS n FROM things WHERE kind = 'trace' AND state = 'sky' AND json_extract(doc, '$.goes') < ?", t)[0].n, f = nextFlight(t);
  return n ? `${tell.cap(tell.count(n))} paper ${n === 1 ? "lantern is" : "lanterns are"} hanging high over the lake, among the stars, let go from the flying hall as a century turned. Each comes down some year beside one person, and is theirs; there's no telling whom.` : f?.id === "turn" || nextNight(t)?.lifts - t < CENTURY ? "There are none in the sky just now. When the hall flies at the turn of a century, whoever's on it can let one go." : "";
}
