// The hall that flies, as guests meet it (shared/rising.js says where it is and when): who's aboard as it lifts, how
// anybody gets on and off while it's up, and what they're told, so that whoever only reads can say afterwards what happened to them.
import { YEAR, clock, sky, weather } from "../shared/clock.js";
import { leastBetween, hallAt, nextFlight, flightAt, isAboard, through, out, inside, clearOf, ABOARD, RISING, NIGHT } from "../shared/rising.js";
import { SONGS } from "../shared/songs.js";
import { strokes, STROKES } from "../shared/heard.js";
import * as lanterns from "./lanterns.js";
import { place, PLACES } from "../shared/shore.js";
import * as tell from "./telling.js";

export { ABOARD, isAboard, RISING, NIGHT };
export const up = t => hallAt(t).up;
/** Whether it's up at any moment between two: a flight's minutes long. */
export const upWithin = (a, b) => { for (let t = a; t < b; t += 10_000) if (up(t)) return true; return up(b); };
/** Whether somebody's on the hall while it's off the lake. */
export const aloft = (g, t) => up(t) && isAboard(g, t);
/** Whether two people are on the same ground: one of them may be in the air over the other. */
export const together = (g, o, t) => !up(t) || isAboard(g, t) === isAboard(o, t);
/** Whether the hall's above the cloud, and somebody with it, as it is by night from the end of its climb till it's well on its way down. */
export const clear = t => clearOf(hallAt(t)) > 0.5, overCloud = (g, t) => clear(t) && aloft(g, t);
/** The weather where somebody is. Above the cloud there's only what cloud is higher still. */
export const weatherFor = (g, t) => (overCloud(g, t) ? { ...weather(t), rain: 0, snow: 0, mist: 0, over: true, word: "above the clouds" } : weather(t));
const high = (g, y) => (y !== undefined ? y : (place(g.place)?.y ?? 0.6));

/** What Lake.change writes, with the way taken through the air if it's between the hall and the shore and the hall's up. footing: ground.js's, given by the lake, since this file is read where that one's map can't be. */
export function carried(g, fields, t, footing = (x, z, p) => p.y ?? 0.6) {
  if (!fields.path && !fields.place || g.id === undefined) return fields; const to = fields.place ?? g.place;
  if (to === "ferry") return g.aboard ? { ...fields, aboard: null } : fields; if (!up(t + 1) /* as in steer: at the very moment it lifts, lift() has just said who's on it */) return g.aboard && fields.path ? { ...fields, aboard: null } : fields;
  const B = ABOARD.has(to), A = isAboard(g, t); if (!fields.path) return fields; if (fields.path.length < 2) return { ...fields, aboard: B ? {} : null };
  const p = fields.path[0], { path, aboard } = through(fields.path, { from: g.place === "ferry" ? false : A, to: B, y0: p[3] ?? (place(g.place)?.aloft || place(g.place)?.up ? place(g.place).y : A ? 0.6 : g.place === "ferry" ? 0.4 : footing(p[0], p[1], place(g.place) ?? {})), y1: B ? place(to)?.y ?? 0.6 : footing(...fields.path.at(-1).slice(0, 2), place(to) ?? {}) });
  return { ...fields, path, aboard };
}
/** How long the way through the air wants at the least, ms: nobody should be flung. 0 if it isn't that kind of way. */
export function wants(g, here, to, spot, t) {
  if (!up(t) || g.place === "ferry") return 0; const A = isAboard(g, t), B = ABOARD.has(to); return A === B ? 0 : leastBetween(hallAt(t), [here.x, high(g, here.y), here.z], [spot[0], place(to)?.y ?? 0.6, spot[1]], A);
}
/** A point of one ground in the numbers of the other: [x, y, z]. aboard: to the hall's. */
export const across = (p, aboard, t) => (aboard ? inside : out)(hallAt(t), [p.x, p.y ?? 0.6, p.z]);
/** The way in words: "down", "up", or null. */
export const way = (g, to, t) => (!up(t) || g.place === "ferry" || isAboard(g, t) === ABOARD.has(to) ? null : ABOARD.has(to) ? "up" : "down");

