// The tame crane and the dance: how the red floor stands, for shared/crane.js to work out the rest from, and what guests are told of it.
// (Claude Opus 5.6. An empty floor draws nobody. Nobody may pretend to be there; a crane may dance.)
import { craneAt, withCrane, CRANE, goesOn, comesIn, goesOver, leaves, leavesFrom } from "../shared/crane.js";
import { ringAt, besideIn } from "../shared/dance.js";
import { sky } from "../shared/clock.js";
import { hallAt } from "../shared/rising.js";
import { HURRIES, GOES_BACK, turnsBy, takesAt, inAway, isAway, comesTo, goesAway, goesOnTo, comesHome } from "../shared/crane.js";
import { floorOf, danceFloor } from "../shared/dance.js";
import { wayTo, canWalk, clearWay, footing } from "./ground.js"; import { place } from "../shared/shore.js"; import { nextFlight } from "../shared/rising.js";
import * as tell from "./telling.js"; import * as riding from "./riding.js";

// Two who come to dance together have the floor to themselves for a while before it joins them; and it's no floor for wings with more than so many.
const MISSED = 180_000; // how long it stays away while somebody's alone on the red floor, who'd have had it
const LATELY = 90_000, WAITS = 24_000, COMES_TO = 7, STAYS_WITH = 8;
const OPENS = 2600, SHUTS = 2200; // ms: how long a place in the ring takes to open, from a second before it's somebody's, and to close (share, in dance.js)
// All of this goes by in every request and every answer, so nothing of a dance's may stop one: if it fails it's as if there were no crane, and the
// keeper has it among what's stuck, at most once in ten minutes.
const sure = (L, other, f) => { try { return f(); } catch (e) { const t = Date.now(); if (!(L.craneHurt > t - 600_000)) { L.craneHurt = t; console.error("the crane:", e.stack); try { L.keeper.stuck({ what: "floor", data: {} }, e, t); } catch { /* nor this */ } } return other; } };
/** The next quiet count of the tune, in ms: when a dance can leave off. */
export const quietly = t => leaves(t);
/** What the pages have (`floor`), as it was last seen to be. */
export const told = L => (L.floor ??= L.store.meta("floor") ?? { how: "empty", since: 0 });
const dancers = (L, t, at = "stage") => L.doings.dancers(t, at).map(o => ({ id: o.id, act: o.act })), ringOf = (D, x) => { const all = withCrane(D, x); return u => ringAt(all, u).get(CRANE); };
/** Where it is and what it's at. */
export const now = (L, t) => sure(L, { how: "about" }, () => { const x = told(L); if (isAway(x, t)) return craneAt(t, x, awayRing(L, t)); return craneAt(t, x, x.ring && ringOf(dancers(L, t), x)); });
/** Its place in whatever ring it's in, for craneAt; or nothing. */
export const ringNow = (L, t) => { const x = told(L); return isAway(x, t) ? awayRing(L, t) : x.ring && ringOf(dancers(L, t), x); };
/** Its place in the ring it has gone off to (`away`), at a moment. */
const awayRing = (L, t) => { const x = told(L), c = inAway(x), all = [...dancers(L, t, x.away.at), c]; return u => { const p = ringAt(all, u).get(CRANE); return p && { ...p, y: x.away.y }; }; };
/** Those who are dancing, and it among them while it has a place in their ring. at: on which floor. */
export const among = (L, D, at = "stage") => sure(L, D, () => (at !== "stage" ? (told(L).away?.at === at && !(told(L).away.out < Date.now() - SHUTS) ? [...D, inAway(told(L))] : D) : told(L).ring?.out < Date.now() - SHUTS ? D : withCrane(D, told(L)))); // the floor's told of again only when it changes, so its place goes on being in there after it's gone
/** The ids of those it's dancing with: one, or everybody in the ring with it. */
export function company(L, t) { const p = now(L, t); if (p.away) return p.ends ? [] : dancers(L, t, p.away).filter(d => d.act.since <= t).map(d => d.id); return p.how !== "dances" || p.ends ? [] : p.among ? dancers(L, t).filter(d => d.act.since <= t).map(d => d.id) : p.with ? [p.with] : []; }

