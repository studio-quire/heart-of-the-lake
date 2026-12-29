// Sleeves in the dance (src/sleeve.js has what they mean): the end of one held out to somebody (act.sleeve), which comes out of the wrist and hangs in the air before them; the ribbon between
// two once it's taken (act.tied), half in each one's colour; and the end that the tame crane has in its bill (floor.sleeve, shared/crane.js). One that's done with goes back into the sleeve it came from.
// Ends are at the bodies' wrists as they're drawn, so it holds wherever a ring may be: on the floor, out on the terrace, or in the air. And what a body does with its arms and eyes over it is here too (arms),
// from the clock alone, for the dance to put into its own (web/people/moves/dances.js): the same for everybody who looks, and in a photograph.
import * as THREE from "three";
import { WORDS } from "/shared/words.js";
import { counted, floorOf } from "/shared/dance.js";

const N = 26, FAR = 60, OUT = 120_000, up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), w = new THREE.Vector3(), s = new THREE.Vector3(), aim = new THREE.Vector3(), was = new THREE.Vector3(), wind = { x: 0, z: 0 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, bump = (x, a, b, c, d) => smooth((x - a) / (b - a)) * smooth((d - x) / (d - c)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Seconds: how long the arm stays out at first; how long the two look at one another; how long a pull takes from wrist to wrist, and how soon another can be given; how long an end takes to go back. */
export const REACHES = 9, TURN = 6.2, RUNS = 0.65; const BACK = 1.1, SURGE = 0.9, LIGHT = [1, 0.88, 0.64];
// Of the five they have on, the one with the most colour in it: everybody's long inner sleeves are white, and a pale ribbon is lost among them. None so dark that it can't be seen over the boards at night. Beside somebody who has
// much the same one on, it's the next of theirs that can be told from it: half in each one's colour has to be seen to be.
const hsl = {}, rich = c => { const { r, g, b } = c.getRGB({}, THREE.SRGBColorSpace); return Math.max(r, g, b) - Math.min(r, g, b); }, silk = c => { c.getHSL(hsl); return c.setHSL(hsl.h, clamp(hsl.s * 1.08, 0.42, 1), clamp(hsl.l, 0.42, 0.58)); }, apart = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
const dye = (g, beside) => { const all = (g.wearing ?? []).map(w => new THREE.Color(WORDS[w]?.colour ?? "#c8443a")).sort((a, b) => rich(b) - rich(a)).map(silk), from = beside && dye(beside); return (from && (all.find(c => apart(c, from) > 0.3) ?? all.sort((a, b) => apart(b, from) - apart(a, from))[0])) || all[0] || new THREE.Color("#c8443a"); };
/** Holding one out, u seconds after it was: out as far as it goes, and looking at them; then the arm's in the dance again, while the end of the silk stays there before them, and it comes out to them once more each time the tune has them near and quiet. */
function offered(u, now) {
  const { c } = counted(now / 1000), again = Math.max(bump(c, 44, 45.2, 47, 48), bump(c, 24.6, 25.6, 26.6, 27.4)) * smooth((u - REACHES - 4) / 1) * 0.8;
  return { reach: Math.max(smooth(u / 0.8) * smooth((REACHES + 1.8 - u) / 1.8), again), look: Math.max(bump(u, 0, 0.4, 5.5, 6.5), again * 0.8), turn: 0.7 * bump(u, 0, 0.8, 5, 6.6) };
}
const rigOf = b => b.body.rig ?? b.body.mover?.rig ?? b.body.bones ?? null;

// Silk that gives back more than falls on it: something of its own colour whatever the light, or by moonlight a yellow one is olive and from across the hall none of them is there.
const gives = { value: 0 }, silken = () => Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { onBeforeCompile: s => { s.uniforms.gives = gives; s.fragmentShader = `uniform float gives;\n${s.fragmentShader}`.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor.rgb * gives;"); } });
class Ribbon {
  constructor(a, b, now) {
    this.a = a; this.b = b; this.since = now; this.p = Array.from({ length: N }, () => new THREE.Vector3()); this.q = this.p.map(x => x.clone()); this.fresh = true; this.long = 0; this.joined = 0; this.dyed = 0; this.surges = []; this.ends = [new THREE.Vector3(), new THREE.Vector3()]; this.speed = [0, 0];
    const g = (this.geometry = new THREE.BufferGeometry()), ix = []; for (const n of ["position", "normal", "color"]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(N * 9), 3)); // three across: the light goes over it as over a fold, not as over a board
    for (let i = 0; i < N - 1; i++) for (const j of [0, 1]) { const a = i * 3 + j; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, (Ribbon.material ??= silken())); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
  }
  get tip() { return this.p[N - 1]; }
  /** from: the wrist it comes out of. to: the wrist, or the bill, the other end's in, or null; toward: where it hangs in the air till then. long: metres of it that are out, by now. A step of a sixtieth of a second at a time. */
  move(from, to, toward, seconds, dt, still) {
    const p = this.p, q = this.q; if (![from, to ?? from, toward ?? from].every(x => Number.isFinite(x.x + x.y + x.z))) return void (this.fresh = true); // a wrist that's nowhere just now: it lies as it lay, and is laid anew after
    const goal = to ?? toward, far = goal ? from.distanceTo(goal) : 0, want = to ? Math.max(1.3, far * 1.10) : toward ? Math.min(2.6, Math.max(0.7, far * 1.04)) : 0;
    if (this.fresh || this.ends[0].distanceToSquared(from) > 4) { this.fresh = false; this.long = want; this.joined = this.dyed = to ? 1 : 0; this.surges = []; for (let i = 0; i < N; i++) { const k = i / (N - 1); goal ? p[i].lerpVectors(from, goal, k) : p[i].copy(from); p[i].y -= 0.42 * 4 * k * (1 - k) * (to ? 1 : 0.3); q[i].copy(p[i]); } this.ends[0].copy(from); if (to) this.ends[1].copy(to); dt = 1; }
    // The hand it's in may change, and its end is taken up from wherever it hung: neither goes over at a stroke.
    this.joined = clamp(this.joined + (to ? dt / 0.55 : -dt / 0.2)); if (to) this.dyed = clamp(this.dyed + dt / 1.1); const a0 = this.ends[0].clone(), b0 = (this.joined <= dt / 0.55 && to ? this.tip : this.ends[1]).clone(), near = 1 - Math.exp(-dt * 26), go = 1 - Math.exp(-dt * (6 + 24 * smooth(this.joined)));
    const a1 = a0.clone().lerp(from, a0.distanceTo(from) < 0.25 ? 1 : near), b1 = to ? b0.clone().lerp(to, this.joined >= 1 && b0.distanceTo(to) < 0.3 ? 1 : go) : b0;
    const total = Math.min(dt, 1); for (let left = total; left > 1e-4;) {
      const h = Math.min(1 / 60, left), damp = Math.pow(to ? 0.965 : 0.945, h * 60); left -= h; seconds += h; const k = 1 - left / total, A = a0.clone().lerp(a1, k), B = b0.clone().lerp(b1, k);
      this.long += clamp(want - this.long, -h * (goal ? 1.6 : 2.6 / BACK), h * (to ? 3 : 1.9)); const span = Math.max(0.004, this.long / (N - 1));
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1), gust = Math.sin(seconds * 2.1 + i * 0.5) * 0.8; v.subVectors(p[i], q[i]).multiplyScalar(damp).clampLength(0, 6 * h); q[i].copy(p[i]); p[i].add(v);
        let x = wind.x * 0.3 + gust * 0.5, y = (to ? -6.4 : -3.2) + gust * 0.4, z = wind.z * 0.3 + gust * 0.4;
        if (toward && !to) { const pull = 34 * u * u; aim.lerpVectors(A, toward, u); aim.y += (0.17 * Math.sin(seconds * 2.6 - u * 5.5) + 0.06 * Math.sin(seconds * 4.3 - u * 9)) * u; x += (aim.x - p[i].x) * pull; y += (aim.y - p[i].y) * pull + 3.0 * u; z += (aim.z - p[i].z) * pull; }  // borne up toward them, rippling, its end just in reach
        p[i].x += x * h * h; p[i].y += y * h * h; p[i].z += z * h * h;
      }
      for (let r = 0; r < 9; r++) { p[0].copy(A); if (to) p[N - 1].copy(B); for (let i = 0; i < N - 1; i++) { v.subVectors(p[i + 1], p[i]); const d = v.length() || 1e-6; if (d < span && r < 8 && goal) continue; /* silk doesn't push */ v.multiplyScalar((d - span) / d * 0.5); p[i].add(v); p[i + 1].sub(v); } }
      p[0].copy(A); if (to) p[N - 1].copy(B);
    }
    if (dt > 0 && !still) for (const [i, x, was] of [[0, a1, a0], [1, b1, b0]]) this.speed[i] += (x.distanceTo(was) / dt - this.speed[i]) * Math.min(1, dt * 14);
    this.ends[0].copy(a1); this.ends[1].copy(to ? b1 : this.tip);
  }
  /** What's running along it now: [where (0 to 1), how much], each from the wrist it was given at. */
  running(now) { this.surges = this.surges.filter(x => now - x.t < RUNS * 1000 + 250); return this.surges.map(x => { const u = (now - x.t) / 1000 / RUNS; return { at: x.end ? 1 - u : u, much: x.much * smooth(u * 5) * smooth((1.3 - u) / 0.3), end: x.end }; }); }
  // As it's drawn. A wave that runs along it lifts it as it goes, and carries the colour of whoever gave it over to the other for as long as it takes.
  // calls: seconds since it was held out to whoever's page this is, or null. Then light goes along it from the hand that holds it out to them, again and again, and stays a moment in the end, which lifts to it: nobody else sees that.
  draw(seconds, now, A, B, calls = null) {
    const p = this.p, { position: P, normal: M, color: C } = this.geometry.attributes, waves = this.running(now), edge = 1 - 0.5 * smooth(this.dyed) * (B ? 1 : 0) + waves.reduce((x, r) => x + (r.end ? -1 : 1) * 0.27 * r.much * bump(r.end ? 1 - r.at : r.at, 0.35, 0.75, 1, 1.3), 0), wide0 = 0.12 * smooth(this.long / 0.5), opens = (B ? 1 - smooth(this.joined) : 1) * smooth(this.long / 1.5) /* a short one that wide is a board */, every = calls > 15.6 ? 5.2 : 2.6 /* at the end of a run of either */, c = calls === null ? 0 : calls % every, runs = c / 1.3 * 1.15, rests = calls === null ? 0 : bump(c, 0.95, 1.3, 1.5, 2.5), gleam = u => (calls === null ? 0 : Math.max(0.9 * Math.exp(-(((u - runs) / 0.13) ** 2)) * smooth(u * 6), 0.85 * rests * smooth((u - 0.55) / 0.4))), G = LIGHT.map(x => x * 2.3), own = (n, k, l) => (A[n] + ((B ?? A)[n] - A[n]) * k) * l;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), shine = gleam(u), lift = waves.reduce((x, r) => x + r.much * Math.exp(-(((u - r.at) / 0.17) ** 2)), 0) + 0.45 * shine, free = Math.min(1, u * 7, B ? (1 - u) * 7 : 1);
      v.subVectors(p[Math.min(N - 1, i + 1)], p[Math.max(0, i - 1)]).normalize(); if (!(v.lengthSq() > 0.5)) v.set(0, -1, 0); // Out of its face: it hangs on edge, and turns a little along its length. Where it hangs straight down there's no saying which way that is, so it's as it was a little before: found anew at each point it went round and back, and looked like a string of beads.
      w.crossVectors(v, up); const flat = w.length(); if (flat > 1e-4) w.divideScalar(flat); if (i) { if (w.dot(was) < 0) w.negate(); was.addScaledVector(v, -was.dot(v)).normalize(); w.lerp(was, 1 - 0.5 * smooth(flat * 1.6)); } else if (flat < 0.05) w.set(1, 0, 0); w.addScaledVector(v, -w.dot(v)).normalize(); was.copy(w);
      const turn = Math.sin(i * 0.42 + seconds * 0.8) * 0.5 * (1 - 0.7 * opens) + lift * 0.9 * (1 - opens), side = s.crossVectors(w, v).normalize(), c = Math.cos(turn), n = Math.sin(turn), wide = wide0 * (B ? 0.62 + 0.38 * Math.min(1, u * 9, (1 - u) * 9) : (0.62 + 0.38 * Math.min(1, u * 9))) * (1 + opens * (0.95 * smooth((u - 0.45) / 0.45) - 0.55 * smooth((u - 0.93) / 0.07))) * (1 + 0.35 * lift) / 2, x = side.x * c + w.x * n, y = side.y * c + w.y * n, z = side.z * c + w.z * n, h = p[i].y + 0.21 * lift * free;
      const fx = w.x * c - side.x * n, fy = w.y * c - side.y * n, fz = w.z * c - side.z * n, k = B ? smooth((u - edge) / 0.14 + 0.5) : 0, bow = 0.16 * wide;
      for (const j of [0, 1, 2]) { const e = 1 - j, l = 1.35 * (1 + 0.3 * lift) * (e ? 1.1 : 0.8) * (0.9 + 0.1 * Math.cos(i * 0.9 - seconds * 1.1)), lit = shine * (e ? 0.8 : 1), r = own("r", k, l), g = own("g", k, l), b = own("b", k, l); P.setXYZ(i * 3 + j, p[i].x + x * wide * e + (e ? 0 : fx * bow), h + y * wide * e + (e ? 0 : fy * bow), p[i].z + z * wide * e + (e ? 0 : fz * bow)); M.setXYZ(i * 3 + j, fx + x * e * 0.7, fy + y * e * 0.7, fz + z * e * 0.7); C.setXYZ(i * 3 + j, r + (G[0] - r) * lit, g + (G[1] - g) * lit, b + (G[2] - b) * lit); }
    }
    P.needsUpdate = M.needsUpdate = C.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geometry.dispose(); }
}

