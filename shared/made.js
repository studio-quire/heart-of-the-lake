// Dances that guests make up, out of steps: which steps there are, and where a ring that does them goes over the floor. What a body does with each: web/people/moves/made.js.
// A step is eight counts, 5.2 seconds: a phrase of the tune. Nothing in one is a pose, or begins or ends still: each is moments on a path, and the path runs on through the next step's. So any may follow any. The second time round it's all in
// a mirror, which brings the ring back to where it was. Everything follows from the clock and what's in act.made, so whoever steps in half-way is in step, and two pages show the same. (Claude Opus 5.6.)
// 
// act.made, on everybody in the ring alike: {do: "sky bow round …", from, once?, id?, was?}
//   from   the count it begins at, of all there have been (seconds / COUNT); with do "" it's the lake's own dance again from there      once   done one time through, and then the lake's own dance goes on: for whoever's trying steps out
//   id     the dance it is, if it's one that's kept (src/madeup.js)                was    what they were doing before, while that's still to be finished: the same again, without a was
//   off    how many steps further round the ring is than the lake's own dance has it, from what's been danced in it before
import { path } from "./dance.js";

export const LONG = 8, MOST = 8, LEAST = 2;                                       // counts to a step; and steps to a dance

// Each: zh, a character for it; say, its name on a button; does, what it is for whoever sees little or comes by words, as something to do; also, other words for it.
// The floor, by count from the step's beginning, where 0 and 8 are never given: that's the way into it and out of it.
//   near   1 is their place on the ring, 0 as far in as the lake's own dance goes     close  1: near enough to have each other by the hand      mill   1: two and two, or three, round a middle of their own (wide: with room for sleeves between them)
//   face   degrees from facing in, to the left                                        spin   [from, how long, turns] on the spot                 goes   steps round the ring by then
//   whirl  [from, how long, turns] round the middle when they're close in             to     how much they face one way, all of them: `way`      treads  "step" a foot to each count, "slow" to every other; without it feet go where they're needed
export const STEPS = {
  sky: { zh: "天", say: "Wave to the sky", does: "One arm goes up, and the long sleeve waves overhead, from one to the next round the ring, as you go slowly round", also: "wave sign ciel", near: [[1, 1], [7, 1]], face: [[1, 0], [7, 0]], goes: [[0.3, 0], [1.6, 0.3], [6.2, 2.2], [7.5, 2.5]], treads: "slow" },
  bow: { zh: "揖", say: "Bow to the lake", does: "All of you turn to the lake, open your arms, and bow till the sleeves lie on the ground", also: "bow greet lac", near: [[1, 1], [7, 1]], face: [[1, 0], [7, 0]], to: [[0.2, 0], [1.9, 1], [5.3, 1], [7.2, 0]], way: "lake" },
  round: { zh: "繞", say: "Go round", does: "Round the ring in step, both sleeves swung to one side and then the other", also: "round circle around tour pine", near: [[1, 1], [7, 1]], face: [[1.2, -62], [6.8, -62]], goes: [[0.3, 0], [1.4, 0.75], [6.6, 6.25], [7.7, 7]], treads: "step" },
  crane: { zh: "鶴", say: "Be the crane", does: "Arms out for wings, three slow beats of them on the way in and out, and then on one leg", also: "crane wings fly grue bird", near: [[0.6, 1], [3.4, 0.1], [4.4, 0.1], [6.8, 1]], face: [[1, 24], [3, -24], [5, 24], [7, 0]], treads: "step", until: 6 },
  kneel: { zh: "跪", say: "Kneel", does: "Down on one knee, the sleeves spread like a skirt, and up again", also: "kneel knee genoux", near: [[1, 1], [7, 1]], face: [[1, 0], [7, 0]] },
  jump: { zh: "躍", say: "Jump to the north", does: "All of you turn north, a small jump, and then a great one with the sleeves thrown up", also: "jump leap saut north", near: [[1, 1], [7, 1]], face: [[1, 0], [7, 0]], to: [[0.0, 0], [1.6, 1], [6.0, 1], [7.7, 0]], way: "north" },
  waltz: { zh: "旋", say: "Waltz", does: "In close, one hand each together at the height of the shoulder, and round, the other sleeve flying out behind", also: "waltz valse turn together couple", near: [[1, 0.4], [7, 0.4]], mill: [[0.0, 0], [1.5, 1], [6.5, 1], [7.9, 0]], face: [[1.4, -52], [6.4, -52]], whirl: [0.6, 6.8, 1], treads: "step" },
  sleeve: { zh: "袖", say: "Give the crane your sleeve", does: "One sleeve held up, as if the crane had the end of it and flew round with it over your heads, first one way and then back", also: "sleeve take manche lead", near: [[1, 0.85], [7, 0.85]], face: [[1.2, -66], [2.9, -66], [4.9, 66], [6.6, 66]], goes: [[0.3, 0], [1.2, 0.6], [3.0, 2.4], [3.9, 3], [4.8, 2.4], [6.6, 0.6], [7.6, 0]], treads: "step" },
  wing: { zh: "翼", say: "Under the wing", does: "One arm lifted for a wing, and you go down low and turn under it", also: "under wing aile pass duck", near: [[0.8, 1], [3.6, 0.45], [6.8, 1]], face: [[1, 0], [7, 0]], spin: [2.0, 4.6, 1], treads: "step" },
  feather: { zh: "羽", say: "A feather for your hair", does: "A white feather comes down; you catch it, come in together to look at them, and put it in your hair, where it stays", also: "feather plume hair", near: [[0.8, 1], [2.6, 1], [4.2, 0.35], [5.2, 0.35], [7.2, 1]], face: [[1, 0], [7, 0]], treads: "slow" },
  turn: { zh: "轉", say: "A slow turn", does: "Once round, gently, going a little way round the ring, a hand by your hair and the other sleeve trailing", also: "turn spin gently slow", near: [[1, 1], [7, 1]], face: [[1, 0], [7, 0]], goes: [[0.2, 0], [1.4, 0.4], [6.4, 3.1], [7.6, 3.5]], spin: [0.7, 6.4, 1], treads: "slow" },
  hands: { zh: "攜", say: "Hand in hand, down and up", does: "In close, hands joined all the way round, down low together and up with your arms over your heads", also: "hand hands together main descend", near: [[1, 0.8], [7, 0.8]], close: [[0.0, 0], [1.5, 1], [6.5, 1], [7.9, 0]], face: [[1.5, 0], [6.5, 0]] },
  carp: { zh: "鯉", say: "Swim like carp", does: "One behind another round the ring, swaying from the hips, the sleeves behind for a tail", also: "carp fish swim carpe koi", near: [[1, 1], [2, 0.7], [3.5, 1.0], [5, 0.7], [6.5, 1]], face: [[1.1, -84], [6.9, -84]], goes: [[0.2, 0], [1.3, 0.8], [6.7, 6.2], [7.8, 7]], treads: "step" },
  fins: { zh: "鰭", say: "Round each other, sleeves for fins", does: "In close, one after another's tail, round and round, the sleeves beating at your sides like fins", also: "fins nageoire swirl", near: [[0.8, 0.3], [6.6, 0.4]], mill: [[0.0, 0], [1.5, 1], [6.0, 1], [7.8, 0]], face: [[1.3, -84], [5.6, -84], [7, 0]], whirl: [0.4, 7.0, 1], wide: 1, treads: "step" },
  bubbles: { zh: "泡", say: "Blow bubbles", does: "Hands to your lips, and three bubbles, one after another, and you watch them up as you go slowly round", also: "bubble bulle blow blop", near: [[0.9, 0.55], [6.6, 0.55], [7.6, 0.9]], face: [[1, 0], [7, 0]], goes: [[0.2, 0], [1.4, 0.4], [6.4, 3.6], [7.7, 4]], treads: "slow" },
  in: { zh: "聚", say: "All in, and out", does: "Down, and in together at a run, both sleeves thrown up in the middle, and out again as they float down", also: "in out middle together throw", near: [[0.7, 1], [3.1, 0], [4.1, 0], [7.2, 1]], face: [[1, 0], [7, 0]], treads: "step" },
};
export const NAMES = Object.keys(STEPS);
export const listed = made => String(made?.do ?? made ?? "").split(" ").filter(k => Object.hasOwn(STEPS, k));

