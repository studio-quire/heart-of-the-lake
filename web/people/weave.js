// The patterns in the silk, drawn once for everybody at the start. Three kinds, one tile to a layer:
//   grounds   the dye-book's eight weaves as damask, the same colour as the cloth and only seen as it catches the light
//   brocades  large figures: peony, crane, cloud... red is the figure's body, blue its light and dark, green the
//             metal thread that draws it
//   borders   what runs along collars, cuffs and hems, one tile high
// All of it wraps.
import * as THREE from "../vendor/three/three.module.min.js";
import { WEAVES, WORDS } from "../../shared/words.js";
import { TAU } from "./maths.js";
import { PHONE } from "./mesh.js";

const N = 512;
const cell = (g, nx, ny, draw, brick = false) => {
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
    g.save(); g.translate((i + 0.5 + (brick && (j + ny * 2) % 2 ? 0.5 : 0)) * N / nx, (j + 0.5) * N / ny); g.scale(N / nx, N / ny); draw(g, (i + nx) % nx, (j + ny) % ny); g.restore();
  }
};
const path = (g, d, w = 0) => { g.beginPath(); d(g); if (w) { g.lineWidth = w; g.stroke(); } else g.fill(); };
const dot = (g, x, y, r) => path(g, () => g.arc(x, y, r, 0, TAU));
const seg = (g, x1, y1, x2, y2, w) => path(g, () => { g.moveTo(x1, y1); g.lineTo(x2, y2); }, w);
const petal = (g, a, r0, r1, w) => { g.save(); g.rotate(a); path(g, () => { g.moveTo(0, -r0); g.quadraticCurveTo(w, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(-w, -(r0 + r1) / 2, 0, -r0); }); g.restore(); };
const wavy = (g, y, a, n, w) => path(g, () => { for (let x = -8; x <= N + 8; x += 4) g[x < -4 ? "moveTo" : "lineTo"](x, y + a * Math.sin((x / N) * TAU * n)); }, w);

export const grounds = {
  plain: (g) => cell(g, 6, 6, () => { for (let k = 0; k < 4; k++) petal(g, k * TAU / 4, 0.04, 0.36, 0.2); }, true),
  stripe: (g) => { for (let i = 0; i < 8; i++) { g.fillRect((i + 0.3) * N / 8, 0, N / 8 * 0.3, N); g.fillRect((i + 0.75) * N / 8, 0, 6, N); } },
  check: (g) => cell(g, 5, 5, () => { path(g, () => { g.moveTo(0, -0.44); g.lineTo(0.44, 0); g.lineTo(0, 0.44); g.lineTo(-0.44, 0); g.closePath(); }, 0.09); path(g, () => { g.moveTo(0, -0.2); g.lineTo(0.2, 0); g.lineTo(0, 0.2); g.lineTo(-0.2, 0); }); }),
  wave: (g) => cell(g, 5, 10, () => { for (const r of [0.48, 0.32, 0.16]) path(g, () => { g.ellipse(0, 0.5, r, r * 1.9, 0, Math.PI, TAU); }, 0.06); }, true),
  seed: (g) => cell(g, 7, 7, (_, i, j) => { g.rotate(0.7 * ((i * 5 + j * 3) % 7 - 3)); petal(g, 0, -0.3, 0.34, 0.36); }),
  twill: (g) => { for (let i = -12; i < 24; i++) path(g, () => { g.moveTo(i * N / 12, 0); g.lineTo(i * N / 12 + N, N); }, i % 2 ? 18 : 7); },
  chevron: (g) => { for (let i = -2; i < 12; i++) path(g, () => { const y = (i + 0.3) * N / 8; for (let k = -1; k <= 13; k++) g[k < 0 ? "moveTo" : "lineTo"](k * N / 12, y + (k % 2 ? 36 : 0)); }, 20); },
  leaf: (g) => cell(g, 5, 4, () => { g.rotate(0.5); petal(g, 0, -0.05, 0.42, 0.26); petal(g, 0.9, 0.02, 0.34, 0.2); petal(g, -0.9, 0.02, 0.34, 0.2); seg(g, 0, 0.42, 0, 0, 0.05); }, true),
};

// Brocades. body(shade) sets the paint for a figure's flesh, thread for its drawing.
const body = (g, s) => { g.fillStyle = `rgb(255,0,${Math.round(255 * s)})`; };
const thread = (g) => { g.strokeStyle = "rgb(0,255,60)"; g.fillStyle = "rgb(0,255,60)"; };
const shaped = (g, s, d, w = 0.012) => { body(g, s); path(g, d); thread(g); path(g, d, w); };
const frill = (g, a, r, w, s, seed) => shaped(g, s, () => { // one ruffled petal, pointing up from the middle
  g.moveTo(0, 0); const n = 6; for (let i = 0; i <= n; i++) { const u = i / n, th = a + (u - 0.5) * w, R = r * (0.92 + 0.10 * Math.sin(i * 2.6 + seed)) * (0.80 + 0.20 * Math.sin(Math.PI * u)); g.quadraticCurveTo(Math.sin(th - w / n * 0.55) * R * 1.09, -Math.cos(th - w / n * 0.55) * R * 1.09, Math.sin(th) * R, -Math.cos(th) * R); } g.closePath(); });
const leafy = (g, x, y, a, l, s = 0.25) => { g.save(); g.translate(x, y); g.rotate(a); shaped(g, s, () => { g.moveTo(0, 0); g.bezierCurveTo(l * 0.42, -l * 0.25, l * 0.30, -l * 0.8, 0, -l); g.bezierCurveTo(-l * 0.30, -l * 0.8, -l * 0.42, -l * 0.25, 0, 0); }, 0.009); path(g, () => { g.moveTo(0, 0); g.lineTo(0, -l * 0.9); for (const k of [0.3, 0.5, 0.7]) { g.moveTo(0, -l * k); g.lineTo(l * 0.18, -l * (k + 0.14)); g.moveTo(0, -l * k); g.lineTo(-l * 0.18, -l * (k + 0.14)); } }, 0.006); g.restore(); };
const curl = (g, x, y, r, dir, turns = 1.25, w = 0.02) => path(g, () => { for (let i = 0; i <= 22; i++) { const u = i / 22, a = u * turns * TAU * dir, R = r * (1 - u * 0.82); g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * R, y + Math.sin(a) * R); } }, w);
const cloudAt = (g, k) => { shaped(g, 0.62, () => { g.moveTo(-0.44 * k, 0.10 * k); g.bezierCurveTo(-0.50 * k, -0.12 * k, -0.26 * k, -0.18 * k, -0.22 * k, -0.06 * k); g.bezierCurveTo(-0.24 * k, -0.34 * k, 0.12 * k, -0.36 * k, 0.12 * k, -0.10 * k); g.bezierCurveTo(0.20 * k, -0.26 * k, 0.46 * k, -0.16 * k, 0.38 * k, 0.05 * k); g.bezierCurveTo(0.56 * k, 0.06 * k, 0.60 * k, 0.14 * k, 0.48 * k, 0.15 * k); g.bezierCurveTo(0.10 * k, 0.18 * k, -0.20 * k, 0.16 * k, -0.44 * k, 0.10 * k); }, 0.014); curl(g, -0.05 * k, -0.12 * k, 0.12 * k, -1, 1.3, 0.013); curl(g, 0.26 * k, -0.03 * k, 0.085 * k, 1, 1.2, 0.011); curl(g, -0.32 * k, 0.0, 0.07 * k, -1, 1.1, 0.011); };
const five = (g, x, y, r, a = 0, s = 0.8) => { g.save(); g.translate(x, y); g.rotate(a); for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * TAU / 5); shaped(g, s, () => { g.moveTo(0, 0); g.bezierCurveTo(r * 0.75, -r * 0.35, r * 0.55, -r * 1.08, 0, -r); g.bezierCurveTo(-r * 0.55, -r * 1.08, -r * 0.75, -r * 0.35, 0, 0); }, 0.008); g.restore(); } thread(g); dot(g, 0, 0, r * 0.17); for (let k = 0; k < 10; k++) { const b = k * TAU / 10; seg(g, 0, 0, Math.sin(b) * r * 0.5, Math.cos(b) * r * 0.5, 0.006); } g.restore(); };
const brocades = {
  peony: (g) => { for (const [a, l] of [[2.2, 0.42], [2.75, 0.44], [-2.3, 0.44], [-2.8, 0.40], [1.35, 0.42], [-1.4, 0.42]]) leafy(g, 0, 0, a, l); for (const [n, r, s] of [[7, 0.37, 0.42], [6, 0.28, 0.62], [5, 0.19, 0.82], [4, 0.11, 1]]) for (let k = 0; k < n; k++) frill(g, k * TAU / n + r * 9, r, TAU / n * 1.35, s, k + r * 40); thread(g); for (let k = 0; k < 9; k++) dot(g, Math.cos(k * 2.4) * 0.035 * Math.sqrt(k / 3), Math.sin(k * 2.4) * 0.035 * Math.sqrt(k / 3), 0.009); },
  crane: (g) => { // flying up to the right
    const wing = (flip, s) => { g.save(); g.scale(1, flip); for (let k = 0; k < 9; k++) { const a = -2.35 + k * 0.17, l = 0.40 - 0.018 * Math.abs(k - 3) - 0.012 * k; g.save(); g.translate(-0.05 + k * 0.020, -0.03); g.rotate(a + 1.571); shaped(g, k < 5 ? 0.12 : s, () => { g.moveTo(-0.022, 0); g.quadraticCurveTo(-0.038, -l * 0.7, 0, -l); g.quadraticCurveTo(0.034, -l * 0.7, 0.022, 0); g.closePath(); }, 0.008); g.restore(); } g.restore(); };
    g.rotate(-0.42); for (const x of [0, 0.05]) { thread(g); seg(g, -0.18, 0.03 + x * 0.4, -0.46, 0.05 + x, 0.010); } wing(1, 0.8); g.save(); g.scale(0.8, 0.8); wing(-1, 0.65); g.restore();
    shaped(g, 1, () => { g.moveTo(-0.24, 0.02); g.quadraticCurveTo(-0.10, -0.11, 0.08, -0.06); g.bezierCurveTo(0.20, -0.03, 0.22, -0.16, 0.34, -0.17); g.lineTo(0.46, -0.155); g.lineTo(0.345, -0.135); g.bezierCurveTo(0.26, -0.12, 0.25, 0.05, 0.08, 0.06); g.quadraticCurveTo(-0.08, 0.10, -0.24, 0.02); }, 0.011); thread(g); dot(g, 0.325, -0.158, 0.016); },
  medallion: (g) => { thread(g); for (const [r, w] of [[0.43, 0.022], [0.385, 0.008], [0.255, 0.012]]) path(g, () => g.arc(0, 0, r, 0, TAU), w); for (let k = 0; k < 16; k++) { g.save(); g.rotate(k * TAU / 16); path(g, () => { g.moveTo(-0.045, -0.29); g.lineTo(-0.045, -0.355); g.lineTo(0.045, -0.355); g.lineTo(0.045, -0.31); g.lineTo(-0.008, -0.31); }, 0.012); g.restore(); } for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * TAU / 4 + 0.785); body(g, 0.7); petal(g, 0, 0.05, 0.225, 0.14); g.restore(); } thread(g); for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * TAU / 4); path(g, () => { g.moveTo(-0.085, -0.205); g.lineTo(0.085, -0.205); g.moveTo(0, -0.205); g.lineTo(0, -0.05); g.moveTo(-0.06, -0.155); g.lineTo(-0.06, -0.10); g.lineTo(0.06, -0.10); g.lineTo(0.06, -0.155); }, 0.017); g.restore(); } dot(g, 0, 0, 0.035); },
  cloud: (g) => cloudAt(g, 0.95),
  lotus: (g) => { g.translate(0, 0.08); shaped(g, 0.15, () => g.ellipse(0, 0.22, 0.40, 0.11, 0, 0, TAU)); thread(g); for (let k = 0; k < 9; k++) { const a = k * TAU / 9; seg(g, 0, 0.22, Math.cos(a) * 0.36, 0.22 + Math.sin(a) * 0.095, 0.006); } for (const [a, l, s] of [[-1.35, 0.36, 0.45], [1.35, 0.36, 0.45], [-0.95, 0.40, 0.6], [0.95, 0.40, 0.6], [-0.5, 0.43, 0.78], [0.5, 0.43, 0.78], [0, 0.46, 1]]) { g.save(); g.translate(0, 0.14); g.rotate(a); shaped(g, s, () => { g.moveTo(0, 0); g.bezierCurveTo(l * 0.36, -l * 0.25, l * 0.24, -l * 0.75, 0, -l); g.bezierCurveTo(-l * 0.24, -l * 0.75, -l * 0.36, -l * 0.25, 0, 0); }, 0.011); path(g, () => { for (const x of [-0.05, 0, 0.05]) { g.moveTo(x * 0.4, -l * 0.15); g.quadraticCurveTo(x, -l * 0.5, x * 0.3, -l * 0.82); } }, 0.005); g.restore(); } },
  plum: (g) => { thread(g); g.lineCap = "round"; path(g, () => { g.moveTo(-0.46, 0.40); g.quadraticCurveTo(-0.20, 0.22, -0.10, 0.02); g.quadraticCurveTo(0.02, -0.18, 0.30, -0.36); }, 0.030); path(g, () => { g.moveTo(-0.12, 0.05); g.quadraticCurveTo(0.12, 0.05, 0.34, 0.16); g.moveTo(-0.05, -0.10); g.quadraticCurveTo(-0.16, -0.26, -0.18, -0.40); g.moveTo(0.14, 0.06); g.lineTo(0.24, -0.06); }, 0.016); for (const [x, y, r, a] of [[-0.26, 0.20, 0.12, 0], [0.05, -0.17, 0.135, 0.5], [0.30, 0.13, 0.125, 1], [-0.19, -0.33, 0.10, 0.2], [0.31, -0.34, 0.10, 0.8], [0.01, 0.12, 0.085, 0.3]]) five(g, x, y, r, a, 0.85); for (const [x, y] of [[0.25, -0.08], [0.17, -0.31], [-0.40, 0.31], [0.41, 0.20]]) { body(g, 0.4); dot(g, x, y, 0.030); } },
  bamboo: (g) => { thread(g); for (const [x, w] of [[-0.12, 0.030], [0.17, 0.022]]) for (let k = -3; k < 3; k++) seg(g, x + k * 0.012, k * 0.17 + 0.015, x + (k + 1) * 0.012, (k + 1) * 0.17 - 0.015, w); for (const [x, y, d] of [[-0.12, -0.17, 1], [-0.13, 0.17, -1], [0.17, 0.0, 1], [0.16, 0.30, -1], [-0.14, -0.34, -1]]) for (const a of [0.9, 1.45, 2.0]) leafy(g, x, y, d * a, 0.25 - 0.03 * Math.abs(a - 1.45), 0.5 + 0.25 * d); },
  butterfly: (g) => { g.rotate(0.35); for (const d of [-1, 1]) { shaped(g, 0.9, () => { g.moveTo(0, -0.02); g.bezierCurveTo(d * 0.10, -0.36, d * 0.42, -0.44, d * 0.44, -0.22); g.bezierCurveTo(d * 0.44, -0.04, d * 0.20, 0.06, 0, 0.03); }, 0.014); shaped(g, 0.55, () => { g.moveTo(0, 0.03); g.bezierCurveTo(d * 0.22, 0.04, d * 0.36, 0.16, d * 0.26, 0.28); g.bezierCurveTo(d * 0.24, 0.40, d * 0.12, 0.42, d * 0.13, 0.30); g.bezierCurveTo(d * 0.04, 0.24, 0, 0.14, 0, 0.03); }, 0.012); body(g, 0.1); dot(g, d * 0.31, -0.22, 0.06); dot(g, d * 0.18, 0.17, 0.045); thread(g); dot(g, d * 0.31, -0.22, 0.028); path(g, () => { g.moveTo(0, -0.10); g.quadraticCurveTo(d * 0.05, -0.26, d * 0.13, -0.32); for (const k of [0.3, 0.55]) { g.moveTo(d * 0.04, -0.03); g.lineTo(d * 0.40, -0.34 * k - 0.02); } }, 0.008); } thread(g); path(g, () => g.ellipse(0, 0.02, 0.022, 0.13, 0, 0, TAU)); },
  fish: (g) => { g.rotate(-0.6); shaped(g, 0.8, () => { g.moveTo(-0.40, 0.02); g.bezierCurveTo(-0.26, -0.18, 0.04, -0.16, 0.20, -0.02); g.bezierCurveTo(0.30, -0.18, 0.44, -0.16, 0.46, -0.24); g.bezierCurveTo(0.46, -0.06, 0.38, 0.02, 0.34, 0.04); g.bezierCurveTo(0.42, 0.12, 0.42, 0.22, 0.38, 0.28); g.bezierCurveTo(0.32, 0.16, 0.24, 0.12, 0.20, 0.06); g.bezierCurveTo(0.02, 0.20, -0.26, 0.20, -0.40, 0.02); }, 0.014); thread(g); for (let i = 0; i < 6; i++) for (let k = -1; k <= 1; k++) path(g, () => g.arc(-0.16 + i * 0.055, k * 0.06 + (i % 2 ? 0.03 : 0), 0.036, -1.2, 1.2), 0.007); dot(g, -0.31, -0.02, 0.016); path(g, () => { g.moveTo(-0.24, -0.09); g.quadraticCurveTo(-0.18, 0.02, -0.24, 0.11); }, 0.010); body(g, 0.5); path(g, () => { g.moveTo(-0.12, -0.12); g.quadraticCurveTo(-0.02, -0.28, 0.10, -0.20); g.lineTo(0.06, -0.10); }); },
  aster: (g) => { for (const [a, l] of [[2.5, 0.40], [-2.5, 0.40], [1.7, 0.36], [-1.7, 0.36]]) leafy(g, 0, 0, a, l, 0.2); for (const [n, r, s] of [[20, 0.38, 0.5], [16, 0.28, 0.75], [11, 0.17, 1]]) for (let k = 0; k < n; k++) { g.save(); g.rotate(k * TAU / n + r * 7); shaped(g, s, () => { g.moveTo(0, -0.03); g.bezierCurveTo(r * 0.17, -r * 0.4, r * 0.15, -r * 0.95, 0.01, -r); g.bezierCurveTo(-r * 0.15, -r * 0.95, -r * 0.17, -r * 0.4, 0, -0.03); }, 0.007); g.restore(); } thread(g); dot(g, 0, 0, 0.05); },
};
const FILL = { crane: "cloud", fish: "wave", butterfly: "bud", bamboo: null, medallion: "bud", cloud: "cloud", plum: "bud" };
/** A brocade tile: the figure, and something small where four figures meet. */
const brocade = (name) => (g) => {
  g.lineCap = g.lineJoin = "round"; g.save(); g.translate(N / 2, N / 2); g.scale(N * 0.80, N * 0.80); brocades[name](g); g.restore();
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(x * N, y * N); g.scale(N * 0.36, N * 0.36); const f = FILL[name] === undefined ? "bud" : FILL[name]; if (f === "cloud") cloudAt(g, 0.9); else if (f === "bud") five(g, 0, 0, 0.24, 0.3, 0.7); else if (f === "wave") { thread(g); for (const r of [0.4, 0.27, 0.14]) path(g, () => g.arc(0, 0.15, r, Math.PI, TAU), 0.03); } g.restore(); }
};

