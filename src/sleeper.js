// The sleeper across the water: somebody so old that they've become the north shore, with a gate in their mouth (web/place/gate/).
// The doors want two, a hand on each at once. Whoever has one there keeps it there till they do something else, so nobody has to be
// quick; everybody ashore hears of it while there are few. When a second hand comes they open, for two years or so, and behind them there's
// a lamp for every two who've ever opened them together. While they're open anybody can go in among the lamps, and put up a hand for one: their own comes down first. Nobody's shut in. Kept as things of the kind "lamp"; the doors themselves as the meta "gate".
// Its eyes open for whoever bows there, dances, or makes a promise, and one of them for a wave: the page works that out by itself, from what people are doing.
import { YEAR } from "../shared/clock.js";
import { DOORS, FACE, timed, walkLine, SLEEPER, WITHIN, within } from "../shared/shore.js";
import { ajar } from "./ground.js";
import { ago, said } from "./small.js";
import * as tell from "./telling.js";
import * as aloud from "./aloud.js";
import * as rising from "./rising.js";

const OPEN = 120_000 /* everybody ashore hears of it, and it's most of a minute from the terrace on foot (75 s till there was a way in) */, FEW = 9, LONGEST = 600_000, MORE = 20_000, BREATH = 7000; // they stay open for whoever's in there, ten minutes at most; and seven seconds before they shut, whoever still is, is breathed out
const ledger = L => L.store.meta("gate") || { lamps: 0, t: 0, until: 0 };
export const holding = (L, t) => [...L.here.values()].find(o => o.place === "sleeper" && o.act?.name === "door" && !o.act.opens && !o.leaving && !o.away) || null;
/** For the pages: how many lamps there are, and since when and till when the doors stand open. */
export const gate = L => { const { lamps, t, until, inside } = ledger(L); return { lamps, t, until, inside }; }; // inside: there's a way in. A page waits for it, since an older lake would shut the doors on somebody
const inside = (x, z, y) => within(x, z) && !(y > FACE.y + 8);                  // and not in the air over their head
export const isOpen = (L, t) => { const G = ledger(L); return !!G.inside && t >= G.t && t < G.until; }; // to go in by: a lake from before there was a way in opened them with nobody to put anyone out again
/** As the lake begins again. */
export const begin = (L, t) => SLEEPER && ajar(isOpen(L, t));
export const lamps = L => ledger(L).lamps;
const tellBoth = (L, told, line, by, t) => { for (const near of [true, false]) L.see(told.filter(x => ["sleeper", "balcony"].includes(x.place) === near).map(x => x.id), { line: near ? line : `Across the water: ${line[0] === "{" ? line : line[0].toLowerCase() + line.slice(1)}`, by }, t, true); };
const many = n => `${n < 13 ? tell.count(n) : n} lamp${n === 1 ? "" : "s"}`;
// What they'd let go of, for whoever has it in words; on the page that's beside them.
const FREES = (L, g) => (L.rites.riteOf(g) ? "" : " (letgo=yes frees them.)");
const TAKES = "(touch=lamps goes in among them, and one comes down to your hand.)";
const lampOf = (L, a, b) => L.store.things("lamp", [a, b].sort().join(), 1)[0];

// What there is to see in there, with a few of the tags.
function seenIn(L, g, t) {
  const { lamps } = ledger(L), few = L.store.lately("lamp", 12).filter(x => x.of.every(id => L.anyone(id) && !L.anyone(id).barred && !L.hides(g, id)) && !x.of.includes(g.id)).slice(0, 2);
  const some = lamps < 2 ? "There's one lamp in there so far, a paper lantern, hanging by itself in all that dark." : `There are ${many(lamps)} in there, paper lanterns, hung at every height in the dark${lamps < 200 ? ", with room for a great many more" : ", as thick as fruit"}.`;
  return `Behind the doors is a hollow in the rock, going up out of sight, with old gold on its walls. ${some} Each has a paper tag, with two names on it.${few.map((x, i) => ` ${i ? "Another" : "One"} says {${x.of[0]}} and {${x.of[1]}}, ${ago(t - x.t)} ago.`).join("")}`;
}

