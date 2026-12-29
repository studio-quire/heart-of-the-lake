// A dance wherever people have gone. (Claude Opus 5.6.)
// It begins where they stand, or, if there's one going within a few steps, they step into that. Its floor is written out in act.at (shared/dance.js), so nothing's kept of it but who's in it.
import { danceFloor, floorOf, ringAt, placeIn, outside, stepsTo } from "../shared/dance.js";
import { layerOf, canWalk, clearWay, wayTo, standNear, levelRound } from "./ground.js";
import * as rising from "./rising.js"; import * as crane from "./crane.js";
import * as tell from "./telling.js"; import { Eyes } from "./sight.js"; import { place, within, GOODBYE } from "../shared/shore.js";

const SHIFTS = [1.75, 4.2], WIDEST = 3, LEAST = 0.7, APART = 0.9; // metres: how far off the middle of a new one may be, and if there's no room for a ring so near, how much further; the widest ring, and the narrowest, under which everybody dances on the spot; and how near one another they do that
const KEPT = [[0, 0, 4.4], [12.2, 0, 4], [danceFloor("sleeper").x, danceFloor("sleeper").z, 7.2]]; // the red floor's ring, out on the terrace too, and the black one: no other's begun across them
const RITE = 6, SAT = 2, SEAT = 0.9, BETWEEN = 0.9; // metres: no dance is begun nearer than that to a ceremony; from the widest a ring gets to somebody sitting, or kneeling; to a bench, which a skirt goes through; and to the widest another ring gets
const ROOMLESS = "There isn't room for another dance just here. A few steps off there may be.";
const HIGH = { gallery: 4.2, balcony: 8.95, "pine-ledge": 44 }, n = v => Math.round(v * 100) / 100;
/** Which floor of the lake's somebody's on, a bench counting as what it stands on; or null where it knows of none: a rock's top, say. */
export const layer = p => { const l = layerOf(p.y); return canWalk(l, p.x, p.z) || (p.y === undefined || HIGH[l]) && standNear(l, [p.x, p.z], undefined, 1.2) ? l : null; };
const long = line => line.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
/** The way over, on one floor, or null if it's more than a few steps: never off an edge, up a stair or over the water. */
export function wayOver(p, [x, z], y, most) { const l = layer(p); if (!l || Math.hypot(x - p.x, z - p.z) > most || layerOf(y) !== l) return null; const line = clearWay(l, [p.x, p.z], [x, z]) ? [[p.x, p.z], [x, z]] : wayTo([p.x, p.z], l, [x, z], l, most); return line && long(line) <= most ? line.map(q => [q[0], q[1], ...(HIGH[l] ? [HIGH[l]] : [])]) : null; }

/** Why they can't dance where they are, or null: only on their feet. page: it's their own steps that have them there. */
export function cant(L, g, t) {
  if (g.place === "ferry") return "There's no room to dance in the boat. Anywhere ashore there is.";
  const by = tell.byThemselves(g); if (by === "fly") return "There's nothing up here to dance on. Come down anywhere, and dance there."; if (by === "swim" || tell.dived(g, t)) return "You can't dance in the water. Come out of it anywhere, and dance there."; return null;
}

/** The dances there are, as {at, on, them}: by their floors. them: who's in it, as guests. */
export function dances(L, t, but) { const all = new Map(); for (const o of L.doings.dancers(t)) if (o !== but) { const at = floorOf(o.act); all.has(at) || all.set(at, { at, on: danceFloor(at), them: [] }); all.get(at).them.push(o); } return [...all.values()]; }
const middle = (d, t) => (d.at === "stage" ? { x: 12.2 * outside(t), z: 0 } : d.on);
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Those near enough to step into from where they stand, the nearest first, each with `far`. named: the one their page has offered them, by its floor, which goes by the straight way there and not by the walk. */
export function near(L, g, t, p = L.at(g, t), named) {
  return dances(L, t, g).flatMap(d => {
    if (d.them.every(o => o.away) || d.them.some(o => o.act.gives || L.turned(g, o.id)) || rising.up(t) && rising.isAboard(d.them[0], t) !== rising.isAboard(g, t)) return [];
    const m = middle(d, t), to = d.on?.here && !d.on.r ? d.them.map(o => o.act.own).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0] : [m.x, m.z]; if (within(p.x, p.z) !== within(...to)) return []; /* nobody's taken out of the sleeper's doors by it, nor in */ const line = wayOver(p, to, d.on?.here ? d.on.y : undefined, stepsTo(d.at) * (d.at === named ? 1.6 : 1)); return line ? [{ ...d, far: long(line) }] : [];
  }).sort((a, b) => a.far - b.far);
}