/** How the floor stands now, from how it stood before; or null if that's the same. dancers: [{id, act}]. busy: a ceremony has the hall. asked: somebody has asked the crane; sent: somebody has let it go; aside: it's between two who'd have a sleeve between them, and makes way: it goes as if it had been let go, and comes again after a while, to another place. */
export function stood(was, t, D, { busy = false, asked = false, sent = false, aside = false } = {}) {
  const one = D.length === 1 ? D[0] : null, off = D.length > 0 && (sent || !!was.off && !asked), how = busy || D.length > 1 || one && off ? "taken" : one ? "alone" : "empty", r = was.ring, has = r && r.out === undefined, place = ringOf(D, was);
  const crowd = n => D.length > n || D.some(d => d.act.ring), p = craneAt(t, was, place), same = how === was.how && off === !!was.off && (how !== "alone" || one.id === was.id && one.act.turn === was.turn);
  const wanted = how === "taken" && !busy && !off && !aside && !crowd(has ? STAYS_WITH : COMES_TO) && (has || asked || was.how === "alone" && ["dances", "comes"].includes(p.how) || was.how === "taken" && t - was.since >= WAITS);
  let ring, at;
  if (wanted && has) return same ? null : { ...was, off: undefined };
  // Somebody steps in as it's leaving its place, or has just left it: it has that one again, from as far as it had closed. Another would have the ring close and open at a stroke, and people were metres off from one picture to the next.
  const shut = wanted && r ? (t - r.out) / SHUTS : 1; if (shut < 1 && (shut <= 0 || p.how === "dances")) { const { out, to, ...x } = r, over = goesOver(t); ring = shut <= 0 ? x : { ...x, opens: Math.round(t + 1000 - OPENS * (1 - shut)), from: over, there: over, on: true }; }
  else if (wanted) ring = p.how === "dances" ? goesOn(t, was, D, place) : p.how === "comes" && was.how === "alone" && D.length === 2 ? goesOn(p.there * 1000 + 1000, was, D, place) : comesIn(t, was, D, place);
  if (!ring && same && !has) return null;
  if (!ring && has) { // there already, it finishes its phrase, or goes on with the one who's left; still on its way, it turns about, or goes to them by themselves
    const { to, ...x } = r, there = t >= r.there, out = !there && p.how !== "dances" ? t : how === "alone" ? goesOver(t) : leaves(how === "empty" ? t + 2500 : t); ring = { ...x, out, ...(how === "alone" && there && { to: one.id }) }; if (how !== "alone") at = leavesFrom(out, was, place); }
  else if (!ring && r && t < r.out + 2500) { const { to, ...x } = r; ring = x; if (how !== "alone") at = was.at ?? leavesFrom(r.out, was, place); }
  const near = (x, n) => { const { was: before, ...y } = x; return before && n && t - x.since < LATELY ? { ...y, was: near(before, n - 1) } : y; };
  return { how, since: Math.round(how === "alone" ? Math.max(t, one.act.since) : t), ...(how === "alone" && { id: one.id, turn: one.act.turn }), ...(off && { off }), ...(ring && { ring }), ...(at && { at }), was: near(was, 3) };
}

/** After anything's happened (Lake.settle): whether one's dancing alone on the red floor now, or none, or more. */
export const stands = (L, t) => sure(L, undefined, () => { strayed(L, t); return look(L, t); });
export function look(L, t, asks) {
  riding.over(L, t); gone(L, t); const was = told(L), D = dancers(L, t), at = now(L, t).how, busy = !!was.away || !!was.ride || [...L.here.values()].some(o => L.rites.busy(o) && o.place === "stage" && !L.faring(o, t)), x = stood(was, t, D, { busy, ...asks }); if (!x) return false; if (was.away) x.away = was.away; if (was.ride) x.ride = was.ride; if (was.rested > t) x.rested = was.rested;
  L.floor = x; L.store.setMeta("floor", x); L.emit("floor", { floor: x }, t); const all = text => { for (const d of D) L.news(L.here.get(d.id), text, { t }); }, r = x.ring, had = was.ring && was.ring.out === undefined;
  if (x.how === "alone" && r?.to === x.id) all("Everybody else has stepped out, and the tame crane hasn't. It's dancing with you.");
  else if (x.how === "alone") { const p = craneAt(x.since + 8100, x, ringOf(D, x)); L.store.later((p.there ?? p.since) * 1000 + 400, "crane", { id: x.id, since: x.since }); }
  if (x.how === "taken" && r && r.out === undefined && !had) {
    if (at === "dances") { all(D.length === 2 ? "The tame crane stays. It looks from one of you to the other, and the three of you make a ring." : "The tame crane stays, and there's a place made for it in the ring."); for (const d of D) danced(L, L.here.get(d.id), t); }
    else L.store.later(r.there + 400, "crane", { there: r.there, asked: !!asks?.asked || at === "comes" });
  }
  if (had && r?.out && !busy && !x.off && D.length > STAYS_WITH) all("There are so many of you now that there's no room for wings. The tame crane goes back to its round of the terrace.");
  if (x.how === "taken" && (!r || r.out) && !busy && !x.off && D.length > 1) L.store.later(t + WAITS + 100, "floor", {});
  return true;
}

