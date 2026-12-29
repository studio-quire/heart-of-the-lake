// The pictures silk is woven with. Ten figures (parts/woven/), each a square of cloth: two great ones side by side low
// down, small ones above, joining left to right; each is fetched when the first person arrives who wears it, and till it's here their silk is plain.
// They're one texture of ten layers, since a skirt's word and its robe's are different figures and everybody shares one shader. And eight grounds, drawn here.
import * as THREE from "../../vendor/three/three.module.min.js";
import { quality } from "/place/gl.js";
import { PHONE } from "../../people/mesh.js";
import { ask } from "../../people/sure.js";
import { WEAVES } from "../../../shared/words.js";
import { layersOf, grounds } from "../../people/weave.js";
import { FIGURES, BORDERS } from "./index.js";

const NAMES = Object.keys(FIGURES), EDGES = Object.keys(BORDERS), N = PHONE ? 384 : quality.low ? 512 : 768, G = 256, LINE = [205, 150, 66]; // LINE: every figure is edged in gold, so that's what lies just past its edge
const array = (data, n, layers, more) => Object.assign(new THREE.DataArrayTexture(data, n, n, layers), { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8, needsUpdate: true }, more);
const canvas = (n) => (typeof OffscreenCanvas === "undefined" ? Object.assign(document.createElement("canvas"), { width: n, height: n }) : new OffscreenCanvas(n, n)).getContext("2d", { willReadFrequently: true }); // Safari before 16.4 has none

const figures = array(new Uint8Array(N * N * 4 * NAMES.length), N, NAMES.length, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping });
/** What every body's paint shares. uCame: which figures are here. */
export const WOVEN = { uFigures: { value: figures }, uGrounds: { value: null }, uCame: { value: NAMES.map(() => 0) } };

function damask() {
  const g = canvas(G), out = new Uint8Array(G * G * WEAVES.length); g.lineCap = g.lineJoin = "round";
  WEAVES.forEach((w, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, G, G); g.setTransform(G / 512, 0, 0, G / 512, 0, 0); g.fillStyle = g.strokeStyle = "#f00"; g.save(); grounds[w](g); g.restore(); const d = g.getImageData(0, 0, G, G).data; for (let p = 0; p < G * G; p++) out[i * G * G + p] = d[p * 4]; });
  return array(out, G, WEAVES.length, { format: THREE.RedFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
}

const coming = {};
const fetched = (layer) => (coming[layer] ??= (async () => {
  const image = await ask(new URL(`../parts/woven/${NAMES[layer]}.webp`, import.meta.url), (file) => createImageBitmap(file, { colorSpaceConversion: "none", resizeWidth: N, resizeHeight: N, resizeQuality: "high" })), g = canvas(N); g.drawImage(image, 0, 0); image.close();
  const d = g.getImageData(0, 0, N, N).data; for (let p = 0; p < d.length; p += 4) if (d[p + 3] < 8) { d[p] = LINE[0]; d[p + 1] = LINE[1]; d[p + 2] = LINE[2]; }
  figures.image.data.set(d, layer * N * N * 4); figures.addLayerUpdate(layer); figures.needsUpdate = true; WOVEN.uCame.value[layer] = 1;
})().catch((e) => { delete coming[layer]; console.warn("a figure didn't come:", e.message); }));

/** What a word is woven with: [figure's layer, border, ground's layer]. */
export function wovenWith(word) { const [ground, figure, border] = layersOf(word), n = WEAVES.length, name = NAMES[figure - n], as = FIGURES[name].like ?? name, edge = EDGES[(border - n - NAMES.length + EDGES.length) % EDGES.length]; /* web/people gives four words (remember, lantern, together, longing) one before the first */ return [NAMES.indexOf(as), EDGES.indexOf(BORDERS[edge].like ?? edge), ground]; }
/** How near a word's figure is to its dye, 0 to 1; on pale silk never, as there its gold lines are what's seen. */
export function alike(word, dye) { const c = new THREE.Color(FIGURES[NAMES[wovenWith(word)[0]]].colour), r = Math.cbrt, d = Math.hypot(r(c.r) - r(dye.r), r(c.g) - r(dye.g), (r(c.b) - r(dye.b)) * 0.7); const l = 0.3 * dye.r + 0.55 * dye.g + 0.15 * dye.b; return Math.max(0, Math.min(1, (0.34 - d) / 0.16)) * Math.max(0, Math.min(1, (0.62 - l) / 0.12)); }
/** Has everything these words need sent for; done when it's here, or hasn't come. */
export function wear(words) { WOVEN.uGrounds.value ??= damask(); return Promise.all([...new Set(words.map((w) => wovenWith(w)[0]))].map(fetched)); }
