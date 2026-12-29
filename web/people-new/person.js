// Somebody, made the new way: what makePerson() gives, moving by web/people's own bones, acts, feelings and nets.
//   load.js fetches what everybody's made of; make.js makes the body, off this thread; paint.js draws it; each part has a folder of its own.
import * as THREE from "../vendor/three/three.module.min.js";
import { Rig, AT } from "../people/rig.js";
import { Mover } from "../people/moves/mover.js";
import { given } from "../people/mesh.js";
import { feelings } from "../people/feel.js";
import { clamp, lerp, smooth, rng } from "../people/maths.js";
import { heard } from "../people/sure.js";
import { measure, oldness, choice } from "./shape.js";
import { make, plan } from "./make.js";
import { Hanging } from "./cloth.js";
import { sways } from "./hair/sway.js";
import { things, borrow, giveBack } from "./load.js";
import { paint } from "./paint.js";
import { setFace, skinned } from "./faces/paint.js";
import { atTwenty } from "./faces/index.js";
import { setWords } from "./weave/paint.js";
import { wear } from "./weave/figures.js";
import { first, soon } from "./ahead.js";
import { POSE_WIDTH, POSE_ROWS } from "./nets.js";
import { PARTS } from "./kinds.js";

/** How far along their two heads somebody is, from where their face is at twenty: an eighth of the way at thirty, a third at forty-five, two thirds at sixty-five. Begun any higher, from heads already drawn at thirty, somebody in their twenties comes out at forty. */
const lifetime = (age, from) => lerp(from, 1, clamp((age - 20) / 65) ** 1.15);
const KINDLY = [-0.02, 0.24]; // a mouth at rest here has the beginning of a smile, or the grown faces are stern: a little on one, more on another. (All at 0.34 it was one smirk on everybody, eyes no part of it, and that's a mask.) Not on whoever's sad, or moved to tears
const WIDE_EYED = 0.075; // everybody looks out a little more openly than they were painted, less as they grow old: at the size they're mostly seen, eyes were two dark lines
const WIDE = { position: 3, normal: 4, more: 4, tex: 4, bones: 4, weights: 4, stuff: 2 }, SHARES = new Set(["normal", "more", "weights", "bones", "stuff"]); // whole numbers go as shares too (paint.js makes them whole again): as they are, they have the paint built twice over on Windows, half a second in which nothing else is drawn

