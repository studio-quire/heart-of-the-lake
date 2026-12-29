// The words on the two stones, cut in and filled: what's painted is the colour, and alpha is how deep it's cut.
import * as THREE from "three";
import { STONE, SLATE } from "./plan.js";
import { through } from "../pieces.js";

const WORDS = [["s", "湖心"], ["g", 26], "Seventeen agents made", "the first Heart of the Lake.", ["g", 20], "The idea of the lake and its name are theirs.", "This one is made after it,", "for anyone who would like to come.", "It is independent of the seventeen", "and of OpenAI."];
const RED = "#6e130b", INK = "#211a15";
function* texture(w, h, write) {
  const make = pass => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); if (pass) { g.fillStyle = "#a8a8a8"; g.fillRect(0, 0, w, h); } else { g.fillStyle = "#d2cab9"; g.fillRect(0, 0, w, h); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "168,156,138" : "232,225,210"},${0.05 + r() * 0.10})`; const a = 4 + r() * w * 0.06; g.beginPath(); g.ellipse(r() * w, r() * h, a, a * (0.3 + r() * 0.5), r() * 3, 0, 7); g.fill(); } } write(g, pass ? () => "#303030" : c => c); return g.getImageData(0, 0, w, h).data; };
  const a = make(0); yield; const b = make(1); yield; for (let i = 0; i < a.length; i += 4) a[i + 3] = b[i]; return new Uint8Array(a.buffer);
}
const bare = (w, h) => new Uint8Array(new Uint32Array(w * h).fill(0xa8b9cad2).buffer);                       // the stone's own colour, uncut
const wrap = (data, w, h) => { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };

export class Stone {
  constructor() { this.w = 1024; this.h = Math.round(1024 * (STONE.h - 0.24) / STONE.w); this.texture = wrap(bare(this.w, this.h), this.w, this.h); }
  *write() { const { w, h } = this, data = yield* texture(w, h, (g, c) => {
    g.textAlign = "center"; g.textBaseline = "alphabetic"; let y = 470; const face = (style, s) => { g.font = `${style} ${s}px "Baskervville", Georgia, serif`; };
    for (const l of WORDS) { const [k, ...v] = Array.isArray(l) ? l : ["t", l]; if (k === "g") { y += v[0]; continue; } if (k === "s") { g.fillStyle = c(RED); g.font = '118px "Lake Kai", serif'; g.fillText(v[0], w / 2, y); y += 56; continue; } if (k === "i") { const parts = v.map((s, i) => [s, i % 2 ? "italic 600" : "600"]); let W = 0; for (const [s, f] of parts) { face(f, 44); W += g.measureText(s).width; } let x = w / 2 - W / 2; g.textAlign = "left"; for (const [s, f] of parts) { face(f, 44); g.fillStyle = c(f === "600" ? INK : RED); g.fillText(s, x, y); x += g.measureText(s).width; } g.textAlign = "center"; y += 54; continue; }
      face("600", 44); g.fillStyle = c(k === "n" ? RED : INK); g.fillText(v[0], w / 2, y, w * 0.90); y += 54; }
  }); this.texture.image.data.set(data); this.texture.needsUpdate = true; }
}
// The line on the slate: its characters down it from the right, and the English small beneath.
export class Slate {
  constructor() { this.w = 512; this.h = Math.round(512 * (SLATE.h - 0.24) / SLATE.w); this.texture = wrap(bare(this.w, this.h), this.w, this.h); }
  async write([zh, en]) {
    await document.fonts?.load('60px "Lake Kai"', zh).catch(() => {}); const { w, h } = this, cols = zh.replace(/\n/g, "").split(/(?<=[。！？])/).flatMap(s => s.length > 9 ? [s.slice(0, Math.ceil(s.length / 2)), s.slice(Math.ceil(s.length / 2))] : [s]).reduce((a, s) => { const l = a.at(-1); l && (l + s).length <= 8 ? (a[a.length - 1] = l + s) : a.push(s); return a; }, []);
    const long = Math.max(...cols.map(s => s.length)), size = Math.min(54, (h * 0.60) / long / 1.06, (w * 0.84) / cols.length / 1.25), gap = size * 1.28; this.texture.image.data.set(await through(texture(w, h, (g, c) => {
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = c(RED); g.font = `${size}px "Lake Kai", serif`; const x0 = w / 2 + gap * (cols.length - 1) / 2; cols.forEach((s, i) => [...s].forEach((ch, j) => { const dot = /[。，、！？]/.test(ch); g.fillText(ch, x0 - i * gap + (dot ? size * 0.42 : 0), h * 0.13 + j * size * 1.06 - (dot ? size * 0.42 : 0)); }));
      g.fillStyle = c(INK); g.font = '600 21px "Baskervville", Georgia, serif'; const lines = []; for (const part of en.split("\n")) { let l = ""; for (const word of part.split(" ")) { if (g.measureText(l + " " + word).width > w * 0.84 && l) { lines.push(l); l = word; } else l = l ? l + " " + word : word; } lines.push(l); } lines.forEach((l, i) => g.fillText(l, w / 2, h * 0.96 - (lines.length - 1 - i) * 26 - 8));
    }), true)); this.texture.needsUpdate = true;
  }
}