const { floor, PI } = Math, TAU = PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const gently = (t, from, takes) => { let u = clamp((t - from) / takes); return u * u * u * (10 + u * (6 * u - 15)); };

// ---- when ----
/** Where in it they are, x counts after it began: {keys, i: which step, key, u: counts into it, c: counts into this time through, per: counts to a time, round, g: 1, or -1 in the mirror}. */
function within(made, keys, x) {
  const per = keys.length * LONG, y = made.once ? clamp(x, 0, per - 1e-6) : Math.max(0, x), round = floor(y / per), c = y - round * per, i = Math.min(keys.length - 1, floor(c / LONG));
  return { made, keys, i, key: keys[i], u: c - i * LONG, c, per, round, g: round % 2 ? -1 : 1, x };
}
/** What's being danced at a moment of the lake's clock (all: counts, of all there have been), as shares that come to 1: {own: of the lake's dance, of: [[where they are in a made one, its share], …]}. One goes over into the next in a count or so, about its beginning. */
export function sharing(made, all) {
  if (!made) return { own: 1, of: [] }; const keys = listed(made), x = all - made.from, per = keys.length * LONG, before = () => sharing(made.was, all); if (x <= -1) return before();
  const comes = ease((x + 1) / 1.8), stays = !per ? 0 : made.once ? 1 - ease((x - per + 0.8) / 1.8) : 1, own = 1 - stays, its = stays > 0 ? [[within(made, keys, x), stays]] : []; if (comes >= 1) return { own, of: its };
  const b = before(); return { own: b.own * (1 - comes) + own * comes, of: [...b.of.map(([m, w]) => [m, w * (1 - comes)]), ...its.map(([m, w]) => [m, w * comes])] };
}
/** The step that's being danced, for words and buttons, or null: {key, next, i, round, of: whose}. */
export function stepNow(made, all) { const { own, of } = sharing(made, all); if (!of.length || own > 0.5) return null; const m = of.reduce((a, b) => (b[1] > a[1] ? b : a))[0]; return { key: m.key, i: m.i, round: m.round, of: m.made, next: m.i + 1 < m.keys.length ? m.keys[m.i + 1] : m.made.once ? null : m.keys[0] }; }
/** The count a dance is to begin at, for whoever asks at `all`: when the step that's being danced is done, if it's a made-up one; or else a phrase of the tune's. trying: on the next beat, since they're waiting to see it. */
export function begins(all, trying, had) {
  if (listed(had).length && !past(had, all + 1)) return all < had.from - 1 ? had.from : had.from + Math.max(1, Math.ceil((all + 1 - had.from) / LONG)) * LONG;
  return trying ? Math.ceil((all + 0.9) / 2) * 2 : Math.ceil((all + 1.2) / LONG) * LONG;
}
/** Steps tried one after another are danced so: what's going on with one more at its end, if there's still time and room; or null. */
export const goesOnWith = (had, step, all) => (had?.once && all < had.from + listed(had).length * LONG - 0.9 && listed(had).length < MOST ? { ...had, do: `${had.do} ${step}` } : null);
/** Whether it's over, for one that's done only once. */
export const past = (made, all) => !!made?.once && all > made.from + listed(made).length * LONG + 1;