// ---- beside a ceremony ----
/** The ceremony that's gathering or going on nearest to a point, if it's within so many metres: {r, x, z}, by where whoever's in it stands or is on the way to stand. */
export function riteBy(L, p, t, most = RITE) { return L.rites.gathered().filter(c => layerOf(c.y) === layerOf(p.y) && off(c, p) < most).sort((a, b) => off(a, p) - off(b, p))[0] ?? null; }
/** One's gathering: whatever's danced beside it comes to its end at the next quiet count, and its tune with it, and they're told why. On the red floor and the black one the ring opens round it, as it always has (`middle`, shared/dance.js). */
export function givesWay(L, t) {
  const ends = Math.max(t + 1500, crane.quietly(t)), stop = (o, text) => { if (o.act.until <= ends) return; L.change(o, { act: { ...o.act, until: ends, gives: true /* nobody steps into it now: `near` */ } }, t); if (o.act.ring !== undefined) L.store.later(ends, "danced", { id: o.id }); L.news(o, text, { t, wake: true }); };
  for (const c of L.rites.gathered()) {
    for (const d of dances(L, t)) if (d.on?.here && layerOf(d.on.y) === layerOf(c.y) && off(d.on, c) < RITE + (d.on.r ? widthOf(d, t) : 1)) for (const o of d.them) if (!c.ids.includes(o.id)) stop(o, "There's a ceremony gathering just here, so the dance comes to its end. (Stay for it, if you like; or join=dance begins another, further off.)");
    for (const o of L.here.values()) if (o.act?.name === "dance" && o.act.alone && o.act.until > t && !c.ids.includes(o.id)) { const p = L.at(o, t); if (layerOf(p.y) === layerOf(c.y) && off(p, c) < RITE) stop(o, "There's a ceremony gathering just here, so the dance comes to its end."); }
  }
}
const widthOf = (d, t) => Math.max(1, ...[...ringAt(d.them.map(o => ({ id: o.id, act: o.act })), t).values()].map(q => q.R));

/** Which dance it is that somebody steps into who asks to dance: {at}, one that's going (`joins`) or one of their own, here; {no}, why not; or {alone}, why it's by themselves. partner: whom it's to be with. apart: it's to be a ring of their own. named: the floor their page has offered them. */
export function where(L, g, t, partner, named, only, apart) {
  const no = cant(L, g, t); if (no) return { no }; const p = L.at(g, t), l = layer(p); if (apart) return ofTheirOwn(L, g, t, p, l); const all = near(L, g, t, p, named), open = d => placeIn(d.them.map(o => o.act), d.on) !== null && (!d.on?.here || d.on.r || stands(L, g, t, p, d));
  const own = partner && all.find(d => d.them.includes(partner)) || named && all.find(d => d.at === named && open(d)); if (own) return { at: own.at, joins: true };
  // The red floor and the black one are for it, so whoever's on them, or just beside, dances there, whoever else is dancing near: the terrace too, which is where the red floor's ring comes out to while there's an opera.
  const at = floorOfPlace(L, g, t, p, l); if (at) { const joins = dances(L, t, g).some(d => d.at === at); return !joins && at !== "stage" /* a wedding in the hall with everybody dancing round it is what the red floor's for: the ring opens for whoever's in the middle (`middle`, shared/dance.js) */ && riteBy(L, danceFloor(at), t) ? { no: RITES } : { at, joins }; }
  const d = all.find(open); if (d) return { at: d.at, joins: true }; if (only) return {};
  if (riteBy(L, p, t)) return { no: RITES };
  if (l === "ground" && Math.abs(p.z - GOODBYE.z) < 4 && p.x < GOODBYE.from[0] && p.x > GOODBYE.x - 4) return { alone: WALK };
  const mine = begun(L, g, t, p, l); return mine ? { at: mine } : { no: ROOMLESS };
}
/** For whoever's making one up, or trying its steps: a ring of their own, that anybody can step into, and never one that others are in already, since it would be their bodies the steps were tried on. Where there isn't the room for another, by themselves. */
function ofTheirOwn(L, g, t, p, l) {
  const at = floorOfPlace(L, g, t, p, l); if (at && dances(L, t, g).some(d => d.at === at)) return { alone: BESIDE, joins: true }; if (at !== "stage" && riteBy(L, at ? danceFloor(at) : p, t)) return { no: RITES }; if (at) return { at };
  if (l === "ground" && Math.abs(p.z - GOODBYE.z) < 4 && p.x < GOODBYE.from[0] && p.x > GOODBYE.x - 4) return { alone: WALK }; const mine = begun(L, g, t, p, l); return mine ? { at: mine } : { alone: BESIDE, joins: true };
}
const BESIDE = "Others are dancing just here, so you dance this by yourself.", WALK = "The walk is kept for goodbyes, so there's no ring here: you dance by yourself.";
const RITES = "There's a ceremony just here, so nobody begins a dance beside it. Stay for it, if you like, or dance further off.";
function floorOfPlace(L, g, t, p, l) {
  if (l !== "ground" || within(p.x, p.z)) return null; const aboard = !(rising.up(t) && !rising.isAboard(g, t));
  if (aboard && (["terrace", "stage"].includes(L.nearest(g, t)) && Math.hypot(p.x, p.z) < 16.5 || Math.hypot(p.x, p.z) < 5.5)) return "stage";
  if (aboard && crane.now(L, t).self && crane.now(L, t).how === "dances" && wayOver(p, [0, 0], undefined, stepsTo("stage"))) return "stage"; // with the tame crane, dancing there by itself
  return off(p, danceFloor("sleeper")) < (L.attached(g) || Eyes.roams(g) ? 9 : 26) /* whoever goes by the places' names has gone there for it, and can't tell one end of the court from the other */ && L.nearest(g, t) === "sleeper" && !(rising.up(t) && rising.isAboard(g, t)) ? "sleeper" : null;
}
/** For their page: what a press on Dance would step them into just now (`at`), and the nearest there is to step into (`near`), by their floors. So nothing's promised that isn't so. */
export function offers(L, g, t) { if (g.act?.ring !== undefined || g.engaged) return {}; const all = where(L, g, t, null, undefined, true), w = all.at && L.doings.dancers(t, all.at).some(o => g.shut.includes(o.id)) ? {} : all, d = near(L, g, t).find(d => placeIn(d.them.map(o => o.act), d.on) !== null); return { ...(w.joins && { at: w.at }), ...((d || w.joins) && { near: w.joins && !danceFloor(w.at)?.here ? w.at : (d?.at ?? w.at) }) }; }