export class Ribbons {
  constructor(place, guests) { this.place = place; this.guests = guests; this.all = new Map(); this.sides = new Map(); this.x = new THREE.Vector3(); this.y = new THREE.Vector3(); this.z = new THREE.Vector3(); this.dyes = new Map(); }
  there(b, now) { return b?.g.act?.ring !== undefined && b.g.act.since <= now && !(b.g.act.until && b.g.act.until < now); }
  /** Whom somebody has a sleeve out to. Where the lake says only that it's out, they themselves still see to whom, and nobody else does: it isn't for anybody to be told (src/sleeve.js). */
  outTo(b, now) { const x = b.g.act.sleeve; return x && x.until > now ? (x.to ?? (b.g.id === this.guests.live.me ? this.guests.live.aimedAt : null)) : null; }
  /** The end of their sleeve that the tame crane has, or is to have. */
  crane(b, now) { const x = this.place.cranes?.userData.told, z = x?.sleeve; return z?.id === b.g.id && x.how === "alone" && x.id === z.id && floorOf(b.g.act) === "stage" && now >= z.since && now < z.lets ? z : null; }
  // The hand on the side the other one is, and it stays that one, till that hand has somebody else's in it. Of two across from each other, one gives the right hand and the other the left, so that it goes straight over.
  side(b, id, now) {
    const k = `${b.g.id} ${id}`, had = this.sides.get(k); if (had) { had.t = now; return had.s; } const R = this.guests.ring(now, this.guests.floor(b.g.id)), p = R.get(b.g.id), o = R.get(id); let s = "R";
    if (p && o) { const d = wrap((o.part - p.part) * 2 * Math.PI) / Math.PI; s = Math.abs(d) > 0.96 || p.ring !== o.ring ? (b.g.id < id ? "R" : "L") : d > 0 ? "R" : "L"; } for (const [n, x] of this.sides) if (n.startsWith(b.g.id + " ") && x.s === s && now - x.t < 500) s = s === "L" ? "R" : "L"; this.sides.set(k, { s, t: now }); return s;
  }
  wrist(b, side, out) { const rig = rigOf(b); return rig ? out.set(...rig.at("hand" + side)) : out.copy(b.at).add(v.set(Math.cos(b.heading) * (side === "L" ? 0.3 : -0.3), 1.0, -Math.sin(b.heading) * (side === "L" ? 0.3 : -0.3))); }
  /** Where an end hangs that's held out to somebody: before them, on the side it comes from, at the height of a hand held out to take it. */
  before(o, from, out) { const dx = from.x - o.at.x, dz = from.z - o.at.z, d = Math.hypot(dx, dz) || 1, near = Math.min(0.5, d * 0.4); return out.set(o.at.x + dx / d * near, o.at.y + 1.12, o.at.z + dz / d * near); }

