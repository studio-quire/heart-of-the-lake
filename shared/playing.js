// How a guests' song is played: what sounds when, for how long and how strongly (Claude Opus 5.6). Every note is a guest's. What's ours is a player's: breath, weight,
// how a note's let go, who's in front, and time. A note begins where the guest put it: slid into from more than half a tone off, it's heard as a wrong one.
// It's all reckoned from the score, chance too, so every page has the same and the Worker knows how long it takes; web/sound/players.js sounds it.
import { BEAT, midi } from "./lines.js";
const chance = seed => { let x = seed * 7919 + 13; return () => (x = x * 48271 % 2147483647) / 2147483647; };

// A song of n lines: the first alone, then each with the one it goes on from, the new one last; when five have played, the fifth with the first. One that's gone on past the fifth has its first line again after every four (the fifth, the ninth, the thirteenth) and at the end, over the
// last two that were heard: it's what a long song holds by, since nothing else in one comes back, and with only one under it, it was heard as the same thing over again.
export const FOUR = 4, roundsOf = (n, whole = n >= 5) => {
  const long = whole && n > 5, back = k => (long ? [k - 1, k, 0] : [k, 0]);
  return [[0], ...Array.from({ length: n - 1 }, (_, k) => [[k, k + 1], ...(long && (k + 1) % FOUR === 0 && k + 2 < n ? [back(k + 1)] : [])]).flat(), ...whole && n > 2 ? [back(n - 1)] : []];
};
// Beats to seconds. The first line's free: held notes longer. The beat comes in with whoever goes on, moves on a little, and broadens for the end.
function clock(song) {
  const n = song.rounds.length, first = song.lines[song.rounds[0][0]].notes, pts = [];
  for (let b = 0; b < 8; b++) { const k = first.filter(x => x[0] >= b * BEAT && x[0] < b * BEAT + BEAT).length; pts.push([b + .5, song.steady ? 1 : k > 1 ? .92 : k ? .84 : .68]); }
  // A long one goes on moving on, less and less; and eases each time the first line's back.
  const long = n > 6, back = k => long && song.rounds[k].at(-1) === 0;
  for (let k = 1; k < n; k++) { const on = !long ? .12 * Math.min(1, (k - 1) / Math.max(1, n - 3)) : .12 * Math.min(1, (k - 1) / 3) + .10 * (k - 1) / (n - 2) - (back(k) ? .07 : 0); pts.push([k * 8 + .5, .94 + on], [k * 8 + 6, .96 + on], [k * 8 + 7.5, .9]); }
  if (!song.steady) { const e = n * 8; while (pts.at(-1)[0] >= e - 4) pts.pop(); pts.push([e - 4, .98], [e - 2, .84], [e - .6, .62]); }
  const pace = b => { let i = pts.findIndex(p => p[0] >= b); if (i < 0) return pts.at(-1)[1]; if (!i) return pts[0][1]; const [a, u] = pts[i - 1], [c, v] = pts[i]; return u + (v - u) * (b - a) / (c - a); }, at = [0], STEP = 1 / 24;
  for (let i = 1; i <= (n * 8 + 6) / STEP; i++) at.push(at[i - 1] + STEP / pace((i - .5) * STEP));
  return b => { const x = b / STEP, i = Math.min(at.length - 2, Math.floor(x)); return at[i] + (at[i + 1] - at[i]) * (x - i); };
}
// {notes: [{who, inst, at, long, midi, v, ...how}], ends, when(beat)}
export function perform(song) {
  const T = clock(song), out = [], n = song.rounds.length;
  song.lines.forEach((l, who) => {
    const r = chance(who + 1), ns = l.notes.map(([a, d, p, marks = ""]) => ({ b: a / BEAT, d: d / BEAT, p, marks, m: midi(l.inst, p, song.scale) })), hi = Math.max(...ns.map(x => x.m)), lo = Math.min(...ns.map(x => x.m));
    song.rounds.forEach((round, k) => {
      if (!round.includes(who)) return; const front = round.at(-1) === who, theirs = song.lines[round.at(-1)].notes, own = front ? null : new Set(theirs.map(x => `${x[0]} ${x[2]}`)), end = k === n - 1 && !song.steady;
      ns.forEach((x, j) => {
        const prev = ns[j - 1], next = ns[j + 1], tied = !!next && next.b - x.b - x.d < .01, joined = !!prev && x.b - prev.b - prev.d < .01 && prev.m !== x.m && !x.marks.includes("!"), late = front ? 0 : .022, at = T(k * 8 + x.b) + late + (r() + r() - 1) * .012, long = T(k * 8 + x.b + x.d) + late - at, held = x.d >= 1, strong = x.marks.includes("!"), bent = x.marks.includes("~");
        let v = .5 + .2 * (x.m - lo) / Math.max(1, hi - lo) + .07 * Math.min(1.5, x.d) + (x.b % 4 === 0 ? .05 : x.b % 1 ? -.04 : 0) - (next ? 0 : .09) - (prev?.m === x.m ? .05 : 0); v *= (front ? 1 : own.has(`${x.b * BEAT} ${x.p}`) ? .58 : .5) /* where the two have the same they're together, and in the other half whoever's new is plainly in front */ * (.94 + .11 * r()); if (strong) v = Math.min(1, v * 1.38 + .05);
        out.push({ who, inst: l.inst, at, long, beat: k * 8 + x.b, note: j, round: k, midi: x.m, v, front, tied, joined: joined ? prev.m - x.m : 0, alive: r(), held, strong, bend: bent ? Math.min(2, midi(l.inst, x.p + 1, song.scale) - x.m) : 0, over: end && !next });
      });
    });
  });
  return { notes: out.sort((a, b) => a.at - b.at), ends: T(n * 8), when: T };
}

/** A song as it's kept, made ready to play: the lines that are there, and who's heard with whom. of: which line of the song each of them is. last: only the last two, with nobody on their own at the start. turn: of a long one, from where the first line last came back. */
const sinceLast = n => { const all = roundsOf(n, true), m = Math.floor((n - 2) / FOUR) * FOUR; return [[0], ...all.slice(all.findIndex(r => r.length === 2 && r[0] === m && r[1] === m + 1))]; };
export function ready({ lines, scale, whole }, { last = false, turn = false } = {}) {
  const of = lines.flatMap((l, i) => (l.gone ? [] : [i])), n = of.length, some = lines.filter(l => !l.gone).map(({ inst, notes }) => ({ inst, notes }));
  return { scale, lines: some, of, rounds: last && n > 1 ? [[n - 1], [n - 2, n - 1]] : turn && whole && n > 5 ? sinceLast(n) : roundsOf(n, !!whole) };
}
