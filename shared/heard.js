// What calls at the lake, and when: the same for everyone, from the clock alone, like the light and the weather. The page
// plays these (web/sound/); heardAt puts them in words for whoever can't listen. Nothing here is a person: no footsteps,
// voices or oars are ever sounded unless someone is there making them. (Claude Opus 5.6.)
import { clock, sky, weather, chance, YEAR, CENTURY, EPOCH, DAY } from "./clock.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mod = (a, n) => ((a % n) + n) % n;
const ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, between = (a, b, soft, x) => ramp(a - soft, a + soft, x) * (1 - ramp(b - soft, b + soft, x));

// The wind comes and goes, and so do the insects: 0 to 1, wandering, a new value every `step` seconds or so. The same for everyone.
const wander = (now, step, stream) => { const u = (now - EPOCH) / 1000 / step, i = Math.floor(u), f = u - i; return chance(i, stream) + (chance(i + 1, stream) - chance(i, stream)) * f * f * (3 - 2 * f); };
// How much of the wind there is at the moment, 0.02 to 1.12: gusts of some seconds, in swells, in lulls that may last a minute or two. (Three
// paces that never fall in step: with one, it was heard as a timer.)
export const breath = now => 0.02 + 1.1 * ramp(0.28, 0.82, 0.45 * wander(now, 67, 21) + 0.35 * wander(now, 23.7, 26) + 0.2 * wander(now, 7.3, 22));
// Whoever sings all day stops for a rest: 1 while they're at it, 0 while they aren't.
const spell = (now, step, stream, more = 0) => ramp(0.38, 0.62, wander(now, step, stream) + more);

// Everything the callers go by, at a moment.
function conditions(now) {
  const c = clock(now), s = sky(now), w = weather(now), y = mod(c.y, 100);
  return { y, sun: s.sun, day: ramp(-0.05, 0.08, s.sun), night: s.night, edge: 1 - clamp(Math.abs(s.sun) / 0.22), dry: 1 - ramp(0.15, 0.5, Math.max(w.rain, w.snow)), still: 1 - ramp(4, 9, w.wind.speed), w };
}

// Few enough that each is a small event and the quiet between them is most of it (anything that comes more than about once a minute is
// soon too much, and there should be long stretches with nobody).
// who, every: a chance this often (s); run, for: in bouts, one stretch in three or so of `run` seconds, and only for the first `for` of it; when: how likely, 0 to 1; where: [x, y, z] they may be, or a way they go in a bout; words for telling.
const WILLOWS = [[34, 9, 47], [41, 8, 55], [24, 7, 52], [13, 6, 52], [52, 8, 40], [-18, 9, 66], [60, 7, 28]], HILLS = [[80, 26, 70], [-70, 30, 80], [-90, 34, -50]], REEDS = [[-3, 0, 26], [5, 0, 34], [-20, 0, 8], [-27, 0, 6.5], [48, 0, 20]];
export const CALLERS = [
  { who: "oriole", every: 44, when: k => between(6, 42, 4, k.y) * k.day * k.dry * (0.35 + 0.5 * k.edge), where: WILLOWS, words: "an oriole in the willows" },
  { who: "cuckoo", every: 1.45, run: 203, for: 4.4, when: k => between(10, 32, 3, k.y) * k.day * k.dry * 0.95, where: HILLS, words: "a cuckoo, some way off in the hills" },
  { who: "swallow", every: 28, when: k => between(8, 52, 3, k.y) * k.day * k.dry * 0.45, where: [[-6, 9, 8], [4, 8, -9], [10, 5, 4], [-3, 10, 0]], words: "swallows about the eaves" },
  { who: "crane", every: 80, when: k => (0.25 + 0.6 * k.edge) * (k.sun > -0.12 ? 1 : 0.1) * k.dry * (k.y > 60 ? 1 : 0.6), where: null, words: "a crane calling" },
  { who: "goose", every: 3.6, run: 90, for: 16, when: k => Math.max(between(52, 74, 3, k.y), between(2, 9, 2, k.y)) * (k.sun > -0.15 ? 0.9 : 0.3) * k.dry, where: u => [-75 + 150 * u, 44, -30 + 35 * u], words: "wild geese going over" },
  { who: "owl", every: 95, when: k => k.night * k.dry * (k.y > 55 || k.y < 8 ? 0.7 : 0.25), where: [[80, 22, 62], [-64, 18, 72], [30, 12, 78]], words: "a small owl in the pines, saying its three notes" },
  { who: "magpie", every: 110, when: k => k.day * k.dry * 0.4, where: [[13, 7, 52], [36, 8, 50], [-6, 11, -8]], words: "a magpie" },
  { who: "fish", every: 48, when: k => between(6, 74, 4, k.y) * (0.3 + 0.5 * k.edge) * k.still, where: REEDS.concat([[24, 0, -8], [-14, 0, -22], [30, 0, 12]]), words: "a fish turning over" },
  { who: "boom", every: 230, when: k => between(83, 99, 2, k.y) * 0.5, where: [[-60, 0, -50], [70, 0, -40], [40, 0, 60], [-80, 0, 30]], words: "the ice shifting, a long way out" },
];
const bout = (c, i) => ((i * c.every) % c.run) / c.for, ofRun = (k, slot, c) => !c.run || bout(c, slot) < 1 && chance(Math.floor(slot * c.every / c.run), 900 + k) < 0.34;
const whereOf = (c, k, i) => typeof c.where === "function" ? c.where(bout(c, i)) : c.where && c.where[Math.floor(chance(c.run ? Math.floor(i * c.every / c.run) : i, 500 + k) * c.where.length)];

