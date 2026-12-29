// The place, whole: give it a canvas, tell it the moment and where to look from, and it draws. (Claude Opus 5.6.)
import * as THREE from "three";
import { FERRY, ferryAt, FACE, SLEEPER, DOME, SONGS_OPEN } from "/shared/shore.js";
import { hallAt, clearOf, nextFlight, lampsLow, moonless, stood, ABOARD } from "/shared/rising.js";
import { OPEN as ROUND } from "/shared/round.js";
import { cloths, halfOf } from "/shared/songstage.js";
import { U, paint, strokeSheet, noiseSheet, quality, card, tells, stays } from "./gl.js";
import { landSheets, landMesh, ridges, heightAt, bareUnder } from "./land.js";
import { mountains, carved } from "./mountains.js";
import { cranes, lotus } from "./creatures.js";
import { SUPPER_OPEN } from "/shared/supper.js";
import { HOUSE, PIPE, TEAHOUSE_OPEN, out as teaOut } from "/shared/teahouse.js";
import { town, airLotus } from "./town.js";
import { solids, columns as posts, ground } from "./floor.js";
import { Clouds, skyMesh, fullScreen, flatCamera } from "./sky.js";
import { stateAt, applyLight, cloudState, skyBlown, skySpeed, Shadows } from "./light.js";
import { Water } from "./water.js";
import { Under } from "./under.js";
import { plantTrees, boulders } from "./trees.js";
import { sowGrass } from "./grass.js";
import { buildEverything } from "./built.js";
import { rope, ropeInLake } from "./rope.js";
import { BELL_OPEN, POST } from "/shared/bell.js";
import { air, smoke, birds, groundMark, Left } from "./life.js";
import { through } from "./pieces.js";

const pavilion = await import("/place/pavilion/index.js").catch(() => null), columns = await import("/place/pavilion/plan.js").then(m => m.COLUMNS ?? []).catch(() => []);
/** When the hall's own files are in, and the line is free for others: on a slow one they all come at the pace of the last. The rock is next. */
export const hallIn = Promise.resolve(pavilion?.ready), rockIn = hallIn.then(carved); rockIn.catch(() => {});

// How much to draw. detail stretches the distance at which leaves and grass thin out.
export const LEVELS = {
  low: { detail: 0.5, shadow: 1024, mirror: 0.33, every: 2, rock: 0.62, samples: 0, clouds: [640, 288], dpr: 1 },
  mid: { detail: 0.8, shadow: 1536, mirror: 0.4, every: 2, rock: 0.8, samples: 4, clouds: [768, 352], dpr: 1.25 },
  high: { detail: 1.25, shadow: 2048, mirror: 0.5, samples: 4, clouds: [1024, 448], dpr: 2 },
  still: { detail: 2.2, shadow: 3072, mirror: 0.75, samples: 0, clouds: [1024, 448], dpr: 1 },
};

/** Till the page has drawn so many times more. */
export const frames = n => new Promise(ok => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });

// A thing for having its shader built ahead: itself but for its paint, since three.js has another program for what's drawn many at once, or has bones.
const kind = m => (m.isInstancedMesh ? "many" : m.isSkinnedMesh ? "boned" : ""), as = (m, material) => Object.assign(Object.create(m), { material, children: [], parent: null });
// What draws the shadows of all that's in something, once each, on the side three.js will draw them from (WebGLShadowMap): on the other it's another program, and these were all built twice.
const SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
function shades(object) { const t = new THREE.Scene(), seen = new Set(); object.traverse(m => { const d = m.customDepthMaterial, a = m.material; if (!d || !m.castShadow) return; const side = a.shadowSide ?? SIDE[a.side], k = d.uuid + kind(m) + side; if (seen.has(k)) return; seen.add(k); d.side = side; t.add(as(m, d)); }); return t; }

