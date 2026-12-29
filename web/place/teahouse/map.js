// The map on the tea house's wall, drawn with a pen: the lake as it lies, north up, from the lake's own numbers; and on it, in red, whatever guests have called the spots they've
// stood on. Of its own the lake writes no names here, only draws what's there. No three in it: the sheet in the page draws the same (web/ui/teahouse.js). (Claude Opus 5.6.)
import { shoreline, STONES, BRIDGE, PILLARS, TREE, FAR_PAVILION, FALL, LEDGE, ARBOUR, FACE, WINE_BOAT, HUTS, GOODBYE, HALL, JETTY } from "/shared/shore.js";
import { HOUSE } from "/shared/teahouse.js";

export const SIZE = [1024, 640], INK = "#2b211c", RED = "#a3231a";
const SCALE = 3.2, TAU = Math.PI * 2;
/** Where on it a spot at the lake is. */
export const onMap = (x, z) => [SIZE[0] / 2 + x * SCALE + 4, SIZE[1] / 2 + z * SCALE + 62];
const PLAIN = '"Baskervville", "Lake Kai", serif';

function lake(g) {
  const line = (pts, w, a = 1, shut) => { g.globalAlpha = a; g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...onMap(...p))); if (shut) g.closePath(); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); g.globalAlpha = 1; };
  const shape = (x, z, d, fill, w = 2.2) => { const [X, Y] = onMap(x, z), p = new Path2D(d); g.save(); g.translate(X, Y); if (fill) { g.fillStyle = fill; g.fill(p); } g.lineWidth = w; g.strokeStyle = INK; g.globalAlpha = 0.85; g.stroke(p); g.restore(); };
  g.fillStyle = "#f2e8cc"; g.fillRect(0, 0, ...SIZE); g.lineJoin = g.lineCap = "round";
  const shore = k => Array.from({ length: 180 }, (_, i) => { const a = i / 180 * TAU, r = shoreline(a) * k; return [Math.cos(a) * r, Math.sin(a) * r]; });
  g.beginPath(); shore(1).forEach((p, i) => g[i ? "lineTo" : "moveTo"](...onMap(...p))); g.fillStyle = "#ccd9c6"; g.fill(); line(shore(1), 4.5, .85, true); for (const [k, a] of [[.965, .38], [.92, .24], [.86, .13]]) line(shore(k), 1.6, a, true);
  for (let i = 0; i < 38; i++) { const a = 2.3 + i / 38 * 4.35, r = shoreline(a) + 24 + 9 * Math.sin(i * 7.3), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 15 + 9 * Math.sin(i * 3.1), [X, Y] = onMap(x, z); if (Y < 44 || X < 24 || X > 1000 || Math.hypot(x - HOUSE.x + 6, z - HOUSE.z + 4) < 24 || Math.abs(x) < 24 && z < -90 || Math.hypot(x - LEDGE.x, z - LEDGE.z) < 14) continue; shape(x, z, `M-16 0Q-6 ${-h * 1.5} 0 ${-h * 1.6}Q6 ${-h * 1.2} 15 0`, i % 3 ? "rgba(70,130,115,.38)" : "rgba(50,90,150,.34)"); }
  line(STONES.line, 2.2, .55); g.setLineDash([1, 7]); line(STONES.line, 5, .8); g.setLineDash([]); line(BRIDGE.line, 3, .75); line([JETTY.from, JETTY.to], 3, .75); line([GOODBYE.from, [GOODBYE.x, GOODBYE.z]], 2.6, .75);
  for (const p of PILLARS) shape(p.x, p.z, "M-15 9Q-14 -22 -3 -25Q9 -26 14 9Q0 14 -15 9Z", "rgba(60,120,115,.55)");
  { const [X, Y] = onMap(0, 0); g.beginPath(); g.arc(X, Y, 15.4 * SCALE, 0, TAU); g.fillStyle = "#cb8a62"; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); const [a, b] = onMap(HALL.x0, HALL.z0), [c, d] = onMap(HALL.x1, HALL.z1); g.fillStyle = "#8d2f22"; g.fillRect(a, b, c - a, d - b); g.strokeRect(a, b, c - a, d - b); g.beginPath(); g.arc(X, Y, 4.2 * SCALE, 0, TAU); g.lineWidth = 1.5; g.stroke(); }
  shape(TREE.x, TREE.z, "M0 12V0M-13 0Q-16 -14 -2 -15Q14 -16 13 -2Q8 6 -13 0Z", "rgba(205,120,130,.7)"); for (const [x, z] of [[33, 48], [38, 50], [44, 46]]) shape(x, z, "M0 9V-6M0 -6Q-9 -4 -9 7M0 -6Q9 -4 9 7M0 -6Q-4 0 -4 9M0 -6Q4 0 4 9", null, 1.6);
  shape(FAR_PAVILION.x, FAR_PAVILION.z, "M-9 0H9M-6 0V-9M6 0V-9M-12 -8Q0 -12 0 -20Q0 -12 12 -8Z", "rgba(80,120,90,.6)"); shape(FALL.x + 7, FALL.z + 1, "M-8 8Q-9 -14 0 -16Q8 -15 9 8M-1 -14V8M2 -14V8", null, 1.6); shape(ARBOUR.x, ARBOUR.z, "M-11 8Q-12 -9 0 -10Q12 -9 11 8M-6 -7V0M0 -9V1M6 -7V0", "rgba(130,110,170,.45)", 1.8);
  shape(WINE_BOAT.x, WINE_BOAT.z, "M-11 0Q0 11 11 0ZM0 0V-10L8 -4", null, 1.8); shape(LEDGE.x, LEDGE.z, "M-15 12H15M0 12V-12M-10 -1H10M-7 -7H7M-12 5H12", null, 1.8); for (const h of HUTS) shape(h.x, h.z, "M-6 5V-1H6V5M-8 -1L0 -7L8 -1Z", null, 1.5);
  shape(FACE.x, FACE.z + 3, "M-30 8Q-32 -40 0 -42Q32 -40 30 8M-20 -14Q-13 -9 -6 -14M6 -14Q13 -9 20 -14M0 -12V-2M-22 6Q-8 0 0 3Q8 0 22 6M-17 11Q-6 5 0 7Q6 5 17 11", "rgba(214,190,150,.6)", 2);
  for (const [x, z] of [[-90, -62], [-82, -86], [-72, -90], [-52, -92], [-96, -52], [-60, -97]]) shape(x, z, "M-7 6V-1H7V6ZM-10 -1L0 -8L10 -1Z", "rgba(150,130,105,.35)", 1.5); shape(-81, -74, "M-5 12V-14H5V12ZM-9 4H9M-9 -4H9M-8 -12H8M0 -14V-24", "rgba(170,95,70,.45)", 1.7);
  shape(HOUSE.x, HOUSE.z, "M-9 7V-1H9V7ZM-13 -1L0 -11L13 -1Z", "rgba(236,166,62,.9)", 2.4);
}