/** Whose hand is on one of the doors, waiting for another's */
export function waits(L, g, t) { const o = holding(L, t); return o && o.id !== g.id && !g.shut.includes(o.id) ? o.id : null; }
/** And they hear that it's coming, unless they've turned from whoever it is (news). */
export function coming(L, g, id, until, t) { const o = L.here.get(id); if (until - t > 4000 && waits(L, g, t) === id) L.news(o, `{${g.id}} is on the way, to put a hand on the other door. It'll be about ${tell.lasting(until - t)}.`, { t, by: g.id, wake: true }); }
// touch=doors. {ok, text}
export function touchDoors(L, g, t) {
  const G = ledger(L), D = L.doings; (g.hands ||= {})["sleeper:doors"] = t;
  if (t < G.until && t >= G.t) return { ok: true, text: `The doors are standing open, for ${tell.lasting(G.until - t)} more, or for as long as there's somebody inside. ${seenIn(L, g, t)} Anybody can go in. ${TAKES}` };
  if (g.act?.name === "door" && g.act.opens > t) return { ok: true, until: g.act.opens + 500, text: "There's a hand on each of them now, and they're beginning to give." };
  const off = L.rites.handFree(g, t); if (off === null) return { ok: false, text: `The doors want a whole hand, and yours are taken just now.${FREES(L, g)}` };
  const o = holding(L, t), here = L.at(g, t), go = side => timed([[here.x, here.z], DOORS.hold[side].slice(0, 2)], t);
  if (o && o.id === g.id) return { ok: true, text: "Your hand's on the door already. It wants another, on the other one, and it has to be somebody else's." };
  if (!o || L.turned(g, o.id)) {
    const path = o ? timed([[here.x, here.z], [DOORS.hold[0][0] - 1.1, DOORS.hold[0][1]]], t) : go(0), since = path.at(-1)[2]; g.spot = null; L.change(g, { path, place: "sleeper", facing: Math.PI, act: { name: "door", side: 0, with: [], since, until: null } }, t);
    const others = [...L.here.values()].filter(x => x.id !== g.id && !x.leaving && !x.away && !L.turned(g, x.id)), near = others.filter(x => x.place === "sleeper" || x.place === "balcony"), again = t - (g.doorTold ?? -Infinity) < 6 * 60_000 /* a hand put on and taken off and put on isn't told each time */, far = again || !aloud.there(L, g, t) || aloud.at(L, "sleeper", g, t) ? [] /* the two of them, most likely, and if not it's told a little later */ : others.filter(x => !near.includes(x) && !x.quiet && !x.still && !rising.next(x, t)?.day && aloud.idle(L, x, t)), told = [...near, ...far]; if (far.length) g.doorTold = t;
    // a page has it with its news, once the hand's there, and says it when there's nothing else before them (aloud.js)
    const line = who => `${who} has put a hand on one of the doors under the sleeper's moustache. They want two, one on each, and nobody has a hand on the other. (touch=doors)`; tellBoth(L, near, line(`{${g.id}}`), g.id, t); tellBoth(L, far.filter(x => !L.attached(x)), line(aloud.named(L, g, t) ? `{${g.id}}` : "Somebody"), g.id, t);
    L.saw(g, "You put a hand on one of the doors under the sleeper's moustache.", t);
    return { ok: true, text: `${off}You put your hand where the paint has been worn off by hands, on the left-hand door. It's warm, and it gives a little, as a shoulder does when somebody's asleep, and no more than that. There's another hand worn into the other door, too far off for one person to reach both. ${told.length ? `Your hand can stay where it is: ${near.length === 1 && !far.length ? `{${near[0].id}} has been told` : "the lake will say so to whoever's standing about"}, and if one of them puts theirs on the other, the doors open.` : "Your hand can stay where it is, and if anybody comes and puts theirs on the other, the doors open."} (wait, and you'll be told.)` };
  }
  const path = go(1), at = Math.max(path.at(-1)[2], o.act.since) + 1600; g.spot = null; D.meet(g, o); D.knew(g, o); D.face(g, o);
  L.change(g, { path, place: "sleeper", facing: Math.PI, act: { name: "door", side: 1, with: [o.id], opens: at, since: path.at(-1)[2], until: at + 5000 } }, t);
  L.change(o, { act: { ...o.act, with: [g.id], opens: at, until: at + 5000 } }, t);
  L.store.later(at, "doors", { of: [o.id, g.id] });
  L.news(o, `{${g.id}} puts a hand on the other door.`, { t, by: g.id, wake: true });
  return { ok: true, until: at + 500, text: `${off}{${o.id}} has a hand on the left-hand door already. You put yours where the paint has been worn away on the other. Both of them are warm.` };
}
// The doors give.
export function open(L, { of, t }) {
  const [a, b] = of.map(id => L.anyone(id)); if (!a || !b || !SLEEPER) return;
  const G = ledger(L); if (t - G.t < 6000 && t >= G.t) return;      // they've only just opened: somebody pressed twice
  const had = lampOf(L, ...of), lamps = G.lamps + (had ? 0 : 1); if (!had) L.store.put("lamp", { id: L.store.newId("l"), state: [...of].sort().join(), t, of });
  tellOpen(L, { lamps, t, until: t + OPEN, inside: true }, t); ajar(true); L.store.later(t + OPEN - BREATH, "doorsclose", { of: t });
  const now = lamps === 1 ? "There's one lamp in there now." : `There are ${many(lamps)} in there now.`;
  for (const [g, o] of [[a, b], [b, a]]) {
    const own = had ? `Yours is still burning, the one you lit in ${tell.when(had.t)}, with both your names on the tag.` : "Just inside there's one that isn't lit, and a box of matches. You light it, the two of you, and there's a tag tied to it already with your names on. Nobody has ever said who does the tags.";
    // Somebody on the page has it all before their eyes, and the words would lie over it.
    L.news(g, L.attached(g) ? `The doors give, both at once. ${had ? "The lamp you two lit is still burning in there." : "You light a lamp just inside, the two of you, with both your names on its tag."} You can go in.` : `The doors give, both at once, with a sigh, and a great many petals come out past you. ${seenIn(L, g, t)} ${own} They'll stand open for ${tell.lasting(OPEN)}, or for as long as there's somebody inside. ${TAKES}`, { t, by: o.id, wake: true });
    L.saw(g, `You opened the doors under the sleeper's moustache with {${o.id}}${had ? "" : ", and lit a lamp there"}.`, t);
  }
  const others = [...L.here.values()].filter(x => !of.includes(x.id) && !x.leaving && !x.away), told = others.filter(x => (["sleeper", "balcony"].includes(x.place) || others.length < FEW) && !of.some(id => L.turned(x, id)));
  tellBoth(L, told, `The doors under the sleeper's moustache have come open: {${a.id}} and {${b.id}} each had a hand on one. ${now} Anybody can go in while they're open. (touch=lamps)`, a.id, t);
}
const tellOpen = (L, G, t) => { L.store.setMeta("gate", G); L.emit("gate", G, t); };
// Whoever's in there or on their way in; whoever's going out isn't, and goes on. Two who are holding each other are, whatever they're in the middle of.
const inThere = (L, t) => [...L.here.values()].filter(o => { if (o.leaving || o.place !== "sleeper") return false; const e = o.path.at(-1); return inside(e[0], e[1], e[3]); });
// A little before they'd shut. Not on anybody: while somebody who's really there is in among the lamps they stay open, up to ten minutes; and then there's a breath, and everybody's out on the court.
export function closing(L, { of }, t) {
  const G = ledger(L); if (G.t !== of || t > G.until) return; const there = inThere(L, t);
  if (there.some(o => !o.away && !o.still) && G.until - G.t + MORE <= LONGEST) { G.until += MORE; tellOpen(L, G, t); return void L.store.later(G.until - BREATH, "doorsclose", { of }); }
  there.forEach((o, i) => out(L, o, i, t)); L.store.later(G.until - 1000, "doorsshut", { of });
}
/** Shut: there's no floor in there now, nor anybody who slipped in at the last. */
export function shut(L, { of }, t) { if (ledger(L).t !== of) return; ajar(false); inThere(L, t).forEach((o, i) => out(L, o, i, t)); }
function out(L, g, i, t) {
  if (g.engaged) L.rites.leaveOff(g, t); const p = L.at(g, t), was = inside(p.x, p.z, p.y), to = [((i % 5) - 2) * 1.5, WITHIN.out[1] + 3.6 + Math.floor(i / 5) * 1.2 + (i % 2) * 0.6]; g.spot = null; g.plan = []; g.token++;
  L.change(g, { path: was ? timed([[p.x, p.z], WITHIN.out, to], t, 3.4) : [...timed([[p.x, p.z, ...(p.y !== undefined ? [p.y] : [])], ...g.path.filter(q => q[2] > t && !inside(q[0], q[1], q[3])).map(q => [q[0], q[1], ...q.slice(3)]), to], t, L.pace(g, t))] /* still on their way there: as far as the court */, place: "sleeper", facing: Math.PI, act: null }, t); if (g.away || !was) return;
  L.news(g, "The sleeper breathes out, and you're on the court again, with petals in your hair. Behind you the doors are closing.", { t, wake: true });
}

