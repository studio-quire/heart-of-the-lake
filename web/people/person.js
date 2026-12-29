import * as THREE from "../vendor/three/three.module.min.js";
import { measure, oldness, choice } from "./shape.js";
import { make } from "./make.js";
import { geometryOf } from "./mesh.js";
import { Hanging } from "./cloth.js";
import { Rig, AT } from "./rig.js";
import { Mover } from "./moves/mover.js";
import { paint, POSE_WIDTH, POSE_ROWS } from "./paint.js";
import { layersOf } from "./weave.js";
import { colour, light, dyes } from "./dyes.js";
import { feelings } from "./feel.js";
import { clamp, lerp, smooth } from "./maths.js";

export { dyes };

/** The light of a place's lamps, and of its night, on a face there: what this paint knows nothing of, being lit by the sky and the sun alone. It's reckoned once for a body and not for every point, and only for
 *  whoever would go out without it: how far they're among the darkest is as in people-new/faces/paint.js. L: the place's own light (place/gl.js, U), which it keeps on its scene. */
function shines(out, dark, L, at) {
  if (!L) return out.set(0, 0, 0, dark); let lamps = 0; for (const { x, y, z, w } of L.uLamps.value) { if (!w) continue; const m = (x - at.x) ** 2 + (y - at.y - 1.5) ** 2 + (z - at.z) ** 2, R = w * w; if (m < R) lamps += (1 - m / R) ** 2 / (m + 0.5) * (w < 0 ? L.uPaper.value : 1); }
  lamps *= L.uLampOn.value * 1.9; const night = L.uNight.value, hall = 0.4 * night / (1 + (at.x ** 2 + at.z ** 2) / 260), c = L.uLampC.value, a = L.uShade.value, sky = 0.6 * night + 0.25 * (1 - night) * L.uLampOn.value, r = c.r * lamps + hall + a.r * sky, g = c.g * lamps + hall * 0.56 + a.g * sky, b = c.b * lamps + hall * 0.24 + a.b * sky;
  const k = dark / (1 + (r * 0.3 + g * 0.6 + b * 0.1) / (0.8 * (a.r * 0.3 + a.g * 0.6 + a.b * 0.1))); return out.set(r * k, g * k, b * k, dark); // never as much again as the sky gives there: nobody else has this light, and the darkest would be fairer by a lamp than those who aren't so dark
}