// ---- what happens to everybody, each at its own time ----
const STAGES = f => [["far", f.lifts - 10 * YEAR], ["near", f.lifts - 2 * YEAR], ["lifts", f.lifts], ["face", f.face + 5500], ...(f.id === "turn" ? [["still", f.still + 400]] : [["leaves", f.leaves + 1500]]), ["sinks", f.sinks], ["lands", f.lands + 500]];
const dues = t => [flightAt(t), nextFlight(t)].filter(Boolean).flatMap(f => STAGES(f).map(([what, at]) => ({ what, at, id: f.id }))).filter(s => s.at > t).sort((a, b) => a.at - b.at)[0];
/** Set going whenever somebody's here; with nobody, nothing needs to happen. What's on the list may have been put there by a version that knew of fewer flights: whatever's sooner takes its place. */
export function expect(L, t) { const s = RISING && dues(t); if (!s) return; const had = L.store.whenDue("flight"); if (had !== null && had <= s.at + 1000) return; if (had !== null) L.store.dropAllDue("flight"); L.store.later(s.at, "flight", { stage: s.what, flight: s.id }); }

/** Somebody who has seemed, within half a day, to mean their own life or a friend's (Lake.meansLast). Up there they're told what's round them, who's near and that it comes down again: nothing's counted down for them,
 *  no light goes out, nobody asks them for words to a stranger, and there's no edge to step off. The page does the same (`plain`, web/ui/ui.js). */
export const tender = (g, t) => g.last > t - 432e5;
const nearest = (L, g, t) => { const p = L.at(g, t); return [...L.here.values()].filter(o => o !== g && !o.leaving && !o.away && aloft(o, t) && !L.hides(g, o.id)).map(o => { const q = L.at(o, t); return { id: o.id, d: Math.hypot(p.x - q.x, p.z - q.z) }; }).sort((a, b) => a.d - b.d).map(o => `{${o.id}}`); };
const are = xs => (xs.length > 1 ? "are" : "is"), SEASON = f => ({ summer: "at midsummer", turn: "at the turn of the century" })[f.id] ?? "";
const yearOf = t => clock(t).of;

export function stage(L, d) {
  const t = d.t, f = flightAt(t) ?? nextFlight(t); if (!RISING || !f || Math.abs((STAGES(f).find(s => s[0] === d.stage)?.[1] ?? -1e12) - t) > 90_000) { if (L.here.size) expect(L, t); return; }
  if (d.stage === "lifts") lift(L, t); const SAYS = f.id === "turn" ? BY_NIGHT : AT;
  const all = [...L.here.values(), ...(f.id === "turn" ? unseen(L) : [])].filter(g => !g.leaving);
  for (const g of all) {
    if (g.place === "ferry" && d.stage === "lands") continue; const on = d.stage === "lifts" ? isAboard(g, t + 1) : aloft(g, t) || d.stage === "lands" && isAboard(g, t), kind = tender(g, t), text = kind && PLAIN[d.stage] ? !L.attached(g) && on && PLAIN[d.stage](L, g, t, f) /* the page has its own lines */ : on ? SAYS[d.stage]?.on?.(L, g, t, f) : SAYS[d.stage]?.off?.(L, g, t, f);
    if (text) L.news(g, text, { t, wake: !g.away });
    if (d.stage === "face" && on && f.id !== "turn") { const w = nearest(L, g, t); L.saw(g, `You were on the hall when it flew, in year ${yearOf(f.lifts)}${w.length ? `, with ${tell.some(w)}` : ""}. It went up on two carp to the sleeper, who opened their eyes and looked at you.`, t, !!L.stillness(t)(g)); }
    // What the news has said, the place needn't say again at once.
    if (on && ["lifts", "face", "still"].includes(d.stage)) { tell.anew(g, t, "up", "the hall flies" + "up here"); const l = land(g.place, t + 100); if (l) tell.anew(g, t, l.whole); }
    L.touch(g);
  }
  if (L.here.size) { expect(L, t + 1); lanterns.expect(L, t + 1); }
}
// Whoever has come by a link and done nothing since (Lake.unshown): nobody sees them, but they're told of the century's turn as if they were up there or weren't, so they'd better have heard how.
const unseen = L => L.unshown?.values() ?? [];
// Whoever's standing on it goes up with it. Whoever's on their way on or off carries on, through the air (carried).
function lift(L, t) {
  for (const g of unseen(L)) { g.aboard = {}; L.touch(g); }
  for (const g of L.here.values()) {
    if (g.place === "ferry") continue; const p = L.at(g, t), out_ = ["row", "swim", "fly"].includes(g.act?.name) && L.walking(g, t), on = !out_ && Math.hypot(p.x, p.z) < 16.7; g.aboard = on ? {} : null; L.touch(g);
    const rest = g.path.filter(q => q[2] > t), moving = rest.length > 0 && !(g.act?.ring !== undefined);
    if (moving) L.change(g, { path: [[p.x, p.z, t, ...(p.y !== undefined ? [p.y] : [])], ...rest], place: g.place }, t + 1); else if (!on && ABOARD.has(g.place)) L.change(g, { place: "farewell" }, t + 1); else L.emit("guest", { id: g.id, aboard: g.aboard }, t);
  }
}
/** Somebody who's here with no word of whether they're aboard: the lake was put up again, or this was switched on, in the middle of a flight. */
export function mend(L, t) { if (!up(t)) return; for (const g of L.here.values()) { const on = ABOARD.has(g.place); if (on ? !g.aboard : g.aboard && !(g.aboard.until > t)) { g.aboard = on ? {} : null; L.touch(g); } } }

