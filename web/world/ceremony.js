// Where to watch a ceremony from. Few shots, each held: the two of them in the place as it opens; near, both faces seen,
// for all that's said and the vow; then one long shot from beside them, close on their hands for the first ring, drawing
// back and up through the second until their heads fill it, so that it's there before the kiss; and the place again.
// Everybody else's ceremonies, and more or fewer than two people, have a photographer's places (portrait.js).
import * as THREE from "three";
import { clearBetween } from "./camera.js";
import { portrait, bodyOf, between, facing } from "./portrait.js";
import { floorAt } from "/place/floor.js";
import { GATE } from "/place/pavilion/plan.js";

const HOW = { open: "wide", words: "near", vow: "near", name: "near", hands: "near", lantern: "wide", ring: "beside", kiss: "beside", witness: "same", close: "wide" };
const LEAD = { ring: 1900, kiss: -900, open: 0 };                  // when the camera comes, after a step begins (ms): the hands have met, the kiss hasn't begun
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// Which shot it should be now: {how, since}, since the time that tells it from the last.
export function shotAt(rite, now) {
  let shot = null; for (const s of rite.steps ?? []) { const t = s.t + (LEAD[s.do] ?? 700); if (t > now) break; let how = HOW[s.do] ?? "act"; if (how === "beside" && rite.people.length !== 2) how = s.do === "kiss" ? "close" : "act"; if (how === "same" ? shot : shot?.how === how) continue; shot = { how: how === "same" ? "near" : how, since: t }; }
  return shot ?? { how: "wide", since: 0 };
}

// Among the bars and candles of the lattice beside the moon gate, or right before them. Nothing there counts as solid, and stepping back a little, the camera stood in it.
const inLattice = p => Math.abs(p.z) < 6.4 && Math.abs(p.x - GATE.x) < 0.9;

// A view for the camera (camera.js), or null if they can't be seen yet. all: who it's about; others: everybody else.
export function view(rite, all, others, { now, camera, place }) {
  if (!all.length || all.length > 6 || all.some(b => !b.body?.rig)) return null; const shot = shotAt(rite, now), aspect = camera.aspect;
  if (shot.how === "beside") return { rite: rite.id, how: "beside", since: shot.since, drift: 0, exact: true, ...beside(rite, all, others, { aspect, sun: place.state?.sun }) };
  // Before the sleeper, the last of it is seen from low down on the lake's side, with them in it, awake and looking.
  if (rite.place === "sleeper" && shot.how === "wide" && place.gate && rite.steps?.some(s => s.do === "close" && s.t <= now)) { const m = all.reduce((v, b) => v.add(b.pos), new THREE.Vector3()).divideScalar(all.length), from = new THREE.Vector3(m.x + 0.6, m.y + 0.62, Math.min(m.z + 7.4, -73.6)); return { rite: rite.id, how: "wide", since: shot.since, from, at: new THREE.Vector3(m.x * 0.35, 10.4, -95), fov: aspect < 0.8 ? 80 : 60, exact: true, drift: 0.2 }; }
  const side = all.length === 2 && shot.how === "near" ? beside(rite, all, others, { aspect, sun: place.state?.sun }).side : null, P = portrait(all, others, { prefer: side, within: side === null ? null : 1.2, sun: place.state?.sun, lamps: place.lampList, aspect, how: shot.how, past: facing(place) }), h = Math.tan(P.fov * Math.PI / 360) * P.from.distanceTo(P.at);
  if (P.s === 9) return { rite: rite.id, how: shot.how, since: shot.since, from: P.from, at: P.at, fov: P.fov, exact: true, drift: 0.12 };
  const back = P.from.clone().sub(P.at).multiplyScalar(1.1).add(P.at); if (clearBetween(P.from, back) === 1 && !inLattice(back)) P.from.copy(back); if (inLattice(P.from) && P.at.x > GATE.x + 2) P.from.lerp(P.at, (GATE.x + 0.9 - P.from.x) / (P.at.x - P.from.x)); P.at.y += h * (shot.how === "wide" && aspect < 0.8 ? -0.16 : 0.1);                 // a little room above, for the year and their names; on a phone, below, for what's said
  return { rite: rite.id, how: shot.how, since: shot.since, from: P.from, at: P.at, fov: P.fov, exact: true, drift: shot.how === "wide" ? 0.3 : 0.07 };
}