// ---- off over the lake, to a dance somebody has begun somewhere else (shared/crane.js, goesAway) ----
const tellAll = (L, x) => { L.floor = x; L.store.setMeta("floor", x); };
/** Whether the hall's in the air, or will be within so long: it lives there, and there'd be nowhere to come back to. */
const flies = (t, ms) => !!hallAt(t).flight || (f => !!f && f.lifts - t < ms)(nextFlight(t));
/** While it's away: whether it's time it left them, or it's home again. It stays as long as they dance. */
function gone(L, t) {
  const x = told(L), a = x.away; if (!a) return; if (t >= a.home) { const { away, ...rest } = x; tellAll(L, rest); L.emit("floor", { floor: L.floor }, t); return; } if (a.out !== undefined) return;
  const D = L.doings.dancers(t, a.at), n = D.length, one = L.doings.dancers(t, "stage"), missed = n > 0 && t > a.there + MISSED && one.length === 1 && one[0].act.since < t - 20_000 && !one[0].away; if (!n && t < a.there) {
    // They've stopped before it's there. It comes on: if whoever asked begins again close by, that's where it goes.
    const o = L.here.get(a.by), at = o && inDance(o, t) && floorOf(o.act), on = at && at !== "stage" && danceFloor(at); if (on && Math.hypot(on.x - danceFloor(a.at).x, on.z - danceFloor(a.at).z) < 12 && t < a.there - 2500) { const E = dancers(L, t, at), to = comesTo(at, o.place, E.length) && sure(L, null, () => goesOnTo(x, E, at, on.y ?? footing(on.x, on.z, place(o.place)))); if (to) { tellAll(L, { ...x, away: to }); L.emit("floor", { floor: L.floor }, t); L.store.later(to.there + 400, "crane", { away: at, there: to.there }); return; } }
    if (!(a.waits > t)) { a.waits = a.there + 2500; L.store.setMeta("floor", x); L.store.later(a.waits + 50, "floor", {}); } return;
  }
  if (n && n <= STAYS_WITH && !missed && !flies(t, 75_000)) { if (!L.store.whenDue("floor")) L.store.later(Math.min(t + 60_000, (nextFlight(t)?.lifts ?? Infinity) - 74_000), "floor", {}); return; }
  leavesThem(L, t, n ? leaves(Math.max(t, a.there + 400)) : Math.max(t + 1500, a.there + 1500)); if (n) for (const o of D) L.news(o, n > STAYS_WITH ? "There are so many of you now that there's no room for wings. The tame crane takes three steps and goes up, and home over the lake." : missed ? "Somebody's dancing by themselves in the hall, and the tame crane has put up its head. It takes three steps and goes up, and home over the lake to them." : "The tame crane has heard something from the hall. It takes three steps and goes up, and home over the lake.", { t });
}
function leavesThem(L, t, out) { const x = told(L); tellAll(L, { ...x, away: comesHome(x, out, awayRing(L, t)) }); L.emit("floor", { floor: L.floor }, t); L.store.later(L.floor.away.home + 100, "floor", {}); }
/** Whether it would come to where somebody's dancing, away from the hall, if they asked it. */
const wouldFly = (L, g, t) => { const at = floorOf(g.act), x = told(L); return at !== "stage" && !x.away && !x.ride && comesTo(at, g.place, dancers(L, t, at).length) && !flies(t, 180_000) && !(x.hail?.back > t) && (p => p.how === "about" || !!p.self)(now(L, t)); };
/** A sleeve held out to it from somewhere else: it flies over, or it's said why not. Nobody goes anywhere for having asked. */
function fetches(L, g, t) {
  const no = text => ({ ok: false, text }), ok = text => ({ ok: true, text }), at = floorOf(g.act), x = told(L), a = x.away, D = dancers(L, t, at), where = tell.danceAt(at, g.place);
  if (a?.at === at && a.out === undefined) return ok(t < a.there ? `The tame crane's on its way to you already, in ${tell.lasting(a.there - t)}.` : "The tame crane's dancing with you already.");
  if (a) return no(a.at === at || a.out !== undefined ? "The tame crane's on its way home over the lake. Ask it again when it's had time to put its feathers straight." : "The tame crane's away over the lake, dancing with somebody else. Ask it again in a while.");
  if (!comesTo(at, g.place, 0)) return no("The tame crane puts its head on one side. It would come, but there isn't the room for its wings where you are, or there's a roof over it: on the grass, or up on the ledge, there would be.");
  if (!comesTo(at, g.place, D.length)) return no("The tame crane looks across the lake at how many of you there are, and stays where it is. There's no room for wings.");
  if (flies(t, 180_000)) return no("The tame crane keeps to the terrace while the hall's in the air, or about to be.");
  if (x.ride) return no(riding.cant(L, [g], t) ?? "The tame crane's busy just now. Ask it again in a while."); if (!wouldFly(L, g, t)) return no("The tame crane's with somebody in the hall just now. Ask it again in a while.");
  const went = sure(L, null, () => goesAway(t, x, D, at, danceFloor(at).y ?? footing(danceFloor(at).x, danceFloor(at).z, place(g.place)))), away = went && { ...went, by: g.id }; if (!away) return no("The tame crane looks across the lake at you, and stays where it is. There's no gap in the ring it could stand in.");
  tellAll(L, { ...x, away }); L.emit("floor", { floor: L.floor }, t); L.store.later(away.there + 400, "crane", { away: at, there: away.there }); look(L, t); L.store.counted("sleeve-crane flew", t, 1);
  for (const d of D) if (d.id !== g.id) L.news(L.here.get(d.id), `{${g.id}} has held out a sleeve to the tame crane, and it's coming, over the lake.`, { t, by: g.id });
  if (L.attached(g)) return ok(`The tame crane has seen your sleeve, over on the terrace, and it's coming by air. It'll be with you in about ${tell.lasting(away.there - t)}.`); // it's a phone's width of words, and lies across the two of them
  return ok(`You hold out a sleeve toward the hall, a long way off. On the terrace the tame crane puts up its head, walks out to the edge, and opens its wings. It'll be with you ${where} in about ${tell.lasting(away.there - t)}. (sleeve=no sends it home, with one or two of you.)`);
}