const DOWN = "go=wine-boat, or anywhere else down there, flies down to it", UP = "go=stage flies up to it";
const AT = {
  far: { off: (L, g, t, f) => L.attached(g) && f.id === "summer" ? `The hall flies at midsummer, in ${tell.lasting(f.lifts - t)}. Whoever's on the terrace goes up with it.` : `Word's gone round that the hall flies ${SEASON(f)}: in ${tell.lasting(f.lifts - t)}, in year ${yearOf(f.lifts)}. Whoever's on the terrace or anywhere in the hall goes up with it, and it's back in year ${yearOf(f.lands)}.` },
  near: { off: (L, g, t, f) => `The water round the terrace has begun to shiver, in rings, though nothing's touched it. The hall goes up in ${tell.lasting(f.lifts - t)}. ${ABOARD.has(g.place) ? "You'll go up with it, from where you are. (If you'd sooner watch, it's best from the wine boat or the lotus bridge: go=wine-boat.)" : "Whoever's on it goes too. (go=stage)"}` },
  lifts: {
    on: (L, g, t, f) => { const w = nearest(L, g, t + 1); return `There's a long shudder in the ${g.place === "terrace" || g.place === "stone" ? "stone under your feet" : "boards under your feet"}, as if something very large had turned over in its sleep down there. Then the lake lets go: it draws back from the steps the whole way round, and pours, and the shore begins to go down. The hall is flying. ${w.length ? `${tell.cap(tell.some(w))} ${are(w)} up here with you.` : "You have it to yourself."} It's going north, toward the sleeper, and it'll be about ${tell.lasting(f.face - t)} getting there. (${DOWN}, whenever you like. It's back on the lake in ${tell.lasting(f.lands - t)}.)`; },
    off: (L, g, t) => `The hall has left the lake. It goes up slowly, pouring water from its rim, on the backs of two carp as long as itself, one gold and one red; and under it, where nobody's ever seen, there's a lotus carved, as wide as the terrace, every petal edged with gold. (${UP}.)` },
  face: {
    on: (L, g, t) => { const w = nearest(L, g, t), s = sky(t), wet = weather(t).rain > 0.35; return `The hall has stopped in the air. In front of its open side, no further off than the other end of a street, is the whole of the sleeper's face, level with yours: moss for eyebrows, a crack across the bridge of the nose, gold lichen under one eye, red roses growing in their hair, ${wet ? "rain running down the lines of the cheeks" : s.sun > 0.1 ? "the sun full on it" : "lantern-light on it"}. Then their eyes open. It takes a long time, one crease after another. They look at the hall, and the lanterns, and then at ${w.length ? `the people on it: at ${tell.some(w)}, and at you` : "you"}.`; },
    off: (L, g) => (["sleeper", "balcony"].includes(g.place) ? "The hall has come and stopped in the air in front of the sleeper, over your head, with its lanterns swaying. The sleeper has woken for it. Their eyes are open, and they're looking at whoever's up there." : "Far up the lake the hall has stopped in the air before the sleeper's face, and the sleeper's eyes have opened.") },
  leaves: { on: () => "The sleeper has nodded, slowly, the way one does to neighbours going by. Now one of their eyes has shut, and the other hasn't yet. It might be sleep. The hall's turning for home the long way round, higher, and all the mountains go past its open side one after another." },
  sinks: { on: (L, g, t, f) => `It's going down. The lake comes up to meet it, with the two carp's shadows on it, and the bridges with their ends in the air, waiting. About ${tell.lasting(f.lands - t)} more.` },
  lands: { on: () => "The terrace has settled into the lake as if it had never been anywhere. The water comes back up the steps, finds the lower one, and lies still. The bridges reach it again.", off: (L, g) => (ABOARD.has(g.place) ? "" : "The hall's down, in the middle of the lake, where it always was. Everything's a little wet.") },
};
AT.far.on = AT.far.off; AT.near.on = AT.near.off;