// calls(from, to): [{t, who, at: [x,y,z] | null, pick 0..1}] with from <= t < to, in ms. A crane's place is wherever the cranes are.
export function calls(from, to) {
  const out = [];
  CALLERS.forEach((c, k) => {
    const size = c.every * 1000;
    for (let i = Math.floor((from - EPOCH) / size); EPOCH + i * size < to; i++) {
      const t = EPOCH + (i + (c.run && c.every < 3 ? 0.18 * chance(i, 300 + k) : 0.85 * chance(i, 300 + k))) * size; if (t < from || t >= to) continue;
      if (chance(i, 400 + k) < c.when(conditions(t)) && ofRun(k, i, c)) out.push({ t, who: c.who, at: whereOf(c, k, i), pick: chance(i, 600 + k) });
    }
  });
  // The bell at midnight, once each night, from the temple on the mountain.
  for (let n = Math.floor((from - EPOCH) / DAY) - 1; ; n++) { const t = EPOCH + n * DAY + (19 / 24) * DAY; if (t >= to) break; if (t >= from) out.push({ t, who: "bell", at: TEMPLE, pick: 0 }); }
  return out.sort((a, b) => a.t - b.t);
}
export const TEMPLE = [-120, 40, -110];

// What goes on without stopping, 0 to 1: cicadas, crickets, frogs.
export function chorus(now) {
  const k = conditions(now);
  return { cicadas: between(27, 48, 2.5, k.y) * k.day * k.dry * (1 - k.edge * 0.5) * spell(now, 73, 23), crickets: between(46, 70, 3, k.y) * Math.max(k.night, k.edge * (k.sun < 0.1 ? 0.6 : 0)) * k.dry * spell(now, 89, 24, 0.12), frogs: between(12, 46, 4, k.y) * Math.max(k.night, k.w.rain > 0.1 ? 0.45 : 0) * spell(now, 61, 25, -0.08) };
}

// The turn of the century: ten strokes of the great bell through its last year, one for each ten years, and then music.
export const STROKES = 10;
export const strokes = now => { const turn = EPOCH + (Math.floor((now - EPOCH) / CENTURY) + 1) * CENTURY; return Array.from({ length: STROKES }, (_, i) => turn - (STROKES - i) * YEAR / STROKES); };
export const lastTurn = now => EPOCH + Math.floor((now - EPOCH) / CENTURY) * CENTURY;
// When the lanterns are lit: each sunset. lampsAt(now): the last one, in ms.
export function lampsAt(now) {
  let lit = null; for (let t = Math.floor((now - DAY) / 5000) * 5000, was = sky(t).sun; t <= now; t += 5000) { const s = sky(t).sun; if (was > 0 && s <= 0) lit = t; was = s; } return lit;
}

// heardAt(now, {over: seconds back}): a few words each for what could be heard just now, most telling first.
export function heardAt(now, { over = 20 } = {}) {
  const k = conditions(now), c = chorus(now), out = [];
  if (k.w.rain > 0.2) out.push(k.w.rain > 0.6 ? "rain on the tiles and all over the lake" : "a fine rain on the water");
  if (k.w.snow > 0.3) out.push("snow, which is to say hardly anything");
  if (k.w.aloft) out.push("the bells on the eaves, one after another"); else if (k.w.wind.speed * breath(now) > 3.2) out.push("wind, and now and then a bell on the eaves");
  if (c.cicadas > 0.5) out.push("cicadas"); if (c.crickets > 0.4) out.push("crickets"); if (c.frogs > 0.4) out.push("frogs in the lotus");
  for (const x of calls(now - over * 1000, now)) { const w = x.who === "bell" ? "one stroke of a bell, from the mountain" : CALLERS.find(q => q.who === x.who).words; if (!out.includes(w)) out.push(w); }
  return out;
}
