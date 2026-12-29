// Cloth drawn flat: a dye with its weave, someone's five words as a ribbon, and people's colours woven into one
// brocade. Used by the page (web/ui/), the kept pages (src/pages.js) and their link previews. Everything here comes
// from the words worn, so the same people in the same clothes always make the same cloth.
import { WORDS } from "./words.js";

const LINEN = "#e6dcc6";
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hex = c => "#" + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const lightness = h => { const [r, g, b] = rgb(h); return (0.3 * r + 0.59 * g + 0.11 * b) / 255; };
// A dye as cloth takes it: a little less than the colour in the pot (web/people/ does the same to what's worn).
export const dyeOf = id => { const c = rgb(WORDS[id]?.colour ?? LINEN), g = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; return hex(mix(c, [g * 1.05, g, g * 0.93], 0.14)); };
export const inkOn = id => (lightness(dyeOf(id)) < 0.56 ? "#fbfaf4" : "#1b2a3d");

// The eight weaves of the dye-book, one 24-unit tile each, in a second thread a little lighter or darker.
const WEAVE = {
  plain: `<path d="M6 3v6M3 6h6M18 15v6M15 18h6"/>`,
  stripe: `<path d="M5 0v24M9 0v24" stroke-width="1"/><path d="M17 0v24" stroke-width="4"/>`,
  check: `<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 11v2M0 0h1M23 0h1M0 24h1M23 24h1" stroke-width="3"/>`,
  wave: `<path d="M-6 8q6-7 12 0t12 0 12 0M-6 20q6-7 12 0t12 0 12 0"/>`,
  seed: `<path d="M5 4l2 4M17 5l-2 4M11 15l1 4M22 16l1 4M-1 17l1 3" stroke-width="2.6"/>`,
  twill: `<path d="M-6 18L18-6M-6 30L30-6M6 30L30 6" stroke-width="2.6"/><path d="M-6 12L12-6M-6 24L24-6M0 30L30 0M12 30l18-18" stroke-width=".8"/>`,
  chevron: `<path d="M0 9l6-6 6 6 6-6 6 6M0 21l6-6 6 6 6-6 6 6" stroke-width="2"/>`,
  leaf: `<path d="M12 22V5"/><path d="M12 9q5 0 6-5-6 0-6 5zM12 9q-5 0-6-5 6 0 6 5zM12 17q5 0 6-5-6 0-6 5zM12 17q-5 0-6-5 6 0 6 5z" fill="T" stroke="none"/>`,
};
const thread = id => { const c = rgb(dyeOf(id)), l = lightness(dyeOf(id)); return hex(mix(c, l > 0.62 ? rgb("#4a4238") : rgb("#fff6e2"), l > 0.62 ? 0.2 : 0.26)); };
export const weaveSvg = id => { const t = thread(id); return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="${t}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${(WEAVE[WORDS[id]?.weave] ?? WEAVE.plain).replace('"T"', `"${t}"`)}</g></svg>`; };
// The style for anything that's a piece of one cloth.
export const clothStyle = id => `background:${dyeOf(id)} url("data:image/svg+xml,${encodeURIComponent(weaveSvg(id)).replace(/'/g, "%27")}") 0 0/18px;color:${inkOn(id)}`;

// ---- people's colours, woven into one brocade ----
// Bands, as on the hems people wear here: each has one word for its ground and another for its figures. With two
// people, one gives the ground and the other the figure, turn about, all the way down; more take turns; someone alone
// is figured in gold.

// The figures, drawn as outlines in a square of 1, y down: circles and petals and polygons, so the same list makes
// both the SVG and the PNG. Holes run the other way round.
const TAU = Math.PI * 2, P = (r, a) => [r * Math.sin(a), -r * Math.cos(a)], move = (c, x, y, k = 1) => c.map(([u, v]) => [x + u * k, y + v * k]);
const disc = (x, y, r, from = 0, to = TAU, n = 18) => Array.from({ length: n }, (_, i) => { const [u, v] = P(r, from + (to - from) * i / (to - from === TAU ? n : n - 1)); return [x + u, y + v]; });
const hole = c => [...c].reverse();
const arc = (x, y, r, w, from, to, n = 14) => [...disc(x, y, r, from, to, n), ...disc(x, y, r - w, to, from, n)];
const petal = (x, y, a, r0, r1, w, n = 8) => { const out = []; for (const d of [1, -1]) for (let i = 0; i < n; i++) { const t = d > 0 ? i / n : 1 - i / n, r = r0 + (r1 - r0) * t, o = d * w * Math.sin(Math.PI * t ** 0.8), [u, v] = P(1, a), [s, q] = P(1, a + Math.PI / 2); out.push([x + u * r + s * o, y + v * r + q * o]); } return out; };
const poly = (...p) => p, box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], gem = (x, y, r) => [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
const corners = c => [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([x, y]) => c.map(k => move(k, x, y)));
const petals = (n, x, y, r0, r1, w, turn = 0) => Array.from({ length: n }, (_, k) => petal(x, y, turn + k * TAU / n, r0, r1, w));
const FIGURES = {
  blossom: [...petals(5, .5, .52, .09, .39, .1), disc(.5, .52, .055), ...corners([gem(0, 0, .09)])],
  star: [...petals(8, .5, .5, .06, .4, .055), ...corners([...petals(4, 0, 0, .02, .15, .04)])],
  lotus: [petal(.5, .74, 0, 0, .56, .12), petal(.5, .74, .55, .05, .52, .09), petal(.5, .74, -.55, .05, .52, .09), petal(.5, .74, 1.1, .08, .46, .07), petal(.5, .74, -1.1, .08, .46, .07), box(.24, .79, .52, .04), ...corners([gem(0, 0, .06)])],
  cloud: [arc(.34, .42, .2, .065, -2.6, 1.9), arc(.6, .36, .17, .06, -1.7, 2.5), arc(.36, .42, .09, .045, -1, 3.4), arc(.6, .37, .075, .04, -3.2, 1.2), poly([.1, .62], [.55, .57], [.94, .66], [.55, .645]), poly([.3, .75], [.62, .71], [.86, .77], [.6, .775])],
  wave: [...[0, 1].flatMap(k => [.5, .35, .2].map(r => arc(k, .52, r, .055, k ? -TAU / 4 : 0, k ? 0 : TAU / 4, 9))), ...[.5, .35, .2].map(r => arc(.5, 1.02, r, .055, -TAU / 4, TAU / 4))],
  fret: [box(.08, .16, .84, .08), box(.84, .24, .08, .6), box(.24, .76, .6, .08), box(.24, .36, .08, .4), box(.32, .36, .36, .08), box(.6, .44, .08, .18), box(0, .16, .08, .08), box(.92, .76, .08, .08)],
  coin: [0, 1, 2, 3].map(k => petal([0, 1, 1, 0][k], [0, 0, 1, 1][k], TAU * (3 + 2 * k) / 8, .02, .69, .115)).concat([disc(.5, .5, .06)]),
  lattice: [poly([.5, 0], [1, .5], [.5, 1], [0, .5]), hole(gem(.5, .5, .4)), ...petals(4, .5, .5, .04, .24, .06)],
  leaf: [...[-1, 1].flatMap(d => [.72, .5, .28].map((y, i) => petal(.5, y + .06, d * .95, .02, .3 - i * .04, .075))), petal(.5, .22, 0, -.02, .2, .055), box(.485, .2, .03, .72)],
  moon: [arc(.5, .5, .36, .001, .6, TAU - .6, 22).slice(0, 22).concat(disc(.62, .5, .275, TAU - .82, .82, 18)), ...petals(4, .68, .5, 0, .12, .028)],
  bird: [poly([.98, .37], [.74, .47], [.58, .43], [.66, .05], [.55, .08], [.42, .17], [.35, .42], [.26, .5], [.01, .55], [.01, .59], [.3, .59], [.44, .61], [.34, .92], [.47, .87], [.6, .72], [.64, .57], [.77, .52], [.98, .42])],
  fish: [petal(.12, .5, TAU / 4, 0, .58, .17), poly([.66, .5], [.9, .3], [.84, .5], [.9, .7]), hole(disc(.27, .47, .026, 0, TAU, 8))],
  lantern: [disc(.5, .48, .25), hole(box(.42, .3, .035, .36)), hole(box(.545, .3, .035, .36)), box(.38, .2, .24, .045), box(.38, .72, .24, .045), box(.485, .06, .03, .14), box(.45, .77, .025, .15), box(.525, .77, .025, .15)],
  flame: [petal(.5, .92, 0, 0, .84, .17), petal(.5, .92, -.42, 0, .6, .13), petal(.5, .92, .42, 0, .6, .13), hole(petal(.5, .88, 0, 0, .4, .07)), disc(.26, .2, .035), disc(.76, .24, .035)],
  knot: [disc(.36, .36, .19), hole(disc(.36, .36, .11)), disc(.64, .64, .19), hole(disc(.64, .64, .11)), ...petals(4, .5, .5, .1, .5, .04, TAU / 8).slice(0, 4)],
};
const MEANT = {
  blossom: "love blossom flower pear daughter spring young red mother", star: "star night once first quiet white one", lotus: "lotus glad kind heart life thank", cloud: "cloud wind sky smoke dream heaven mountain silk", wave: "lake river sea water rain shore wet forget return wave",
  fret: "always keep never again still old year not no door gold", coin: "we two and with friend thousand many give wine tea", lattice: "home house window here stay bridge word name", leaf: "tree willow leave grow reed grass summer autumn seed new green birch jade", moon: "moon sleep evening shadow dark silence ink",
  bird: "bird fly song sing voice crane go feather echo", fish: "fish boat island carry", lantern: "lantern light day sun morning wake bright warm", flame: "fire burn now heart glad", knot: "marry ring meet hold hand sister brother remember mend",
};
const meant = new Map(Object.entries(MEANT).flatMap(([f, ws]) => ws.split(" ").map(w => [w, f]))), KINDS = Object.keys(FIGURES);
const figureOf = id => meant.get(id) ?? KINDS[[...String(id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % KINDS.length];
const GOLD = "#cfa65c";
const far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot((x[0] - y[0]) * .55, (x[1] - y[1]) * .8, (x[2] - y[2]) * .35); };
// Every band down the cloth: {y, h, ground, figure, kind}, over and over to the foot of it.
function bands(people, h, size) {
  const worn = people.map(p => p.wearing).filter(w => w?.length), out = [], n = worn.length;
  for (let i = 0, y = 0; y < h; i++) {
    const at = Math.floor(i / Math.max(1, n)), a = n ? worn[i % n][at % 5] : null, b = n > 1 ? worn[(i + 1) % n][(at + (i % n === n - 1 ? 1 : 0)) % 5] : null, ground = a ? dyeOf(a) : LINEN, wide = i % 2 === 0 ? 1 : .62;
    let figure = b ? dyeOf(b) : GOLD; if (far(ground, figure) < 34) figure = lightness(ground) > .5 ? hex(mix(rgb(figure), [52, 34, 40], .55)) : hex(mix(rgb(figure), [250, 236, 205], .6));
    out.push({ y, h: size * wide, ground, figure, kind: a ? figureOf(b ?? a) : "lattice" }); y += size * wide + size * .1;
  }
  return out;
}

let count = 0;
// A piece of it as SVG, w by h, with bands about `size` deep. It fills whatever box it's put in.
export function wovenSvg(people, { w = 400, h = 400, size = 40, label = "", fit = "xMidYMid slice", cls = "" } = {}) {
  const id = `c${(count = (count + 1) % 1e6).toString(36)}`, B = bands(people, h, size), n = v => +v.toFixed(2);
  const pats = B.map((b, i) => `<pattern id="${id}_${i}" x="${n(w / 2)}" y="${n(b.y)}" width="${n(b.h)}" height="${n(b.h)}" patternUnits="userSpaceOnUse"><path fill="${b.figure}" d="${FIGURES[b.kind].map(c => "M" + c.map(([x, y]) => `${n(x * b.h)} ${n(y * b.h)}`).join("L") + "z").join("")}"/></pattern>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}"${cls ? ` class="${cls}"` : ""}${label ? ` role="img" aria-label="${label}"` : ` aria-hidden="true"`}><defs>${pats}<pattern id="${id}t" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 .5h2" stroke="#fff" stroke-opacity=".16" stroke-width=".7"/><path d="M0 1.5h2" stroke="#1a0c14" stroke-opacity=".15" stroke-width=".7"/></pattern></defs><path fill="${GOLD}" d="M0 0h${w}v${h}H0z"/>`
    + B.map((b, i) => { const d = `M0 ${n(b.y)}h${w}v${n(b.h)}H0z`; return `<path fill="${b.ground}" d="${d}"/><path fill="url(#${id}_${i})" d="${d}"/>`; }).join("") + `<path fill="url(#${id}t)" d="M0 0h${w}v${h}H0z"/></svg>`;
}

// The same cloth as a PNG, for link previews: nothing that shows them reads SVG.
export async function wovenPng(people, { w = 1200, h = 630, size = 92 } = {}) {
  const B = bands(people, h, size), raw = new Uint8Array(h * (1 + w * 3)), gold = rgb(GOLD); let b = 0;
  const lines = new Map(), SUB = 3; // for each band, how much of each pixel of one figure is covered
  for (const k of B) { const s = Math.round(k.h), cover = new Float32Array(s * s), C = FIGURES[k.kind];
    for (let y = 0; y < s * SUB; y++) { const v = (y + .5) / (s * SUB), cuts = []; for (const c of C) for (let i = 0; i < c.length; i++) { const [x0, y0] = c[i], [x1, y1] = c[(i + 1) % c.length]; if ((y0 <= v) !== (y1 <= v)) cuts.push([x0 + (v - y0) / (y1 - y0) * (x1 - x0), y1 > y0 ? 1 : -1]); }
      cuts.sort((p, q) => p[0] - q[0]); let turn = 0; for (let i = 0; i < cuts.length - 1; i++) { turn += cuts[i][1]; if (turn) for (let x = Math.max(0, Math.ceil(cuts[i][0] * s * SUB - .5)); x < Math.min(s * SUB, cuts[i + 1][0] * s * SUB - .5); x++) cover[Math.floor(y / SUB) * s + Math.floor(x / SUB)] += 1 / (SUB * SUB); } }
    lines.set(k, { s, cover, g: rgb(k.ground), f: rgb(k.figure) }); }
  for (let y = 0, o = 0; y < h; y++) {
    raw[o++] = 0; while (b < B.length - 1 && B[b + 1].y <= y) b++;
    const k = B[b], L = lines.get(k), v = Math.floor(y - k.y), silk = y % 3 === 0 ? 1.05 : y % 3 === 2 ? .93 : 1;
    for (let x = 0; x < w; x++) { const c = v >= L.s ? gold : mix(L.g, L.f, L.cover[v * L.s + ((x - w / 2) % L.s + L.s) % L.s | 0]); for (let n = 0; n < 3; n++) raw[o++] = Math.min(255, c[n] * silk); }
  }
  const zip = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  const head = new Uint8Array(13), v = new DataView(head.buffer); v.setUint32(0, w); v.setUint32(4, h); head.set([8, 2, 0, 0, 0], 8);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zip), chunk("IEND", new Uint8Array())];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
let crcs;
function chunk(type, data) {
  crcs ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const out = new Uint8Array(12 + data.length), v = new DataView(out.buffer); v.setUint32(0, data.length); out.set([...type].map(c => c.charCodeAt(0)), 4); out.set(data, 8);
  let c = 0xffffffff; for (let i = 4; i < 8 + data.length; i++) c = crcs[(c ^ out[i]) & 255] ^ (c >>> 8);
  v.setUint32(8 + data.length, (c ^ 0xffffffff) >>> 0); return out;
}
