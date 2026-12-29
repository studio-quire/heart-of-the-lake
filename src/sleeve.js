// A sleeve held out in the dance, and taken: then a ribbon joins the two of them while they dance.
// It's there so that somebody can go into the dance without a word and still have something pass between them and the two at their sides.
//   act.sleeve  {to, until}: held out. It comes back by itself, and whoever held it out can't tell a no from somebody dancing on.
//   act.toward  an id: they've stepped in to hold one out to them, and haven't come to their place yet. Nobody's put between the two (apart, shared/dance.js)
//   act.tied    [ids]: whom the ribbon goes to, two at the most, one to each side. act.knots {id: t}: since when, for how it's drawn
//   act.gave    {to, t}: whose hand the last one they held out is in, and when it was held out: their arm's out already, and stays so
//   act.pull    {to, t}: a pull they've given it, which runs along to the other
// It mustn't become a way to pester: one at a time, never twice in a row to the same one, and three that nobody took is enough for a while.
// And whoever has once pressed Dance on, or let two go back that they were shown, is shown no more of them in that dance (g.unasked: the dance it was) unless they hold out one of their own, while those who hold one out see it out as ever.
import { YEAR } from "../shared/clock.js";
import { besideIn, floorOf } from "../shared/dance.js";
import * as crane from "./crane.js"; import { near as dances } from "./dancing.js";
import { yes } from "./small.js";
import * as tell from "./telling.js";

const STAYS = 2 * YEAR, LATELY = 10 * YEAR, ENOUGH = 3, OFFERED = 1.5 * YEAR, PULLS = 1200, STILL = 10; // STILL: years since they've stirred, after which nobody new is sent to them
const on = (g, t) => g.act?.ring !== undefined && (!g.act.until || g.act.until > t), some = xs => tell.list(xs.map(o => `{${o.id}}`));
/** How often each thing comes to pass here, by the day: by how each of the two came ("page>words": from somebody at the page to an agent), and nothing of who. Whether more is offered, or taken, after something's changed can't be told otherwise: nobody's record says that they held one out.
A sleeve turned down isn't told from one that nobody saw, here either. */
export const tally = (L, what, t) => L.store.counted(`sleeve-${what}`, t, 1), from = g => (g.way === "page" ? "page" : "words"), between = (g, o) => `${from(g)}>${from(o)}`, SOON = [5, 15, 40];
/** Somebody has stepped into the dance: whether they've somebody at their side there whom they might hold one out to. */
export const stepsIn = (L, g, beside, t) => tally(L, `in ${from(g)}${beside.some(o => !o.away) ? " beside" : ""}`, t);
const declined = (g, o, t) => (g.noSleeve || []).some(x => x.id === o.id && x.t === o.act.sleeve.until);
const unasked = o => o.unasked !== undefined && o.unasked === o.act?.since;

/** The one or two at somebody's sides in the ring, the tame crane aside: it may have its place between two of them, and it makes way for a sleeve (below). The page has to reckon with it in the same way, or it offers somebody a sleeve to hold out that the lake then won't have. */
export function beside(L, g, t) { if (!on(g, t)) return []; return besideIn(L.doings.dancers(t, floorOf(g.act)).map(o => ({ id: o.id, act: o.act })), g.id).map(id => L.here.get(id)); }
/** Whose sleeves are out to them now. */
export const heldTo = (L, g, t) => (on(g, t) ? L.doings.dancers(t, floorOf(g.act)).filter(o => o.act.sleeve?.to === g.id && o.act.sleeve.until > t && !declined(g, o, t) && !g.shut.includes(o.id)) : []);
/** Whom they're still on their way to hold one out to: only while it's what they mean to do. */
const toward = g => (g.plan?.some(s => s.do === "sleeve") ? g.act?.toward : null);
/** Whom they've a sleeve out to, or are on their way to hold one out to. */
export const outTo = (L, g, t) => (!on(g, t) ? null : L.here.get(g.act.sleeve?.until > t ? g.untaken?.at(-1)?.id : toward(g)) ?? null);
const set = (L, g, fields, t) => { const act = { ...g.act, ...fields }; for (const k of ["sleeve", "toward"]) if (!act[k]) delete act[k]; if (!act.tied?.length) { delete act.tied; delete act.knots; delete act.pull; delete act.gave; } L.change(g, { act }, t); };