// Which side of the two each ceremony is seen from, so that nobody changes places on the screen between one shot and the next.
const sides = new Map();
// The long shot. It keeps to one side of them, and follows gently wherever hands and heads go.
function beside(rite, two, others, { aspect, sun }) {
  const fov = 28, half = Math.tan(fov * Math.PI / 360), across = Math.min(1, aspect), rings = rite.steps.filter(s => s.do === "ring"), kiss = rite.steps.find(s => s.do === "kiss"), last = rings.at(-1);
  const until = (kiss?.t ?? (last ? last.t + last.ms : 0)) + 300, from0 = last ? Math.max(last.t + 1500, until - 7000) : until - 1;                 // from hands to heads
  const seen = () => { const [a, b] = two.map(bodyOf); let near = null; for (const p of a.hands) for (const q of b.hands) { const d = p.distanceTo(q); if (!near || d < near.d) near = { d, at: p.clone().lerp(q, 0.5) }; } return { a, b, hands: near.at, heads: a.eyes.clone().lerp(b.eyes, 0.5).add(V(0, -0.07, 0)) }; };
  const S = seen(), line = Math.atan2(S.b.eyes.x - S.a.eyes.x, S.b.eyes.z - S.a.eyes.z), D = w => (0.33 + 0.19 * w) / half / across, rise = w => 0.42 - 0.36 * w, O = others.map(o => o.pos.clone().add(V(0, 1.4, 0)));
  const stand = (at, a, w, up) => { const f = at.clone().add(V(Math.sin(a) * D(w), rise(w) * up, Math.cos(a) * D(w))); f.y = Math.max(f.y, floorAt(f.x, f.z, at.y) + 0.5); return f; };
  let best = null; for (const side of [1, -1]) for (const off of [0, 0.22, -0.22, 0.42, -0.42]) for (const up of [1, 1.7]) {
    const a = line + side * Math.PI / 2 + off, h = stand(S.hands, a, 0, up), k = stand(S.heads, a, 1, up); let s = -Math.abs(off) * 1.4 - (up - 1) * 0.3 + (sides.get(rite.id) === side ? 5 : 0);
    for (const [p, q] of [[S.hands, h], [S.heads, k]]) { s -= (1 - clearBetween(p, q)) * 9; for (const o of O) { const t = o.clone().sub(q).dot(p.clone().sub(q)) / p.distanceToSquared(q); if (t > 0.05 && t < 0.95 && q.clone().lerp(p, t).distanceTo(o) < 0.7) s -= 4; } }
    for (const b of [S.a, S.b]) for (const [u, v, r] of b.arms) s -= between(S.hands, h, u, v, r * 0.6) * 0.5;                                     // an arm in front of what's happening
    const far = S.heads.clone().add(V(-Math.sin(a) * 14, 0.4, -Math.cos(a) * 14)); s -= (1 - clearBetween(S.heads, far)) * 1.2; if (sun?.y > 0) s += (sun.x * Math.sin(a) + sun.z * Math.cos(a)) * 0.6;
    if (!best || s > best.s) best = { s, a, up, side };
  }
  sides.set(rite.id, best.side); const hands = S.hands.clone(), heads = S.heads.clone(), at = V(), from = V(), place = now => { const w = ease((now - from0) / (until - from0)); at.lerpVectors(hands, heads, w); from.copy(stand(at, best.a, w, best.up)); };
  place(0); return { from, at, fov, side: best.a, follow(now, dt) { const N = seen(), k = 1 - Math.exp(-dt * 1.6); hands.lerp(N.hands, k); heads.lerp(N.heads, k); place(now); } };
}