const smooth01 = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export class Place {
  rockIn = rockIn; // when the files that everything else waits behind are in
  constructor(canvas, level = "high") {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: level === "still" || level === "sight" }));
    if (typeof level === "function") { const g = r.getContext(); let n = String(g.getParameter(g.RENDERER)); if (/^webkit/i.test(n)) { const e = g.getExtension("WEBGL_debug_renderer_info"); if (e) n = String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)); } level = level(this.card = n); } // by the card's name, if the browser gives it (world/pace.js)
    if (!LEVELS[level]) level = "mid"; const q = (this.q = { ...LEVELS[level] } /* its own: pace.js changes it as it goes, and what a level is has to stay to come back to */); this.level = level; quality.low = level === "low";
    card.renderer = r; this.many = !!r.getContext().getExtension("KHR_parallel_shader_compile"); /* builds many shaders at once, beside the page */ this.line = tells(r.getContext()) ? [] : null; /* Firefox: what's waiting to be built, one after another (warm) */ this.had = new Map(); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false; r.autoClear = true; r.setClearColor(0x000000, 1);
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.scene.userData.light = U; /* for whoever's drawn in it and isn't made of our own paints (people/person.js) */ this.camera = new THREE.PerspectiveCamera(42, 1, 0.12, 2600); this.camera.layers.enable(1); this.camera.layers.enable(4);              // 1: only seen directly, not mirrored; 3: only near shadows; 4: the far woods, left out of the near shadows
    // What everybody else holds on to is here from the first, before there's anything to see: the scene and its lights, the hall that things hang in, the lamps.
    const s = this.scene; this.eye = { value: new THREE.Vector3() }; this.focus = new THREE.Vector3(); this.sky = null; this.seconds = 0; this.scale = 1;
    // What goes up with the hall hangs in this, in the hall's own numbers: its walls, whoever's aboard, their things. hallNow says where it is.
    s.add((this.hall = new THREE.Group())); this.hallNow = hallAt(0); this.water = new Water(r, q.mirror); this.shadows = new Shadows(r, s, q.shadow);
    this.boatLamp = { at: new THREE.Vector3(), reach: 7 }; this.lampList = [this.boatLamp];
    // three's own lights, for anything drawn with its ordinary materials
    this.skyLight = new THREE.HemisphereLight(0xffffff, 0xffffff, Math.PI); s.add(this.skyLight); s.fog = new THREE.FogExp2(0xffffff, 0.003); s.add((this.mark = groundMark()));
    this.hdr = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: q.samples, ...(level === "sight" && { depthTexture: new THREE.DepthTexture(16, 16, THREE.UnsignedIntType) }) });          // the depths are kept for finding what a spot in the picture is (world/sight.js)
    const B = () => new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false }); this.blur = [B(), B(), B(), B()];
    this.down = fullScreen("precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first; void main() { vec3 c = vec3(0); for (int i = 0; i < 4; i++) { vec2 d = vec2(i & 1, i >> 1) * 2. - 1.; vec3 s = texture(t, q + d * px).rgb; if (s.r + s.g + s.b < 1e5) c += min(s, 12.); } c *= .25; if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.85, 1.9, l); } o = vec4(c, 1); }", { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.finish = fullScreen(/* glsl */`precision highp float; in vec2 q; out vec4 o; uniform sampler2D t, a, b, c; uniform sampler2D held; uniform float hold; uniform float wipe; uniform float night;
      vec3 curve(vec3 x) { return mix(x * 1.02, 1. - exp(-(x - .58) * 1.55) * .42, step(.58, x)); }          // straight through the paints, a soft shoulder for light
      uniform sampler2D noise; uniform vec2 size;
      // Edges made smooth afterwards, for whoever's card has no room to do it as it draws (repaint): where light and dark meet, a little of what lies along the edge either way. The stairs are looked for in what light comes to, or one lamp would be all there is.
      uniform float soft; float light(vec3 c) { return dot(c, vec3(.3, .6, .1)); } vec3 near(vec2 p) { vec3 c = textureLod(t, p, 0.).rgb; return c / (1. + light(c)); }
      vec3 smoothed(vec3 was, vec2 q) {
        vec2 px = 1. / size; float a = light(near(q + px * vec2(-.75, -.75))), b = light(near(q + px * vec2(.75, -.75))), c = light(near(q + px * vec2(-.75, .75))), d = light(near(q + px * vec2(.75, .75))), m = light(was) / (1. + light(was)), lo = min(m, min(min(a, b), min(c, d))), hi = max(m, max(max(a, b), max(c, d)));
        if (!(hi - lo > max(.018, hi * .11))) return was; vec2 w = vec2(c + d - a - b, a + c - b - d); w = clamp(w / (min(abs(w.x), abs(w.y)) + max((a + b + c + d) * .03, .004)), -5., 5.) * px;
        vec3 A = .5 * (near(q - w / 6.) + near(q + w / 6.)), B = A * .5 + .25 * (near(q - w * .5) + near(q + w * .5)); float l = light(B); if (l < lo || l > hi) B = A; B /= max(1. - light(B), .02); return B.r + B.g + B.b < 1e4 ? B : was; }
      // Everything here is on silk: threads both ways, a little uneven, and the warm unevenness of old cloth under them.
      vec3 silk(vec3 c, vec2 f) { float k = max(1., size.y / 860.); vec2 p = f / k; float wx = texture(noise, vec2(p.x * .37, p.y * .012)).r, wy = texture(noise, vec2(p.x * .012, p.y * .37)).g, w = (wx + wy - 1.) * .085 + (sin(p.x * 2.2) * sin(p.y * 2.2)) * .012, l = dot(c, vec3(.3, .6, .1)); vec4 b = texture(noise, p / 1100.), d = texture(noise, p / 240. + .4);
        c *= 1. + w * mix(1.15, .75, l); c *= mix(vec3(1.), vec3(1.018, .985, .925), .8) * (1. + (b.r - .5) * .055 + (d.g - .5) * .03); return c; }
      float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      // A year that's gone (world/then.js) is a painting on a round of silk, mounted as such things were on a leaf of an album: pale silk by day and the kept pages'
      // indigo by night. It's done here and not laid over the page, so that no picture taken of such a year can be without it.
      uniform float then, dark; uniform vec4 leaf;          // how far the leaf has closed in, 0 to 1; and the round's middle and half its width and height, of the window's
      vec3 past(vec3 x, vec2 f, vec2 q) { vec2 r = leaf.zw * size * mix(2.6, 1., then), p = abs((q - leaf.xy) * size) / r; float k = max(1., size.y / 860.), d = pow(pow(p.x, 2.3) + pow(p.y, 2.3), 1. / 2.3), e = (d - 1.) * min(r.x, r.y) / k, l = dot(x, vec3(.3, .6, .1));
        vec3 mount = silk(mix(vec3(.872, .806, .672), vec3(.098, .110, .212), dark), f), gilt = mix(vec3(.62, .44, .20), vec3(.80, .62, .36), dark) * (1. + .16 * sin((f.x + f.y) * .02)); mount *= 1. - .28 * exp(-max(e - 8., 0.) / 9.);
        x = mix(vec3(l), x, .90) * .95 + mix(vec3(.885, .82, .69), vec3(.12, .14, .26), dark) * .055; x *= 1. - .22 * exp(min(e, 0.) / 26.);
        x = mix(x, vec3(.13, .07, .06), smoothstep(-1.6, -.6, e)); x = mix(x, gilt, smoothstep(.6, 1.4, e)); x = mix(x, vec3(.13, .07, .06), smoothstep(5.4, 6.2, e)); return mix(x, mount, smoothstep(6.9, 7.9, e)); }
      // A pixel that came to no number at all takes after its neighbours, so that one never spoils somebody's picture.
      bool fine(vec3 c) { return c.r + c.g + c.b < 1e5 && c.r + c.g + c.b > -1e5; }
      vec3 seen(vec2 q) { vec3 c = textureLod(t, q, 0.).rgb; if (fine(c)) return c; vec3 s = vec3(0); float n = 0.; for (int r = 1; r < 5 && n < .5; r++) for (int i = 0; i < 8; i++) { float a = float(i) * .785; vec3 e = textureLod(t, q + vec2(cos(a), sin(a)) * float(r * r) * 2. / size, 0.).rgb; if (fine(e)) { s += e; n++; } } return s / max(n, 1.); }
      // Going under the water or coming up from it: one stroke of wet silk across the picture, down or up, and behind it the other side. wipe: which way, 1 or -1.
      vec3 stroke(vec3 x, vec2 q) {
        float w = size.x / size.y, u = q.x * w, hair = texture(noise, vec2(u * .30, .3)).r + .35 * texture(noise, vec2(u * 1.4, .7)).g - .67, bow = -.10 * (q.x - .5) * (q.x - .5) * 4., s = (wipe > 0. ? 1. - q.y : q.y) + hair * .26 + bow, f = mix(-.24, 1.42, pow(1. - hold, .68)), e = f - s;
        vec3 was = texture(held, q + vec2(0., wipe * .05 * smoothstep(-.16, 0., e))).rgb; float wet = smoothstep(-.10, .0, e) * smoothstep(.42, .0, e), thread = texture(noise, vec2(u * 3.2, q.y * .35)).b;
        return mix(was, x, smoothstep(-.012, .012, e + (thread - .5) * .05)) * (1. - wet * (.20 + .22 * thread)); }
      void main() { vec3 x = seen(q); if (soft > .5) x = smoothed(x, q); x += (texture(a, q).rgb * .30 + texture(b, q).rgb * .30 + texture(c, q).rgb * .28) * mix(.55, .9, night);
        float l = dot(x, vec3(.2126, .7152, .0722)); x = max(vec3(0), mix(vec3(l), x, 1.13)); x *= 1.04; x = mix(x, x * x * (3. - 2. * min(x, 1.)), .16 * step(x, vec3(1.))); vec2 e = (q - .5) * vec2(1., .8); x *= 1. - dot(e, e) * .20; x = curve(x);
        x = mix(x * 12.92, 1.055 * pow(max(x, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, x)); x = silk(x, gl_FragCoord.xy); if (then > 0.) x = past(x, gl_FragCoord.xy, q); if (hold > 0.) x = wipe == 0. ? mix(x, texture(held, q).rgb, hold) : stroke(x, q); o = vec4(x + (h(gl_FragCoord.xy) - .5) / 255., 1); }`,
      { t: { value: null }, a: { value: null }, b: { value: null }, c: { value: null }, held: { value: null }, hold: { value: 0 }, wipe: { value: 0 }, night: U.uNight, noise: U.uNoise, size: { value: new THREE.Vector2(1, 1) }, soft: { value: 0 }, then: { value: 0 }, dark: { value: 0 }, leaf: { value: new THREE.Vector4(.5, .5, .5, .5) } });
    this.kept = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false });
  }
  /** Makes all there is, and gives a promise of it; `stands` is the promise of the part that's seen from the hall, which is enough to draw by and to come ashore on. gently: with room between
   *  the pieces for the page to answer and to draw, for a visitor; and the rest comes up through the picture that's showing. The lake's own cameras wait for the whole (refine, across). */
  build(gently = false) { const moved = () => { this.moved = performance.now(); }; /* index.html says so if it's long ago */ return (this.whole ??= (this.stands = through(this.nearby(), gently, moved)).then(() => through(this.further(gently), gently, moved).catch(e => { if (!gently) throw e; console.warn("the trees:", e.stack ?? e); /* there's still a lake */ })).then(() => { this.made = true; })); }
  *nearby() {
    const { q, level, scene: s, renderer: r } = this, add = (...all) => { s.add(...all); for (const o of all) this.begin_(o); };
    U.uStrokes.value = strokeSheet(r, level === "low" ? 512 : 1024); yield; U.uNoise.value = noiseSheet(); yield; yield* landSheets(); add(yield* landMesh()); yield; add(Object.assign(ridges(), { name: "ridges" }), Object.assign(skyMesh(), { name: "sky" }), this.water.mesh); yield; this.clouds = new Clouds(r, ...q.clouds); yield;
    yield hallIn; try { this.pavilion = pavilion?.buildPavilion ? yield* pavilion.buildPavilion({ U, paint, quality: level, heightAt }) : null; } catch (e) { console.warn("the pavilion:", e.stack); this.pavilion = null; }
    this.built = buildEverything(this.pavilion); add(this.built.group, ...(this.pavilion?.group ? [this.pavilion.group] : [])); this.lampList.unshift(...this.built.lamps, ...(this.pavilion?.lamps ?? [])); yield;
    this.hall.add((this.rope = rope())); s.add(stays(this.ropeInLake = ropeInLake())); this.left = new Left(this); add(this.left.group); this.hall.add(this.left.aboard); this.moving = [air(), birds()]; add(...this.moving); yield; add((this.cranes = cranes())); yield; this.hall.add((this.airLotus = airLotus())); this.begin_(this.hall); solids.length = 0; posts.n = columns.length + (BELL_OPEN ? 1 : 0); solids.push(...columns.map(([x, z]) => [x, z, 0.55]), ...(BELL_OPEN ? [POST] : [])); yield;
    yield carved(); add(stays(this.rock = mountains(level)), (this.town = town())); // (the town's houses keep out of the rock, so they want it in) // the great crag behind the hall is in the first view of all
  }
  // Trees and what's under them, which hardly show from the hall. They come in all together.
  *further(gently) {
    const s = this.scene, rocks = boulders(this.level); yield; const trees = yield* plantTrees(this.eye, this.level); if (this.pavilion?.blossom) trees.userData.plantBlossom(this.pavilion.blossom); yield; const grass = yield* sowGrass(); yield; const pads = lotus(), all = [rocks, trees, grass, pads]; yield; if (this.pavilion?.inscribe) yield* this.pavilion.inscribe();
    const tags = this.left.carved.tagged(); if (gently) for (const o of [...all, tags]) yield this.warm(o);
    this.dissolve(1.2); bareUnder([...rocks.userData.at, ...(SLEEPER ? [[FACE.court.x, FACE.court.z, 18]] : [])]); solids.push(...trees.userData.trunks, ...rocks.userData.at.filter(r => r[2] > 0.35).map(([x, z, s]) => [x, z, s * 1.15])); Object.assign(this, { trees, grass, lotus: pads }); this.left.carved.hang(trees.userData.boughs); stays(rocks); stays(pads); s.add(...all);
  }
  // Has its shaders begun on, beside the page, while the next thing's being made; prepare() waits for them.
  begin_(object) { const r = this.renderer; r.setRenderTarget(this.hdr); r.compile(object, this.camera, this.scene); r.setRenderTarget(null); }
  // bare: there's no picture, on the page or in hdr, till the next is drawn (so it's drawn at once, and there's nothing to hold on to). stale: the mirror or the shadows are gone, and have to be in the next one whosever turn it is.
  size(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = Math.min(dpr, this.q.dpr); this.renderer.setPixelRatio(1); const W = Math.round(w * this.dpr * this.scale), H = Math.round(h * this.dpr * this.scale);
    const el = this.renderer.domElement, m = this.water.map, mw = m.width, mh = m.height; if (el.width !== W || el.height !== H) this.renderer.setSize(W, H, false); /* a canvas that's given its size is wiped, though it's the one it had */ if (this.hdr.width !== W || this.hdr.height !== H) this.bare = this.stale = true; this.finish.material.uniforms.size.value.set(W, H); this.hdr.setSize(W, H); this.water.size(W, H); this.blur.forEach((b, i) => b.setSize(Math.max(4, W >> (i + 1)), Math.max(4, H >> (i + 1)))); if (m.width !== mw || m.height !== mh) this.stale = true; this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  // Fetch the finest rock; a promise that's kept when it's in.
  // whole: with what's across the water too, for whoever can't have it come in later (a photograph).
  async refine(whole) { await this.build(); return Promise.all([this.rock.userData.refine(), whole && this.across().then(() => Promise.all([this.tea(), this.dome()]))]); }
  // What stands across the water is fetched and made once the first picture's up, and comes in through the one that's showing.
  across() { return (this.crossing ??= (async () => { await this.build(); if (SLEEPER) await this.later("gate", m => m.gate(this), g => { this.gate = g; this.lampList.push(...g.lamps); return g.group; }); await this.later("fall", m => m.fall(this), g => (this.fall = g)); await this.later("grotto", m => m.grotto(this), g => { this.grotto = g; this.lampList.push(...g.lamps); g.show(...(this.finds_ ?? [[]])); return g.group; }); await this.later("small", m => m.small(this), g => { this.small = g; g.bell?.show(this.knots_); this.lampList.push(...g.lamps); if (this.state) g.tell(this.state); return g.group; }); await this.later("arbour", m => m.arbour(this), g => { this.arbour = g; this.lampList.push(...g.lamps); this.vines(this.told ?? [], true); return g.group; }); if (ROUND) await this.later("round", m => m.round(this), g => { this.round = g; this.lampList.push(...g.lamps); g.tell(this.now, this.seconds); return g.group; }); if (SONGS_OPEN) await this.later("songs/far.js", m => m.far(), g => { this.songsFar = g; g.show(this.cloths ?? []); return g.group; }); if (SLEEPER && SUPPER_OPEN) await this.later("supper", m => m.supper(this), g => { this.supper = g; this.lampList.push(...g.lamps); g.show(...(this.seated_ ?? [[]])); if (this.state) g.tell(this.state); return g.group; }); if (TEAHOUSE_OPEN) await this.kettle(); })()); }
  // Somebody has the stove lit in the little town: a thread of smoke, to be seen from anywhere.
  async kettle() { const [x, z] = teaOut(PIPE.x, PIPE.z), m = smoke([{ x, y: HOUSE.y + PIPE.top, z }], { big: 2.1 }); if (this.drawn && this.level !== "still") await this.warm(m); if (this.state) m.userData.tell(this.state); this.moving.push(m); this.scene.add(m); m.updateMatrixWorld(true); }
  // The tea house in the little town (teahouse/): fetched and made when somebody first comes near it, put away when they're gone, and nothing of it anywhere else.
  tea() { return (this.steeping ??= !TEAHOUSE_OPEN ? Promise.resolve() : this.later("teahouse", m => m.teahouse(this), g => { this.teahouse = g; this.lampList.push(...g.lamps); g.show(this.marks_ ?? []); this.town.userData.painted(false); return g.group; }, true)); }
  // The song stage: from far off a small stand-in (songs/far.js), and the whole of it, silk and carving and instruments, fetched when somebody's on their way there.
  dome() { return (this.doming ??= !SONGS_OPEN ? Promise.resolve() : this.later("songs", m => m.songs(this), g => { this.songs = g; this.lampList.push(...g.lamps); g.show(this.cloths ?? []); if (this.songsFar) this.songsFar.group.visible = false; return g.group; })); }
  toDome(eye) {
    if (!SONGS_OPEN || !this.songsFar) return; const d = Math.hypot(eye.x - DOME.x, eye.z - DOME.z), G = this.songs; if (!G) { if (d < 72) this.dome(); return; } if (["still", "sight"].includes(this.level)) return;
    const near = d < (G.group.visible ? 88 : 72); if (near === G.group.visible) return; this.dissolve(.8); G.group.visible = near; this.songsFar.group.visible = !near; if (!near) G.rest(); }
  /** What hangs in it: the song as the lake has it, or null. */
  song(x) { this.cloths = x ? cloths(x.lines).map(c => c && { key: `${x.lines[c.line].id} ${c.half}`, wearing: x.lines[c.line].wearing, notes: halfOf(x.lines[c.line].notes, c.half) }) : []; this.songs?.show(this.cloths); this.songsFar?.show(this.cloths); }
  toTea(eye) {
    if (!TEAHOUSE_OPEN || !this.town) return; const far = Math.hypot(eye.x - HOUSE.x, eye.z - HOUSE.z), T = this.teahouse; if (!T) { if (far < 78 && this.crossing) this.tea(); return; } if (["still", "sight"].includes(this.level)) return; /* a photograph finds where to stand before it's drawn (vantage.js), and mustn't find the painted one there */
    const on = far < (T.group.visible ? 100 : 78); if (on === T.group.visible) return; T.group.visible = on; this.town.userData.painted(!on); this.lampList = this.lampList.filter(l => !T.lamps.includes(l)); if (on) this.lampList.push(...T.lamps); else T.rest();
  }
  // What guests have called the spots they've stood on (src/teahouse.js, scenery): for the map on its wall.
  /** The knots in the Tuesday Bell's cords (src/bell.js, scenery). */
  knots(bell) { this.knots_ = bell; this.small?.bell?.show(bell); }
  /** Whose bowls are full at supper under the stair, by the seat (web/world/supper.js); and whether the lake that's answering has suppers. */
  seated(...x) { this.seated_ = x; this.supper?.show(...x); }
  marks(list) { this.marks_ = list; this.teahouse?.show(list); }
  /** What's on the tray by the tea house's stove (shared/tea.js), at a moment. */
  pets(list, now) { return this.teahouse?.group.visible ? this.teahouse.pets(list, now) : undefined; }
  // Whose tellings the arbour's vines have: [{id, vine, wearing}]. at once: as they are, for a picture, with nothing opening or falling.
  vines(list, atOnce) { this.told = list; this.arbour?.show(list); if (atOnce && this.state) this.arbour?.tell(this.state, this.seconds, 0); }
  // What's on the grotto's ledges: src/grotto.js, scenery().
  finds(list, more) { const key = JSON.stringify([list.map(x => [x.id, x.ledge, x.look, x.n, !!x.out]), more?.kept, more?.founder?.name]); if (key === this.findsAre) return; this.findsAre = key; this.finds_ = [list, more]; this.grotto?.show(list, more); }
  // (named by pieces, so that they aren't told of ahead with the rest: tools/build.mjs)
  async later(name, make, keep, small) { try { const g = await make(await import("/place/" + name + (name.endsWith(".js") ? "" : "/index.js"))), group = g.group ?? g.mesh ?? g; if (this.drawn && this.level !== "still") await this.warm(group); this.scene.add(keep(g)); group.updateMatrixWorld(true); if (!small) this.dissolve(1.2); } catch (e) { console.warn(name + ":", e.stack ?? e); } }
  // Has all that something's drawn with built, and says when it is. three's own compileAsync waits for ever if a material is thrown away meanwhile, as a body's is when somebody trying on looks goes on to the next. And if none has been finished for ten seconds it's not waited for, nor any after it: drawing makes them, only not beside the page.
  painted(object, camera, lit) { const r = this.renderer, left = r.compile(object, camera, lit); this.moved = performance.now(); return new Promise(ok => { const look = () => { for (const m of left) { const p = r.properties.get(m).currentProgram; if (!p || p.isReady()) { left.delete(m); this.moved = performance.now(); } } left.size && performance.now() - this.moved < (this.unsure ? 500 : 10_000) ? setTimeout(look, 10) : ok(left.size && (this.unsure = true)); }; look(); }); }
  // three.js asks a program a few things the first time it's drawn with, and in Firefox any such question waits for all that's in the line, others' shaders too. So they're asked while there's nothing in it.
  met() { if (this.line) for (const p of this.renderer.info.programs) p.getUniforms(); }
  // Have the shaders built side by side before the first picture, rather than one after another in the middle of it.
  // In Firefox whatever else wants building waits till these are done, or the lake would come after everybody's silk.
  prepare() { const done = this.prepare_(); if (this.line) this.inLine(() => done.then(() => frames(3)).catch(() => {}), true); return done; }
  // One thing to be built at a time, in the order they were asked for, but that whatever's `first` goes before the rest.
  inLine(work, first) { return new Promise((ok, no) => { const q = this.line, x = { work, first, ok, no }; first ? q.splice(q.findLastIndex(y => y.first) + 1, 0, x) : q.push(x); this.nextInLine(); }); }
  async nextInLine() { if (this.serving || !this.line.length) return; this.serving = true; const { work, ok, no } = this.line.shift(); try { ok(await work()); } catch (e) { no(e); } this.serving = false; this.nextInLine(); }
  async prepare_() {
    const r = this.renderer, t = shades(this.scene);
    const all = [[this.scene, this.camera], [t, this.camera], [this.clouds.pass.scene, flatCamera], [this.down.scene, flatCamera]]; r.setRenderTarget(this.hdr); const some = all.map(([s, c]) => this.painted(s, c)); r.setRenderTarget(null); await Promise.all([...some, this.painted(this.finish.scene, flatCamera)]); this.met();
  }
  // The same for something that's coming: a body's paint takes seconds to build the first time, and the page needn't stop for it. first: before whatever else is waiting, where that matters (Firefox).
  async warm(object, first = false) {
    const r = this.renderer, t = shades(object);
    const build = (o, lit) => { r.setRenderTarget(this.hdr); const done = this.painted(o, this.camera, lit); r.setRenderTarget(null); return done; }; // a shadow is drawn where there are no lights, which makes it another program to three.js
    if (this.many) return void (await Promise.all([build(object, this.scene), build(t)]));
    const each = new Map(), key = (m, p) => (p.isShaderMaterial ? p.vertexShader + p.fragmentShader + JSON.stringify(p.defines) + p.transparent : Object.hasOwn(p, "customProgramCacheKey") ? p.type + p.customProgramCacheKey() : p.uuid) + p.side + kind(m); object.traverse(m => { for (const p of [m.material ?? []].flat()) each.set(key(m, p), [as(m, p), this.scene]); }); t.children.forEach(m => each.set("shade" + key(m, m.material), [m]));
    if (!this.line) { for (const [m, lit] of each.values()) { await build(m, lit); await frames(3); } return; }
    // Firefox builds one after another, and draws nothing meanwhile: so one at a time, whoever asks, with the lake drawn in between. Anything drawn meanwhile, seen or not, would keep the whole page waiting at its next paint till it's done, so nothing is (`building`; main.js, dissolve).
    await Promise.all([...each].map(([k, [m, lit]]) => this.inLine(async () => {
      if (r.info.programs.includes(this.had.get(k))) return; // the next body's paint is the last one's, as long as anybody has it on
      { const f = this.farFigures; for (let i = 0; !first && this.drawn && f?.D && f.waiting.length && i < 60; i++) await frames(1); } // far figures are dressed a few to a picture (figures.js): all of them first, or some would be a name over nobody till this is built
      this.building = true; try { await frames(2); await new Promise(ok => setTimeout(ok)); /* the last picture has gone up by then, and it's no longer the browser's own turn to paint: with a shader before it in the line it holds the page till that's built */ await build(m, lit); } finally { this.building = false; } this.met(); this.had.set(k, r.properties.get(m.material).currentProgram); await frames(3);
    }, first)));
  }
  // Keep the picture that's showing, and let the next one come up through it.
  dissolve(seconds = 1.8, wipe = 0) { if (!this.drawn || this.bare || ["still", "sight"].includes(this.level)) return; /* a picture at a time: there's no next one for it to come up through; bare: it would come up out of black */ if (this.building) { this.owed = seconds; return; } /* drawing anything now would hold the page (warm): what's showing is still in hdr when the next is drawn */ this.kept.setSize(this.hdr.width, this.hdr.height); const u = this.finish.material.uniforms, h = u.hold.value; u.hold.value = 0; u.held.value = null; this.renderer.setRenderTarget(this.kept); this.renderer.render(this.finish.scene, flatCamera); this.renderer.setRenderTarget(null); u.held.value = this.kept.texture; u.hold.value = 1; u.wipe.value = wipe; this.holdFor = seconds; }
  /** From the full paints to the plainer ones, or back, while it's being looked at: every paint is built beside the page first, and then they all change at once, through the picture that's showing. Plain: fewer lamps and softer sums in the shaders (LOW), edges made smooth
   *  afterwards and not as they're drawn, smaller shadows. A promise of true once it's so. What was built stays, so the way back takes no time. */
  repaint(low) { this.wants = low; /* the last that was asked for, if it's asked again while it's at it */ return (this.painting_ = (this.painting_ ?? Promise.resolve()).catch(() => {}).then(async () => {
    const low = this.wants; if (quality.low === low) return true; quality.low = low; /* whatever's made from here on is so already */
    if (low) { this.dissolve(0.4); this.finer(false); } /* that much at once: the rest is some seconds coming in Firefox, which builds one after another */ await this.match_(() => this.dissolve(0.6)); if (!low) this.finer(true); return true;
  })); }
  /** Somebody's swimming, and may go under: what there is to see there is made and its paints built beside the page, before they do. True once it's so. */
  dips() { if (!this.under) { this.under = new Under(this); this.warm(this.under.group).then(() => { this.under.ready = true; }, e => console.warn("under the water:", e.stack ?? e)); } return !!this.under.ready; }
  /** Whoever was being made while the paints changed, or was fetched, came in with the ones from before. */
  strays() { this.painting_ = (this.painting_ ?? Promise.resolve()).catch(() => {}).then(() => this.match_()); }
  async match_(before) {
    const low = quality.low, as_ = m => { const { LOW, ...rest } = m.defines; return low ? { ...rest, LOW: 1 } : rest; }, off = m => m.userData?.both && !!m.defines.LOW !== low;
    const all = f => { const see = o => [o.material ?? []].flat().forEach(m => off(m) && f(o, m)); this.scene.traverse(see); for (const g of [this.grass, this.trees]) g?.userData.all.forEach(see); /* what isn't in the picture isn't in the scene */ }, had = new Map(), t = new THREE.Scene(); all((o, m) => { const k = m.uuid + kind(o); if (!had.has(k)) { had.set(k, 1); t.add(as(o, Object.assign(Object.create(m), { defines: as_(m) }))); } }); if (!t.children.length) return;
    if (this.drawn) { const works = [], list = [...t.children]; while (list.length) { const few = new THREE.Scene(); few.add(...list.splice(0, 5)); works.push(this.warm(few)); await frames(1); } await Promise.all(works); } /* a few to a picture: only beginning on them all was a second's stop on a slow processor */ before?.(); all((o, m) => { m.defines = as_(m); m.needsUpdate = true; });
  }
  finer(on) { const n = on ? 4 : 0; if (this.hdr.samples !== n) { this.hdr.samples = n; this.hdr.dispose(); this.bare = true; } this.stale = true; this.finish.material.uniforms.soft.value = on ? 0 : 1; this.shadows.resize(on ? Math.max(LEVELS.mid.shadow, LEVELS[this.level].shadow) : LEVELS.low.shadow); }
  // As if it had been going for so many seconds: for a still.
  /** For a picture, once everybody's in it: the tame crane's place in the ring follows from who's dancing, and tell() came before them. */
  craneIn_(now) { this.cranes.userData.tell({ ...this.state, now }, this.seconds, this.folk?.(), undefined, this.craneIn, true); }
  begin(seconds, now) { const { wind } = stateAt(now).weather, x = Math.cos(wind.toward) * seconds, z = Math.sin(wind.toward) * seconds, k = Math.min(1, wind.speed / 9); this.seconds = seconds; U.uGone.value.set(x, z, x * k, z * k); this.sky = null; }
  // A hull for the lake to keep out of (water.js): the awning boat is the first. kind: 1 that, 2 a rowing boat, 0 nothing there.
  hull(i, p, facing, kind) { const b = this.water.boats[i]; if (!b) return; b.at.set(p.x, p.z, Math.sin(facing), Math.cos(facing)); b.how.set(p.y - U.uLevel.value, kind, 0, 0); }
  // Move everything to a moment. dt in seconds; `as` overrides weather.
  tell(now, dt, as) {
    const hu = this.finish.material.uniforms.hold; if (hu.value > 0) { this.holdT = hu.value === 1 ? 0 : this.holdT + dt; const k = Math.min(1, this.holdT / this.holdFor + 0.001); hu.value = 1 - k * k * (3 - 2 * k); if (k >= 1) hu.value = 0; }
    this.now = now; this.seconds += dt; const S = (this.state = stateAt(now, as)); { const w = S.weather, under = this.borne ? 1 - smooth01((this.borne.y - 22) / 16) : this.side === "hall" ? 1 - clearOf(as?.hall ?? hallAt(now)) : 1; if (under < 1) { w.rain *= under; w.snow *= under; S.wet *= under; } } /* it falls out of the cloud they've come up through */ { const low = this.steady ? 1 : lampsLow(now); /* steady: ui.js, easy */ applyLight(S, this.seconds, moonless(now), stood(now), low); U.uPaper.value = 1 / low; U.uLampOn.value *= low; } this.sky ??= new THREE.Vector2(...skyBlown(now)); { const w = U.uWind.value, b = U.uGone.value; b.x += w.x * dt; b.y += w.y * dt; b.z += w.x * w.z * dt; b.w += w.y * w.z * dt; this.sky.x += w.x * dt * skySpeed(S.weather.wind); this.sky.y += w.y * dt * skySpeed(S.weather.wind); }
    const f = ferryAt(now), b = this.built.boat, sw = 0.012 + 0.02 * U.uWind.value.z; b.position.set(f.x, S.level + 0.02 + Math.sin(this.seconds * 0.9) * sw, f.z); b.rotation.set(Math.sin(this.seconds * 0.8) * sw * 0.7, f.facing, Math.sin(this.seconds * 0.63) * sw * 1.6); this.ferry = f; this.boatLamp.at.set(f.x, S.level + 1.1, f.z); b.updateMatrixWorld(); this.hull(0, b.position, f.facing, 1);
    if (!f.at && (this.wake = (this.wake ?? 0) + dt) > 0.55) { this.wake = 0; this.water.ring(f.x, f.z, 0.8); }
    this.carry(as?.hall ?? hallAt(now)); this.vapour(as?.mist); this.clouded(); { const h = this.hallNow, dark = h.up && h.flight?.id === "turn" ? U.uNight.value * Math.min(1, h.y / 6) * U.uLampOn.value : 0; U.uCarry.value.set(h.x, h.y + 3.5, h.z, dark); } if (this.hallNow.flight || nextFlight(now)?.lifts - now < 90_000) this.aloft(); this.great?.tell(this.hallNow, now, dt); this.papers?.tell(now);
    this.water.own.uRain.value = S.weather.rain; this.skyLight.color.copy(U.uShade.value); this.skyLight.groundColor.copy(U.uBounce.value); this.scene.fog.color.copy(U.uHor.value); this.scene.fog.density = 0.0022 + U.uAir.value.y * 0.6; for (const m of this.moving) m.userData.tell(S); this.left.tell(now, this.seconds); this.cranes.userData.tell(S, this.seconds, this.folk?.(), { ...this.hallNow, matrix: this.apart && this.hall.matrixWorld }, this.craneIn); this.airLotus.userData.tell(now); this.gate?.tell(S, this.seconds, dt); this.small?.tell(S, this.seconds); this.supper?.tell(S); this.small?.bell?.tell(); this.arbour?.tell(S, this.seconds, dt); if (this.songs?.group.visible) this.songs.tell(S, this.seconds, dt); this.round?.tell(now, this.seconds); this.songs?.tell(S, this.seconds, dt); this.rope.userData.tell(now); this.ropeInLake.userData.tell(now, this.hallNow.up); this.pavilion?.tell?.(S, this.seconds, { ferry: f, level: S.level });
    return S;
  }
  // The hall, wherever it is just now, with its lamps.
  carry(h) {
    if (h === this.hallNow) return; this.hallNow = h; this.look(this.side); this.hall.position.set(h.x, h.y, h.z); this.hall.rotation.y = h.turn; this.hall.updateMatrixWorld(true); this.pavilion?.carry(h);
    for (const l of this.lampList) if (l.home) l.at.copy(l.home).applyMatrix4(this.hall.matrixWorld);
  }
  // Whoever's looking thinks in the numbers of what they stand on: the camera, where everybody is (Guests' pos), what's under foot. From the hall, those are the
  // hall's, and only the drawing knows that all of it is somewhere else (draw). side: "hall" or "lake". While the hall's down they're the same.
  look(side) { this.side = side; ground.turn(this.hallNow.up ? side : "both"); const home = this.hallNow.up && side === "hall" ? this.hall : this.scene; if (this.mark && this.mark.parent !== home) home.add(this.mark); }
  get apart() { return this.hallNow.up; }
  /** A point of the hall's (or of the lake's), as whoever's looking counts it. */
  ofHall(v) { return this.hallNow.up && this.side !== "hall" ? v.applyMatrix4(this.hall.matrixWorld) : v; }
  ofLake(v) { return this.hallNow.up && this.side === "hall" ? this.hall.worldToLocal(v) : v; }
  /** Whether a place is on the same ground as whoever's looking. */
  within(id) { return !this.hallNow.up || ABOARD.has(id) === (this.side === "hall"); }
  // What it only has in the air is fetched when a flight is near.
  aloft() { if (this.plain) return; /* a phone that has died twice */ return (this.lifting ??= import("/place/" + "rising/index.js").then(async m => { const g = m.rising(this); if (this.drawn && this.level !== "still") await this.warm(g.group); this.hall.add(g.group); this.hall.updateMatrixWorld(true); this.great = g; if (this.hallNow.up) this.dissolve(1.2); }).catch(e => { console.warn("rising:", e.stack ?? e); })); }
  // What the lake gives off as the hall goes up lies in the valleys while it's away, so that from up there the mountains stand out of white.
  // By night it goes up through the top of it, and then there's white from one side of the world to the other, the lake under it too (for those above; from the lake itself it's still only at the shores).
  vapour(most = 0.9) { const h = this.hallNow, k = Math.min(1, h.y / 18), b = U.uBank.value; if (k <= 0) return; const sea = clearOf(h); b.x = Math.max(b.x, b.x + (most - b.x) * k); b.y += (Math.max(b.y, 15) - b.y) * k; b.z = k; b.w = sea; }
  // Up on the tame crane's back (Camera.bears), one comes up through the lake's mist, and it lies under them from one side of the world to the other, till it opens for them to come down by. borne: {y: how high the eye is, gap: 0 to 1}, or null for everybody else.
  clouded() { const o = this.borne, b = U.uBank.value; U.uGap.value = o ? 46 * o.gap : 0; if (!o) return; const k = smooth01((o.y - 14) / 18); b.x = Math.max(b.x, b.x + (0.9 - b.x) * k); b.y += (Math.max(b.y, 15) - b.y) * k; b.z = k; b.w = smooth01((o.y - 20) / 6); }
  // The paper lanterns from the last turns of the century (paper/index.js), fetched when there are any.
  paper(list) { this.lanterns = list; if (this.papers) { this.papers.show(list); if (this.now) this.papers.tell(this.now); return; } if (list.length) return (this.folding ??= this.later("paper", m => new m.Paper(this), p => { this.papers = p; p.show(this.lanterns); if (this.now) p.tell(this.now); return p.mesh; }, true)); }
  // The flowers in the moon gate, for the minute they're there (painting/index.js; web/world/painting.js says when). f: {from, list}, or null to be rid of them.
  async flowering(f) {
    this.flowersAre = f; if (!f) { this.bloom?.dispose(); this.bloom = null; return; }
    try { if (!this.bloom) { const { painting } = await import("/place/" + "painting/index.js"); if (this.bloom || this.flowersAre !== f) return; this.bloom = painting(); const b = this.bloom; await b.show(f); if (this.drawn && !["still", "sight"].includes(this.level)) await this.warm(b.group); if (this.bloom !== b) return; this.hall.add(b.group); b.group.updateMatrixWorld(true); } else await this.bloom.show(f); } catch (e) { console.warn("painting:", e.stack ?? e); }
  }
  // ready(renderer, camera): called once the camera's where the picture's taken from, in the lake's own numbers though it was given in the flying hall's, and before anything's drawn.
  draw(whole = false, ready = null) {
    if (this.owed && !this.building) { const s = this.owed; this.owed = 0; this.dissolve(s); }
    const r = this.renderer, c = this.camera, S = this.state, away = this.hallNow.up && this.side === "hall", l = this.flash, was = away && [c.position.clone(), c.quaternion.clone(), l?.position.clone()]; r.info.reset();
    if (away) { c.position.applyMatrix4(this.hall.matrixWorld); c.quaternion.premultiply(this.hall.quaternion); l?.position.sub(l.target.position).applyQuaternion(this.hall.quaternion).add(l.target.position); }
    c.updateMatrixWorld(); const eye = c.getWorldPosition(new THREE.Vector3()); this.eye.value.copy(eye); this.toTea(eye); this.toDome(eye); if (whole || this.drawn) this.left?.carved.look(eye, this.seconds, whole); this.small?.bell?.near(eye); ready?.(r, c);
    const look = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion), f = this.focus.copy(eye).addScaledVector(look, this.near ?? 13); { const h = this.hallNow, on = h.y > 0.5 && eye.y > h.y - 4 && Math.hypot(f.x - h.x, f.z - h.z) < 30 ? h.y : 0; f.y = Math.max(on + 0.5, Math.min(f.y, on + 4)); }
    const near = this.lampList.map(l => [l, l.at.distanceTo(f)]).sort((a, b) => a[1] - b[1]).slice(0, 14); U.uLamps.value.forEach((v, i) => (near[i] ? v.set(near[i][0].at.x, near[i][0].at.y, near[i][0].at.z, near[i][0].reach) : v.set(0, -99, 0, 0)));
    const lens = this.q.detail * Math.min(2.2, 42 / c.fov); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const below = (this.below = eye.y < U.uLevel.value - 0.04 && !away), choose = (eye, lens, fr) => { this.trees?.userData.choose(eye, lens, { frustum: fr, level: U.uLevel.value, focus: f, sun: U.uSun.value }); this.grass?.userData.choose(eye, lens, fr); this.lotus?.userData.choose(eye, lens); }; if (below) this.under ??= new Under(this); /* a picture that waits for nothing */ else choose(eye, lens, fr);
    const cs = cloudState(S, this.sky); whole ? this.clouds.whole(cs) : this.clouds.step(cs, this.dt ?? 1 / 60);
    { const l = this.flash; if (l) { U.uFlash.value.copy(l.position).sub(l.target.position).normalize(); U.uFlashC.value.set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * 0.26); } } // the photographer's own lamp, for people who aren't lit by three.js
    this.bloom?.tell(this.now, this.seconds, { camera: c, width: this.hdr.width, height: this.hdr.height, goers: (this.folk?.() ?? []).map(p => [p.x, p.z, p.y]), hush: this.hush ?? 0, dt: whole || !this.drawn ? 0 : this.dt ?? 1 / 60 });
    this.scene.updateMatrixWorld(); const both = whole || this.stale || !this.drawn; this.stale = false; const turn = whole || !this.drawn ? 0 : (this.turn = (this.turn ?? 0) + 1), every = whole ? 1 : this.q.every ?? 1; if (both || turn % every === 0) { if (below) this.under.look(c, e => choose(e.position, this.q.detail * 0.7, new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)))); else this.water.mirror(this.scene, c); } if (both || every === 1 || turn % every === 1) this.shadows.draw(f, whole);         // the lesser levels take these in turn
    r.setRenderTarget(this.hdr); r.clear(); if (below) this.under.draw(() => r.render(this.scene, c), c); else r.render(this.scene, c);
    let from = this.hdr; this.blur.forEach((b, i) => { const u = this.down.material.uniforms; u.t.value = from.texture; u.px.value.set(0.5 / from.width, 0.5 / from.height).multiplyScalar(i ? 2 : 1); u.first.value = i ? 0 : 1; r.setRenderTarget(b); r.render(this.down.scene, flatCamera); from = b; });
    const u = this.finish.material.uniforms; u.t.value = this.hdr.texture; u.a.value = this.blur[1].texture; u.b.value = this.blur[2].texture; u.c.value = this.blur[3].texture; r.setRenderTarget(null); r.render(this.finish.scene, flatCamera); this.drawn = true; this.bare = false;
    if (away) { c.position.copy(was[0]); c.quaternion.copy(was[1]); if (was[2]) l.position.copy(was[2]); c.updateMatrixWorld(); }
  }
}
export { heightAt };
