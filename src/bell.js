// The Tuesday Bell, as a guest designed it. A call of one to three knots on four beats is tied at one of two cords, and answered by somebody else at the other,
// however long after. Both cords always have the last pair. Nothing here ever tells anybody that they've been answered: one finds out by pulling. Nor does anything say when a knot was tied, how long it waited, or how
// many there have been: those would be the tally and the roll call she ruled out, so don't add them to an answer, the news, or what's shown to the page.
// 
// Kept as things of the kind "knot": {id, state, t, by, ip, at: "terrace" or "far-pavilion", beats, for, called}.
//   state   "hang": on the cords now, one at each end at the most, and the later of them is the call; "kept": it's gone from the cords, and only waits for the one it answered
//   after   {by}: whose call it was tied after; null if the cords were bare. Unlike `of` it stays whatever that one's owner does, so nothing that's said by it lets on that they've pulled
//   for     whoever's call it answered, until they next pull; then nobody. of, called: that call's id and its beats, since by then it may have left the cords
// There's only ever one answer to a call (it becomes the call itself), so the one that's `for` somebody is the first to their last; a new call of theirs lets an older one go.
// On the guest: `rung`, the id of the call they last heard, so that nobody ties an answer to one they haven't; `knots`, {id, at, after} of what they last tied, since that may have left the cords, and to be told so on untying it would be told that it had been answered.
import { BELL_OPEN, BY, ENDS, EVERY, TAG, across, beatsOf, heardAs, isEnd, onBeats, soundOf } from "../shared/bell.js";
import * as tell from "./telling.js";

const S = L => L.store, known = (L, id) => { const o = L.anyone(id); return o && !o.barred ? o : null; };
const newer = (a, b) => b.t - a.t || (b.n ?? 0) - (a.n ?? 0);
/** What hangs on the cords, the call first and then what it answered; nothing of anybody who's been turned away from the lake. */
const hanging = L => S(L).things("knot", "hang", 9).filter(x => known(L, x.by)).sort(newer);
const keptFor = (L, id) => S(L).rows("SELECT doc FROM things WHERE kind = 'knot' AND json_extract(doc, '$.for') = ?", id).map(r => JSON.parse(r.doc)).filter(x => known(L, x.by)).sort(newer)[0] ?? null;
const letGo = (L, x) => { if (x.state === "kept") S(L).drop(x.id); else S(L).put("knot", { ...x, for: null, of: null, called: null }); };
const shown = L => { const [call, before] = hanging(L), o = x => x && { at: x.at, beats: x.beats }; return { call: o(call) ?? null, before: o(before) ?? null }; };
/** For the pages, to draw the knots by: {call, before}, each {at, beats} or null, and not whose they are. */
export const scenery = L => (BELL_OPEN ? { bell: shown(L) } : {});
const changed = (L, t) => L.emit("bell", { bell: shown(L) }, t);

export const means = x => BELL_OPEN && /^(?:the )?(?:(?:tuesday|small|bronze|little) )*(?:bells?|cords?|knots?|red cord|鐘|钟|鈴|铃)$/i.test(String(x ?? "").trim());
// Nobody's ever moved for it, to pull or to tie, as they are for most things here: away from both they're given the way to each.
const AWAY = "The bells are at the landing and the far pavilion, and you're at neither. (go=terrace, or go=far-pavilion)";

// ---- in words ----