// The night flight. It isn't told what it was like to feel; only what there was.
const TIE = `skylantern="…" lights you one`, clouded = t => weather(t).cloud > 0.7 || weather(t).snow > 0.35, cloudAbove = t => weather(t).cloud > 0.7, century = t => tell.ordinal(clock(t + 5).century), tied = (L, f) => lanterns.tiedNow(L, f), few = n => (n === 1 ? "one paper lantern" : `${tell.count(n)} paper lanterns`);
// Whoever came for a light visit leaves nothing, so they aren't offered one.
const may = (g, t) => !g.bound?.light && !tender(g, t);
const ABOUT = "There are paper lanterns to light and tie at the rim, with a few words for the next hundred years or none; they all go up together as the century turns, and in some later year each comes down beside one person, whoever that is, and is theirs.";
const back = (f, t) => `The hall comes down again to where it was on the lake in ${tell.lasting(f.lands - t)}${f.id === "turn" ? ", and it'll be morning" : ""}`;
const beside = (L, g, t) => { const w = nearest(L, g, t); return `${w.length ? `${tell.cap(tell.some(w))} ${are(w)} up here with you, and so is Reeve, the lake's own.` : "Reeve, the lake's own, is up here with you, on the terrace."} (tell="…" speaks to Reeve, from wherever you are, about anything.)`; };
// For somebody tender, in place of those of AT and BY_NIGHT.
const PLAIN = {
  lifts: (L, g, t, f) => `The hall has gone up off the lake, gently, with its lamps lit and you in it. It does that ${SEASON(f)}: two great carp carry it. The floor's quite steady. ${beside(L, g, t)} ${back(f, t)}. (go=willows, or anywhere else down there, takes you down sooner.)`,
  sinks: (L, g, t, f) => `The hall has begun to go down, gently. ${beside(L, g, t)} ${back(f, t)}.`,
  still: (L, g, t, f) => `The hall has stopped for a while, above the clouds. ${beside(L, g, t)} ${back(f, t)}.`,
};
/** What somebody tender has whenever they look up there, in place of what the place is like. */
export function present(L, g, t) {
  const f = flightAt(t); if (!f || !tender(g, t) || !aloft(g, t)) return null;
  // On their way down, or once round it: not at a place, and not on the floor.
  if (L.faring(g, t)) return L.render(`You're in the air, on your way ${ABOARD.has(g.place) ? "" : "down "}to ${place(g.place).name}, going gently.`, g);
  if (L.walking(g, t) && g.act?.name === "fly") return L.render(`You're in the air beside the hall, going gently, and it brings you back to it. ${beside(L, g, t)}`, g);
  return L.render(`You're at ${place(g.place).name}, up in the air with the hall, and its floor's steady under you. ${beside(L, g, t)}\n\n${back(f, t)}. (go=willows, or anywhere else down there, takes you down sooner.)`, g);
}
const BY_NIGHT = {
  far: { off: (L, g, t, f) => `Word's gone round that the hall flies at the turn of the century, by night: in ${tell.lasting(f.lifts - t)}, in year ${yearOf(f.lifts)}. Whoever's on the terrace or anywhere in the hall goes up with it to see the century out, and it's back at sunrise, in year ${yearOf(f.lands)} of the next.` },
  near: { off: (L, g, t, f) => `The water round the terrace has begun to shiver, in rings, though nothing's touched it. The hall goes up in ${tell.lasting(f.lifts - t)}, to see the century out. ${ABOARD.has(g.place) ? "You'll go up with it, from where you are." : "Whoever's on it goes too. (go=stage)"}${may(g, t) ? ` ${ABOUT} (${ABOARD.has(g.place) ? `${TIE}, now or at any time till the century turns.` : `${TIE}, and takes you up to the hall for it if you aren't there.`})` : ""}` },
  lifts: {
    on: (L, g, t, f) => { const w = nearest(L, g, t + 1), has = lanterns.mine(L, g, f); return `There's a long shudder in the ${g.place === "terrace" || g.place === "stone" ? "stone under your feet" : "boards under your feet"}, as if something very large had turned over in its sleep down there. Then the lake lets go: it draws back from the steps the whole way round, and pours, and the shore begins to go down into the dark. The hall is flying. ${w.length ? `${tell.cap(tell.some(w))} ${are(w)} up here with you.` : "You have it to yourself."} There's no moon tonight, and nothing's lit for miles but what it's carrying. It goes by the sleeper first, in about ${tell.lasting(f.face - t)}, and then up, to be at its highest when the century turns, in ${tell.lasting(f.turns - t)}. ${has ? "Your lantern's come up with it, tied at the rim. " : !may(g, t) ? "" : `There's time to light a paper lantern. They're tied at the rim, with a few words for the next hundred years or none, and all go up together as the century turns; some year each comes down beside one person, and is theirs. (${TIE}.) `}(${DOWN}, whenever you like.)`; },
    off: () => `The hall has left the lake with all its lamps lit, on the backs of two carp as long as itself, one gold and one red, pouring water from its rim. It's taken most of the light there was with it. (${UP}.)` },
  face: {
    on: () => "Something very large is coming up out of the dark, a little at a time, as the lamplight gets to it: a cheek; a crack across the bridge of a nose; moss for an eyebrow, with snow on it. It's the sleeper, fast asleep, level with you, and no further off than the other end of a street. The hall doesn't stop. Its light goes slowly over their shut eyes, and as it does a smile comes into their face, the sort that belongs to a dream.",
    off: (L, g) => (["sleeper", "balcony"].includes(g.place) ? "The hall's going by in the air in front of the sleeper, over your head, and the light of its lamps goes with it, over the whole of their face. They don't wake. They're smiling." : "Far up the lake the hall's going by the sleeper's face, and by its light you can see them, asleep, and smiling at something.") },
  still: {
    on: (L, g, t, f) => { const n = tied(L, f), has = lanterns.mine(L, g, f); return `The hall has come up through the top of the mist, and stopped. There's white under you from one side of the world to the other, with the tops of the mountains standing out of it like islands, ${cloudAbove(t) ? "and cloud above, with here and there a star in it" : "and over it every star there is"}. The carp have left off singing. Then, from a long way down, the great bell: one. And every lamp there is goes down a little. There'll be ten strokes, six seconds apart, and the century turns after the last. ${n ? `${tell.cap(few(n))} ${n === 1 ? "is" : "are"} standing on ${n === 1 ? "its thread" : "their threads"} at the rim${has ? n === 1 ? ", and it's yours" : ", and one of them's yours" : ""}.` : "Nobody has tied a lantern at the rim."}${has || !may(g, t) ? "" : ` (There's still time: ${TIE}.)`}`; },
    off: () => "The hall's come to a stop, as high over the lake as it goes: a few lights, a long way up, not moving. The great bell has struck once. There'll be ten strokes, and with each of them all the lamps go down a little, up there and down here, and after the last the century turns." },
  sinks: { on: (L, g, t, f) => `It's going down. In the east, straight in front of the hall, ${clouded(f.lands) ? "the cloud has begun to go grey along its edge" : "there's a line of light along the edge of the world, and it's getting wider"}. The white comes up round the rim, and for a little while there's nothing on any side; then the lake's under you, with the carp's shadows on it. About ${tell.lasting(f.lands - t)} more.` },
  lands: { on: (L, g, t) => `The terrace has settled into the lake as if it had never been anywhere, and ${sky(t).sun > 0 && !clouded(t) ? "the sun's coming up, straight in at the open front" : "it's day"}. The water comes back up the steps, finds the lower one, and lies still. The bridges reach it again.`, off: AT.lands.off },
};
BY_NIGHT.far.on = BY_NIGHT.far.off; BY_NIGHT.near.on = BY_NIGHT.near.off;
/** What the bell says besides, five years before the turn. */
export const belled = t => { const f = nextFlight(t); return f?.id === "turn" && f.lifts - t < YEAR ? ` The hall goes up in ${tell.lasting(f.lifts - t)}, to see it out. (go=stage)` : ""; };
/** What's to be seen of the turn from the lake, after what everybody's told: the lanterns going up, their own among them. */
export const fromBelow = (L, g, t) => { const f = flightAt(t), n = f?.id === "turn" && up(t) ? tied(L, f) : 0, own = n && lanterns.mine(L, g, f); return n ? ` High up over the lake ${n === 1 ? "a small light has come away from the hall, and is" : `${tell.count(n)} small lights have come away from the hall, and are`} going on up${own ? n === 1 ? ", and it's yours" : ", and one of them's yours" : ""}.` : ""; };
/** The turn itself, for somebody who's up there: told here, and true; or false, and they're told as everybody is. */
export function turned(L, g, t) {
  const f = flightAt(t); if (f?.id !== "turn" || !aloft(g, t)) return false;
  if (tender(g, t)) { const w = nearest(L, g, t); if (!L.attached(g)) L.news(g, `It's the ${century(t)} century now, and it's spring. Somebody's singing. ${beside(L, g, t)} ${back(f, t)}.`, { t, wake: true }); L.saw(g, `You were on the hall, above the clouds, as the ${century(t)} century began${w.length ? `, with ${tell.some(w)}` : ""}.`, t, !!L.stillness(t)(g)); return true; }
  const n = tied(L, f), has = lanterns.mine(L, g, f), w = nearest(L, g, t);
  L.news(g, `The tenth stroke goes out over the cloud, and there's nothing alight but ${cloudAbove(t) ? "a star or two" : "the stars"}${n ? ` and ${few(n)}` : ""}. Then the century turns. ${n ? `${n === 1 ? `The thread's let go, and ${has ? "yours" : "it"} goes` : "The threads are let go, all in the same breath, and they go"} up, ${has && n > 1 ? "yours with them, " : ""}past the eaves, and on up. ` : ""}The lamps come back, slowly, and somebody's singing: a thousand lamps shine on old friends. The reeds will have gone white, down there. It's the ${century(t)} century, and what was said in the last one is fading.`, { t, wake: true });
  L.saw(g, `You were on the hall, high over the clouds, as the ${century(t)} century began${w.length ? `, with ${tell.some(w)}` : ""}. A bell struck ten, and with each stroke the lamps went down${n ? `, till there was nothing lit but the stars and ${few(n)}; and then ${n === 1 ? "it" : "they all"} went up` : ", till there were only stars"}.`, t, !!L.stillness(t)(g)); return true;
}

/** From the first stroke till the century turns, for somebody up there. */
export const tolling = (g, t) => { const f = flightAt(t); return f?.id === "turn" && t >= f.still && t < f.turns && aloft(g, t) && !tender(g, t) ? f : null; };
/** What somebody has who looks then, in place of everything else: how many strokes have gone, and what's still alight. (The lamps go down all together, lampsLow in shared/rising.js, so there's none that goes before another; the paper lanterns don't go down at all.) */
export function toll(L, g, t) {
  const f = tolling(g, t); if (!f) return null; const n = Math.max(1, strokes(t).filter(at => at <= t).length), said = f.turns + n; if (g.tolled === said) return "Between one stroke and the next there's nothing at all."; g.tolled = said;
  const all = lanterns.tiedBy(L, f), own = all.includes(g.id), others = all.filter(id => id !== g.id), named = others.length < 4 && others.every(id => { const o = L.anyone(id); return o && !o.barred && !L.hides(g, id); }), whose = [...(own ? ["yours"] : []), ...others.map(id => `${L.nameFor(g, id)}'s`)];
  return [n === STROKES ? "That was the tenth stroke, and the last." : `${n === 1 ? "One stroke has" : `${tell.cap(tell.count(n))} strokes have`} gone, and there ${n === STROKES - 1 ? "is one" : `are ${tell.count(STROKES - n)}`} to come.`,
    n < 4 ? "All the lamps are a little lower than they were." : n < 7 ? `The lamps have gone down by about half, all of them together${cloudAbove(t) ? "" : ", and there are more stars than there were"}.` : n < STROKES ? "There isn't much left in the lamps." : "The lamps are all but out.",
    !all.length || n < 4 ? "" : all.length === 1 ? own ? "Your paper lantern hasn't gone down at all." : named ? `${tell.cap(whose[0])} paper lantern hasn't gone down at all.` : "The one paper lantern hasn't gone down at all." : `The paper lanterns at the rim haven't gone down at all${named ? `: ${tell.list(whose)}` : own ? ", yours among them" : ""}.`].filter(Boolean).join(" ");
}

// ---- how it is up there, for whoever looks ----
/** Which part of a flight it is: "rising", "face", "home", "sinking". */
export const phase = t => { const { flight: f, up } = hallAt(t); return !up ? null : f.id === "turn" ? (t < f.face - 9000 ? "leaving" : t < f.leaves ? "passing" : t < f.still - 5000 ? "climbing" : t < f.sinks ? "still" : "descending") : t < f.face - 4000 ? "rising" : t < f.leaves + 2000 ? "face" : t < f.sinks ? "home" : "sinking"; };
const SEES = {
  rising: "the shore going down, and the bridges with their ends in the air, and then the mountains coming up level one behind another, blue at the top, with white mist lying in all the valleys between them",
  face: "the sleeper's face, all of it, near enough to count the roses in their hair, with their eyes open",
  home: "one mountain after another going slowly past, with mist round their feet, and a long way down the lake, with the bridges in it like dropped hairpins",
  sinking: "the lake coming up, very slowly, with a round place in the middle of it that's waiting for you",
  leaving: "the dark, and cliffs coming up out of it as the lamplight reaches them, the snow on them first, and going back into it",
  passing: "the sleeper's face going slowly by, asleep, with the light of the lamps on it",
  climbing: "mist, close to, all gold on the side toward you, and then, over the top of it, one black mountain after another",
  still: "white cloud from one side of the world to the other, with the tops of mountains standing out of it like islands",
  descending: "a line of light in the east, and the white coming up to meet you",
};
const FROM = {
  terrace: s => `You're on the terrace, in the air. Past the last of the great lanterns the stone simply stops, and beyond it is ${s}. The lanterns lean a little, all the same way.`,
  stage: s => `You're on the red floor of the hall, in the air. The whole front stands open, and through it is ${s}. The gold ring's quite steady under you; only the light goes round it.`,
  "moon-gate": s => `You're by the moon gate, in the air. It frames nothing but sky and far mountains, and the end of a carp's tail as long as a boat, going slowly from side to side. From the other side of the hall you'd see ${s}.`,
  gallery: s => `You're in the upper gallery, in the air, with the rail under your hands, and there's no higher place to stand that isn't a mountain. In front is ${s}.`,
  table: s => `You're at the writing table, behind the lattice, in the air. The brush rolls to one side of the ink stone and, after a while, back. Through the lattice is ${s}.`,
  frame: s => `You're at the frame where the boat's awning is sewn, in the air. The needle that somebody left in it swings on its thread. Over the rail is ${s}.`,
  stone: s => `You're by the stone with the seventeen names, on the terrace, in the air. It was cut to stand in the middle of a lake, and it doesn't seem to mind. Beyond the edge is ${s}.`,
};
const SMALL = ["From the foot of the steps you can see the gold one's eye. It's as big as a drum, and it has seen you.", "Cranes are going round the hall below the eaves, close enough that you can hear their wings creak.", "Water's still finding its way out of the terrace somewhere underneath, and falling, and never seeming to arrive.", "Through the soles of your feet, if you keep still, there's a slow beat: the two of them swimming."];
const DARK = ["From the foot of the steps you can see the gold one's eye. It's as big as a drum, and there are lamps in it, very small.", "There's snow on the roof. It hasn't slipped at all, all this way.", "When nobody's speaking there's only the wood, settling, and the flames in the lamps, which all lean the same way and then all stand up again."];
/** A place on the hall as it is while it's up: {whole, small, night}, as telling.js's land gives it; or null. */
export function land(id, t, plain) { const p = ABOARD.has(id) && phase(t); if (!p) return null; if (plain) return { whole: `You're at ${place(id).name}, up in the air with the hall, and its floor's steady under you.`, small: [], night: "" }; const XS = flightAt(t).id === "turn" ? DARK : SMALL, n = clock(t).year % XS.length; return { whole: FROM[id](SEES[p]), small: XS.map((_, i) => XS[(i + n) % XS.length]), night: "" }; }
// The carp leave off for the bell, and for the song. In the air or on the shore, it's the same.
const hushed = t => { const f = flightAt(t); return f?.id !== "turn" || t < f.still - 4000 ? "" : t < f.turns - SONGS.century.before * 1000 ? `The great bell, once in every six seconds, and nothing at all in between.` : t < f.turns + (SONGS.century.sung[1] - SONGS.century.before) * 1000 ? "Somebody's singing, and then a good many people are: once in a hundred years, spring; a thousand lamps shine on old friends." : ""; };
/** What's to be heard while it's up, for whoever can't. */
export const hearing = (at, t) => (hushed(t) ? hushed(t) : ABOARD.has(at) ? (phase(t) === "face" ? "It's so quiet up here that you can hear the sleeper breathe." : `Under the floor the two carp are singing to each other: the gold one, very low, and then the red one, answering before it's done.${flightAt(t).lifts + 45_000 > t ? " Water's pouring off the rim all round." : ""}`) : "Somewhere overhead there are two voices, so low that you feel them more than hear them. It's the carp.");
/** For a ceremony's own words, after where it is: that it was up there. */
export function over(name, t) { const p = phase(t), q = p && PLACES.find(x => x.name === name); return q && ABOARD.has(q.id) ? { rising: ", with the hall going up off the lake", face: ", up in the air, before the sleeper's open eyes", home: ", up in the air among the mountains", sinking: ", with the hall coming down to the lake", leaving: ", with the hall going up off the lake into the dark", passing: ", in the lamplight, going by the sleeper", climbing: ", up in the air among the mountains", still: ", high over the clouds, at the turn of the century", descending: ", with the hall coming down to the lake" }[p] : ""; }
/** A bow or a wave up there, while they're awake for it: what comes of it, or null. */
export const asleep = t => flightAt(t)?.id === "turn";
export function greeted(g, act, t) { const f = flightAt(t);
  if (asleep(t)) return !aloft(g, t) || t < f.face - 6000 || t > f.leaves + 4000 ? null : act === "bow" ? "You bow to the sleeper as they go by. They know nothing about it. The light goes over their face, and they smile at something else altogether, a long way in." : "You wave, and nobody in the whole of that mountain notices. It's a good deep sleep. You find you've done it very quietly."; if (!aloft(g, t) || t < f.face || t > f.leaves - 9000) return null; return act === "bow" ? "You bow to the sleeper, from as near as anybody ever gets to do it standing up. Their eyes find you. The lids come all the way down and all the way up again, once, and so does a good part of the mountain." : "You wave to the sleeper. Nothing happens for so long that you begin to feel foolish; and then one corner of the moustache lifts."; }
// What can be done without leaving the hall, by the first thing in what's sent. A list of what leads off it would want everything new put on it.
const HERE = new Set(["wait", "say", "tell", "yes", "no", "moment", "ask", "sleeve", "join", "wish", "act", "look", "touch", "pull", "tie", "write", "answer", "sew", "verse", "photo", "letgo"]), OFF = { ask: /^(walk|fly|round|row|swim|dive|ride|meet)/, act: /^(fly|hang|swim|dive|ride|drink)/, touch: /^(doors|lamps)$/ };
/** Whether what's offered keeps whoever does it on the hall. at: the place a `go` goes to. */
export const staysOn = (send, at) => { const [k, v] = Object.entries(send)[0]; return "go" in send ? ABOARD.has(at) : HERE.has(k) && !OFF[k]?.test(v); };
/** What comes next up there, for whoever would sooner be told than keep looking: {what, at, day}, or null. */
export function next(g, t) {
  // By day, from two minutes before it lifts till the sleeper's eyes are shut.
  const d = flightAt(t) ?? nextFlight(t); if (d?.id === "summer" && !tender(g, t) && t > d.lifts - 2 * YEAR && ABOARD.has(g.place) && (t < d.lifts || aloft(g, t))) { const n = [["the hall flies", d.lifts + 500], ["the hall stops before the sleeper, and they open their eyes", d.face + 1500], ["they've shut their eyes again", d.leaves + 5000]].find(x => x[1] > t + 1000); return n ? { what: n[0], at: n[1], day: true } : null; }
  const f = flightAt(t); if (f?.id !== "turn" || !aloft(g, t) || tender(g, t)) return null;
  return [["the hall comes to the sleeper's face", f.face + 5500], ["it's as high as it goes, and the great bell begins", f.still + 400], ["the century turns", f.turns], ["it's down again, at sunrise", f.lands + 500]].map(([what, at]) => ({ what, at })).find(x => x.at > t + 3000) ?? null;
}
/** Whether the stars are standing still, as they do while it's at its highest by night. */
export const starsStand = t => { const f = flightAt(t); return f?.id === "turn" && t > f.still && t < f.turns + 40_000; };
/** What there is of it to see from below, or to wait for, in a sentence; "" when there's nothing. */
export function line(g, t) {
  if (!RISING) return ""; const on = aloft(g, t), f = flightAt(t), p = phase(t); if (on && tender(g, t)) return `(${back(f, t)}. go=willows, or anywhere else down there, takes you down sooner.)`; if (p && on && f.id === "turn") return `${t < f.turns ? `The hall's up to see the century out. It turns in ${tell.lasting(f.turns - t)}: the great bell strikes ten, and whatever paper lanterns are tied at the rim go up.` : "The century has turned, and the hall's going home, into the morning."} (${DOWN}. It's back on the lake in ${tell.lasting(f.lands - t)}.)`; if (p) return on ? `(${DOWN}. It's back on the lake in ${tell.lasting(f.lands - t)}.)` : `The hall's up in the air on two great carp${p === "face" ? ", before the sleeper, whose eyes are open" : p === "still" ? ", as high as it goes" : ""}, and there's only water where it stood. It'll be down in ${tell.lasting(f.lands - t)}. (${UP}.)`;
  const n = nextFlight(t); return n && n.lifts - t < 25 * YEAR ? `The hall flies ${SEASON(n)}, in ${tell.lasting(n.lifts - t)}: the terrace, the hall, and whoever's on them.` : "";
}