const short = (s, n = 24) => { const c = [...s]; return c.length > n ? c.slice(0, n - 1).join("").trimEnd() + "…" : s; };
/** Draws it all into a canvas's context, SIZE across. marks: [{id, x, z, called}], the newest first; those there's no room to write out are a dot, and are read in the sheet. on: the one that's meant. Gives [{id, at}]. */
export function draw(g, marks, { on, here } = {}) {
  lake(g); const taken = [], hits = (a, b, c, d) => taken.some(([e, f, h, i]) => a < h && c > e && b < i && d > f), at = marks.map(m => ({ m, p: onMap(m.x, m.z) })); for (const { p: [X, Y] } of at) taken.push([X - 6, Y - 6, X + 6, Y + 6]); { const [X, Y] = onMap(HOUSE.x, HOUSE.z); taken.push([X - 13, Y - 11, X + 13, Y + 8]); }
  g.textBaseline = "middle"; g.lineJoin = "round";
  for (const { m, p: [X, Y] } of [...at].sort((a, b) => (b.m.id === on) - (a.m.id === on))) {
    g.beginPath(); g.arc(X, Y, m.id === on ? 9 : 5.5, 0, TAU); g.fillStyle = RED; g.fill(); if (!m.called) continue;
    g.font = `italic 600 25px ${PLAIN}`; const s = short(m.called), w = g.measureText(s).width, h = 13; let spot = null;
    for (const [dx, dy] of [[11, 0], [-11 - w, 0], [-w / 2, -21], [-w / 2, 21], [9, -20], [9, 20], [-9 - w, -20], [-9 - w, 20], [-w / 2, -40], [-w / 2, 40], [16, -38], [16, 38], [-16 - w, -38], [-16 - w, 38]]) { const x = X + dx, y = Y + dy; if (x < 8 || x + w > SIZE[0] - 8 || y < 16 || y > SIZE[1] - 16 || hits(x, y - h, x + w, y + h)) continue; spot = [x, y]; break; }
    if (!spot) continue; taken.push([spot[0], spot[1] - h, spot[0] + w, spot[1] + h]); g.lineWidth = 6; g.strokeStyle = "rgba(242,232,204,.85)"; g.strokeText(s, ...spot); g.fillText(s, ...spot);
  }
  if (here) { const [X, Y] = onMap(here.x, here.z); g.beginPath(); g.arc(X, Y, 13, 0, TAU); g.lineWidth = 4; g.strokeStyle = "#2c5a8c"; g.stroke(); }
  return at.map(({ m, p }) => ({ id: m.id, at: p }));
}