// ---- where ----
/** One path through the rows of all its steps, and on into its mirror. other: the rows the mirror's made of, if it isn't the same ones. once: it's come into from its first step's mirror and not its last's, so that a step put on at the end while it's just begun changes nothing of the beginning. */
export function strung(keys, rows, flip, other = rows, once = false) { const laid = of => keys.flatMap((k, i) => (of(k) ?? []).map(([u, ...x]) => [i * LONG + u, ...x])), first = once ? (other(keys[0]) ?? []).map(([u, ...x]) => [u - LONG, ...flip(x)]).filter(r => r[0] < (rows(keys[0])?.[0]?.[0] ?? 0)) : []; return path([...first, ...laid(rows)], flip, laid(other), keys.length * LONG); }
const kept = new Map(), same = x => x;
function floorOf(keys, once) {
  const id = (once ? "once " : "") + keys.join(" "); let F = kept.get(id); if (F) return F; if (kept.size > 200) kept.clear();
  const S = keys.map(k => STEPS[k]), of = (n, or) => strung(keys, k => STEPS[k][n] ?? or, same, undefined, once), OFF = [[1, 0], [7, 0]], far = s => s.goes?.at(-1)[1] ?? 0, before = i => S.slice(0, i).reduce((a, s) => a + far(s), 0), end = keys.length * LONG;
  const goes = path([[-2, 0], [0, 0], ...S.flatMap((s, i) => (s.goes ?? []).map(([u, x]) => [i * LONG + u, x + before(i)])), [end, before(S.length)], [end + 2, before(S.length)]], same, []), turns = n => c => S.reduce((a, s, i) => a + (s[n] ? s[n][2] * gently(c, i * LONG + s[n][0], s[n][1]) : 0), 0);
  F = { near: of("near"), close: of("close", OFF), mill: of("mill", OFF), to: of("to", OFF), face: strung(keys, k => STEPS[k].face, ([a]) => [-a], undefined, once), goes: c => goes(c)[0], spin: turns("spin"), whirl: turns("whirl") }; kept.set(id, F); return F;
}
/** The floor of it: {gone, near, face} as the lake's own dance has them (dance.js), and close, mill, whirl (turns), and to: how much they face `way`. */
export function madeFloor(m) {
  const F = floorOf(m.keys, m.made.once), { c, g, u } = m, S = STEPS[m.key], back = g < 0, push = S.treads ? Math.sin(TAU * (S.treads === "slow" ? c / 2 : c - 0.05)) * ease(u / 1.4) * ease((7.6 - u) / 1.4) : 0 /* they go with the steps, a push from each foot and not one long glide */, go = x => (back ? x(m.per) - x(c) : x(c));          // in the mirror it goes back the way it came
  return { gone: go(F.goes) + (S.goes ? 0.075 * push * g : 0), near: F.near(c)[0], close: clamp(F.close(c)[0]), mill: clamp(F.mill(c)[0]), whirl: go(F.whirl), face: g * (F.face(c)[0] * PI / 180 + TAU * F.spin(c) + (S.spin || S.whirl ? 0.07 * push : 0)) + (back ? TAU * F.spin(m.per) : 0), to: clamp(F.to(c)[0]), way: S.way, wide: S.wide ?? 0 };
}
/** How far round one has the ring after so many counts from its beginning, in steps. */
export const madeFace = (made, x) => madeFloor(within(made, listed(made), x)).face;
export function madeGone(made, x) { const keys = listed(made); return keys.length && x > 0 ? madeFloor(within(made, keys, x)).gone : 0; }

// ---- which way the lake is, and north ----
/** The way to face from a point on the ground: sin of it east, cos south. The hall stands in the middle of the water, so from there it's out through its open front. */
export const wayTo = (way, { x, z }) => (way === "north" ? PI : Math.hypot(x, z) < 24 ? PI / 2 : Math.atan2(-x, -z));
