// What everybody is made of, fetched once: the skin they share, its ways of moving, a hand, cloth and jewels as painted. And faces, each when
// the first person who has it arrives: about 100 KB apiece.
import * as THREE from "../vendor/three/three.module.min.js";
import { card, quality } from "/place/gl.js";
import { PHONE } from "../people/mesh.js";
import { ask } from "../people/sure.js";

const here = (n) => new URL("./parts/" + n, import.meta.url), KIND = { int8: Int8Array, uint8: Uint8Array, int16: Int16Array, uint16: Uint16Array };
const off = new AbortController(), get = (name, read, tries) => ask(here(name), read, { tries, off: off.signal });
/** A .bin of a head or a hand (parts/): a line of JSON, then each array number by number (every x, then every y...). */
const bin = (name, tries) => get(name, unpack, tries);
async function unpack(file) {
  const all = await new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), bytes = new Uint8Array(all), end = bytes.indexOf(10), out = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end)));
  for (const [k, [type, wide, at, n]] of Object.entries(out.arrays)) { const T = KIND[type], raw = new T(all.slice(end + 1 + at, end + 1 + at + n * wide * T.BYTES_PER_ELEMENT)), a = new T(n * wide); for (let w = 0; w < wide; w++) for (let i = 0; i < n; i++) a[i * wide + w] = raw[w * n + i]; out[k] = a; }
  return out;
}
// A picture's fourth channel means something of its own here, so a file has its colours on the left and the fourth in grey on the right (Safari keeps every picture multiplied by its own transparency, so where that's nothing the colours would be gone),
// and the card puts them together. Nothing of it is kept beside the card. small: half as large each way, on a phone, whose memory is short and whose people are small.
let joiner = null;
function joined(from, w, h, { colour, wrap, small }) {
  const r = card.renderer, k = small && quality.low ? 2 : 1, to = new THREE.WebGLRenderTarget(w / k, h / k, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8, colorSpace: colour ? THREE.SRGBColorSpace : THREE.NoColorSpace }); to.texture.wrapS = to.texture.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (!joiner) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ name: "joined", glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { from: { value: null }, wide: { value: 0 }, k: { value: 1 }, colour: { value: false } },
    vertexShader: "in vec3 position; void main() { gl_Position = vec4(position, 1.); }", fragmentShader: "precision highp float; precision highp int; uniform highp sampler2D from; uniform int wide, k; uniform bool colour; out vec4 o; vec3 light(vec3 c) { return colour ? mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)) : c; } /* the card writes them back as they were */ void main() { ivec2 at = ivec2(gl_FragCoord.xy) * k; o = vec4(0.); for (int i = 0; i < k * k; i++) { ivec2 p = at + ivec2(i % k, i / k); o += vec4(light(texelFetch(from, p, 0).rgb), texelFetch(from, p + ivec2(wide, 0), 0).g); } o /= float(k * k); }" })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); joiner = { s, u: m.material.uniforms, cam: new THREE.Camera() }; }
  const { u, s, cam } = joiner, was = r.getRenderTarget(); u.from.value = from; u.wide.value = w; u.k.value = k; u.colour.value = colour; r.setRenderTarget(to); r.render(s, cam); r.setRenderTarget(was); u.from.value = null; return Object.assign(to.texture, { letGo: () => to.dispose() });
}
async function picture(name, { colour = true, wrap = false, small = false } = {}, tries) {
  const image = await get(name, (file) => createImageBitmap(file, { colorSpaceConversion: "none" }), tries), from = new THREE.Texture(image); Object.assign(from, { flipY: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, needsUpdate: true }); // not told it's colours: the fourth must come as it is
  const t = joined(from, image.width / 2, image.height, { colour, wrap, small }); from.dispose(); image.close(); return t;
}
/** Hair, a square of strands running down it: r how light each is, g its height, b where its lock ends (for cutting tips and edges ragged), a slower waves of light and dark. It repeats. */
function strands(n = 256) {
  let s = 77; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const d = new Uint8Array(n * n * 4), f = new Float32Array(n * n), h = new Float32Array(n * n), e = new Float32Array(n * n);
  for (let k = 0; k < 420; k++) { // each hair or few a line that wanders a little and thins at its ends
    const x0 = rnd() * n, y0 = rnd() * n, long = (0.35 + 0.65 * rnd()) * n, w = 0.7 + 2.4 * rnd() ** 2, ph = rnd() * 6.3, sway = 1 + 3.5 * rnd(), l = rnd(), up = rnd();
    for (let i = 0; i < long; i++) { const t = i / long, y = Math.floor(y0 + i) % n, x = x0 + Math.sin(((y0 + i) / n) * 6.2832 + ph) * sway, r = w * Math.sqrt(Math.sin(Math.PI * Math.min(0.999, t + 0.001))); for (let q = Math.floor(x - r - 1); q <= x + r + 1; q++) { const a = Math.max(0, Math.min(1, r + 0.5 - Math.abs(q - x))), o = y * n + (((q % n) + n) % n); if (a > 0) { f[o] += (l - f[o]) * a; h[o] += (0.35 + 0.65 * up - h[o]) * a * (1 - (0.35 * Math.abs(q - x)) / (r + 0.5)); e[o] += (up - e[o]) * a; } } }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x / n) * 6.2832, v = (y / n) * 6.2832, o = y * n + x, slow = 0.5 + 0.22 * Math.sin(u * 2 + 0.8 * Math.sin(v)) + 0.16 * Math.sin(u * 5 + 1.7 + Math.sin(v + 1)) + 0.12 * Math.sin(u * 9 + 0.6 * Math.sin(v * 2)); d.set([f[o] * 255, h[o] * 255, e[o] * 255, slow * 255], o * 4); }
  const t = new THREE.DataTexture(d, n, n); Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true }); return t;
}
/** How somebody's face moves and how it goes from youth to eighty-five, in one picture the vertex shader looks its own point up in (one, as a card promises
 *  only sixteen to a shader): nine texels a point, MOVES_WIDE across. Two for age: where to, mm, and how its lid shuts; which way it turns. Seven for feeling. */