const borders = {
  scroll: (g) => { thread(g); g.lineCap = "round"; for (let i = -1; i < 3; i++) { g.save(); g.translate((i + 0.5) * N / 2, N / 2); g.scale(N / 2, N / 2); const d = i % 2 ? 1 : -1; path(g, () => { g.moveTo(-0.5, -0.3 * d); g.bezierCurveTo(-0.25, -0.55 * d, 0.25, 0.55 * d, 0.5, 0.3 * d); }, 0.07); g.scale(1, d); curl(g, 0.02, -0.36, 0.26, 1, 1.35, 0.065); curl(g, -0.12, 0.42, 0.22, -1, 1.2, 0.055); g.restore(); } },
  key: (g) => { thread(g); g.lineCap = "butt"; cell(g, 3, 1, () => { g.scale(1, 0.72); path(g, () => { g.moveTo(-0.5, 0.42); g.lineTo(0.36, 0.42); g.lineTo(0.36, -0.42); g.lineTo(-0.30, -0.42); g.lineTo(-0.30, 0.14); g.lineTo(0.12, 0.14); g.lineTo(0.12, -0.12); }, 0.11); }); },
  bloom: (g) => { g.lineCap = "round"; thread(g); wavy(g, N / 2, N * 0.16, 2, N * 0.03); for (let i = 0; i < 4; i++) { const x = (i + 0.5) / 4 * N, y = N / 2 + (i % 2 ? -1 : 1) * N * 0.13; g.save(); g.translate(x, y); g.scale(N, N); five(g, 0, 0, 0.13, i, 0.9); g.restore(); } },
  crest: (g) => { g.lineCap = "round"; for (let i = -1; i < 3; i++) { g.save(); g.translate((i + 0.5) * N / 2, N); g.scale(N / 2, N / 2); shaped(g, 0.7, () => { g.moveTo(-0.7, 0); g.bezierCurveTo(-0.5, -0.2, -0.45, -1.1, 0.05, -1.35); g.bezierCurveTo(0.42, -1.5, 0.55, -1.05, 0.28, -0.98); g.bezierCurveTo(0.10, -0.95, 0.12, -0.3, 0.7, 0); }, 0.05); for (const s of [0.72, 0.44]) path(g, () => { g.moveTo(-0.6 * s, 0); g.bezierCurveTo(-0.4 * s, -0.3 * s, -0.4 * s, -1.0 * s, 0.05 * s, -1.2 * s); g.bezierCurveTo(0.25 * s, -1.2 * s, 0.16 * s, -0.5 * s, 0.5 * s, 0); }, 0.04); g.restore(); } },
};