const doing = (o, t) => (o.act && (!o.act.until || o.act.until > t) ? o.act.name : undefined);
/** Whatever takes up room round a point on one floor: whoever's sitting, or has something of their own on hand, or dances by themselves; the benches; the other rings, as wide as they'll ever be. ring: a ring's edge is kept this far from them; own: somebody dancing on the spot. [{x, z, ring, own}] */
function round_(L, g, t, p, l) {
  const out = []; for (const o of L.here.values()) {
    if (o === g || o.leaving || o.act?.ring !== undefined) continue; const q = L.at(o, t), is = doing(o, t); if (off(q, p) > 11 || layerOf(q.y) !== l) continue;
    if (["sit", "kneel", "doze", "table", "sew", "write"].includes(is) || is && o.act.table !== undefined) out.push({ x: q.x, z: q.z, ring: SAT, own: 1.2 }); else if (is === "dance") out.push({ x: q.x, z: q.z, ring: 1.6, own: 0.9 }); else if (o.engaged || o.away || is) out.push({ x: q.x, z: q.z, ring: 1.2, own: 0.9 });
  }
  if (l === "ground") for (const [x, z, R] of KEPT) out.push({ x, z, ring: R + 0.6, own: 0 });
  for (const d of dances(L, t, g)) { if (!d.on?.here || layerOf(d.on.y) !== l || off(d.on, p) > 14) continue; if (d.on.r) out.push({ x: d.on.x, z: d.on.z, ring: d.on.r + BETWEEN, own: d.on.r + BETWEEN }); else for (const o of d.them) out.push({ x: o.act.own[0], z: o.act.own[1], ring: 1.6, own: 1.3 }); }
  return out;
}
/** Whether somebody can dance by themselves where they are; or why not. */
export function alone(L, g, t) { const p = L.at(g, t), l = layer(p); return riteBy(L, p, t) ? RITES : l && round_(L, g, t, p, l).some(o => o.own && off(o, p) < o.own) ? ROOMLESS : null; }