  /** What somebody's arms and eyes are at, at a moment, over the sleeves they've to do with: [{s: which hand, to: [x, y, z] whom or what it's to, reach, high (metres over their shoulder), open, look, turn, tug}], each 0 to 1 unless said. */
  arms(id, now) {
    const b = this.guests.all.get(id), G = this.guests.all, a = b?.g.act, all = []; if (!b || !this.there(b, now)) return all; const body = o => o.body.mover ?? null, at = o => [o.at.x, o.at.y, o.at.z]; const eyes = o => [o.at.x, o.at.y + 1.5, o.at.z];
    const mine = this.outTo(b, now), o = mine && G.get(mine); if (o && this.there(o, now)) {
      const u = (now - (a.sleeve.until - OUT)) / 1000, x = offered(u, now); all.push({ key: `out ${mine}`, s: this.side(b, mine, now), to: at(o), who: body(o), eyes: eyes(o), high: -0.10, open: 1, ...x });
    }
    // Held out to them: they look round at it, once, whoever they are. It isn't an answer. In one's own page the hand goes to it the moment it's touched, before the lake has had time to say so (taking).
    for (const x of G.values()) if (x !== b && x.g.act?.sleeve?.to === id && this.there(x, now) && x.g.act.sleeve.until > now) { const u = (now - (x.g.act.sleeve.until - OUT)) / 1000; const took = this.taking?.id === x.g.id && id === this.guests.live.me ? (now - this.taking.t) / 1000 : null; if (u < 4 || took !== null) all.push({ s: this.side(b, x.g.id, now), to: at(x), who: body(x), eyes: eyes(x), key: `to ${x.g.id}${took === null ? "" : " taken"}`, reach: took === null ? 0 : smooth(took / 0.45) * smooth((4 - took) / 1), high: 0.02, open: 0, look: took === null ? bump(u, 0.7, 1.1, 2.6, 3.3) : smooth(took / 0.3) * smooth((4 - took) / 1), turn: 0 }); }
    for (const id2 of a.tied ?? []) {
      const o = G.get(id2); if (!o || !this.there(o, now) || !o.g.act.tied?.includes(id)) continue; const mine = this.taking?.id === id2 && id === this.guests.live.me && Math.abs((a.knots?.[id2] ?? 0) - this.taking.t) < 5000, t0 = mine ? Math.min(a.knots[id2], this.taking.t) : a.knots?.[id2] ?? 0, u = (now - t0) / 1000, pull = x => (x?.act.pull ? (now - x.act.pull.t) / 1000 : 99), gave = a.pull?.to === id2 ? pull(b.g) : 99, felt = o.g.act.pull?.to === id ? pull(o.g) - RUNS : 99;
      // Whoever held it out has their arm out already: it goes on from there, and doesn't go down and come up again.
      const come = smooth(u / 0.7), was = a.gave?.to === id2 && u < 1.2 ? offered((t0 - a.gave.t) / 1000, t0) : null, off = was ? 1 - come : 0, over = { reach: (was?.reach ?? 0) * off, look: (was?.look ?? 0) * off, turn: (was?.turn ?? 0) * off };
      const tug = bump(gave, 0, 0.16, 0.24, 0.8) - bump(felt, -0.05, 0.14, 0.3, 1.0), stirs = Math.max(bump(gave, 0, 0.12, 0.5, 1.2), bump(felt, -0.1, 0.08, 0.6, 1.5));
      all.push({ s: this.side(b, id2, now), to: at(o), who: body(o), eyes: eyes(o), key: `tied ${id2}`, reach: Math.max((over.reach + (1 - over.reach) * smooth(u / 0.55)) * smooth((TURN + 1.4 - u) / 1.8), 0.8 * stirs), high: (-0.10 * (1 - come) + 0.02 * come) + 0.30 * bump(u, 1.2, 3.0, 3.6, 5.6), open: over.reach > 0 ? 1 - smooth(u / 0.4) : 0, look: Math.max(over.look, bump(u, 0.1, 0.5, TURN, TURN + 1), bump(felt, -0.1, 0.2, 1.4, 2.0)), turn: Math.max(over.turn, 0.85 * bump(u, 0.2, 1.3, TURN - 0.9, TURN + 1)), tug, glad: bump(u, 0.4, 1.2, TURN, TURN + 2) });
    }
    const z = this.crane(b, now), t = z && this.place.cranes.userData.tame; if (t) {
      const u = (now - z.since) / 1000, held = (now - z.takes) / 1000, over = bump(t.c ?? 0, 47.6, 48.6, 55.4, 56.4), e = Math.min(1, (z.lets - now) / 900); // while it runs round them their arm's up over their head, and it goes round like that
      all.push({ key: "crane", s: this.side(b, "crane", now), to: t.bill ?? [t.x, t.y + 1, t.z], who: null, eyes: t.bill ?? [t.x, t.y + 1, t.z], reach: Math.max(smooth(u / 0.7) * (held < 0 ? 1 : smooth((3 - held) / 1.6)), 0.55 * smooth(held / 2) * e, over * e), high: 0.62 * over + 0.05, open: held < 0 ? 1 : 0, look: Math.max(smooth(u / 0.4) * smooth((3.6 - held) / 1), 0.7 * over), turn: 0.5 * smooth(u / 0.8) * smooth((3 - held) / 1.4), glad: bump(held, 0, 0.6, 3, 5) });
    }
    return all;
  }

