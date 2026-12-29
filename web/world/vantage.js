// What's in the way of a photograph, found by looking and not from a list. The list (wallBetween, clearBetween) knows floors, columns and tiles; a photograph also has candles, the board over the
// gallery, a stair's beams, a lantern hung at head height, a willow, a door standing open and rock before it, and whatever's built next, and any of them can be all there is of it. So the place is drawn
// small, for its depths only: first from people's own faces outward, which says at once from everywhere round them whether their face can be seen; then from the few best places to stand,
// to see what the picture would really have in it. Photographs only: it costs a few small drawings. (Claude Opus 5.6.)
import * as THREE from "three";
import { fullScreen, flatCamera } from "/place/sky.js";
import { floorAt } from "/place/floor.js";
import { portrait, listening, inGrotto, nearer, bodyOf, between, turned, lattice, dived } from "/world/portrait.js";
import { worth, curtain } from "/world/worth.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, NEAR = 0.12;
// North, south, east, west and up, each with what's to its right and over it. Nobody's taken from under their feet.
const WAYS = [[V(1, 0, 0), V(0, 0, 1)], [V(-1, 0, 0), V(0, 0, -1)], [V(0, 0, 1), V(-1, 0, 0)], [V(0, 0, -1), V(1, 0, 0)], [V(0, 1, 0), V(1, 0, 0)]].map(([ahead, right]) => ({ ahead, right, over: V().crossVectors(right, ahead) }));

/** Small drawings of the place, depths only, side by side on one sheet that's read back once. views: [{at, ahead, right, over, fov, aspect, far}]. Gives, for each, away(u, v): how far off along
 *  `ahead` what's there is (Infinity: nothing), with u and v from 0 to 1, right and up. hide: objects left out. */
class Sheet {
  constructor(place) { this.place = place; this.cam = new THREE.PerspectiveCamera(); this.read = fullScreen("precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; void main() { o = vec4(texture(t, q).r, 0., 0., 1.); }", { t: { value: null } }); }
  draw(views, w, h, hide, about) {
    const { place, cam } = this, r = place.renderer, across = Math.ceil(Math.sqrt(views.length * h / w)) || 1, down = Math.ceil(views.length / across), W = across * w, H = down * h;
    if (this.on?.width !== W || this.on?.height !== H) { this.on?.depthTexture.dispose(); this.on?.dispose(); this.out?.dispose(); this.on = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); this.out = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
    const aloft = place.hallNow.up && place.side === "hall" ? place.hall : null, was = hide.filter(o => o?.visible); for (const o of was) o.visible = false;
    const eye = place.eye.value, eyeWas = eye.clone(); try { // whatever goes wrong, everybody's there again after it, or the photograph would be of nobody
    // Leaves are thinned by how far off they are, and it's the camera's eye they go by.
    eye.copy(about); if (aloft) eye.applyMatrix4(aloft.matrixWorld); place.trees?.userData.choose(eye, place.q.detail); place.lotus?.userData.choose(eye, place.q.detail);
    place.scene.updateMatrixWorld(); cam.layers.mask = place.camera.layers.mask; r.setRenderTarget(this.on); this.on.scissorTest = false; this.on.viewport.set(0, 0, W, H); r.setRenderTarget(this.on); r.clear(); this.on.scissorTest = true;
    views.forEach((v, i) => {
      const x = i % across * w, y = Math.floor(i / across) * h; this.on.viewport.set(x, y, w, h); this.on.scissor.set(x, y, w, h); r.setRenderTarget(this.on);
      cam.matrixAutoUpdate = true; cam.position.copy(v.at); cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v.right, v.over, v.ahead.clone().negate())); if (aloft) { cam.position.applyMatrix4(aloft.matrixWorld); cam.quaternion.premultiply(aloft.quaternion); }
      cam.fov = v.fov; cam.aspect = v.aspect ?? 1; cam.near = NEAR; cam.far = v.far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(place.scene, cam);
    });
    } finally { for (const o of was) o.visible = true; eye.copy(eyeWas); r.setRenderTarget(null); } this.read.material.uniforms.t.value = this.on.depthTexture; r.setRenderTarget(this.out); r.render(this.read.scene, flatCamera); const d = new Float32Array(W * H * 4); r.readRenderTargetPixels(this.out, 0, 0, W, H, d); r.setRenderTarget(null); if (d[3] !== 1) throw new Error("no depths came back"); /* or everything would be a wall, and it would go by nothing at all */
    return views.map((v, i) => { const x = i % across * w, y = Math.floor(i / across) * h, q = (a, b) => d[((y + Math.min(h - 1, Math.max(0, b))) * W + x + Math.min(w - 1, Math.max(0, a))) * 4]; return { v, w, h, away: (u, k) => { const z = q(Math.floor(u * w), Math.floor(k * h)); return z < 0.999999 ? NEAR * v.far / (v.far - z * (v.far - NEAR)) : Infinity; } }; });
  }
}
const sheets = new WeakMap(), sheet = place => sheets.get(place) ?? sheets.set(place, new Sheet(place)).get(place);
// Rain, grass and the water never hide a face, and cost the most to draw. Nor are the plain figures of whoever's further off walls (they're all drawn together, whoever they are): portrait.js minds them.
const thin = place => [place.grass, place.water?.mesh, ...(place.moving ?? []), ...(place.farFigures?.sets ?? []).flatMap(s => s.all)];