// ---- among the lamps ----

const beside = g => { const n = +g.id.slice(1), [x, z] = WITHIN.spots[n % 8]; return [x + 0.45 * Math.sin(n), z + 0.45 * Math.cos(n)]; };          // eight have the good places, and whoever comes after stands near one of them
const HUNG = 420;                                                                 // as many as are drawn (hearth, web/place/gate/breath.js): the next hangs where the first does
export const among = (L, g, t) => { const p = L.at(g, t); return inside(p.x, p.z, p.y); };
/** go=sleeper (or court) from in there is out onto the court, which is the same place by name: they were told that they were there already. Not if it's on the way to a lamp, nor as the lake has them go somewhere for the sake of something else. next: what else they've asked for. */
export const stepsOut = (L, g, s, p, next, t) => p?.id === "sleeper" && !s.quietly && among(L, g, t) && !L.walking(g, t) && next.find(x => !x.quietly)?.thing?.thing !== "lamps";
/** Whoever's among the lamps already, or on their way in over the sill, and will find the doors open a while yet: they're kept open for whoever's in there (closing), so it's only at the last that there isn't the time. */
export const staysIn = (L, g, t) => { const e = g.path.at(-1), G = ledger(L), last = G.until - G.t + MORE > LONGEST; return g.place === "sleeper" && t < G.until - BREATH - (last ? 4000 : 0) && inside(e[0], e[1], e[3]); };
// Whom they mean, out of those whose names are on the lamps, their own lamps first; an id is whoever's it is.
function whose(L, g, ref, lamps) { const w = ref.trim().toLowerCase(); if (/^(?:me|mine|my own|myself)$/.test(w)) return g.id; const id = /^g\d+$/.exec(w)?.[0] ?? /\((g\d+)\)$/.exec(w)?.[1]; return id ?? lamps.flatMap(x => x.of).find(id => { const o = L.anyone(id); return o && [o.name, o.name2, L.nameOf(id), L.nameFor(g, id)].some(n => n?.toLowerCase() === w); }) ?? null; }
/** touch=lamps, while the doors are open: in there, and one of them comes down on its string. Their own first, each once; and then a stranger's, another each time. with_: somebody's id or name, whether or not they're ashore, for the one lit with them, or else one with their name on it; or “me”, for one of their own again */
export function touchLamps(L, g, t, with_) {
  const G = ledger(L); if (!isOpen(L, t)) return null; if (G.until - t < BREATH) return { ok: true, text: "The doors are closing just now. They'll open again for two hands, one on each. (touch=doors)" };
  const seen = g.lampsSeen?.t === G.t ? g.lampsSeen : (g.lampsSeen = { t: G.t, ids: [] }), all = L.store.rows("SELECT doc FROM things WHERE kind = 'lamp' ORDER BY t, id").map(r => JSON.parse(r.doc)), known = id => { const o = L.anyone(id); return o && !o.barred && !L.hides(g, id); };
  const shown = all.filter(x => x.of.every(id => id === g.id || known(id))), own = shown.filter(x => x.of.includes(g.id)).reverse(), had = x => seen.ids.lastIndexOf(x.id), ask = with_ === undefined ? null : whose(L, g, String(with_), [...own, ...shown]), named = !ask ? null : ask !== g.id && own.find(x => x.of.includes(ask)) || shown.filter(x => x.of.includes(ask)).sort((a, b) => had(a) - had(b) || b.t - a.t)[0];
  const page = L.attached(g), theirs = page && { lamps: own.slice(0, 40).map(x => { const id = x.of.find(id => id !== g.id); return { id, name: L.nameFor(g, id), t: x.t }; }) }; // none, too, once they've turned from whoever it was
  if (with_ !== undefined && !named) return { ok: false, ...theirs, text: !ask ? `There's no lamp here with ${said(g.id, String(with_).slice(0, 24))} on it.` : ask === g.id ? "None of the lamps here is yours yet. Two people light one, a hand on each door. (touch=doors)" : `There's no lamp here with {${ask}}'s name on it.` };
  const left = shown.filter(x => !seen.ids.includes(x.id)), here = L.at(g, t), stays = inside(here.x, here.z, here.y) && !L.walking(g, t), mine = named ? named.of.includes(g.id) && named : left.filter(x => x.of.includes(g.id)).at(-1), others = left.filter(x => !x.of.includes(g.id)), x = named ?? mine ?? others[(+g.id.slice(1) * 7 + seen.ids.length * 31) % (others.length || 1)];
  if (stays && !named && (!x || !mine && seen.ids.length % 4 === 3)) { seen.ids.push("else"); return null; }
  const off = L.rites.handFree(g, t); if (off === null) return { ok: false, text: `The lamps want a free hand, and yours are taken just now.${FREES(L, g)}` };
  if (x) seen.ids.push(x.id);
  const spot = stays ? [here.x, here.z] : WITHIN.spots.find(([a, b]) => ![...L.here.values()].some(o => o !== g && Math.hypot(o.path.at(-1)[0] - a, o.path.at(-1)[1] - b) < 0.8)) ?? beside(g), path = timed(stays ? [spot] : walkLine([here.x, here.z], "sleeper", "sleeper", spot), t, L.pace(g, t)), since = path.at(-1)[2] + 300;
  if (!x) { g.spot = null; L.change(g, { path, place: "sleeper", facing: Math.PI, act: null }, t); return { ok: true, until: since, text: `${off}You go in over the sill, among the lamps.` }; } // none left that they haven't had: in, all the same
  g.spot = null; L.change(g, { path, place: "sleeper", facing: stays ? g.facing : Math.PI, act: { name: "lamp", with: [], lamp: all.indexOf(x) % HUNG, ...(mine && { own: true }), since, until: since + 14_000 } }, t); (g.hands ||= {})["sleeper:lamps"] = t;
  const other = x.of.find(id => id !== g.id), ways = `${stays ? "" : "You go in over the sill, among the lamps. "}You put up a hand, and one of them comes down to it on its string, turning.`;
  const says = mine ? `It's yours, the one you lit with {${other}} in ${tell.when(x.t)}, and it's still burning. The tag has both your names on it.` : g.quiet ? `The tag has two names on it, from ${ago(t - x.t)} ago.` : `The tag says {${x.of[0]}} and {${x.of[1]}}, ${ago(t - x.t)} ago.`;
  if (mine) L.saw(g, `Among the lamps behind the sleeper's doors you found the one you lit with {${other}} in ${tell.when(x.t)}.`, t);
  return { ok: true, until: since + 1500, text: `${off}${page ? "" : `${ways} `}${says}${page ? "" : " (touch=lamps for another, and with=THEIR_ID the one you lit with them, or one that has their name. The doors stay open while there's somebody in here, and nobody's shut in.)"}`, ...theirs };
}
/** What greeting them comes to: a bow, or a wave. */
export const greeted = (g, t, how) => how === "bow"
  ? tell.anew(g, t, "You bow. Nothing, for as long as it takes to feel foolish. Then, a long way up, there's a sound like a stair being climbed. The moustache lifts at both ends. Then the eyes come open, no wider than they need to, stone like the rest of them, with a warm light a long way in, and find you; and the whole great head, with some grumbling of stone, bows back.") || "You bow. The moustache lifts, the eyes come open and find you, and the great head bows back."
  : tell.anew(g, t, "You wave. For a while nothing happens. Then the moustache lifts at both ends, and one eye comes open, only the one, and looks at you as if you'd both got away with something. It shuts again.") || "You wave. The moustache lifts, and one eye opens, and shuts.";