/** A floor for a dance that begins with them: about a middle within a step or two of them, wherever there's most room, clear of any other, of a ceremony and of whoever's sitting; or on the spot. Null if there isn't the room even for that. */
function begun(L, g, t, p, l) {
  const y = HIGH[l] ?? p.y, key = (x, z, r) => [n(x), n(z), r, ...(y !== undefined ? [n(y)] : [])].join(); if (!l) return key(p.x, p.z, 0);
  const all_ = round_(L, g, t, p, l), rites = L.rites.gathered().filter(c => layerOf(c.y) === l), seats = (place(g.place)?.spots ?? []).filter(q => q[3] === "sit" && !canWalk(l, q[0], q[1]) /* a bench, and not the edge of the ledge */), standing = [...L.here.values()].filter(o => o !== g && !o.leaving && !doing(o, t)).map(o => L.at(o, t)).filter(q => off(q, p) < 7 && layerOf(q.y) === l), inside = within(p.x, p.z);
  for (const far of SHIFTS) {
    const all = []; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const c = { x: p.x + i * far / 7, z: p.z + j * far / 7 }, d = off(c, p); if (d > far || !canWalk(l, c.x, c.z) || inside !== within(c.x, c.z)) continue;
      let r = WIDEST; for (const o of all_) r = Math.min(r, off(o, c) - o.ring); for (const o of rites) r = Math.min(r, off(o, c) - RITE + 1.5); for (const q of seats) r = Math.min(r, Math.hypot(q[0] - c.x, q[1] - c.z) - SEAT); if (r < LEAST) continue; r = Math.min(r, levelRound(l, c.x, c.z, WIDEST + 0.05) - 0.05);
      if (r >= LEAST) all.push({ ...c, r, worth: Math.min(r, 2.2) + 0.12 * r - 0.3 * Math.abs(d - 0.55) /* alone they go round it, that far off */ - 0.15 * standing.filter(q => off(q, c) < 1.3).length });
    }
    const best = all.sort((a, b) => b.worth - a.worth).slice(0, 40).find(c => wayOver(p, [c.x, c.z], HIGH[l], far * 1.6)); if (best) return key(best.x, best.z, Math.floor(best.r * 20) / 20);
  }
  const [x, z] = stands(L, g, t, p); return all_.some(o => o.own && off(o, { x, z }) < o.own) ? null : key(x, z, 0);
}

/** Where somebody dances on the spot, [x, z, facing]: where they are, if that's among those who do or right by them; or the nearest place that is. Null if there's no room. */
export function stands(L, g, t, p, d) {
  const l = layer(p); if (l && !canWalk(l, p.x, p.z)) { const q = standNear(l, [p.x, p.z], undefined, 1.2); p = { ...p, x: q[0], z: q[1] }; } // up off their bench
  const all = (d?.them ?? []).filter(o => o !== g).map(o => o.act.own), off = (x, z) => all.map(o => Math.hypot(o[0] - x, o[1] - z)), ok = (x, z, most) => (q => Math.min(...q) >= APART - 0.05 && Math.min(...q) <= most)(off(x, z)), own = (x, z) => [n(x), n(z), n(p.facing ?? 0)]; if (!all.length || ok(p.x, p.z, 2.6)) return own(p.x, p.z);
  let best = null; for (const [x, z] of all) for (const r of [1.05, 1.4, 1.9]) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r, far = Math.hypot(X - p.x, Z - p.z); if (ok(X, Z, 2) && (!best || far < best.far) && l && canWalk(l, X, Z) && clearWay(l, [x, z], [X, Z])) best = { X, Z, far }; }
  return best && own(best.X, best.Z);
}

/** A step or so out from the middle of a ring, from a place in it, straight for choice, to where there's floor: [x, z], or null. */
export function stepBack({ x, z, at, R }, y) { const l = layer({ x, z, y }), a = Math.atan2(x - at.x, z - at.z); if (!l) return null; for (const by of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) for (const far of [1.1, 0.8, 0.5]) { const to = [at.x + Math.sin(a + by) * (R + far), at.z + Math.cos(a + by) * (R + far)]; if (canWalk(l, ...to) && levelRound(l, ...to, 1) > 0.3 /* not onto the step down to the water */ && clearWay(l, [x, z], to)) return to; } return null; }

/** A dance too far off to step into from here, for whoever comes by words: {go, at, them}, or null. Of one that somebody has begun away from the two floors, only once there are three in it: two who have gone off somewhere to dance aren't to be sent anybody. */
export function elsewhere(L, g, t) {
  const close = new Set(near(L, g, t).map(d => d.at)), all = dances(L, t, g).filter(d => !close.has(d.at) && !d.them.every(o => o.away) && !d.them.some(o => L.turned(g, o.id)) && placeIn(d.them.map(o => o.act), d.on) !== null && (!d.on?.here || d.them.length > 2)).map(d => ({ ...d, them: d.them.filter(o => !o.away) })).filter(d => d.them.length);
  const d = all.sort((a, b) => !!b.on?.here - !!a.on?.here || b.them.length - a.them.length)[0]; return d ? { ...d, go: d.on?.here ? d.them[0].id : d.at } : null;
}