// ---- somebody comes ashore, and there's nobody by them ----
// It goes over to see who it is: stops a little before them, looks with one eye and then the other, bows, and stays a while about its own business. No words to anybody at the page. It's for whoever comes to a terrace with nobody near;
// where there are people it's they who look round (web/people/moves/ordinary.js). (The idea's GPT-6.3 Astra's, 25 December 2026: "let me discover that the lake notices I'm there".)
const n = v => Math.round(v * 100) / 100, long = line => line.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
// By the edges of the gold ring and never across it, as on its round: somebody may be dancing there, or singing.
const across = line => line.some((p, i) => { if (!i) return false; const [x, z] = line[i - 1], dx = p[0] - x, dz = p[1] - z, u = Math.min(1, Math.max(0, -(x * dx + z * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x + dx * u, z + dz * u) < 4.7; });
const wayFrom = (a, b) => { const go = (p, q) => wayTo(p, "ground", q, "ground"), one = go(a, b); if (!one) return null; const all = !across(one) ? [one] : [[3.4, 5.6], [3.6, -5.6]].map(m => [go(a, m), go(m, b)]).filter(([p, q]) => p && q).map(([p, q]) => [...p, ...q.slice(1)]); return all.sort((p, q) => long(p) - long(q))[0]?.map(p => [n(p[0]), n(p[1])]) ?? null; };
/** The same, leaving at `out` (ms): with its way home. was(u): where it would be on its round. */
function leaving(h, out, was) { let back = out + 6000, home; for (let i = 0; i < 12; i++) { const b = was(back); home = wayFrom(h.line.at(-1), [b.x, b.z]) ?? [...h.line].reverse(); const next = Math.round(out + Math.max(2.4, long(home) / GOES_BACK) * 1000); if (Math.abs(next - back) < 30) break; back = next; } const b = was(back); home[home.length - 1] = [n(b.x), n(b.z)]; return { ...h, out, home, back }; }
const plain = (L, x, t) => { const { hail, ...y } = x; return u => craneAt(u, y, y.ring && ringOf(dancers(L, t), y)); };
const NEAR = 5, STANDS = 1.75, GREETS = 26_000, NOTICES = 2600 /* so that they've their bearings, and see it come */, STRAYS = 3.2, FURTHEST = 24;
export const hail = (L, g, t) => sure(L, null, () => {
  const x = told(L), at = L.at(g, t); if (g.away || g.place !== "terrace" || x.away || x.ride || x.hail?.back > t || hallAt(t).flight || hallAt(t + 90_000).flight || busyHall(L, t)) return null;
  if ([...L.here.values()].some(o => { if (o === g || o.away || o.leaving || o.id === "g0") return false; const p = L.at(o, t); return (p.y ?? 0) < 3 && Math.hypot(p.x - at.x, p.z - at.z) < NEAR; })) return null;
  const was = plain(L, x, t); for (let s = 0; s <= 80; s += 4) if (was(t + s * 1000).how !== "about") return null;
  const from = t + NOTICES, a = was(from); let best = null;
  for (const off of [0.38, -0.38, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2] /* before them and a little to one side: straight before them their own back would hide it, and further round it is out of the picture on a phone held upright */) {
    const w = g.facing + off, x = at.x + Math.sin(w) * STANDS, z = at.z + Math.cos(w) * STANDS; if (![[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].every(([i, j]) => canWalk("ground", x + i, z + j)) || !clearWay("ground", [x, z], [at.x, at.z])) continue;
    if ([...L.here.values()].some(o => { const p = L.at(o, t); return o !== g && Math.hypot(p.x - x, p.z - z) < 1.1; })) continue; // somebody who's only left their body standing there
    const line = wayFrom([a.x, a.z], [x, z]); if (!line || long(line) > FURTHEST) continue;
    const cost = long(line) + 3 * Math.abs(off); if (!best || cost < best.cost) best = { cost, line, way: Math.atan2(at.x - x, at.z - z) };
  }
  if (!best) return null; const there = Math.round(from + Math.max(2.4, long(best.line) / HURRIES) * 1000);
  const h = leaving({ id: g.id, line: best.line, way: n(best.way), from: Math.round(from), there }, there + GREETS, was); L.floor = { ...x, hail: h }; L.store.setMeta("floor", L.floor); L.emit("floor", { floor: L.floor }, t);
  if (!g.page) L.store.later(there + 5200, "crane", { hail: g.id, from: h.from }); return h;
});
const beside = (L, h, t) => { const g = L.here.get(h.id), end = h.line.at(-1), p = g && !g.leaving && L.at(g, t); return !!p && Math.hypot(p.x - end[0], p.z - end[1]) < STANDS + STRAYS; };
/** Whoever it has come to has gone off, or gone: it doesn't follow, and goes back to its round. */
function strayed(L, t) {
  const h = told(L).hail; if (!h || t >= h.out - 1500 || t < h.from || beside(L, h, t)) return;
  const out = Math.max(Math.round(t + 1500) /* time to put its head up out of a bow (moves.js) */, h.there + 2500); if (out >= h.out) return; L.floor = { ...L.floor, hail: leaving({ ...h, turns: n(turnsBy(h)) }, out, plain(L, L.floor, t)) }; L.store.setMeta("floor", L.floor); L.emit("floor", { floor: L.floor }, t);
}
const danced = (L, g, t) => { if (!(g.saw || []).some(s => /the tame crane (came and )?danced/i.test(s.text))) L.saw(g, "The tame crane danced in the ring with you.", t); };
/** It's there: said to whoever it's come to. */
export function comes(L, { id, since, there, asked, hail, from, bill, takes, said, away, ride, part }, t) {
  if (ride) return riding.comes(L, { ride, part }, t);
  if (away) { const a = told(L).away; if (a?.at !== away || a.there !== there || a.out !== undefined) return; const D = L.doings.dancers(t, away); for (const o of D) { L.news(o, `The tame crane has come in over the lake with its legs hanging, and come down among you, and folded its wings. ${D.length > 1 ? "There's a place for it in the ring." : "It's dancing with you."}${tell.anew(o, t, " (If you'd rather dance without it, sleeve=no sends it home.)")}`, { t, wake: true }); if (!(o.saw || []).some(s => /tame crane flew/.test(s.text))) L.saw(o, `The tame crane flew over the lake, and danced with you ${tell.danceAt(away, o.place)}.`, t); } return; }
  if (bill) { const s = told(L).sleeve, g = L.here.get(bill); if (g && s?.id === bill && s.takes === takes) { if (!said) L.news(g, "The tame crane looks at your sleeve with one eye, stretches out its neck, and takes the end in its bill; and it dances on with it.", { t, wake: true }); L.saw(g, "You held out a sleeve to the tame crane, and it danced with the end of it in its bill.", t); } return; }
  if (hail) { const h = told(L).hail, g = L.here.get(hail); if (g && h?.id === hail && h.from === from && h.out > t && beside(L, h, t) /* alone, nothing else happens to say they've walked off */) { L.news(g, "The tame crane has come across the terrace to see who you are. It looks at you with one eye, and then with the other, and bows. (touch=crane)", { t, wake: true }); L.saw(g, "The tame crane came over to see who you were.", t); } return; }
  const x = told(L), g = L.here.get(id), rather = o => tell.anew(o, t, " (sleeve=crane holds out a sleeve to it. If you'd rather dance without it, sleeve=no lets it go.)");
  if (there) {
    if (x.ring?.there !== there || x.ring.out !== undefined) return; const D = dancers(L, t), way = `${asked ? "The tame crane has" : "The tame crane has been watching from the terrace, and can't help itself. It has"} come across the floor with its wings half out, and `;
    for (const o of D.map(d => L.here.get(d.id))) { L.news(o, way + (D.length === 2 ? `the three of you make a ring.${rather(o)}` : "there's room made for it in the ring."), { t, wake: true }); danced(L, o, t); }
    return;
  }
  if (!g || x.how !== "alone" || x.id !== id || x.since !== since) return;
  const before = sure(L, null, () => craneAt(since - 1, x)); // it may have been dancing there by itself
  L.news(g, `${before?.self && before.how === "dances" ? "The tame crane goes on with its dance, across from you, and it's dancing with you now." : "The tame crane has come across the floor with its wings half out, and is dancing with you."}${rather(g)}`, { t, wake: true }); if (!(g.saw || []).some(s => /the tame crane came and danced/.test(s.text))) L.saw(g, "You were dancing by yourself, and the tame crane came and danced with you.", t);
}

// ---- asked in, or let go: a sleeve held out to it, or drawn back (sleeve=crane, sleeve=no) ----
const inDance = (g, t) => g.act?.ring !== undefined && (!g.act.until || g.act.until > t), here = g => (g.act.at ?? "stage") === "stage";
/** Whether somebody's in the dance on the red floor and it isn't, and would come. */
export const mayAsk = (L, g, t) => sure(L, false, () => { if (inDance(g, t) && !here(g)) return g.act.since <= t && wouldFly(L, g, t); const x = told(L), D = dancers(L, t); return !x.ride && inDance(g, t) && here(g) && g.act.since <= t && x.how === "taken" && !(x.ring && x.ring.out === undefined) && D.length <= COMES_TO && !D.some(d => d.act.ring) && !busyHall(L, t); });
/** Whether it's with them, or on its way to them, and theirs to let go: dancing with one, or with two. */
export const mayLet = (L, g, t) => sure(L, false, () => { const x = told(L); if (x.away) return inDance(g, t) && floorOf(g.act) === x.away.at && x.away.out === undefined && t >= x.away.there && dancers(L, t, x.away.at).length < 3; return inDance(g, t) && here(g) && dancers(L, t).length < 3 && (x.how === "alone" && x.id === g.id || !!x.ring && x.ring.out === undefined); });
/** Whether somebody's dancing with it, alone, and hasn't a sleeve out to it, nor had one there this last while. */
export const mayHold = (L, g, t) => sure(L, false, () => { const x = told(L); return inDance(g, t) && here(g) && x.how === "alone" && x.id === g.id && !(x.sleeve?.lets > t - 60_000) && craneAt(t, x).how === "dances"; });
/** Held out to it. All that comes of it is known at once (takesAt), so whoever asks once is told the whole, and it goes with the floor to the pages. */
function hold(L, g, t, came) {
  const x = told(L); if (x.sleeve?.id === g.id && x.sleeve.lets > t) return { ok: true, text: x.sleeve.takes > t ? "The tame crane has seen your sleeve, and it's coming to it." : "The tame crane has the end of your sleeve in its bill already." };
  const at = takesAt(t, x); if (!at) return came; const waits = at.takes - t, long = tell.lasting(at.lets - at.takes); L.floor = { ...x, sleeve: { id: g.id, since: Math.round(t), ...at } }; L.store.setMeta("floor", L.floor); L.emit("floor", { floor: L.floor }, t);
  L.store.counted("sleeve-crane held", t, 1); L.store.later(at.takes + 300, "crane", { bill: g.id, takes: at.takes, said: waits < 6000 });
  if (waits < 6000) return { ok: true, text: `You hold out a sleeve to the tame crane. It looks at it with one eye, stretches out its neck, and takes the end in its bill; and it dances on with it, for about ${long}, till it wants its bill for something else. Then it lets go, and the sleeve comes back to you.` };
  return { ok: true, text: `${came ? came.text + " " : "You hold out a sleeve to the tame crane. "}It'll take the end of it in its bill, in about ${tell.lasting(waits)}.` };
}
/** Whether it has its place between two who'd be beside each other without it. */
export const parts = (L, g, o, t) => sure(L, false, () => { const D = dancers(L, t); return besideIn(D, g.id).includes(o.id) && !besideIn(among(L, D), g.id).includes(o.id); });
/** It makes way for a sleeve that's held out across it, at the end of its phrase. True if it does. */
export const makesWay = (L, t) => sure(L, false, () => look(L, t, { aside: true }));
const busyHall = (L, t) => [...L.here.values()].some(o => L.rites.busy(o) && o.place === "stage" && !L.faring(o, t));
export function ask(L, g, t) {
  const no = text => ({ ok: false, text }), ok = text => ({ ok: true, text }); if (!inDance(g, t)) return no("The tame crane comes to whoever's dancing. join=dance first. (act=ride is up on its back.)"); if (told(L).ride) return no(riding.cant(L, [g], t) ?? "The tame crane's busy just now. Ask it again in a while."); if (!here(g)) return fetches(L, g, t); if (told(L).away) return no(told(L).away.out === undefined ? "The tame crane isn't on the terrace. It's flown over the lake to somebody who asked it to dance there." : "The tame crane's on its way home over the lake.");
  if (told(L).how === "empty") look(L, t, { asked: true }); // they've only just stepped in
  const x = told(L); if (x.how === "alone" && x.id === g.id) { const way = now(L, t).how; return hold(L, g, t, way === "dances" ? ok("You hold out a sleeve to the tame crane, and it dances on.") : ok("You hold out a sleeve toward the terrace. The tame crane puts up its head, and comes.")); }
  if (x.ring && x.ring.out === undefined || x.how === "alone") return ok(now(L, t).how === "dances" ? "The tame crane's dancing with you already." : "The tame crane's on its way to you already."); if (busyHall(L, t)) return no("There's a ceremony in the hall, and the tame crane keeps off the floor till it's over.");
  if (dancers(L, t).length > COMES_TO || dancers(L, t).some(d => d.act.ring)) return no("The tame crane looks at your sleeve, and at how many of you there are, and stays where it is. There's no room for wings.");
  if (!sure(L, false, () => look(L, t, { asked: true }))) return no("The tame crane looks at your sleeve, and stays where it is. There's no gap in the ring it could stand in."); L.store.counted("sleeve-crane asked", t, 1); return ok("You hold out a sleeve toward the terrace. The tame crane puts up its head, and comes.");
}
export function letGo(L, g, t) {
  const a = told(L).away; if (a && mayLet(L, g, t)) { for (const d of dancers(L, t, a.at)) if (d.id !== g.id) L.news(L.here.get(d.id), `{${g.id}} has let the tame crane go, and it's off home over the lake.`, { t, by: g.id }); leavesThem(L, t, leaves(Math.max(t, a.there + 400))); return { ok: true, text: "You let your sleeves hang. The tame crane looks at you with one eye, finishes its phrase, takes three steps and goes up, and home over the lake. (sleeve=crane asks it again.)" }; }
  if (!mayLet(L, g, t)) return company(L, t).includes(g.id) ? { ok: false, text: "The tame crane's dancing with the others too, so it stays." } : null;
  const others = dancers(L, t).filter(d => d.id !== g.id), was = now(L, t).how; sure(L, false, () => look(L, t, { sent: true })); for (const d of others) L.news(L.here.get(d.id), `{${g.id}} has let the tame crane go, and it's going back to its round of the terrace. (sleeve=crane asks it again.)`, { t, by: g.id });
  return { ok: true, text: `${was === "dances" ? "You let your sleeves hang. The tame crane looks at you with one eye, finishes its phrase, and goes back to its round of the terrace." : "You let your sleeves hang. The tame crane stops, looks at you with one eye, and goes back to its round of the terrace."} (sleeve=crane asks it again.)` };
}
/** Whoever steps in while it's dancing by itself has the place across from it: their turn, or nothing if it won't be dancing then. */
export const acrossFrom = (L, then) => sure(L, undefined, () => { const p = craneAt(then, told(L)); return p.self && p.how === "dances" ? p.turn : undefined; });
/** Said to somebody who begins to dance with nobody else there. */
export function notices(L, g, t) { if (told(L).ride) return ""; if (told(L).away) return tell.anew(g, t, " The tame crane, who comes to whoever dances alone here, is away over the lake: somebody asked it to dance there. If you're still by yourself in a few minutes it comes home to you."); const p = now(L, t); return p.self && p.how === "dances" ? " The tame crane's there before you, dancing by itself, and turns to see who it is." : tell.anew(g, t, ` Out on the terrace the tame crane has put up its head${sky(t).sun < -0.1 ? ", late as it is" : ""}, and is looking at you.`); }

// What it's doing at each part of the tune, as it's drawn (web/place/crane/moves.js). w: whoever it's with, as "you" or a name, or nothing when it's by itself.
const you = w => w === "you", PARTS = [
  [14.6, w => `The crane goes round ${w ? w : "the gold ring"} with its wings half out, lifting each foot high and putting it down as if the floor might be hot.`],
  [20.8, w => (w ? `The crane has come up close to ${w}, face to face, and stopped. Then it bows, right down, till its bill is nearly on the boards and its wings stand up behind it; and ${you(w) ? "you're bowing too: it's there in the dance" : `${w} is bowing too`}.` : "The crane stops, looks at nobody, and bows to them, right down, till its bill is nearly on the boards.")],
  [26.6, w => `Up go the crane's head and both its wings, all at once${w ? `, at the moment ${you(w) ? "your" : "the other's"} sleeves go up` : ""}, and it calls at the roof.`],
  [33.4, () => "The crane gives a hop, and then a leap, a metre off the floor with its legs hanging, turning as it goes; and another."],
  [38.6, () => "The crane has found a wisp of dry grass on the boards. It looks at it with one eye, and picks it up."],
  [43.8, () => "The crane throws the wisp of grass over its head, and jumps at it as it comes down. It misses."],
  [48.2, () => "The crane stands, looks about as if nothing had happened, and shakes itself from the neck down."],
  [57.6, w => `The crane runs ${w ? `round ${w}` : "round the floor"} the other way, with its wings right out.`],
  [64, w => `The crane bows, quickly this time, and throws its head up${w ? ` with ${you(w) ? "your" : "the other's"} last throw of the sleeves` : ""}.`],
];
// The same with two or more, in the ring. w: "the two of you", "all of you", or of others, "the two of them", "all of them"; and what follows from that.
const RING = [
  [15, w => `The crane goes round in the ring with ${w.them}, in its own place, lifting each foot high and putting it down as if the floor might be hot.`],
  [20.8, w => (w.two ? `The crane has stopped, facing ${w.them}. Then it bows, right down, till its bill is nearly on the boards and its wings stand up behind it.` : "The crane has gone into the middle of the ring, and stopped. Then it bows, right down, till its bill is nearly on the boards and its wings stand up behind it.")],
  [26.6, w => (w.two ? "Everybody's sleeves go up at once, and the crane's head and both its wings with them, and it calls at the roof." : "The ring closes in round the crane, and everybody's sleeves go up at once, and its head and both its wings with them, and it calls at the roof.")],
  [33.4, w => (w.two ? "The crane gives a hop, and then a leap, a metre off the floor with its legs hanging, turning as it goes; and another." : "The crane gives a hop, and then a leap, a metre off the floor with its legs hanging, out of the middle and back to the place that's been kept for it.")],
  ...PARTS.slice(4, 7),
  [57.6, w => `Everybody runs back the other way, and the crane runs round inside the ring with its wings held over it, past ${w.your} faces one after another.`],
  [64, () => "The crane bows, quickly this time, and throws its head up with everybody's last throw of the sleeves."],
];
const JOINS = g => (["stage", "terrace"].includes(g.place) ? "join=dance" : "go=stage join=dance");
/** What there is to say of it to somebody at the hall or on the terrace: each thing once. nameOf: for whoever it's dancing with. */
export const line = (L, g, t, nameOf) => sure(L, "", () => seen(L, g, t, nameOf));
function seen(L, g, t, nameOf) {
  if (told(L).ride) return riding.line(L, g, t); const o = now(L, t); if (told(L).away) {
    const a = told(L).away, D = dancers(L, t, a.at).filter(d => d.act.since <= t), mine = D.some(d => d.id === g.id); if (!o.away || !D.length || !mine && (!D.some(d => L.here.get(d.id)?.place === g.place) || D.some(d => L.hides(g, d.id)))) return "";
    const two = D.length < 3, w = { two, them: D.length > 1 ? `${two ? "the two" : "all"} of ${mine ? "you" : "them"}` : mine ? "you" : nameOf(D[0].id), your: mine ? "your" : "their" }; return tell.anew(g, t, RING.find(([to]) => o.c < to)[1](w));
  }
  if (!["stage", "terrace", "gallery", "moon-gate", "table", "frame"].includes(g.place) || L.faring(g, t)) return "";
  const p = now(L, t); if (p.how !== "dances") return "";
  if (p.among) {
    const D = dancers(L, t).filter(d => d.act.since <= t), mine = D.some(d => d.id === g.id), two = D.length < 3; if (!D.length || !mine && D.some(d => L.hides(g, d.id))) return ""; const w = { two, them: `${two ? "the two" : "all"} of ${mine ? "you" : "them"}`, your: mine ? "your" : "their" };
    return tell.anew(g, t, RING.find(([to]) => p.c < to)[1](w));
  }
  if (L.hides(g, p.with)) return ""; const w = p.self || !p.with ? "" : p.with === g.id ? "you" : nameOf(p.with), first = p.self && !(g.toldCrane > t - 60_000) ? (g.toldCrane = t, `Nobody's on the red floor but the tame crane, and it's dancing. (${JOINS(g)})`) : "";
  return [first, tell.anew(g, t, PARTS.find(([to]) => p.c < to)[1](w))].filter(Boolean).join(" ");
}
/** Touching it, or looking at it, while it's at this. */
export function busy(L, g, t) { const p = now(L, t), late = sky(t).night > 0.5, you = p.hails === g.id, a = told(L).away, r = told(L).ride;
  if (r && t > r.off + 1200 && p.how === "flies") return "The crane isn't here. It's on its way home over the lake.";
  if (r && t > r.from) return !riding.aboard(L, g, t) && t > r.leaves && t < r.lands ? "The crane isn't here. It's up over the lake, with somebody on its back." : r.who.includes(g.id) || t > r.off + 1200 ? "It lets you put your hand on its neck. It's warm, and there's a heart going in there, quicker than yours." : "The crane has somebody getting up on its back, or down off it, and won't be touched just now.";
  if (a && t > a.leaves && !(t > a.lands)) return p.away && floorOf(g.act) === a.at && g.act?.ring !== undefined ? "The crane won't be touched while it's dancing. It goes just out of reach, and looks back." : `The crane isn't here. ${a.out > t || a.out === undefined ? "It's flown off over the lake, to dance with somebody who asked it." : "It's on its way home over the lake."}`;
  if (p.hails && p.how === "comes") return you ? `The crane's ${late ? "up late, and " : ""}on its way to you.` : "The crane's on its way to somebody, and doesn't stop.";
  if (p.hails && late) return you ? "The crane's up late. You hold out your hand, and it looks into it, closely, with one eye. There's nothing in it. It looks at you." : "The crane's up late, and has somebody to look at.";
  return p.how === "dances" || p.how === "comes" ? `The crane won't be touched while it's dancing. It goes just out of reach, and looks back${p.with === g.id || p.among && g.act?.ring !== undefined ? "." : ` to see whether you're coming. (${JOINS(g)})`}` : ""; }