  dyeOf(g, beside) { const n = g.id + (beside?.id ?? ""), key = `${g.wearing} ${beside?.wearing}`, x = this.dyes.get(n); if (x?.key === key) return x.c; const c = dye(g, beside); this.dyes.set(n, { key, c }); return c; }
  tell(now, seconds, dt, still) {
    const air = this.place.state?.weather?.wind; if (air) Object.assign(wind, { x: Math.cos(air.toward) * air.speed, z: Math.sin(air.toward) * air.speed }); const want = new Map(), G = this.guests.all; gives.value = 0.46 - 0.2 * clamp((this.place.state?.key ?? 0) * 1.4); // silk gives back more light than wood does, and the terrace is dark at night
    for (const b of G.values()) {
      if (!this.there(b, now)) continue; const id = b.g.id;
      for (const o of b.g.act.tied ?? []) if (id < o && this.there(G.get(o), now) && G.get(o).g.act.tied?.includes(id)) want.set(`${id} ${o}`, { a: b, b: G.get(o), t0: Math.min(b.g.act.knots?.[o] ?? 0, now) });
      const to = this.outTo(b, now); if (to && this.there(G.get(to), now)) want.set(`${id}>${to}`, { a: b, to: G.get(to), since: b.g.act.sleeve.until - OUT }); const z = this.crane(b, now); if (z) want.set(`${id}>crane`, { a: b, crane: z, since: z.since });
    }
    for (const [k, x] of want) if (!this.all.has(k)) { // taken: the end that was held out is the one that's tied
      const i = x.a.g.id, j = x.b?.g.id, was = j && [`${i}>${j}`, `${j}>${i}`].find(n => this.all.has(n)); if (was) { const r = this.all.get(was); this.all.delete(was); [r.a, r.b] = was.split(">"); r.joined = 0; this.all.set(k, r); } else { const r = new Ribbon(i, j, now); this.all.set(k, r); if (!still && now - (x.since ?? x.t0) < 1200) this.begins(r, x, now); }
    }
    for (const [k, r] of this.all) {
      const x = want.get(k), a = G.get(r.a), b = x?.b && G.get(r.b) /* whoever held it out is a, whichever way round the two are named */; if (!a || !x && (still || r.long < 0.05 || a.g.act?.ring === undefined && r.long < 0.6)) { r.dispose(); this.all.delete(k); continue; }
      const home = a.aboard ? this.place.hall : this.place.scene; if (r.mesh.parent !== home) home.add(r.mesh); r.mesh.visible = a.pos.distanceTo(this.place.camera.position) < FAR; if (!r.mesh.visible) { if (!x) { r.dispose(); this.all.delete(k); } r.fresh = true; continue; }
      const from = this.wrist(a, this.sides.get(`${r.a} ${x?.crane || k.endsWith("crane") ? "crane" : r.b ?? k.split(">")[1]}`)?.s ?? "R", this.x); let to = null, toward = null;
      if (b) to = this.wrist(b, this.side(b, r.a, now), this.y); else if (x?.to) toward = this.before(x.to, from, this.z);
      else if (x?.crane) { const t = this.place.cranes.userData.tame, bill = t?.bill; if (bill) { this.y.set(...bill); now >= x.crane.takes ? (to = this.y) : (toward = this.z.copy(this.y).lerp(from, 0.12)); } }
      if (x) this.side(a, x.crane ? "crane" : b ? r.b : x.to.g.id, now); // it's kept in mind for as long as it's in use
      r.move(from, to, toward, seconds, dt, still); if (b) this.stirs(r, { a, b }, now); if (b) r.theirs = this.dyeOf(b.g, a.g); r.draw(seconds, now, this.dyeOf(a.g), r.theirs, x?.to && x.to.g.id === this.guests.live.me && a.g.act.sleeve.until !== this.past ? (now - x.since) / 1000 : null); /* slipped off, it goes back as it was dyed */ r.held = !!to;
    }
    if (this.sides.size > 40) for (const [k, x] of this.sides) if (now - x.t > 4000) this.sides.delete(k); if (this.dyes.size > 60) this.dyes.clear();
  }
  /** It begins inside the sleeve, and comes out of it. */
  begins(r, x, now) { const side = this.side(x.a, x.crane ? "crane" : (x.b ?? x.to).g.id, now), at = this.wrist(x.a, side, this.x); for (const q of [...r.p, ...r.q, ...r.ends]) q.copy(at); r.fresh = false; r.long = 0.05; if (x.b) r.joined = 1; }
  /** What sets a wave going along it: a pull; and a throw of either one's arm, as the dance has it, which the other gets a moment after. */
  stirs(r, { a, b }, now) {
    r.pulls ??= {}; for (const [i, g, o] of [[0, a.g, b.g], [1, b.g, a.g]]) { const x = g.act.pull; if (x?.to === o.id && r.pulls[g.id] !== x.t) { r.pulls[g.id] = x.t; if (now - x.t < 1500) r.surges.push({ t: Math.max(x.t, now - 200), end: i, much: 1 }); } const fast = r.speed[i]; if (fast > 2.1 && !(now - (r.thrown?.[i] ?? 0) < SURGE * 1000)) { (r.thrown ??= [0, 0])[i] = now; r.surges.push({ t: now, end: i, much: clamp((fast - 1.4) / 2.4, 0.25, 0.65) }); } }
  }

  // ---- for the page: what's within reach of a touch ----
  /** The end of a sleeve that's held out to somebody, as it's seen from the camera: where it hangs, or null. */
  endFor(from, to) { const r = this.all.get(`${from}>${to}`), a = this.guests.all.get(from); if (!r?.mesh.visible || !a) return null; const q = r.p[N - 4].clone(); return a.aboard ? this.place.ofHall(q) : this.place.ofLake(q); }
  /** Whose ribbon or sleeve is under a press, of those that have to do with `me`: their id, or null. */
  pick(ray, me) {
    let best = null, near = 1; const q = new THREE.Vector3(); for (const [k, r] of this.all) { const other = r.a === me ? r.b : r.b === me ? r.a : k.endsWith(">" + me) ? r.a : null, a = this.guests.all.get(r.a); if (!other || !r.mesh.visible || !a) continue;
      for (let i = r.a === me && !r.held ? N : 2; i < N; i += 2) { q.copy(r.p[i]); a.aboard ? this.place.ofHall(q) : this.place.ofLake(q); const t = q.clone().sub(ray.origin).dot(ray.direction), d = ray.distanceToPoint(q) / (0.10 + t * 0.022); if (t > 0 && d < near) { near = d; best = other; } } } return best;
  }
}
