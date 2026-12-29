// One mesh for a whole person, gathered from grids of points. Every vertex carries where it is when young and how
// far age moves it, the bones it follows (or, for hanging cloth, its place on the cloth), and what it's made of.
import * as THREE from "../vendor/three/three.module.min.js";

export const STUFF = { face: 0, skin: 1, hair: 2, bodice: 3, sleeves: 4, trim: 5, ribbon: 6, skirt: 7, leather: 8, gold: 9, jewel: 10, petals: 11, linen: 12, beard: 13, wood: 14, sheer: 15 };
export const LODS = 3;

export class Mesh {
  constructor() {
    this.n = 0;
    this.p = []; this.old = []; this.bi = []; this.bw = []; this.tex = []; this.stuff = [];
    this.index = Array.from({ length: LODS }, () => []);
    this.sheer = Array.from({ length: LODS }, () => []); // gauze, drawn after everything else because one sees through it
    this.told = new Map(); // normals given rather than worked out: for hair lying on hanging cloth, [across, along, out] of the cloth
    this.soft = []; // [vertex, smoother normal young, how much, and old, how much]
    this.along = []; // [vertex, the one before it on its strand, the one after]: which way hair runs, kept where other things keep their old normals
    this.creases = []; // [a, b] vertices at the same place in two sheets of one skin: they share a normal
  }

  /** v: {p:[x,y,z], old?:[x,y,z] (where it is when old), bones:[[index, weight]...], tex:[s, t, edge, shade], stuff, cloth?:bool} */
  vertex(v) {
    const { p, old } = v;
    this.p.push(p[0], p[1], p[2]);
    this.old.push(old ? old[0] - p[0] : 0, old ? old[1] - p[1] : 0, old ? old[2] - p[2] : 0);
    const b = (v.bones ?? [[0, 1]]).slice().sort((a, c) => c[1] - a[1]).slice(0, 4), sum = b.reduce((a, c) => a + c[1], 0) || 1;
    for (let i = 0; i < 4; i++) { this.bi.push(b[i]?.[0] ?? 0); this.bw.push((b[i]?.[1] ?? 0) / sum); }
    const t = v.tex ?? [0, 0, 1, 1];
    this.tex.push(t[0], t[1], t[2] ?? 1, t[3] ?? 1);
    this.stuff.push(v.stuff ?? 0, v.cloth ?? 0); if (v.n) this.told.set(this.n, v.n);
    return this.n++;
  }

  soften(i, young, a, old, b) { this.soft.push([i, young, a, old, b]); }