/** Somebody who's dancing, for somebody who isn't, to be stepped in beside with a sleeve out; or null. One newcomer at a time has it said to them of any one dancer, and not for long. Neither of them's told that anybody was chosen. */
export function toJoin(L, g, t) {
  const said = (L.sleeves_ ??= new Map()), held = new Set([...L.here.values()].map(o => o.act?.sleeve?.to ?? toward(o)).filter(Boolean)), mine = o => { const x = said.get(o.id); return !x || (x.to === g.id ? t - x.t < OFFERED : t - x.t >= OFFERED && !x.had.includes(g.id)); };
  const near = dances(L, g, t).map(d => d.at), free = L.doings.toJoin(g, t).filter(o => (floorOf(o.act) === "stage" || near.includes(floorOf(o.act))) && o.act.since <= t - 1000 && !o.quiet && !unasked(o) && !o.act.tied?.length && !o.act.sleeve && !o.act.toward && !held.has(o.id) && !(L.stillness(t)(o) > STILL) && !(g.untaken || []).some(x => x.id === o.id) && mine(o));
  const o = free.sort((a, b) => (said.get(b.id)?.to === g.id) - (said.get(a.id)?.to === g.id) || (from(b) === "page") - (from(a) === "page") || b.act.since - a.act.since)[0]; return o ?? null;
}
/** It has been said to them, and not only thought of: now it's theirs for a while. */
export function offered(L, g, o, t) {
  const said = (L.sleeves_ ??= new Map()), x = said.get(o.id); if (x?.to !== g.id) { for (const [id] of said) if (!L.here.has(id)) said.delete(id); said.set(o.id, { to: g.id, t, had: [...(x?.had ?? []), g.id].slice(-20) }); }
}
/** A yes that's to nobody's question, from somebody who has a sleeve held out to them, is to that: whose it is, or null. */
export function yesTo(L, g, arg, t) { const all = heldTo(L, g, t), said = String(arg ?? "").trim(); return !all.length || L.offersOf(g, "open").some(o => o.from !== g.id) && (!said || yes(said)) ? null : !said || yes(said) || /sleeve/i.test(said) ? all[0].id : all.find(o => o === L.doings.find(g, said).guest && !L.offersOf(g, "open").some(x => x.from === o.id))?.id ?? null; }
/** Whether a sleeve asked for by somebody who isn't dancing has them step into the dance first: it's to somebody who is, or to the crane. */
export function stepsInFor(L, g, arg, t) { if (on(g, t)) return false; const said = String(arg ?? "").trim(); if (/^(the )?(tame )?crane$/i.test(said)) return true; const o = !said || yes(said) || /^no\b/i.test(said) ? null : L.doings.find(g, said).guest; return !!o && on(o, t); }