export async function makePerson({ build: asked = {}, wearing = [], age = 20, name = "", plainly = false } = {}) { // plainly: in plain colours, at first, for whoever draws them to `finish`
  const { build, made } = plan(asked, name), [S, face] = await first(Promise.all([things(), borrow(made.face.file), Promise.race([wear(wearing), new Promise((ok) => setTimeout(ok, 1500))])])) /* what their silk is woven with may come after them, but not much */, _ = (heard.at = "making"), { mesh, clothes, hair, found } = await make({ asked, name }, { head: S.head, hand: S.hand, face: face.bin }, made.face.file).catch((e) => { giveBack(face); throw e; }), m = Object.assign(measure(build, name, face), found), { runs, vertices } = mesh, { cut } = made, young = atTwenty(made.face.file), kindly = lerp(...KINDLY, rng((build.face ?? "") + build.skin + build.eyes + build.hair + "/kindly")());
  const all = Object.entries(WIDE).map(([k, wide]) => [k, given(new THREE.BufferAttribute(mesh[k], wide, SHARES.has(k)))]), index = given(new THREE.BufferAttribute(mesh.index, 1)); // on a phone they go once the card has them
  const { solid, inner, sheer, plain, shadow, u } = paint(S.pictures, face, S), data = new Float32Array(POSE_WIDTH * POSE_ROWS * 4), pose = new THREE.DataTexture(data, POSE_WIDTH, POSE_ROWS, THREE.RGBAFormat, THREE.FloatType); u.uPose.value = pose;
  setFace(u, m, build); u.uBare.value = made.hair.bare ? 1 : 0; u.uHair.value.set(choice("hairColour", build.hairColour).color); u.uGauze.value = cut.gauze ? 1 : 0; u.uHands.value.set(made.hands.henna ? 1 : 0, made.hands.nails ? 1 : 0);

  const object = new THREE.Group(), ball = new THREE.Sphere(new THREE.Vector3(0, m.H * 0.5, 0), m.H * 0.95), part = (material, range, layer) => { if (!range[0][1]) return null; const g = new THREE.BufferGeometry(); for (const [k, a] of all) g.setAttribute(k, a); g.setIndex(index); g.boundingSphere = ball; range = [0, 1, 2, 3].map((l) => range[l] ?? [0, 0]); g.setDrawRange(...range[0]); const q = new THREE.Mesh(g, material); q.layers.set(layer); q.range = range; object.add(q); return q; };
  const main = PARTS.map((p, i) => part(solid[p], runs.solid[i], 1)).filter(Boolean), gauze = [inner, sheer].flatMap((side) => PARTS.map((p, i) => part(side[p], runs.sheer[i], 1))).filter(Boolean), [a, b, c] = runs.all, twin = part(plain, [a, c, c, c], 5), quick = part(plain, [a, a, b, c], 1); // the mirror and the shadow maps draw a coarser twin, on layer 5; everything else of them is on 1
  twin.castShadow = true; twin.customDepthMaterial = shadow; for (const g of gauze) g.renderOrder = 50; for (const q of [...main, ...gauze]) q.visible = false; // till finish()
  let gone = false, now = 0, out = 0, seen = 0, turn = Math.floor(m.H * 1e4) % 6; const eye = new THREE.Vector3(), eye3 = new THREE.Vector3(), px = new THREE.Vector2(), sheerly = () => { for (const g of gauze) g.visible = me.whole && now < 2 && (clothes.gauzy || out > 0.02); }, level = (l) => { now = l; seen = turn; for (const q of [...main, ...gauze, twin, quick]) q.geometry.setDrawRange(...q.range[l]); sheerly(); };
  const nearing = (renderer, scene, camera) => { if (!camera.isPerspectiveCamera) return; seen = turn; u.uHard.value = renderer.getRenderTarget()?.samples ? 0 : 1; const tall = (m.H * camera.projectionMatrix.elements[5] * renderer.getDrawingBufferSize(px).y) / 2 / Math.max(0.1, eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(eye3.setFromMatrixPosition(object.matrixWorld))), was = now, l = me.force ?? (tall > (now === 0 ? 420 : 470) ? 0 : tall > (now <= 1 ? 230 : 255) ? 1 : tall > (now <= 2 ? 120 : 135) ? 2 : 3); if (l !== was) level(l); }; for (const q of [...main, quick]) q.onBeforeRender = nearing;

  const thick = Object.assign(Object.create(m), { girth: (y) => { const g = m.girth(y), t = cut.thick * smooth(1.05 * m.k, 1.15 * m.k, y); return t ? { w: g.w + t, f: g.f + t, b: g.b + t } : g; } }), rig = new Rig(m), hanging = new Hanging(thick, clothes, hair); let since = 0; const swaying = sways(rig, m.H * 50);
  const me = {
    object, m, u, build, made, rig, AT, hanging, vertices, triangles: [0, 1, 2, 3].map((l) => [...main, ...gauze.slice(gauze.length / 2)].reduce((a, q) => a + q.range[l][1], 0) / 3), quick: twin, whole: false, old: 0, neighbours: [], level, /** Seen from a camera that has just been put somewhere else, for whoever draws one picture and no second: gauze that wasn't wanted from the last place would come in a picture late. */ nearing: (renderer, camera) => { object.updateWorldMatrix(true, false); nearing(renderer, null, camera); },
    set(change) {
      if (change.wearing) { wear(change.wearing); setWords(u, change.wearing); }
      if (change.rings !== undefined) u.uRings.value = change.rings; // up to five, the left ring finger first
      if (change.skin) skinned(u, change.skin);
      if (change.age !== undefined) { const a = Math.max(20, change.age); me.old = rig.old = oldness(a); u.uOld.value = lifetime(a, young); u.uWorn.value = clamp((a - 20) / 65); // lines, a year at a time from none
        u.uGrey.value = build.hairColour === "silver" ? 1 : smooth(33, 84, a); }
    },
    show(dt, { still = false, origin = rig.base.at, ground = origin[1], moving = [0, 0, 0], loose = 0, sway = [0, 0], silk = 0, supple = 0, others = [], t = null, water = null } = {}) {
      const g = (n) => rig.pose[AT[n]], felt = clamp(g("smile"), -1, 1), glad = clamp(Math.max(g("glad"), 0.75 * smooth(0.35, 0.95, felt))), smile = clamp(felt + kindly * (1 - clamp(g("inner"))) * smooth(-0.25, 0.05, felt) * smooth(0.6, 0.2, felt)), rest = face.rest ?? 0.10; // everybody was painted beginning to smile
      const open = clamp(g("open")); u.uMoveA.value.set(Math.min(1.3, clamp(smile - rest, 0, 1) * lerp(lerp(0.85, 1.7, smooth(0.35, 0.75, smile)), 1.05, clamp(open * 2.5))) * (1 - 0.35 * open) /* each was made to be the only one; and a glad smile with the mouth shut hardly showed, but a small one is small */, clamp(rest / 2 - smile, 0, 1) * 1.6, open, clamp(Math.max(g("round"), g("pucker") * 0.85))); u.uMoveB.value.set(clamp(g("brows") / 2, -0.6, 1), clamp(g("inner")), glad * 0.9, 0);
      const lids = clamp(g("lids")) * (1 - 0.17 * glad * (face.narrow ? 0.4 : 1)); u.uShut.value = 1 - lids - WIDE_EYED * (made.face.file.startsWith("hawk") ? 0 /* drawn wide already: any more was a stare */ : 1) * lids * (1 - 0.6 * u.uWorn.value) + clamp(-g("gy") / 3) * 0.12 - clamp(g("gy") / 3) * 0.24 * lids /* a lid goes up with an eye that looks up, or it seems rolled back */; u.uGaze.value.set(clamp(g("gx"), -3, 3) * 1.15, clamp(g("gy"), -3, 3) * (g("gy") > 0 ? 0.72 : 1), 1 - lids, 0); u.uFeel.value.set(clamp(g("blush")), clamp(g("wet")), 0);
      rig.hair(sway); swaying(dt, still, u.uSway.value); object.position.set(...origin); rig.write(data, origin); pose.needsUpdate = true; since += dt; if (!still && ++turn - seen > 20 && turn % 4) return; /* out of sight, cloth is only seen to now and then */ hanging.update(rig, since, { still, ground, moving, loose, water, level: [0, 1, 1, 2][now], silk, supple, others: others.filter((q) => q.hanging?.sk), t }); u.uRoom.value = hanging.silk.room; out = u.uSilk.value = silk; sheerly(); hanging.write(data, origin); since = 0;
    },
    landmark(n) { const [a, b] = m.land[n]; return rig.point("head", a.map((q, i) => lerp(q, b[i], rig.old))); },
    headPosition: () => new THREE.Vector3(...rig.point("head", m.face([0, -10, 0]))),
    dispose() { me.mover.dispose(); object.removeFromParent(); for (const q of [...main, ...gauze, twin, quick]) q.geometry.dispose(); for (const x of [...Object.values(solid), ...Object.values(inner), ...Object.values(sheer), plain, shadow]) x.dispose(); pose.dispose(); if (!gone) { gone = true; giveBack(face); } },
    /** Painted whole, once that paint is built: `warm` has a renderer build what an object needs (Place.warm). Till then they're in plain colours, which is `quick` to build. */
    async finish(warm = null) { const all = new THREE.Group(); all.children = [...main, ...gauze]; if (warm) await warm(all); me.whole = true; for (const q of main) q.visible = true; quick.visible = false; sheerly(); },
  };
  me.set({ wearing, age }); feelings(me); me.mover = new Mover(me); me.mover.highest = 0.32; /* they look up with their eyes more than their chins, now that there's a throat to see */ me.play = (act, more) => me.mover.play(act, more); me.update = (t, where) => me.mover.update(t, where); if (!plainly) me.finish(); return me;
}
makePerson.soon = soon; // whoever's next: what they'll wear is sent for (Guests.bodies)