export const MOVES_WIDE = 1017;
function ways(head, f) {
  const n = f.points, high = Math.ceil((n * 9) / MOVES_WIDE), d = new Uint16Array(MOVES_WIDE * high * 4), half = THREE.DataUtils.toHalfFloat, SMALL = Uint16Array.from({ length: 256 }, (_, i) => half((i > 127 ? i - 256 : i) / 127));
  for (let i = 0; i < n; i++) { const o = i * 36; if (f.aged) { for (let c = 0; c < 3; c++) { d[o + c] = half(f.aged[i * 3 + c] * 0.02); d[o + 4 + c] = SMALL[f.turned[i * 3 + c] & 255]; } d[o + 3] = half(f.older[i] / 100); } for (let k = 0; k < 7; k++) for (let c = 0; c < 3; c++) d[o + 8 + k * 4 + c] = SMALL[head.move[i * 21 + k * 3 + c] & 255]; }
  const t = new THREE.DataTexture(d, MOVES_WIDE, high, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; if (PHONE) t.onUpdate = () => { t.image.data = null; }; return t;
}
// Each is kept as it comes, so if one can't be had only that one is asked for again, with the next body that's wanted.
const had = {}, once = (name, how) => (had[name] ??= (how ? picture(name, how) : bin(name)).catch((e) => { delete had[name]; throw e; }));
let all = null; export const things = () => (all ??= Promise.all([once("head.bin"), once("hand.bin"), once("bits.webp", { small: true }), once("folds.webp", { colour: false, wrap: true }), once("bands.webp", { wrap: true, small: true }), once("hair.webp", { colour: false, small: true }), once("paints.webp", { colour: false }), once("hands.webp", { colour: false })])
  .then(([head, hand, bits, folds, bands, hair, paints, hands]) => ({ head, hand, big: Object.values(head.moves), pictures: { uBits: bits, uFolds: folds, uBandArt: bands, uHairMap: hair, uPaints: paints, uHandArt: hands, uStrands: strands() } })).catch((e) => { all = null; throw e; }));
const faces = {}, made = new Set(), missed = {}, AGAIN = 60_000, lately = (name) => performance.now() - missed[name] < AGAIN; // ms till a face that didn't come is asked for again: whoever has it wears another's meanwhile
async function face(name) {
  const own = [bin(name + ".bin", 2), picture(name + ".webp", { small: true }, 2), picture(name + "-old.webp", { small: true }, 2)];
  const all = things().catch((e) => { throw Object.assign(e, { everybodys: true }); }); all.catch(() => {});
  try { const [f, skin, old] = await Promise.all(own), S = await all, it = { ...f, bin: f, skin, old, ways: ways(S.head, f), toneOld: f.toneOld ?? f.tone, uses: 0, asked: new Set([name]) }; made.add(it); return it; } catch (e) { for (const p of own) p.then((t) => t.letGo?.(), () => {}); throw e; }
}
/** If somebody's files don't come they've their sister's, or the plainest, or whichever's here. */
export const faceOf = (name) => (faces[name] ??= (lately(name) ? Promise.reject(Error(name + " didn't come")) : face(name)).catch((e) => {
  delete faces[name]; if (off.signal.aborted || e.everybodys) throw e; if (!lately(name)) { missed[name] = performance.now(); console.warn("a face:", e.message); }
  const near = name.endsWith("-brother") ? name.slice(0, -8) : "oval", here = [near, "oval"].map((n) => [...made].find((f) => f.asked.has(n))).find(Boolean) ?? [...made][0]; if (here) return here; if (name === near) throw e; return faceOf(near);
}));
/** None of this is wanted any more: the page has gone back to the people before (web/world/folk.js). What's still coming isn't waited for, and what's here goes from the card. */
export function forget() { off.abort(); for (const p of Object.values(had)) p.then((t) => t.letGo?.(), () => {}); for (const f of made) { for (const t of [f.skin, f.old]) t.letGo(); f.ways.dispose(); } made.clear(); }
/** A face for one body, given back when that body goes. Two pictures and its ways are some 3 MB on a phone's card and 11 at a desk, and there are twenty-four: a crowd that came and went had them all kept, for ever. */
export const borrow = (name) => faceOf(name).then((f) => { f.uses++; f.asked.add(name); return f; });
const SPARE = PHONE ? 2 : 6; // how many that nobody has on now are kept, for the next who comes
export function giveBack(face) {
  face.uses--; face.left = performance.now();
  setTimeout(() => { const idle = [...made].filter((f) => !f.uses).sort((a, b) => b.left - a.left); for (const f of idle.slice(SPARE)) if (performance.now() - f.left > 3000) { made.delete(f); for (const t of [f.skin, f.old]) t.letGo(); f.ways.dispose(); for (const k of f.asked) delete faces[k]; /* one of them may be a brother who had his sister's */ } }, 4000);
}