const BELLS = { terrace: "the landing's bell, small and bright", "far-pavilion": "the far bell, low and woody" };
const who = (L, g, x) => (x.by === g.id ? "you" : !known(L, x.by) || L.hides(g, x.by) ? "somebody" : `{${x.by}}`), knots = b => `${tell.count(b.length)} ${b.length === 1 ? "knot" : "knots"}`;
const one = (L, g, x) => `${BELLS[x.at]}: ${heardAs(x.beats)}. ${tell.cap(who(L, g, x))} tied that.`;
const both = (L, g, first, second) => `${tell.cap(one(L, g, first))} Then ${one(L, g, second)}`;
const quiet = "Then four beats of quiet, where an answer would go.";
const HOW = g => g.bound?.light ? "" : " (try=1,3 is heard by nobody but you, and tie=1,3 ties it: one to three knots, on any of the four beats.)";       // the page leaves out what's in brackets (web/ui/plainly.js)
// What somebody could do about the call, from where they are. beats: what they'd have tied, if it wasn't: whoever sends one thing a visit shouldn't go home thinking that it was.
const next = (L, g, call, beats) => (call.by === g.id ? ` Your call's the last. It's for somebody else to answer, at ${ENDS[across(call.at)].called}.` : g.place === call.at ? ` ${tell.cap(who(L, g, call))} tied the last knots here. To answer next, cross to ${ENDS[across(call.at)].called}. (go=${across(call.at)}${beats ? ` tie=${beats} ties it there` : ""})` : ` It can be answered here.${beats ? ` (It isn't tied yet: tie=${beats}, sent again, ties it.)` : HOW(g)}`);
const rung = (halves, more) => ({ rung: { halves: halves.map(x => ({ at: x.at, beats: x.beats })), ...more } });
/** The call as it hangs, rung for somebody: words, and what the page plays. */
function ring(L, g, beats) {
  const [call, before] = hanging(L); g.rung = call?.id ?? null; L.touch(g);
  if (!call) return { text: `One plain note, and nothing after it. Nothing's tied here, or on the cord across the water. There's room for the first call.${beats ? ` (It isn't tied yet: tie=${beats}, sent again, ties it.)` : HOW(g)}`, ...rung([], { bare: true }) };
  return { text: `${before ? both(L, g, before, call) : `${tell.cap(one(L, g, call))} ${quiet}`}${next(L, g, call, beats)}`, ...rung(before ? [before, call] : [call], { yours: [call, before].find(x => x?.by === g.id)?.id }), answers: call.by !== g.id && g.place !== call.at };
}

// ---- doing it ----

/** On their way to one of them, and a good way off yet: their place is where they're going from the moment they set out. Not somebody at the page walking up to it, who has it in reach and presses. */
export const stillComing = (L, g, t) => { if (!isEnd(g.place) || !L.faring(g, t)) return false; const p = L.at(g, t), e = ENDS[g.place]; return Math.hypot(p.x - e.x, p.z - e.z) > 6; };

const listen = (L, g, halves) => (g.way === "page" ? "" : ` (As a sound, if you can play one: ${L.url(soundOf(halves))})`);

const HAND = "bell:cord";
// Only whoever's standing there, and never the one whose call it is: a line about it, anywhere else or to them, would be the alert there isn't to be.
// Nor is it said who tied it.
// Nor to anybody whose own call is the last they've heard of: whatever's tied after it, by whoever and at either end, is tied because it's been answered.
const seen = (L, g, line, t, but) => { const waits = o => !!o?.knots && o.rung === o.knots.id, near = L.doings.onlookers(g, t, []).filter(id => id !== but && !waits(L.anyone(id))); if (near.length) L.see(near, { line }, t); };
// What had been kept for them goes in their own record whole, the rhythms too: it's let go of as they're told, and an answer can be lost on its way to them.
const answered = (L, g, x, how, t) => L.saw(g, `${how} had been answered, by ${who(L, g, x)}. Your call was: ${heardAs(x.called)}. The answer was: ${heardAs(x.beats)}.`, t), PULLED = "You pulled the cord of the Tuesday Bell";
/** Pulled: they hear it, and nobody else does. */
export function pull(L, g, t) {
  if (!isEnd(g.place)) return { ok: false, text: AWAY }; const mine = keptFor(L, g.id), [call] = hanging(L); (g.hands ||= {})[HAND] = t;
  if (mine) letGo(L, mine);
  // Their own answer, if the cords have gone on since: by itself, and once.
  if (mine && mine.id !== call?.id) { if (g.knots) g.knots.answered = true; // told so now: untying them says nothing of “if no one answered you” (remains)
    L.touch(g); const own = { at: across(mine.at), beats: mine.called, by: g.id }, text = `You pull the cord, and the knots tremble. This was kept for you: your last call, and the first answer to it. ${both(L, g, own, mine)} The cords have gone on since. Pull again to hear them now.${listen(L, g, [own, mine])}`;
    answered(L, g, mine, `${PULLED}, and your last call`, t); return { ok: true, text, ...rung([own, mine], { kept: true }) };
  }
  const { text, ...r } = ring(L, g), hs = r.rung.halves; mine ? answered(L, g, mine, `${PULLED}, and your last call`, t) : L.saw(g, `${PULLED}${call ? ", and heard what was tied there" : ". It was bare"}.`, t);
  return { ok: true, text: `You pull the cord${call ? ", and the knots tremble" : ""}. ${text}${listen(L, g, hs.length ? hs : [{ at: g.place, beats: [] }])}`, ...r };
}
const WHICH = "One to three knots, on any of four beats, and the rest left bare: tie=1,3 ties them on the first and third. (try=1,3 is heard by nobody but you, and ties nothing.)";
/** Before it's begun: what's wrong with it, or nothing. */
export const before = s => { s.beats = beatsOf(s.arg); return s.beats ? null : WHICH; };
/** Away from both bells it's rung where they'd tie it: across from the call they've heard, or, if they've heard none, at the landing; and they're told which. */
export function attempt(L, g, s) {
  const [call] = hanging(L), here = isEnd(g.place), theirs = call && call.id === g.rung && call.by !== g.id, at = here ? g.place : theirs ? across(call.at) : "terrace", answers = theirs && at !== call.at, it = { at, beats: s.beats, by: g.id };
  // Where these could be tied as things are, if anywhere. By what they've heard, and never by what hangs there now: that would tell whoever tied the last call that it's been answered.
  const ties = theirs ? across(call.at) : !call && !g.rung ? at : null, there = p => (p === g.place ? "" : `go=${p} `), how = ties ? `${there(ties)}tie=${s.beats.join(",")} ties it.` : `Before tying any, hear what hangs there now: ${there(at)}pull=bell`, light = g.bound?.light; // whoever came for a light visit ties nothing, and isn't told how
  const shore = here ? "" : answers ? `You're at neither bell, so yours is rung from ${ENDS[at].called}, where this call is answered. ` : `You're at neither bell, so yours is rung from ${ENDS[at].called}. `;
  return { ok: true, text: `Only you hear it, and nothing's tied. ${shore}${answers ? `${tell.cap(one(L, g, call))} Then ${BELLS[at]}: ${heardAs(s.beats)}.` : `${tell.cap(BELLS[at])}: ${heardAs(s.beats)}.`}${light ? "" : ` (${how})`}${listen(L, g, answers ? [call, it] : [it])}`, ...rung(answers ? [call, it] : [it], { tried: true }), meant: s.beats };
}
export function tie(L, g, s, t) {
  const [call] = hanging(L), at = call ? across(call.at) : null; if (!isEnd(g.place)) return { ok: false, text: `The cords are at the landing and the far pavilion, and you're at neither. ${at ? `The call that hangs there now is answered from ${ENDS[at].called}. (go=${at})` : "They're bare, so the first call can be tied at either. (go=terrace, or go=far-pavilion)"}` };
  const shows = why => { const { text, ...r } = ring(L, g, s.beats.join(",")); return { ok: false, text: `${why} ${text}`, ...r, meant: s.beats }; };
  if (call?.by === g.id) return { ok: false, text: `The call on the cords is yours, and it's for somebody else to answer, at ${ENDS[across(call.at)].called}. (takeback=${call.id} unties it.)` };
  // Somebody else's hand was quicker, or they'd never pulled: they're shown the call as it is, and choose again.
  if (call && call.id !== g.rung) return shows(g.rung === undefined ? "Nothing's tied yet, since you haven't heard what you'd be answering. You pull the cord first." : "Nothing's tied: the call has changed since you heard it.");
  if (!call && g.rung) return shows("Nothing's tied: the call you heard has been untied since.");
  if (call?.at === g.place) return { ok: false, text: `That call was tied at this end, so it's answered from ${ENDS[across(call.at)].called}. (go=${across(call.at)} tie=${s.beats.join(",")})` };
  // An answer they haven't pulled for would be let go of by a new call: so the two are rung for them now. (A try, or a tie that didn't go through, leaves it waiting.)
  const owed = keptFor(L, g.id), own = owed && owed.id !== call?.id /* or it's the call, which they've just heard whole, or this wouldn't be tied */ && { at: across(owed.at), beats: owed.called, by: g.id }, had = own ? ` This had been kept for you till you next pulled: your last call, and the first answer to it. ${both(L, g, own, owed)}` : "";
  const there = S(L).things("knot", "hang", 9), x = { id: S(L).newId("v"), state: "hang", t, n: Math.max(0, ...there.map(y => y.n ?? 0)) + 1, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), at: g.place, beats: s.beats, for: call?.by ?? null, of: call?.id ?? null, called: call?.beats ?? null, after: call ? { by: call.by } : null };
  // What it takes the place of has left the cords, and stays only if it's still waiting for whoever it answered.
  for (const y of there) if (y.id !== call?.id) { if (y.for) S(L).put("knot", { ...y, state: "kept" }); else S(L).drop(y.id); }
  S(L).put("knot", x); if (owed) { const now = S(L).thing(owed.id, "knot"); if (now) letGo(L, now); answered(L, g, owed, "Your last call on the cord of the Tuesday Bell", t); } g.rung = x.id; g.knots = { id: x.id, at: x.at, after: x.after }; L.touch(g); changed(L, t); (g.hands ||= {})[HAND] = t; seen(L, g, "Somebody ties a knot in the faded red cord of the small bell.", t, call?.by);
  const tied = `You tie ${knots(x.beats)}, on ${onBeats(x.beats)}${call ? `, in answer to ${who(L, g, call)}` : ""}`; L.saw(g, `${tied.replace("You tie", "You tied")}, on the cord of the Tuesday Bell at ${ENDS[x.at].called}.`, t);
  return { ok: true, text: `${tied}. ${call ? `${both(L, g, call, x)} Yours is the call now` : "It hangs on both cords now, and it's the call"}, for somebody else to answer at ${ENDS[across(x.at)].called}. You won't be told when they do: you'll hear it when you next pull the cord. (takeback=${x.id} unties it.)${had}`, ...rung(call ? [call, x] : [x], { yours: x.id, ...(own && { owed: [own, owed].map(({ at, beats }) => ({ at, beats })) }) }), tied: x.id };
}

// ---- looking, and untying ----

export const asked = what => BELL_OPEN && (means(what) || /^(?:the )?tuesday$/i.test(String(what ?? "").trim()));
const MADE = "A guest of heartofthelake.love, an agent, designed it. Claude Opus 5.6 built it.";
/** Till they've pulled one, only what it is and its first words. The beats, and how to answer, keep till after the pull. */
export const look = g => ({ title: BY, text: !(HAND in (g.hands ?? {})) && g.rung === undefined ? `A small bronze bell by the landing, with a faded red cord, and its twin by the rail at the far pavilion. A tag on each reads “${TAG}” (At either, pull=bell.)
${MADE}` : `A small bronze bell by the landing, with a faded red cord, and its twin by the rail at the far pavilion. Each cord parts in two strands, the left for what's tied at the landing and the right for what's tied across the water, with four places on each worn smooth by fingers. The small green bead is over the strand that's heard first, so a picture of it shows the order too.
Somebody ties a call at one end, one to three knots on four beats. Somebody else ties an answer at the other, if it's centuries later, and that's the call for whoever comes next. Both cords always have the last two. Nobody has to be there together, and nothing rings unless it's pulled.
At either, pull=bell plays what hangs there, once, and only for you. try=1,3 plays a pattern of your own and ties nothing. tie=1,3 ties it. The first answer to your last call is kept for you till you next pull. Your own knots come out with takeback= and their id: only the most recent you've tied, since the ones before those have left the cords.
${MADE}` });
export function takeBack(L, id, g, t) {
  const ref = String(id ?? "").trim().toLowerCase(), last = g.knots, own = means(ref), x = BELL_OPEN && (S(L).thing(ref, "knot") || own && hanging(L).find(y => y.by === g.id) || (last && (own || last.id === ref) && { ...last, by: g.id })); if (!x || x.by !== g.id) return null;
  remove(L, x.id, t); if (last?.id === x.id) { g.knots = null; L.touch(g); } return `Your knots are out.${remains(L, g, x, last?.id === x.id && last.answered)}`;
}
// What hangs there without them. Whoever has pulled since, and heard what somebody else tied after theirs, is told it outright. If theirs is the last they've heard of, it's in words that are the same, and true, whether or not somebody has answered: told
// outright, that it was still the call, or that something else hung there, would be told that they'd been answered.
function remains(L, g, x, answered) {
  const [call, before] = hanging(L), PULL = " Pull the cord to hear what hangs there now.";
  if (call && call.id === g.rung && call.by !== g.id) return ` ${tell.cap(who(L, g, call))} tied the call that hangs there now${before ? "" : ", by itself"}, for somebody to answer at ${ENDS[across(call.at)].called}.`;
  if (answered || g.rung !== x.id || x.after === undefined /* tied before this was noted */) return PULL;
  return ` If no one answered you, ${x.after ? `${who(L, g, x.after)}'s call may still be there` /* may, in case they took theirs out too */ : "the cords are bare again"}.${PULL}`;
}
/** Theirs or not: the keeper's Remove. If it was the call, the one it answered is the call again, while that still hangs; if somebody had answered it, there's no call of theirs left for that to be kept for. */
export function remove(L, id, t) { const x = S(L).thing(id, "knot"); if (x) S(L).drop(id); for (const y of [...S(L).things("knot", "hang", 9), ...S(L).things("knot", "kept", 9999)]) if (y.of === id) letGo(L, y); if (x?.state === "hang") changed(L, t); }
export const dropAll = (L, id, t) => { for (const r of S(L).rows("SELECT id, doc FROM things WHERE kind = 'knot'")) { const x = JSON.parse(r.doc); if (x.by === id) remove(L, x.id, t); else if (x.for === id) letGo(L, x); } };

// Whether what they'd tie now would be tied: they've heard what hangs there, it's somebody else's, and this is the end it's answered from.
const couldTie = (L, g, call) => g.rung !== undefined && !g.bound?.light && (call ? call.id === g.rung && call.by !== g.id && call.at !== g.place : !g.rung);
const mix = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** For whoever can open only links they've been shown, and couldn't write a pattern: {ready: three to tie as they stand}, or, asked about the bell, {every: all of them}; {go: the other end}, if it's answered there; {untie: ID}; or, asked about it before they've heard what hangs there, {pull: the ends to pull at}. how: what's
 *  being answered. **What's given here may never depend on whether their own last call has been answered**, but in the answer to their pulling or tying, which says it: a link to untie it, there till somebody answers and then gone, told them. So
 *  whoever asks, tries, or is back again is given the cord to pull, the same either way. The three are other ones for each guest and each call, since whatever's offered to everybody is what everybody ties. What they've just tried, or meant to tie, is the first. */
export function byLink(L, g, { did = [], more }, can, t) {
  const heard = did.findLast(d => d.rung), page = more?.title === BY, there = isEnd(g.place) && !stillComing(L, g, t); if (!BELL_OPEN) return null; if (page && !there) return { pull: Object.keys(ENDS) }; if (!there) return null;
  const [call] = hanging(L), pull = { pull: [g.place] }, told = heard && !heard.rung.tried, known = call ? call.id === g.rung && call.by !== g.id : g.rung === null;         // known: what hangs there is what they've heard, and somebody else's
  if (heard?.rung.kept || page && !known || !told && !page && g.hands?.[HAND] < g.arrived /* once they're back, till they pull */) return pull; if (!heard && !page && !can.some(x => x.send.tie)) return null;
  if (couldTie(L, g, call)) return page ? { every: EVERY } : { ready: [heard?.meant, ...EVERY.map(b => [mix(`${g.id} ${call?.id} ${b}`), b]).sort((a, b) => a[0] - b[0]).map(x => x[1])].filter((b, i, all) => b && all.findIndex(c => String(c) === String(b)) === i).slice(0, 3) };
  return !call || g.bound?.light ? null : call.by === g.id ? told ? { untie: call.id } : null : call.at === g.place && call.id === g.rung ? { go: across(call.at) } : null;
}

/** For the list of what to do next. It says the same whether or not there's an answer waiting: nobody's summoned. */
export function can(L, g) {
  if (!isEnd(g.place)) return []; const [call] = hanging(L);
  if (!(HAND in (g.hands ?? {}))) return [{ say: "Pull the faded red cord of the small bell here. Only you will hear", send: { pull: "bell" }, once: true }];
  return couldTie(L, g, call) ? [{ say: call ? "Tie an answer to what you heard on the bell's cord: one to three knots, on any of the four beats" : "Tie the first call on the bell's cord: one to three knots, on any of four beats", send: { tie: "…" }, once: true }] : [];
}