const MEANT = { // the figure each word is woven with
  peony: "love marry kiss heart rose mother queen warm glad bright", crane: "bird fly go leave return sky great year thousand always", medallion: "we home keep promise true yes never again is mouth word old", cloud: "cloud wind dream sleep breath voice silence quiet smoke light moon star night evening",
  lotus: "lake river sea water come here still stay door sister daughter you", plum: "winter snow ice cold wait first until once remember my i tree branch blossom", bamboo: "friend grow stand green grass reed not no house brother island", butterfly: "small young child moth dance spring flower summer kind", fish: "fish rain shore boat swim deep find lose", aster: "autumn sun gold fire day morning evening sorry forget last thank",
};
const NAMES = Object.keys(brocades), EDGES = Object.keys(borders), meant = new Map(Object.entries(MEANT).flatMap(([f, ws]) => ws.split(" ").map((w) => [w, f])));
const number = (id) => { let h = 7; for (const c of String(id)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
/** Which layers a word is woven with: [ground, brocade, border]. */
export function layersOf(id) {
  const h = number(id), ground = WEAVES.indexOf(WORDS[id]?.weave);
  return [ground < 0 ? h % WEAVES.length : ground, WEAVES.length + NAMES.indexOf(meant.get(id) ?? NAMES[h % NAMES.length]), WEAVES.length + NAMES.length + (h >> 4) % 3];
}
export const HENNA = WEAVES.length + NAMES.indexOf("aster"), SCROLL = WEAVES.length + NAMES.length + EDGES.indexOf("scroll");
export const CREST = WEAVES.length + NAMES.length + EDGES.indexOf("crest");

export function patterns() {
  const layers = [...WEAVES.map((w) => (g) => { g.fillStyle = g.strokeStyle = "#f00"; (grounds[w] ?? grounds.plain)(g); }), ...NAMES.map(brocade), ...EDGES.map((e) => borders[e])];
  const data = new Uint8Array(N * N * 4 * layers.length);
  const canvas = typeof OffscreenCanvas === "undefined" ? Object.assign(document.createElement("canvas"), { width: N, height: N }) : new OffscreenCanvas(N, N);
  const g = canvas.getContext("2d", { willReadFrequently: true });
  layers.forEach((draw, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, N, N); g.lineCap = g.lineJoin = "round"; g.save(); draw(g); g.restore(); data.set(g.getImageData(0, 0, N, N).data, i * N * N * 4); });
  const t = new THREE.DataArrayTexture(data, N, N, layers.length);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.count = layers.length; if (PHONE) t.onUpdate = (t) => { t.image.data = null; };
  return t;
}

/** Soft wrapping noise with an even spread of values: brush, grain and chance. */
export function noise() {
  const S = 256, out = new Float32Array(S * S);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const [n, a] of [[16, 0.42], [32, 0.3], [64, 0.2], [128, 0.14]]) {
    const w = Float32Array.from({ length: n * n }, rnd);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S * n, q = y / S * n, i = Math.floor(u), j = Math.floor(q), e = (t) => t * t * (3 - 2 * t), s = e(u - i), t = e(q - j), at = (a, b) => w[(b % n) * n + (a % n)];
      out[y * S + x] += a * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t);
    }
  }
  const order = [...out.keys()].sort((a, b) => out[a] - out[b]), bytes = new Uint8Array(S * S * 4);
  order.forEach((k, i) => { bytes[k * 4] = bytes[k * 4 + 1] = bytes[k * 4 + 2] = Math.round(i / (S * S) * 255); bytes[k * 4 + 3] = 255; });
  const t = new THREE.DataTexture(bytes, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