  /** A grid of rows x cols points from fn(r, c) (r, c counted from 0). closed: the last column joins the first.
   *  steps: for each level of detail, [row step, col step], or null to leave it out there. */
  grid(rows, cols, fn, { closed = false, flip = false, steps = [[1, 1], [2, 2], [4, 4]] } = {}) {
    const at = [];
    const wide = closed ? cols + 1 : cols; // a closed one has its last column twice, so what's painted on it can meet itself
    for (let r = 0; r < rows; r++) for (let c = 0; c < wide; c++) at.push(this.vertex(fn(r, c)));
    if (closed) for (let r = 0; r < rows; r++) this.creases.push([at[r * wide], at[r * wide + cols]]);
    const id = (r, c) => at[r * wide + c];
    const s0 = this.stuff[at[0] * 2], hangs = (r) => r < 0 || r >= rows || this.stuff[at[r * wide] * 2 + 1] > 0;
    if (s0 === STUFF.hair || s0 === STUFF.beard) for (let r = 0; r < rows; r++) if (!hangs(r)) for (let c = 0; c < wide; c++) this.along.push([id(r, c), id(hangs(r - 1) ? r : r - 1, c), id(hangs(r + 1) ? r : r + 1, c)]);
    const last = closed ? cols : cols - 1;
    const into = this.stuff[at[0] * 2] === STUFF.sheer ? this.sheer : this.index;
    steps.forEach((s, lod) => {
      if (!s) return;
      const list = (n, step) => { const a = []; for (let i = 0; i < n; i += step) a.push(i); a.push(n); return a; };
      const R = list(rows - 1, s[0]), C = list(last, s[1]);
      for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < C.length - 1; j++) {
        const a = id(R[i], C[j]), b = id(R[i], C[j + 1]), c = id(R[i + 1], C[j + 1]), d = id(R[i + 1], C[j]);
        if (flip) into[lod].push(a, c, b, a, d, c); else into[lod].push(a, b, c, a, c, d);
      }
    });
    return { id, at };
  }

  /** A tube along points, for locks, straps and stalks. ring(i) -> {at, side, up, w, h, ...} */
  tube(count, around, fn, opts = {}) {
    return this.grid(count, around, (i, j) => fn(i, (j / around) * Math.PI * 2, j), { closed: true, ...opts });
  }

  quads(list, lods = [0]) {
    for (const [a, b, c, d] of list) for (const l of lods) this.index[l].push(a, b, c, a, c, d);
  }

  normals(pos) {
    const n = new Float32Array(this.n * 3), done = new Uint8Array(this.n);
    // From the finest level, and for vertices only a coarser one uses, from that.
    for (const ix of [...this.index, ...this.sheer]) {
      const now = [];
      for (let i = 0; i < ix.length; i += 3) {
        if (done[ix[i]] && done[ix[i + 1]] && done[ix[i + 2]]) continue;
        const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
        const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
        const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        for (const k of [a, b, c]) if (!done[k / 3]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; now.push(k / 3); }
      }
      for (const k of now) done[k] = 1;
    }
    for (const [a, b] of this.creases) for (let k = 0; k < 3; k++) { const s = n[a * 3 + k] + n[b * 3 + k]; n[a * 3 + k] = n[b * 3 + k] = s; }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
    for (const [i, q] of this.told) n.set(q, i * 3);
    return n;
  }

  /** Everything as plain arrays: what a worker can hand over. */
  data() {
    const pos = new Float32Array(this.p), old = new Float32Array(this.old);
    const nY = this.normals(pos), nO = this.normals(pos.map((v, i) => v + old[i]));
    for (const [i, a, u, b, w] of this.soft) for (const [n, q, k] of [[nY, a, u], [nO, b, w]]) { const m = [0, 1, 2].map((d) => n[i * 3 + d] * (1 - k) + q[d] * k), l = Math.hypot(...m) || 1; n.set(m.map((d) => d / l), i * 3); }
    for (const [i, a, b] of this.along) { const d = [0, 1, 2].map((k) => pos[b * 3 + k] - pos[a * 3 + k]), l = Math.hypot(...d) || 1; nO.set(d.map((q) => q / l), i * 3); }
    const fine = (a) => new Int16Array(a.map((v) => Math.round(v * 32767))); // eight bits show as hatching where hair shines
    const lods = [], all = [...this.index, ...this.sheer]; let at = 0; for (const ix of all) { lods.push({ start: at, count: ix.length }); at += ix.length; }
    const index = new Uint32Array(at); at = 0; for (const ix of all) { index.set(ix, at); at += ix.length; }
    return { lods, vertices: this.n, index, position: pos, aged: old, normal: fine(nY), agedNormal: fine(nO), bones: new Uint8Array(this.bi), weights: new Uint8Array(this.bw.map((v) => Math.round(v * 255))), tex: new Float32Array(this.tex), stuff: new Uint8Array(this.stuff) };
  }
}

// On a phone the lists go once they're on the card: nothing reads them again, and a phone counts both. letGo is out here so that it doesn't itself hold what it's to let go of.
export const PHONE = !!globalThis.matchMedia?.("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900;
function letGo() { this.array = this.array.slice(0, 0); }
export const given = (at) => (PHONE ? at.onUpload(letGo) : at);

/** One geometry from data(); its levels of detail are ranges of the index: userData.lods, first what's solid, then as many for gauze. */
export function geometryOf(d) {
  const g = new THREE.BufferGeometry(), set = (name, size, unit = false) => g.setAttribute(name, given(new THREE.BufferAttribute(d[name], size, unit)));
  // Bytes go as parts of 255, never as whole numbers: on Windows those have the whole of their paint built over again the first time each is drawn, half a second in which nothing else is.
  set("position", 3); set("aged", 3); set("normal", 3, true); set("agedNormal", 3, true); set("bones", 4, true); set("weights", 4, true); set("tex", 4); set("stuff", 2, true);
  g.setIndex(given(new THREE.BufferAttribute(d.index, 1))); g.userData = { lods: d.lods, vertices: d.vertices }; return g;
}