/** From each of these points outward, as far as `far` metres. open(i, p): how much of the i-th is seen from p, 0 to 1. everybody: whose bodies aren't walls. */
export function outward(place, points, everybody, far = 15) {
  const N = 112, tiles = sheet(place).draw(points.flatMap(at => WAYS.map(w => ({ at, ...w, fov: 90, far }))), N, N, [...thin(place), ...everybody.map(b => b.body.object)], points[0]), t = V(), hung = curtain(place);
  return { far, points, open(i, p) {
    const o = points[i]; if (hung(o, p)) return 0; t.copy(p).sub(o); let best = null, most = 0; WAYS.forEach((w, k) => { const a = t.dot(w.ahead); if (a > most) { most = a; best = k; } }); if (best === null || -t.y > most * 1.2) return 1;      // from under them
    const w = WAYS[best], T = tiles[i * WAYS.length + best], u = (t.dot(w.right) / most + 1) / 2, v = (t.dot(w.over) / most + 1) / 2; let seen = 0, all = 0;
    for (const [a, b, much] of [[0, 0, 3], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) { all += much; if (T.away(u + a * 1.3 / N, v + b * 1.3 / N) > Math.min(most, far * 0.98) + 0.12) seen += much; }
    return seen / all;
  } };
}

const DISC = [[0, 0], [0.09, 0], [-0.09, 0], [0, 0.10], [0, -0.11], [0.06, 0.07], [-0.06, 0.07], [0.05, -0.07], [-0.05, -0.07]];
/** What each of these cameras ({from, at, fov}) would have in it: {faces: how much of each face is seen, 0 to 1; bodies: the same of all of them, on the whole; before: how much of the picture is
 *  taken up by things standing well in front of them; halo: something nearer close round their heads; beyond: how much is seen of what's worth having behind them, thing (worth.js), 0 to 1}. of: [{eyes, crown, feet}], bodies as portrait.js has them; its: the entries they're of; hide: entries who won't be drawn. */
export function tried(place, cameras, of, its, { hide = [], aspect = 1.5, thing = null } = {}) {
  const w = 132, h = Math.round(w / aspect), up = V(0, 1, 0), hung = curtain(place), views = cameras.map(c => { const ahead = c.at.clone().sub(c.from).normalize(), right = V().crossVectors(ahead, up).normalize(); return { at: c.from, ahead, right, over: V().crossVectors(right, ahead), fov: c.fov, aspect, far: Math.max(thing ? Math.min(20, thing.at.distanceTo(c.from) + 2) : 0, ...of.map(b => b.eyes.distanceTo(c.from) + 1.5)) }; });
  const deep = its.some(dived) /* then whatever's over the water is before them, the terrace too */, feet = Math.min(...of.map(b => b.feet.y)), p = V(), about = of.reduce((s, b) => s.add(b.eyes), V()).divideScalar(of.length);
  return sheet(place).draw(views, w, h, [...thin(place), ...its.map(b => b.body.object), ...hide.map(b => b.body.object)], about).map(({ v, away }) => {
    const tan = Math.tan(v.fov * D / 2), clear = (q, slack, out = false) => { p.copy(q).sub(v.at); const z = p.dot(v.ahead), x = p.dot(v.right) / (z * tan * aspect), y = p.dot(v.over) / (z * tan); return z > NEAR && (Math.abs(x) < 0.98 && Math.abs(y) < 0.98 ? away((x + 1) / 2, (y + 1) / 2) > z - slack : out); };      // out: what's said of whatever's past the edge
    // Those it's of aren't drawn, or they'd be in the way of themselves; so whether one's before another is worked out: a head, and what's under it.
    const behind = (b, q) => of.some(c => c !== b && (between(q, v.at, c.skull, c.crown, 0.15) > 0 || between(q, v.at, c.feet, c.eyes.clone().setY(c.eyes.y - 0.32), 0.21) > 0));
    const faces = of.map(b => DISC.filter(([x, y]) => { const q = b.eyes.clone().addScaledVector(v.right, x).addScaledVector(up, y); return clear(q, 0.22) && !behind(b, q) && !hung(q, v.at); }).length / DISC.length);
    // Close round a head, something nearer than it is: a lantern that seems to grow out of it, a post it leans on.
    const halo = of.reduce((s, b) => s + [0, 1, 2, 3, 4].filter(i => !clear(b.eyes.clone().addScaledVector(v.right, Math.cos(i * 0.785) * 0.27).addScaledVector(up, 0.06 + Math.sin(i * 0.785) * 0.27), 0.4, true)).length / 5, 0) / of.length;
    // And what's worth having behind them: how much of it is in the picture with nothing before it. Of a big thing, or many, some is enough.
    const beyond = !thing ? 0 : Math.min(1, thing.points.filter(q => { p.copy(q).sub(v.at); const z = p.dot(v.ahead), x = p.dot(v.right) / (z * tan * aspect), y = p.dot(v.over) / (z * tan); if (z < NEAR || Math.abs(x) > 0.96 || Math.abs(y) > 0.96) return false; const a = away((x + 1) / 2, (y + 1) / 2); return (a === Infinity || a > z - 0.45) && !of.some(c => between(q, v.at, c.skull, c.crown, 0.16) > 0 || between(q, v.at, c.feet, c.eyes, 0.24) > 0); }).length / thing.points.length / thing.enough);
    let seen = 0, all = 0; for (const b of of) for (let i = 1; i < 7; i++) for (const x of [-0.13, 0.13]) { const q = b.eyes.clone().lerp(b.feet, i / 7).addScaledVector(v.right, x); p.copy(q).sub(v.at); const z = p.dot(v.ahead); if (z < NEAR || Math.abs(p.dot(v.over)) > z * tan * 0.98) continue; all++; if (clear(q, 0.3)) seen++; }
    // Before them: nearer than two thirds of the way, and not the floor. What's across the middle counts for more than what's in a corner.
    let before = 0, sum = 0; const d = Math.min(...of.map(b => b.eyes.distanceTo(v.at))); for (let j = 1; j < 24; j++) for (let i = 1; i < 36; i++) { const x = i / 18 - 1, y = j / 12 - 1, much = 1.25 - Math.max(Math.abs(x), Math.abs(y)) * 0.75; sum += much; const z = away(i / 36, j / 24); if (z > d * 0.66) continue; p.copy(v.at).addScaledVector(v.ahead, z).addScaledVector(v.right, x * tan * aspect * z).addScaledVector(v.over, y * tan * z); if (p.y > (deep ? 0.1 : Math.max(feet - 1, floorAt(p.x, p.z, feet + 0.3)) + 0.25)) before += much; }
    return { faces, bodies: all ? seen / all : 1, before: before / sum, halo, beyond };
  });
}
/** The best of some cameras, each with `s`, how well its photographer thought of it, once it's been seen what's really there. */
export function choose(place, cameras, of, its, { hide = [], aspect = 1.5, faces = 7, before = 9, thing = null } = {}) {
  const T = tried(place, cameras, of, its, { hide, aspect, thing }); let best = null;
  cameras.forEach((c, i) => { const t = T[i], mean = t.faces.reduce((a, b) => a + b, 0) / t.faces.length, s = c.s - (1 - mean) * faces - (1 - Math.min(...t.faces)) * faces * 0.4 - t.faces.filter(x => x < 0.34).length * 5 /* somebody left out of their own photograph */ - (1 - t.bodies) * 1.6 - t.before * before - t.halo * 1.5 + t.beyond * (thing?.much ?? 0); if (!best || s > best.was) best = Object.assign(c, { was: s, seen: t });
    if (globalThis.photoTries) globalThis.photoTries.push(
      [c.a?.toFixed(2), c.near, c.fov.toFixed(0), c.s.toFixed(1), s.toFixed(1), mean.toFixed(2), t.before.toFixed(2), t.halo.toFixed(1), t.beyond.toFixed(1)].join(" ")); });
  return best;
}

/** What outward() sees from the faces of whoever it's of, for portrait() and asked(); eight of them at most, or it would take as long as the photograph. */
export const looked = (place, mine, rest, far) => outward(place, mine.slice(0, 8).map(b => bodyOf(b).eyes), [...mine, ...rest], far);

/** Places to stand from which somebody has a thing beyond them (worth.js), from straight behind them round to where they're at one side of the picture and it's at the other, and their face is seen in
 *  profile or a little past it: at a few distances of lens. P: the best that portrait() thought of. These are as good as that but for how much there is of their faces; what the thing itself is worth is added
 *  when it's seen from there (choose). Gives the best few, from different sides. */
function withIt(P, S, others, { thing, how, aspect, seen }) {
  const n = S.length, eyes = S.reduce((v, s) => v.add(s.eyes), V()).divideScalar(n), top = Math.max(...S.map(s => s.crown.y)), foot = Math.min(...S.map(s => s.feet.y)), to = Math.atan2(thing.at.x - eyes.x, thing.at.z - eyes.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), facesFrom = f => S.reduce((t, b) => t + turned(b, f), 0) * 2 / n, base = P.s - facesFrom(P.from), all = [];
  for (const off of [0, 0.12, 0.28, 0.45, 0.62, 0.8, 0.95, 1.1, 1.3].flatMap(a => (a ? [a, -a] : [a]))) for (const lens of thing.near ? [46, 56, 64] : [36, 46, 56, 62]) for (const high of how === "wide" ? [3.6, 4.6] : thing.near ? [1.5, 2.0, 2.6, 3.4] : [2.0, 2.6, 3.4]) {
    const tan = Math.tan(lens * D / 2), half = Math.atan(tan * aspect), a = to + off, side = V(-Math.cos(a), 0, Math.sin(a)), wide = Math.max(...S.map(b => Math.abs(side.dot(b.eyes.clone().sub(eyes))))) + 0.45, d = Math.max(high / 2 / tan, wide / (tan * aspect) / 0.7);
    for (const up of [0.08, 0.45]) for (const lift of [0, 0.22, 0.42]) {
      const from = V(eyes.x - Math.sin(a) * d, eyes.y + up, eyes.z - Math.cos(a) * d); from.y = Math.max(from.y, floorAt(from.x, from.z, foot + 0.5) + 1.1);
      // Whoever it's of a third of the way in from one side, and it on the other, as near as there's room for that.
      const apart = wrap(Math.atan2(thing.at.x - from.x, thing.at.z - from.z) - a), aside = Math.sign(apart) * Math.min(Math.abs(apart) / 2, Math.max(0, half - Math.atan(wide / d)) * 0.76), look = a + aside, r = d * Math.cos(aside), at = V(from.x + Math.sin(look) * r, top + 0.15 - high / 2 + lift * high, from.z + Math.cos(look) * r);
      let s = base + facesFrom(from) - Math.abs(lens - 40) * 0.012 - Math.max(0, (top + 0.15 - high * (1 - lift) - foot) / (top - foot) - 0.28) * 3 /* cut above the knee */ - (how === "wide" ? 0 : Math.max(0, high - 2.4) * 0.3) - Math.abs(off) * 0.1; S.forEach((b, i) => { s -= (lattice(b.eyes, from) ? 1 : 1 - (i < 8 ? seen.open(i, from) : 1)) * 7 / n; s -= Math.max(0, 1 - b.skull.distanceTo(from)) * 9; });
      for (const o of others) { if (between(eyes, from, o.feet, o.crown, 0.5) > 0) s -= 4; else { const v = o.eyes.clone().sub(from).setY(0), z = v.length(); if (z < d - 0.4 && Math.abs(wrap(Math.atan2(v.x, v.z) - look)) < half + 0.35 / z) s -= 2.5; } }                        // nor anybody else larger than they are, before them
      const ahead = at.clone().sub(from).normalize(), right = V().crossVectors(ahead, V(0, 1, 0)).normalize(), over = V().crossVectors(right, ahead), got = thing.points.filter(q => { const v = q.clone().sub(from), z = v.dot(ahead); return z > 0 && Math.abs(v.dot(right)) < z * tan * aspect * 0.96 && Math.abs(v.dot(over)) < z * tan * 0.96; }).length / thing.points.length / thing.enough;
      if (got > 0.2) all.push({ s, hope: s + Math.min(1, got) * thing.much, from, at, fov: lens, a: a + Math.PI, off, near: +(high / 2).toFixed(1) });
    }
  }
  const list = []; for (const c of all.sort((p, q) => q.hope - p.hope)) { if (list.length > 11) break; if (list.filter(q => Math.abs(q.off - c.off) < 0.1).length < 2) list.push(c); }
  return list;
}

/** Where to take somebody from: all that portrait.js thinks of, seen from there before it's settled. seen: looked(), of where they are now. Gives {from, at, fov, hide}. */
export function compose(place, mine, rest, { how, aspect, seen = looked(place, mine, rest, how === "wide" ? 20 : 12) }) {
  const S = mine.map(bodyOf), sun = place.state.sun, thing = mine.some(dived) ? null : worth(place, mine, how), P = portrait(mine, rest, { sun, lamps: place.lampList, aspect, how, seen }), list = [...P.list], cave = inGrotto(mine, rest), bench = how !== "close" && listening(mine, rest, { sun, aspect });
  if (thing && mine.length < 5) list.push(...withIt(P, S, cave ? [] : rest.map(bodyOf), { thing, how, aspect, seen }));
  // Places of which somebody has thought already where one stands. From outside the grotto there's the falling water before them, which the depths know nothing of.
  if (cave) { const faces = f => S.reduce((t, b) => t + turned(b, f), 0) * 2 / S.length; for (const c of list) if (c.from.x < 72.3) c.s -= 6; list.push({ ...cave, s: P.s + faces(cave.from) - faces(P.from) + 0.6 }); }
  if (bench) list.push({ ...bench, s: P.s + (how === "wide" ? 4 : 2) });
  const best = choose(place, list, S, mine, { hide: cave ? rest.filter(b => b.pos.distanceTo(mine[0].pos) < 5) : [], aspect, before: how === "wide" ? 6 : 9, thing }); return { ...best, hide: cave ? nearer(mine, rest, best.from) : [] };
}

/** What was asked for in so many words, or from above, or from over the water: as near to that as they can be seen from, and through a longer lens if they'd be too small to know. C: the scene's camera; view: "asked", "above" or "water". */
export function asked(place, C, mine, rest, { view, aspect }) {
  const deep = mine.some(dived); if (deep && view !== "asked") return compose(place, mine, rest, { how: view === "water" ? "wide" : "near", aspect });
  const S = mine.map(bodyOf), n = S.length, mid = mine.reduce((v, b) => v.add(b.pos), V()).divideScalar(n), feet = Math.min(...S.map(b => b.feet.y)), tall = Math.max(...S.map(b => b.crown.y)) - feet, wide = 2 * Math.max(...S.map(b => Math.hypot(b.eyes.x - mid.x, b.eyes.z - mid.z))) + 0.7, own = view === "asked";
  const dx = C.from[0] - C.at[0], dz = C.from[2] - C.at[2], a0 = Math.atan2(dx, dz), d0 = Math.max(0.8, Math.hypot(dx, dz)), high = C.from[1] - C.at[1], looks = Math.min(C.at[1], Math.max(0.6, tall - 0.2)), seen = looked(place, mine, rest, Math.min(80, Math.hypot(d0, high) * 1.05 + 2)), all = [];
  for (const t of [0, 0.2, -0.2, 0.4, -0.4, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 2.7, -2.7, 3.14]) for (const k of [1, 0.8, 0.62, 0.46, 0.34, 0.24]) for (const down of high > 2 ? [1, 0.6, 0.34, 0.15] : [1]) {      // down: in under a roof, if that's what's between
    const d = Math.max(d0 * k, down < 1 ? high * 0.6 * k : 0); if (d < 1.2 && k < 1) continue; const from = V(mid.x + Math.sin(a0 + t) * d, feet + looks + high * k * down, mid.z + Math.cos(a0 + t) * d); from.y = Math.max(from.y, floorAt(from.x, from.z, feet + 0.5) + 0.45, deep ? Math.max(0.5, feet + looks + 0.65 * d) : -99);
    const at = V(mid.x, feet + looks, mid.z), off = from.distanceTo(at), most = Math.max(tall, wide / aspect, Math.min(wide, tall * 1.6)) * (own || view === "water" ? 4 : 3.2), lens = Math.max(Math.min(C.fov, 2 * Math.atan(most / 2 / off) / D), Math.min(62, 2 * Math.atan(wide / aspect / 2 / off) / D) /* room for all of them */); if (lens < C.fov * 0.9) at.y = feet + tall * 0.52;
    let s = -Math.abs(t) * (own ? 1.1 : view === "water" ? 0.35 : 0.5) - (1 - k) * (own ? 2.2 : 1.2) - (1 - down) * 2.5; S.forEach((b, i) => { s -= (1 - (i < 8 ? seen.open(i, from) : 1)) * 7 / n; if (!own) s += Math.max(-0.5, from.clone().sub(b.eyes).setY(0).normalize().dot(b.face)) * 0.8 / n; });
    if (view === "water" && floorAt(from.x, from.z) > -0.9) s -= 2.5; /* on land, or in the reeds */ all.push({ s, from, at, fov: lens, a: a0 + t, near: k, down });
  }
  const list = []; for (const c of all.sort((p, q) => q.s - p.s)) { if (list.length > 13) break; if (list.filter(q => q.a === c.a && q.down === c.down).length < 3 && list.filter(q => q.down === c.down).length < 9) list.push(c); }
  return { ...choose(place, list, S, mine, { aspect }), hide: [] };
}
