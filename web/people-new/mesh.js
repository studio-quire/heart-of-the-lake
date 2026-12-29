// One mesh for a whole person, plain arrays until it's done. A vertex: where it is at rest, or on which net (cloth.js); which way it faces; `more`,
// which way hair runs or how cloth folds; a place in a picture; its bones; `stuff`, what it is + 64 x its net (kinds.js), and the point of the shared skin it goes with
// (+1), by which it moves when the face does. What's seen through is listed apart and drawn after.
import { unit } from "../people/vec.js";
import { PLAIN, PARTS, partOf } from "./kinds.js";

export class Mesh {
  constructor(room = 60000) { const f = (k) => new Float32Array(room * k); this.n = 0; this.p = f(3); this.q = f(3); this.more = f(4); this.t = f(4); this.b = new Uint8Array(room * 4); this.w = new Uint8Array(room * 4); this.s = new Uint16Array(room * 2); this.index = [[], [], [], []]; this.sheer = [[], [], [], []]; } // near, a little way off, far; and one between the last two
  /** bones: [[bone, share], ...], heaviest four kept. skin: the point of the shared skin it goes with. */
  put({ p, n = [0, 1, 0], more = [0, 0, 0], open = 1, tex = [0, 0, 0, 0], bones = null, kind, net = 0, skin = -1 }) {
    const v = this.n++; this.p.set(p, v * 3); this.q.set(n, v * 3); this.more.set(more, v * 4); this.more[v * 4 + 3] = open; this.t.set(tex, v * 4); this.s[v * 2] = kind + 64 * net; this.s[v * 2 + 1] = skin + 1;
    if (bones) { const b = bones.filter((x) => x[1] > 0.004).sort((a, z) => z[1] - a[1]).slice(0, 4), sum = b.reduce((a, x) => a + x[1], 0) || 1; b.forEach(([i, w], k) => { this.b[v * 4 + k] = i; this.w[v * 4 + k] = Math.round((w / sum) * 255); }); } return v;
  }
  /** Rows by columns of cloth; fn(r, c) gives what put() takes. steps: every so many rows and columns, by distance. */
  grid(rows, cols, fn, { flip = false, steps = [[1, 1], [2, 2], [4, 4]], sheer = false } = {}) {
    const o = this.n, told = new Set(); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const g = fn(r, c); this.put(g); if (g.n) told.add(r); }
    const at = (r, c) => o + r * cols + c, P = this.p;
    for (let r = 0; r < rows; r++) if (!told.has(r)) for (let c = 0; c < cols; c++) { // its own normals; the two edges of a closed one meet
      const same = [0, 1, 2].every((k) => Math.abs(P[at(r, 0) * 3 + k] - P[at(r, cols - 1) * 3 + k]) < 1e-5), l = c ? c - 1 : same ? cols - 2 : 0, e = c < cols - 1 ? c + 1 : same ? 1 : c, u = Math.max(0, r - 1), d = told.has(r + 1) ? r : Math.min(rows - 1, r + 1), D = (a, b) => [0, 1, 2].map((k) => P[b * 3 + k] - P[a * 3 + k]), x = D(at(r, l), at(r, e)), y = D(at(u, c), at(d, c)), n = unit([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]); this.q.set(flip ? n.map((q) => -q) : n, at(r, c) * 3); }
    [...steps, steps[2] && [0, 1].map((i) => Math.round(Math.sqrt(steps[1][i] * steps[2][i])))].forEach((s, l) => { if (!s) return; const list = (n, q) => { const a = []; for (let i = 0; i < n; i += q) a.push(i); a.push(n); return a; }, R = list(rows - 1, s[0]), C = list(cols - 1, s[1]), to = (sheer ? this.sheer : this.index)[l]; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < C.length - 1; j++) { const a = at(R[i], C[j]), b = at(R[i], C[j + 1]), c = at(R[i + 1], C[j + 1]), d = at(R[i + 1], C[j]); flip ? to.push(a, c, b, a, d, c) : to.push(a, b, c, a, c, d); } });
  }
  /** All of it as plain arrays, to be handed over. runs, each [first, how many] of the index: `solid` and `sheer` (gauze), by part (kinds.js, PARTS) and by distance: near,
   *  a little way off, between, far, the last two with their gauze; and `all`, everybody whole and their gauze with them: a little way off, between, far. */
  data() {
    const n = this.n, normal = new Int16Array(n * 4), more = new Int16Array(n * 4); if (n > 65535) throw Error("too many points: " + n);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) normal[i * 4 + k] = this.q[i * 3 + k] * 32767; for (let k = 0; k < 4; k++) more[i * 4 + k] = Math.max(-1, Math.min(1, this.more[i * 4 + k])) * 32767; }
    const parted = (list, keep = () => true) => { const out = PARTS.map(() => []); for (let i = 0; i < list.length; i += 3) { const kind = this.s[list[i] * 2] % 64; if (keep(kind)) out[partOf(kind)].push(list[i], list[i + 1], list[i + 2]); } return out; };
    const solid = this.index.map((x) => parted(x)), sheer = this.sheer.map((x) => parted(x)); parted(this.index[2], (kind) => PLAIN.has(kind)).forEach((x, p) => solid[3][p].push(...x)); // between, cloth and hair have edges of their own (grid, hair/)
    const flat = [], put = (list) => { const at = flat.length; for (const v of list) flat.push(v); return [at, list.length]; }, join = (a, b) => [Math.min(a[0], b[0]), a[1] + b[1]], runs = { solid: PARTS.map(() => []), sheer: PARTS.map(() => []), all: [] };
    [[0], [1], [3, 2], [2, 3]].forEach(([l, at = l]) => { // of the lists the third is far and the fourth between; and gauze lies between two parts, so that it's one run with either and all of it is one
      const [f, w, w2, c2, c] = [solid[l][0], solid[l][1], sheer[l][1], sheer[l][2], solid[l][2]].map(put), first = f[0], long = flat.length - first;
      [f, w, c].forEach((x, p) => { const g = [null, w2, c2][p]; runs.solid[p][at] = at > 1 && g ? join(x, g) : x; if (at < 2) runs.sheer[p][at] = g ?? [0, 0]; }); if (at) runs.all[at - 1] = [first, long]; });
    return { vertices: n, runs, index: Uint16Array.from(flat), position: this.p.slice(0, n * 3), normal, more, tex: this.t.slice(0, n * 4), bones: this.b.slice(0, n * 4), weights: this.w.slice(0, n * 4), stuff: this.s.slice(0, n * 2) };
  }
}