/** Somebody. */
export async function makePerson({ build: asked = {}, wearing = [], age = 20, name = "" } = {}) {
  const { build, p, mesh, clothes, hair, found } = await make(asked, name), m = Object.assign(measure(build, name), found);
  const geometry = geometryOf(mesh), { lods, vertices } = geometry.userData;
  const { material, gauze, depth, u } = paint({}), L = lods.length / 2;

  const data = new Float32Array(POSE_WIDTH * POSE_ROWS * 4), texture = new THREE.DataTexture(data, POSE_WIDTH, POSE_ROWS, THREE.RGBAFormat, THREE.FloatType);
  u.uPose.value = texture; u.uHead.value = m.head;
  const skin = colour(choice("skin", build.skin).color), pale = clamp(light(skin) / 0.5);
  { const g = light(skin); u.uSkin.value.copy(skin).lerp(new THREE.Color(g * 1.06, g, g * 0.95), 0.20); } // the lake's light is golden already
  const dark = 1 - smooth(0.03, 0.12, skin.r * 0.2126 + skin.g * 0.7152 + skin.b * 0.0722);
  u.uHair.value.set(choice("hairColour", build.hairColour).color); u.uIris.value.set(choice("eyes", build.eyes).color);
  u.uLip.value.setRGB(skin.r * 0.92, skin.g * 0.5, skin.b * 0.5).lerp(colour("#b0383a"), (0.12 + 0.3 * pale) * (build.bones === "strong" ? 0.45 : 1));
  u.uEye.value.set(0, p.eyeW, p.eyeH, p.eyeTilt); u.uEye2.value.set(p.hood, p.fold, p.lash, 1); u.uSkinned.value.set(0.55 + 0.45 * pale, -30 - p.noseL * 0.8 + p.tipUp * 0.7, p.noseW, 0);
  u.uCast.value.set(p.heavy, p.nose);
  u.uFreckles.value = build.skin === "freckled" ? 1 : 0; u.uStubble.value = { none: build.bones === "strong" ? 0.1 : 0, shadow: 0.55, moustache: 0.15 }[build.beard] ?? 0.95;

  { const h = m.joints.head; u.uTemple.value.set(58 * m.head, h[1] + 45 * m.head, h[2] + 50 * m.head, 1); }
  const mark = { petals: [1, "#b3202c"], pearl: [2, "#fff6ea"], moon: [3, "#d9a63c"], rouge: [4, "#c02a38"], opera: [5, "#b8182a"] }[build.paint]; if (mark) { const c = colour(mark[1]); u.uMark.value.set(mark[0], c.r, c.g, c.b); }
  u.uHands.value.set(build.hands.includes("henna") ? 0.9 : 0, build.hands.includes("nails") ? 1 : 0, 0, 0);

  const object = new THREE.Mesh(geometry, material);
  object.customDepthMaterial = depth; object.castShadow = object.receiveShadow = true;
  object.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, m.H * 0.5, 0), m.H * 0.95); geometry.boundingSphere = object.boundingSphere;
  // Nearer, finer. Which level is chosen as it's drawn, from how large they are in the picture.
  // Gauze is a second, small draw, for those who wear it, and everybody's water sleeves while they're out.
  let veil = null; if (lods[L].count) { const g = new THREE.BufferGeometry(); for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]); g.setIndex(geometry.index); g.boundingSphere = object.boundingSphere; veil = new THREE.Mesh(g, gauze()); veil.receiveShadow = true; veil.renderOrder = 50; object.add(veil); }
  const level = (i) => { geometry.setDrawRange(lods[i].start, lods[i].count); veil?.geometry.setDrawRange(lods[L + i].start, lods[L + i].count); }; level(0); let now = 0;
  const eye = new THREE.Vector3(), eye3 = new THREE.Vector3();
  object.onBeforeRender = (renderer, scene, camera) => {
    const size = camera.isPerspectiveCamera ? (m.H * camera.projectionMatrix.elements[5] * renderer.getDrawingBufferSize(eye2).y) / 2 / Math.max(0.1, eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(eye3.setFromMatrixPosition(object.matrixWorld))) : 1e9; // pixels tall
    if (dark > 0) shines(u.uShine.value, dark, scene?.userData.light, eye3.setFromMatrixPosition(object.matrixWorld));
    now = size > (now === 0 ? 430 : 480) ? 0 : size > (now <= 1 ? 120 : 135) ? 1 : 2; level(now);
  };
  const eye2 = new THREE.Vector2();

  const rig = new Rig(m), hanging = new Hanging(m, clothes, hair);
  const me = {
    object, m, p, u, build, rig, AT, hanging, vertices, triangles: lods.slice(0, L).map((l, i) => (l.count + lods[L + i].count) / 3), old: 0, neighbours: [],
    set(change) {
      if (change.wearing) { const { dye, thread, metal } = dyes(change.wearing); change.wearing.forEach((w, i) => { u.uDye.value[i].copy(dye[i]); u.uThread.value[i].copy(thread[i]); u.uMetal.value[i].copy(metal[i]); u.uPattern.value[i].set(...layersOf(w)); }); }
      if (change.rings !== undefined) u.uRings.value = change.rings; // up to five, the left ring finger first
      if (change.age !== undefined) { const a = Math.max(20, change.age); me.old = rig.old = oldness(a); u.uOld.value = me.old; u.uWear.value = clamp(smooth(24, 95, a)); u.uGrey.value = build.hairColour === "silver" ? 1 : smooth(33, 84, a); }
    },
    /** Everything that follows from where the bones are: long hair, cloth, the face's paint, and the texture the shader reads.
     *  origin: the ground under them, which is where the object goes. sway: how long hair lags, [forward, left] radians. silk, supple, others: cloth.js. */
    show(dt, { still = false, origin = rig.base.at, ground = origin[1], moving = [0, 0, 0], loose = 0, sway = [0, 0], silk = 0, supple = 0, others = [], t = null, water = null, lee = 0 } = {}) {
      const g = (k) => rig.pose[AT[k]];
      const smile = clamp(g("smile"), -1, 1), grave = clamp(-smile * 2), glad = clamp(Math.max(g("glad"), 0.75 * smooth(0.35, 0.95, smile))); // a real smile reaches the eyes
      const o = me.old; u.uMouth.value.set(20.2 * p.mouthW, p.lips, clamp(g("open")), smile * (smile > 0 ? 0.72 : 1) + 0.27 + 0.12 * o * (1 - grave)) /* below 0 the lips go level, then down */; u.uFeel.value.set(lerp((0.10 + 0.16 * o) * (1 - grave), 1, glad), clamp(g("blush")), clamp(g("round")), clamp(g("wet"))); u.uGaze.value.set(g("gx"), g("gy"), clamp(g("lids"))); u.uBrow.value.set(p.browThick, p.browTilt, p.browUp + 0.4 + g("brows"), 0.12 + 0.88 * g("inner")); u.uSkinned.value.w = clamp(g("pucker"));
      rig.hair(sway); hanging.update(rig, dt, { still, ground, moving, loose, level: now, silk, supple, others, t, water, lee }); u.uSilk.value.set(hanging.silk.room, silk); if (veil) veil.visible = !!clothes.shawl || silk > 0.02;
      object.position.set(...origin); rig.write(data, origin); hanging.write(data, origin); texture.needsUpdate = true;
    },
    /** Between the eyes. */
    /** Where their "mouth", "brow" or "chin" is now, in the world. */
    landmark(name) { const [a, b] = m.land[name]; return rig.point("head", a.map((q, i) => lerp(q, b[i], rig.old))); },
    headPosition: () => new THREE.Vector3(...rig.point("head", [m.joints.head[0], m.joints.head[1] + 30 * m.head, m.joints.head[2] + 40 * m.head])),
    dispose() { me.mover.dispose(); object.removeFromParent(); veil?.geometry.dispose(); veil?.material.dispose(); geometry.dispose(); material.dispose(); depth.dispose(); texture.dispose(); },
  };
  me.set({ wearing, age });
  feelings(me); me.mover = new Mover(me);
  me.play = (act, more) => me.mover.play(act, more);
  me.update = (t, where) => me.mover.update(t, where);
  return me;
}