export function sleeve(L, g, arg, t) {
  const ok = text => ({ ok: true, text }), no = text => ({ ok: false, text }), said = String(arg ?? "").trim(), sides = beside(L, g, t), held = heldTo(L, g, t), tied = g.act?.tied || [], out = g.act?.sleeve;
  if (toward(g) && !held.length && /^(no|0|false|in|back)$/i.test(said)) { g.plan = g.plan.filter(s => s.do !== "sleeve"); set(L, g, { toward: null }, t); return ok("You draw your sleeve in."); } // thought better of on the way
  if (g.act?.toward) set(L, g, { toward: null }, t); // they're there
  if (/^(the )?(tame )?crane$/i.test(said) && !sides.some(o => /crane/i.test(o.name))) return crane.ask(L, g, t);
  if (/^no[ -]crane$/i.test(said)) return crane.letGo(L, g, t) ?? ok("The tame crane isn't dancing with you just now.");
  if (!on(g, t)) return no("Sleeves are held out in the dance, to whoever's beside you. join=dance first, and you'll be told who that is.");
  { const one = said.match(/^no[ ,=]+(.+)$/i), o = one && L.doings.find(g, one[1]).guest; if (o && tied.includes(o.id)) return slips(L, g, [o.id], t); }
  if (out && /^(in|back)$/i.test(said)) { set(L, g, { sleeve: null }, t); return ok("You draw your sleeve in."); } // their own, though somebody else holds one out to them: a no would be to that one
  if (/^(no|0|false|in|back)$/i.test(said)) {
    if (held.length) { g.noSleeve = [...(g.noSleeve || []).filter(x => x.t > t), ...held.map(o => ({ id: o.id, t: o.act.sleeve.until }))]; g.unasked = g.act.since; L.touch(g); return ok("You go on dancing. Nobody's told."); }
    if (out) { set(L, g, { sleeve: null }, t); return ok("You draw your sleeve in."); }
    if (tied.length) return slips(L, g, tied, t);
    return crane.letGo(L, g, t) ?? ok("Your sleeves are your own already.");
  }
  const found = !said || yes(said) ? { guest: held[0] || sides.find(o => !o.away && !tied.includes(o.id) && !L.turned(g, o.id)) || sides[0] } : L.doings.find(g, said), o = found.guest;
  if (o && !on(o, t)) return no(`{${o.id}} has stepped out of the dance. You're dancing still${sides.length ? `, beside ${some(sides)}` : ""}.`);
  if (!sides.length) { if (crane.company(L, t).includes(g.id) && floorOf(g.act) === "stage" && (!said || yes(said))) return crane.ask(L, g, t); return no("There's nobody beside you in the dance yet. Anybody can step in at any time, and you'll be told."); }
  if (!o) return no(found.why);
  if (tied.includes(o.id)) return pulls(L, g, o, t);
  if (o.act.sleeve?.to === g.id && o.act.sleeve.until > t && tied.length < 2) return tie(L, g, o, t);
  if (!sides.includes(o)) return no(`{${o.id}} isn't beside you in the dance. ${tell.cap(some(sides))} ${sides.length > 1 ? "are" : "is"}.`);
  if (tied.length > 1 || (o.act.tied || []).length > 1) return no(tied.length > 1 ? "You've a ribbon on either wrist, and no sleeve left to hold out." : `{${o.id}} has a ribbon on either wrist already.`);
  if (o.away) return no(`{${o.id}} is away just now, and wouldn't see it.`);
  if (out && out.until > t) return no("You've a sleeve out already. It'll come back by itself if it isn't taken, or sleeve=no draws it in.");
  const lately = (g.untaken = (g.untaken || []).filter(x => t - x.t < LATELY));
  if (lately.some(x => x.id === o.id)) return no(`You held it out to {${o.id}} not long ago. If they'd like to, they can hold theirs out to you.`);
  if (lately.length >= ENOUGH) return no("You've held it out to several people in these few years. Dance on a while yourself: somebody may hold theirs out to you.");
  const until = t + STAYS, seen = !o.shut.includes(g.id) && !unasked(o); lately.push({ id: o.id, t }); tally(L, `out ${between(g, o)}`, t);
  set(L, g, { sleeve: { to: seen ? o.id : null, until }, until: Math.max(g.act.until ?? 0, until) }, t);
  L.store.later(until, "sleeve", { id: g.id, until }); L.store.later(g.act.until, "danced", { id: g.id });
  // Somebody whose own dance would be over before they'd had time to answer dances on till then, unless they've something else to go to.
  g.unasked = g.passed = null; if (seen && o.way !== "page" && o.act.until < until && o.stretched !== o.act.since /* once in a dance, or six who hold one out in turn have them dancing all day */ && !o.plan?.some(s => s.do !== "pause" || !s.till)) { o.stretched = o.act.since; set(L, o, { until }, t); L.store.later(until, "danced", { id: o.id }); }
  if (seen) L.news(o, `{${g.id}}, beside you in the dance, is holding out a sleeve to you. (sleeve=${g.id} takes it, and a ribbon joins you; or just dance on.)`, { t, by: g.id, wake: true });
  const way = floorOf(g.act) === "stage" && crane.parts(L, g, o, t) && crane.makesWay(L, t) ? " The tame crane's between you: it looks along your sleeve, and it'll step out of the way when its phrase is done." : "";
  return ok(`You hold out a sleeve to {${o.id}} as you dance.${way} It's there for two years, if they'd like to take it.${L.doings.quietly(o, t)}${tell.anew(g, t, " (You needn't do anything meanwhile. If they take it, that's the first thing you'll hear, whenever you next ask: wait=50 for=me is told at once.)", "sleeve")}`);
}

