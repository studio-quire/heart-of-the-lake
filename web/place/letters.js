// Whatever guests write, in any script, as letters on things: one sheet that everything written shares, a row of writing to a strip of it. The browser's own text drawing makes them, so what's joined
// up (Arabic) or stacked (Devanagari) comes out as it's written; only what's near enough to be read has a place on the sheet. (Claude Opus 5.6, 28 December 2026)
import * as THREE from "three";
import { graphemes, MARK } from "/shared/written.js";
import { within } from "/people/sure.js";

// ---- the letters themselves ----
// Ours for Latin and for the characters our own pages use. For other Chinese, a computer fetches the slices guests' words are read in (web/ui/dom.js, needHan), and a phone has whatever it has itself: a floor's worth of names had wanted a megabyte of those for a dozen characters.
// A picture among the letters (an emoji) comes out as gold where it's light and half as much where it's dark.
const OURS = "Lake Floor Kai", face = px => `600 ${px}px "Baskervville", "${OURS}", "Kaiti TC", "KaiTi", "STKaiti", "Songti TC", "Noto Serif CJK TC", serif`; let kai = null, slices = null;
const ourKai = () => (kai ??= new FontFace(OURS, "url(/fonts/hanzi.woff2)").load().then(f => document.fonts.add(f), () => {}));
const sliced = () => (slices ??= new Promise(ok => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/fonts/wenkai.css"; l.onload = l.onerror = () => ok(); document.head.append(l); }));
const probe = (() => { let g = null; const had = new Map(); return (c, px = 20) => { if (had.has(c)) return had.get(c); if (!g) { const k = document.createElement("canvas"); k.width = k.height = 28; g = k.getContext("2d", { willReadFrequently: true }); g.textBaseline = "middle"; } const look = s => { g.fillStyle = "#000"; g.fillRect(0, 0, 28, 28); g.fillStyle = "#fff"; g.font = face(px); g.fillText(s, 2, 14); return g.getImageData(0, 0, 28, 28).data.filter((_, i) => i % 4 === 1).join(); }, v = look(c), ok = v !== look("\u{10fffe}") && v !== look("\uffff"); if (ok) had.set(c, ok); /* its font may be on the way */ return ok; }; })();
/** Whether this browser has letters for enough of it to be worth writing; the few it hasn't are left out. */
const has = c => /[\u0000-\u024f\s]/.test(c) || MARK.test(c) || probe(c);

export class Letters {
  constructor(renderer, { size = [2048, 2048], px = 36, frugal = false } = {}) {
    this.r = renderer; this.frugal = frugal; this.px = px; this.tall = Math.round(px * 1.44); this.size = size; this.rows = new Map(); this.wants = []; this.fonts = new Map(); this.late = new Set(); /* what was written before its fonts were here, and is to be written again */
    this.sheet = new THREE.WebGLRenderTarget(...size, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: size[1] > 1024 ? 8 : 4 }); this.texture = this.sheet.texture;
    this.free = Array.from({ length: Math.floor(size[1] / (this.tall + 2)) }, () => [[0, size[0]]]); this.bare = true;
  }
  /** How much of the sheet some of its rows take, 0 to 1. */
  used(keys) { let n = 0; for (const k of keys) { const x = this.rows.get(k); if (x) n += x.to - x.from; } return n / (this.size[0] * this.free.length); }
  /** What's written in needs its fonts first: a promise, once for each piece of writing. After three seconds it's written in what there is. */
  ready(words) {
    let f = this.fonts.get(words); if (!f) { f = { done: false }; this.fonts.set(words, f); const fetched = (async () => {
      const han = /[\u3000-\u9fff\uff00-\uffef]/.test(words); await Promise.all([document.fonts.load('600 20px "Baskervville"', words).catch(() => {}), han && ourKai()]);
      if (han && (!this.frugal || !graphemes(words).every(has))) { await sliced(); await document.fonts.load('20px "Lake Kai"', words).catch(() => {}); f.sliced = true; } })(); // the lake's own browser has no other Chinese
    const judged = () => { const all = graphemes(words).filter(c => /\S/.test(c)); f.can = f.sliced || all.filter(has).length >= all.length * 0.6; f.done = true; };
    f.all = within(fetched.then(() => "here"), 3).then(came => { judged(); if (came !== "here") fetched.then(() => { judged(); this.late.add(words); }); }); } return f;
  }
  /** Where a row is on the sheet, [u0, v0, u1, v1, how wide it is in heights of a letter], or null if it isn't yet, and then it's put in line. how: "down" for Chinese written downward, to be turned a quarter; or a drawing of one's own, (g, px) => how wide. */
  at(key, row, how, words) { const x = this.rows.get(key); if (x) return x; if (!this.wants.some(w => w.key === key)) this.wants.push({ key, row, how, words }); return null; }
  drop(key) { const x = this.rows.get(key); if (!x) return; this.rows.delete(key); const f = this.free[x.shelf]; f.push([x.from, x.to]); f.sort((a, b) => a[0] - b[0]); for (let i = f.length - 1; i > 0; i--) if (f[i - 1][1] === f[i][0]) { f[i - 1][1] = f[i][1]; f.splice(i, 1); } }
  room(n) { for (let s = 0; s < this.free.length; s++) for (const q of this.free[s]) if (q[1] - q[0] >= n) { const from = q[0]; q[0] += n; if (q[0] === q[1]) this.free[s].splice(this.free[s].indexOf(q), 1); return { shelf: s, from, to: from + n }; } return null; }
  /** Writes what's in line, a scratch sheet's worth at a time: once a frame, or all of it for a picture that waits for nothing. True if anything new is on the sheet. */
  write(all = false) {
    let wrote = false; do {
      const some = this.wants.filter(w => !w.words || this.ready(w.words).done); if (!some.length) break; this.scratch ??= this.scratching(); const { g, c, tex, scene, cam, geo } = this.scratch, n = Math.floor(c.height / this.tall), P = this.px, W = c.width; g.clearRect(0, 0, W, c.height); const pos = [], uv = [], id = [], [SW, SH] = this.size; let k = 0;
      for (const w of some.slice(0, n)) {
        this.wants.splice(this.wants.indexOf(w), 1); const f = w.words && this.ready(w.words), y = k * this.tall; g.save(); g.beginPath(); g.rect(0, y, W, this.tall); g.clip(); g.translate(0, y + this.tall / 2); g.fillStyle = g.strokeStyle = "#fff"; g.textBaseline = "alphabetic"; g.textAlign = "left"; let wide;
        if (typeof w.how === "function") wide = w.how(g, P); else {
          g.font = f?.sliced ? face(P).replace(`"${OURS}"`, `"${OURS}", "Lake Kai"`) /* ours first: it's here already */ : face(P); const cs = graphemes(w.row).filter(c => f?.sliced || has(c)), s = cs.join("");
          if (w.how === "down") { wide = 0; g.textAlign = "center"; for (const ch of cs) { const d = P * (/\s/.test(ch) ? 0.5 : 1.06), low = /[，。、]/.test(ch); g.save(); g.translate(wide + d / 2 + (low ? -P * 0.45 : 0), low ? -P * 0.45 : 0); g.rotate(-Math.PI / 2); g.fillText(ch, 0, P * 0.36); g.restore(); wide += d; } }
          else { const back = /^[\u0590-\u08ff\ufb1d-\ufefc]/.test(w.words?.match(/\p{L}/u)?.[0] ?? s) /* by the first letter of the whole line, as anywhere else it's read */; g.direction = back ? "rtl" : "ltr"; g.textAlign = back ? "right" : "left"; const m = Math.max(1, g.measureText(s).width), q = Math.min(1, (W - 8) / m); g.scale(q, 1); g.fillText(s, back ? m + 4 : 4, P * 0.34); wide = m * q + 8; }
        } g.restore(); const px = Math.ceil(Math.min(W, wide)), at = this.room(px + 2); if (!at) { this.full = true; continue; }
        const x0 = at.from + 1, y0 = at.shelf * (this.tall + 2) + 1, o = pos.length / 3; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((x0 + a * px) / SW * 2 - 1, (y0 + b * this.tall) / SH * 2 - 1, 0); uv.push(a * px / W, 1 - (y + (1 - b) * this.tall) / c.height); } id.push(o, o + 1, o + 2, o, o + 2, o + 3); k++;
        this.rows.set(w.key, Object.assign([x0 / SW, y0 / SH, (x0 + px) / SW, (y0 + this.tall) / SH, px / P], at)); wrote = true;
      }
      if (k) { geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(id); tex.needsUpdate = true; const r = this.r, was = r.getRenderTarget(), auto = r.autoClear, colour = r.getClearColor(new THREE.Color()).clone(), alpha = r.getClearAlpha(); r.autoClear = false; r.setRenderTarget(this.sheet); if (this.bare) { r.setClearColor(0x000000, 1); r.clear(); r.setClearColor(colour, alpha); this.bare = false; } r.render(scene, cam); r.setRenderTarget(was); r.autoClear = auto; geo.dispose(); }
      if (!all) break;
    } while (this.wants.length);
    if (!this.wants.length && this.scratch && !wrote) { this.idle = (this.idle ?? 0) + 1; if (this.idle > 300) { this.scratch.tex.dispose(); this.scratch.mat.dispose(); this.scratch = null; this.idle = 0; } } else this.idle = 0; return wrote;
  }
  scratching() { const c = document.createElement("canvas"); c.width = this.px > 28 ? 1024 : 768; c.height = this.tall * 6; const g = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, side: THREE.DoubleSide, uniforms: { t: { value: tex } }, vertexShader: "out vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; void main() { vec4 c = texture(t, q); o = vec4(c.a * max(c.g, .5)); }" }), geo = new THREE.BufferGeometry(), m = new THREE.Mesh(geo, mat), scene = new THREE.Scene(); m.frustumCulled = false; scene.add(m); return { c, g, tex, mat, geo, scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1) }; }
}