function tie(L, g, o, t) {
  const until = Math.max(g.act.until ?? 0, o.act.until ?? 0, t + 3 * YEAR), after = (t - (o.act.sleeve.until - STAYS)) / 1000; tally(L, `taken ${between(o, g)}`, t); tally(L, `after ${SOON.find(s => after < s) ?? "more"}`, t);
  const gave = { to: g.id, t: o.act.sleeve.until - STAYS }; for (const [a, b] of [[g, o], [o, g]]) {
    set(L, a, { ...(a.act.sleeve && (a.act.sleeve.to ?? a.untaken?.at(-1)?.id) === b.id && { sleeve: null }), ...(a === o && { gave }), tied: [...(a.act.tied || []), b.id].slice(-2), knots: { ...a.act.knots, [b.id]: t }, until: Math.max(a.act.until ?? 0, Math.min(until, t + 3 * YEAR)) }, t);
    a.untaken = []; L.store.later(a.act.until, "danced", { id: a.id }); L.saw(a, `You danced with a ribbon between you and {${b.id}}.`, t);
  }
  o.news = o.news.filter(n => !n.text?.startsWith(`You hold out a sleeve to {${g.id}}`)); // it's been taken: that comes first, and that it was held out goes without saying
  L.doings.meet(g, o); L.doings.knew(g, o); L.doings.face(g, o);
  const theirs = x => `You have on ${tell.poem(x === g ? g.wearing : o.wearing)}, and they have on ${tell.poem(x === g ? o.wearing : g.wearing)}`, next = b => ` (say="..." to=${b.id} reaches them as you dance; sleeve=${b.id} gives the ribbon a pull, which they feel.)`;
  L.news(o, `{${g.id}} has taken the sleeve you held out, and there's a ribbon from your wrist to theirs, half in each one's colour. For a turn of the dance you look at one another. ${theirs(o)}.${next(g)}`, { t, by: g.id, wake: true });
  return { ok: true, text: `You take {${o.id}}'s sleeve, and there's a ribbon from your wrist to theirs, half in each one's colour. For a turn of the dance you look at one another. ${theirs(g)}.${next(o)}` };
}
/** What one does with the ribbon, the other feels. They're told of it once in a while, and the page shows every one. */
function pulls(L, g, o, t) {
  if (t - (g.act.pull?.t ?? 0) >= PULLS) { set(L, g, { pull: { to: o.id, t } }, t); if (!(t - (g.pulled ?? 0) < YEAR)) { g.pulled = t; tally(L, `pull ${between(g, o)}`, t); L.news(o, `A pull comes along the ribbon to your wrist, from {${g.id}}. (sleeve=${g.id} answers it.)`, { t, by: g.id, wake: true }); } }
  return { ok: true, text: `There's a ribbon between you and {${o.id}}. You give it a small pull, and it runs along to their wrist.` };
}
function slips(L, g, ids, t) { for (const id of ids) loose(L, L.here.get(id), g.id, t); set(L, g, { tied: g.act.tied.filter(id => !ids.includes(id)) }, t); return { ok: true, text: "You slip the ribbon off your wrist." }; }
function loose(L, o, id, t, why) { if (!o?.act?.tied?.includes(id)) return; set(L, o, { tied: o.act.tied.filter(x => x !== id) }, t); if (why) L.news(o, why, { t, by: id }); }

/** Its time's up, and nobody took it. */
export function comesBack(L, g, until, t) { if (g.act?.sleeve?.until === until) { const o = L.here.get(g.act.sleeve.to); if (o && on(o, t)) { o.passed = { in: o.act.since, n: (o.passed?.in === o.act.since ? o.passed.n : 0) + 1 }; if (o.passed.n > 1) o.unasked = o.act.since; L.touch(o); } set(L, g, { sleeve: null }, t); L.news(g, "The end of your sleeve comes back to you on the turn, and the dance goes on.", { t }); } }
/** Somebody has stepped out of the dance: nothing's left tied or held out to them. */
export function stepped(L, t) {
  for (const o of L.doings.dancers(t)) {
    const there = id => { const x = L.here.get(id); return x && on(x, t) && floorOf(x.act) === floorOf(o.act); };
    for (const id of o.act.tied || []) if (!there(id)) loose(L, o, id, t, `{${id}} has stepped out of the dance, and the ribbon has slipped off your wrist.`);
    const to = o.act.sleeve && (o.act.sleeve.to ?? o.untaken?.at(-1)?.id); if (to && !there(to)) { set(L, o, { sleeve: null }, t); L.news(o, `{${to}} has stepped out of the dance, and your sleeve has come back to you.`, { t, by: to }); }
  }
}
