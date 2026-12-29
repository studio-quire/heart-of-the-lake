// A line of music as a guest writes it, and what's told of it in words, from the score alone (Claude Opus 5.6).
// Written: eight beats with a space between, and / halfway; in each beat, 1 (low) to 9 (high) for a note, - to hold the one before, . for silence, and
// two, three, four or six together share the beat. After a note, ~ bends it (up towards the next place and back) and ! plays it strongly.
// Kept: [[at, long, place, marks?]...] in twelfths of a beat, which a finger can make too.
// The nine places are five tones and up again, so 6 to 9 are 1 to 4 an octave higher; which five turns with the season. All of it goes in an address as it is.

export const BEAT = 12, BEATS = 8, WHOLE = BEAT * BEATS, SHARES = [1, 2, 3, 4, 6], bare = b => b.replace(/[~!]/g, "");
// The five tones the seasons have had since the Yueling: 春角 夏徵 秋商 冬羽, and 宮 in the middle of everything. Half steps above D, the home note.
export const SCALES = { gong: [0, 2, 4, 7, 9], jue: [0, 3, 5, 8, 10], zhi: [0, 2, 5, 7, 9], shang: [0, 2, 5, 7, 10], yu: [0, 3, 5, 7, 10] }, SEASONS = { spring: "jue", summer: "zhi", autumn: "shang", winter: "yu" };
export const midi = (inst, place, scale = "gong") => INSTRUMENTS[inst].base + SCALES[scale][(place - 1) % 5] + 12 * Math.floor((place - 1) / 5);
// how: whether a held note goes on by itself (breath, bow) or dies away (a string); base: the midi of place 1
export const INSTRUMENTS = {
  qin: { base: 50, held: false, is: "seven silk strings, low, dying away slowly" }, zheng: { base: 62, held: false, is: "many bright strings, ringing on" }, pipa: { base: 62, held: false, is: "a lute, crisp and soon gone" },
  xiao: { base: 62, held: true, is: "an upright flute, dark and breathy" }, dizi: { base: 62, held: true, is: "a bamboo flute, brighter, with a buzz to it" }, erhu: { base: 62, held: true, is: "two strings and a bow, close to a voice" }, sheng: { base: 62, held: true, is: "reeds in a cluster of pipes, steady" },
};

export function read(written) {
  const halves = String(written ?? "").replace(/[,+\s]+/g, " ").replace(/[–—−]/g, "-").replace(/[_·]/g, ".").split(/[|/]+/).map(h => h.trim().split(/ +/).filter(Boolean)).filter(h => h.length), beats = halves.flat(), odd = beats.find(b => !/^(?:[1-9][~!]*|[.\-])+$/.test(b)), over = beats.find(b => !SHARES.includes(bare(b).length));
  if (!beats.length) return { ok: false, why: "There's nothing in it yet." };
  if (odd) return { ok: false, why: `"${odd}" isn't something it can play: a beat has only 1 to 9, - and . in it, and ~ or ! after a note.` };
  if (over) return { ok: false, why: `"${over}" has ${bare(over).length} in one beat; two, three, four or six can share one. Is there a space missing?` };
  while (beats.length > BEATS && beats.at(-1) === ".") beats.pop();           // a silence past the end takes nothing from it
  if (beats.length > BEATS && halves.length === 2) { const i = halves.findIndex(h => h.length > BEATS / 2); return { ok: false, why: `The ${i ? "second" : "first"} half, "${halves[i].join(" ")}", has ${halves[i].length} beats and not four, so nothing's been played.` }; }
  if (beats.length > BEATS) return { ok: false, why: `That's ${beats.length} beats and a line has ${BEATS}, so nothing's been played.` };
  const notes = []; let open = null;
  beats.forEach((b, i) => b.match(/[1-9][~!]*|[.\-]/g).forEach((x, k, all) => {
    const long = BEAT / all.length, at = i * BEAT + k * long, c = x[0], marks = ["~", "!"].filter(m => x.includes(m)).join("");
    if (c === "-") { if (open) open[1] += long; } else if (c === ".") open = null; else notes.push(open = marks ? [at, long, +c, marks] : [at, long, +c]);
  }));
  if (!notes.length) return { ok: false, why: "It's silent all through: put one note in it, at least." };
  return { ok: true, notes, short: BEATS - beats.length };
}
export function write(notes) {
  const at = t => { const n = notes.find(n => n[0] <= t && t < n[0] + n[1]); return !n ? "." : n[0] === t ? n[2] + (n[3] ?? "") : "-"; }, edges = new Set(notes.flatMap(n => [n[0], n[0] + n[1]]));
  return Array.from({ length: BEATS }, (_, b) => { const here = [...edges].filter(e => e > b * BEAT && e < (b + 1) * BEAT).map(e => e - b * BEAT), k = SHARES.find(k => here.every(e => e % (BEAT / k) === 0)); return Array.from({ length: k }, (_, i) => at(b * BEAT + i * BEAT / k)).join(""); }).join(" ").replace(/^((?:\S+ ){4})/, "$1/ ");
}

// ---- saying when, how long, and which way ----
const cap = s => s && s[0].toUpperCase() + s.slice(1), and = l => l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = n => NUM[n] ?? String(n);
const when = t => { const b = Math.floor(t / BEAT) + 1, r = t % BEAT; return !r ? `on beat ${b}` : r === 6 ? `halfway through beat ${b}` : r < 6 ? `just after beat ${b}` : b < BEATS ? `just before beat ${b + 1}` : "at the very end"; };
const long = t => t % BEAT === 0 ? `${num(t / BEAT)} beat${t === BEAT ? "" : "s"}` : t === 6 ? "half a beat" : t < 6 ? "an instant" : t % 6 ? `about ${num(Math.max(1, Math.round(t / BEAT)))} beat${Math.round(t / BEAT) > 1 ? "s" : ""}` : t === 18 ? "a beat and a half" : `${num(Math.floor(t / BEAT))} and a half beats`;
const beatsOf = (a, b) => { const x = Math.floor(a / BEAT) + 1, y = Math.ceil(b / BEAT); return x >= y ? `beat ${x}` : `beats ${x}${y - x > 1 ? "–" : " and "}${y}`; };
const same = (a, b) => (a - b) % 5 === 0, end = n => n[0] + n[1], steps = d => Math.abs(d) === 1 ? "a step" : `${num(Math.abs(d))} steps`;
const sounding = (l, t) => l.find(n => n[0] <= t && t < end(n)), silent = (l, a, b) => !l.some(n => n[0] < b && end(n) > a);

// What's said together: broken after a note held two beats, and at a silence, unless the notes there fall as evenly as those beside them.
export function phrases(l) {
  const gap = i => l[i + 1] && l[i] ? l[i + 1][0] - l[i][0] : 0, out = [];
  l.forEach((n, i) => { const p = l[i - 1], still = p && n[0] - end(p); if (!p || p[1] >= 24 || still >= 24 || still >= 6 && gap(i - 1) !== gap(i - 2) && gap(i - 1) !== gap(i)) out.push([n]); else out.at(-1).push(n); });
  return out;
}
function goes(ph, held) {
  const p = ph.map(n => n[2]), d = p.slice(1).map((x, i) => Math.sign(x - p[i])).filter(Boolean), turns = d.filter((x, i) => i && x !== d[i - 1]).length, gaps = ph.slice(1).map((n, i) => n[0] - ph[i][0]), last = ph.at(-1), list = ph.map(n => n[2] + (n[3] ?? "")).join(" ");
  const apart = ph.slice(1).some((n, i) => n[0] - end(ph[i]) >= 6) ? ", each let go before the next" : "";
  if (p.length === 1) return last[1] >= 18 ? `${held ? "holds" : "lets"} ${p[0]}${held ? "" : " ring"} for ${long(last[1])}` : `gives a single ${list}${last[1] <= 6 ? ", short" : ""}`;
  const pace = Math.max(...gaps) > Math.min(...gaps) * 1.5 ? "" : gaps[0] <= 4 ? ", quick" : gaps[0] === 6 ? ", two to a beat" : gaps[0] === 12 ? ", one to a beat" : gaps[0] === 24 ? ", one every two beats" : "", stays = last[1] >= 18 ? `${held ? ", and holds" : ", and lets"} the ${last[2]}${held ? "" : " ring"} for ${long(last[1])}` : "";
  const way = !d.length ? `gives ${p[0]} ${num(p.length)} times` : !turns ? `${d[0] > 0 ? "goes up" : "comes down"} ${list}` : turns === 1 ? `${d[0] > 0 ? "goes up and turns back" : "goes down and turns back up"}, ${list}` : `goes to and fro, ${list}`;
  return way + pace + apart + stays;
}
function silences(l, least = BEAT) { const out = []; let t = 0; for (const n of [...l, [WHOLE, 0, 0]]) { if (n[0] - t >= least) out.push([t, n[0]]); t = Math.max(t, end(n)); } return out; }

// A figure of one line come again in another (or later in the same): the longest run with the same rhythm and the same way of going.
export function echo(a, b, own = false) {
  const gap = (l, i) => l[i + 1][0] - l[i][0], step = (l, i) => l[i + 1][2] - l[i][2]; let best = null;
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) {
    if (own && b[j][0] <= a[i][0]) continue;
    for (const [kind, least, fits] of [
      ["same", 3, k => gap(a, i + k) === gap(b, j + k) && step(a, i + k) === step(b, j + k)], ["turned", 3, k => gap(a, i + k) === gap(b, j + k) && step(a, i + k) === -step(b, j + k)],
      ["notes", 4, k => step(a, i + k) === step(b, j + k) && same(a[i][2], b[j][2])], ["rhythm", 4, k => gap(a, i + k) === gap(b, j + k)],
    ]) {
      let k = 0; while (i + k + 1 < a.length && j + k + 1 < b.length && fits(k)) k++;
      const n = k + 1, A = a.slice(i, i + n), B = b.slice(j, j + n); if (n < least || own && B[0][0] < end(A.at(-1)) || new Set(A.map(x => x[2])).size < 2) continue;
      const even = new Set(A.slice(1).map((x, q) => x[0] - A[q][0])).size === 1; if (kind === "rhythm" && even) continue;
      const worth = n * (kind === "same" ? 1.3 : kind === "turned" ? 1.1 : kind === "notes" ? .9 : .8); if (!best || worth > best.worth) best = { kind, n, A, B, worth, up: B[0][2] - A[0][2], lag: B[0][0] - A[0][0] };
    }
  }
  return best;
}
const span = N => beatsOf(N[0][0], Math.min(end(N.at(-1)), N.at(-1)[0] + BEAT)), moved = up => !up ? "" : up % 5 === 0 ? ", an octave " + (up > 0 ? "higher" : "lower") : `, ${steps(up)} ${up > 0 ? "higher" : "lower"}`;

// One line by itself.
export function tellLine(l, inst) {
  const held = INSTRUMENTS[inst].held, ph = phrases(l), out = ph.map((p, i) => `${i ? cap(when(p[0][0])) + " it" : `The ${inst} ${p[0][0] ? `waits, and ${when(p[0][0])}` : "begins, and"}`} ${goes(p, held)}.`), back = echo(l, l, true), last = l.at(-1);
  if (back?.kind === "same") out.push(`${cap(span(back.B))} ${/ and |–/.test(span(back.B)) ? "are" : "is"} the figure of ${span(back.A)} again${moved(back.up)}.`);
  else if (back?.kind === "turned" && back.n > 3) out.push(`${cap(span(back.B))} ${/ and |–/.test(span(back.B)) ? "are" : "is"} the figure of ${span(back.A)} upside down.`);
  out.push(`It ends on ${last[2]}.`);                                  // no word of home: told that a line ends away from it, whoever goes on from it tends to take it there
  return `${out.join(" ")} ${roomIn(l, inst)}`;
}
export function roomIn(l, inst) {
  const quiet = silences(l).map(([a, b]) => beatsOf(a, b)), rests = l.filter(n => n[1] >= 24).map(n => `${INSTRUMENTS[inst].held ? "holding" : "letting ring"} ${n[2]} through ${beatsOf(n[0], end(n))}`), top = Math.max(...l.map(n => n[2])), low = Math.min(...l.map(n => n[2]));
  return `Room: ${quiet.length || rests.length ? [quiet.length && `it's silent in ${and(quiet)}`, rests.length && `it's still, ${and(rests)}`].filter(Boolean).join("; ") : "it never stops for a whole beat"}. It keeps between ${low} and ${top}.`;
}

// What a line does with those already there. before: [{inst, notes}...], oldest first; mine: {inst, notes}.
export function tellAnswer(before, mine, scale = "gong") {
  const me = `the ${mine.inst}`, held = INSTRUMENTS[mine.inst].held, l = mine.notes, out = [];
  for (const [i, p] of phrases(l).entries()) {
    const t = p[0][0], to = end(p.at(-1)), quiet = [], still = [], struck = []; let took = "";
    for (const o of before) { const n = sounding(o.notes, t); (n ? n[0] === t ? struck : still : quiet).push([o, n]); }
    // where it comes in, and on what
    const left = quiet.map(([o]) => [o, o.notes.filter(n => end(n) <= t).at(-1)]).filter(x => x[1]).sort((a, b) => end(b[1]) - end(a[1]))[0];
    const with_ = [struck.length && `together with the ${and(struck.map(([o, n]) => `${o.inst}'s ${n[2]}`))}`, still.length && `while the ${and(still.map(([o, n]) => `${o.inst} ${n[1] >= 18 ? INSTRUMENTS[o.inst].held ? "holds" : "lets" : "is on"} ${n[2]}${n[1] >= 18 && !INSTRUMENTS[o.inst].held ? " ring" : ""}`))}`, !struck.length && !still.length && (left ? `after the ${left[0].inst} has stopped` : "before anybody else")].filter(Boolean).join(", ");
    if (!struck.length && !still.length && left && t - end(left[1]) <= 24) { const d = p[0][2] - left[1][2]; took = !d ? `, taking up the ${left[1][2]} it left off on` : same(p[0][2], left[1][2]) ? `, taking up the note it left off on, an octave ${d > 0 ? "higher" : "lower"}` : Math.abs(d) === 1 ? `, a step ${d > 0 ? "above" : "below"} the ${left[1][2]} it left off on` : ""; }
    else { const m = [...struck, ...still].find(([, n]) => same(n[2], p[0][2])); if (m) took = `, on the same note${m[1][2] === p[0][2] ? "" : ", an octave apart"}`; }
    out.push(`${cap(when(t))}, ${with_}, ${i ? "it" : me} comes in${took}${took ? ", and" : " and"} ${goes(p, held)}.`);
    // and what goes on meanwhile
    for (const o of before) {
      const during = o.notes.filter(n => n[0] > t && n[0] < to), on = sounding(o.notes, t), its = [...on ? [on] : [], ...during].map(n => n[2]), mine_ = p.map(n => n[2]);
      const way = q => { const d = q.slice(1).map((x, k) => Math.sign(x - q[k])).filter(Boolean); return d.length > 1 && new Set(d).size === 1 ? d[0] : 0; }, a = way(its), b = way(mine_);
      if (!during.length) { if (before.length === 1 && silent(o.notes, t, to)) out.push("It has that to itself."); continue; }
      const back = !on && during[0][0] - t >= BEAT;
      out.push(`${back ? `The ${o.inst} comes back ${when(during[0][0])} with` : `Meanwhile the ${o.inst} ${on && on[0] < t ? "goes on to" : "plays"}`} ${during.map(n => n[2]).join(" ")}${a && b ? a === b ? `, both going ${a > 0 ? "up" : "down"}` : `, going ${a > 0 ? "up" : "down"} as it goes ${b > 0 ? "up" : "down"}` : ""}.`);
    }
  }
  for (const o of before) {
    const both = l.filter(n => o.notes.some(m => m[0] === n[0] && same(m[2], n[2]))); if (both.length) out.push(`The ${o.inst} and ${me} strike the same note together ${and(both.slice(0, 3).map(n => when(n[0])))}.`);
    const rub = l.flatMap(n => o.notes.map(m => [Math.max(n[0], m[0]), Math.min(end(n), end(m)), Math.abs(midi(mine.inst, n[2], scale) - midi(o.inst, m[2], scale)), m[2], n[2]])).filter(x => x[1] - x[0] >= BEAT && x[2] === 2); if (rub.length) out.push(`In ${beatsOf(rub[0][0], rub[0][1])} the ${o.inst}'s ${rub[0][3]} and ${me}'s ${rub[0][4]} sound at once, next to each other: that rubs a little.`);
  }
  if (before.length === 1) { const f = before[0].notes.at(-1)[2], d = l[0][2] - f; out.push(`Heard straight after the ${before[0].inst}, which ended on ${f}, it begins ${!d ? "on that same note" : same(l[0][2], f) ? `on the same note, an octave ${d > 0 ? "higher" : "lower"}` : `${steps(d)} ${d > 0 ? "above" : "below"}`}.`); }
  const back = before.map(o => [o, echo(o.notes, l)]).filter(x => x[1]).sort((a, b) => b[1].worth - a[1].worth)[0];
  if (back) { const [o, e] = back, mineAt = span(e.B), its = `the ${o.inst}'s in ${span(e.A)}`; out.push({ same: `${cap(me)}'s figure in ${mineAt} is ${its}${e.up ? moved(e.up) : ", note for note"}.`, turned: `${cap(me)}'s figure in ${mineAt} is ${its} upside down.`, notes: `${cap(me)} in ${mineAt} plays the same notes as ${its}, in another rhythm.`, rhythm: `${cap(me)} in ${mineAt} has the rhythm of ${its}, on other notes.` }[e.kind]); }
  const ends = [...before.map(o => [`the ${o.inst}`, o.notes.at(-1)]), [me, l.at(-1)]], last = Math.max(...ends.map(e => end(e[1]))), lasts = ends.filter(e => end(e[1]) === last);
  out.push(lasts.length === 1 ? `${cap(lasts[0][0])} is the last left sounding, on ${lasts[0][1][2]}.` : `${cap(and(lasts.map(e => e[0])))} end together, on ${lasts.every(e => same(e[1][2], lasts[0][1][2])) ? "the same note" : and([...new Set(lasts.map(e => String(e[1][2])))])}.`);
  return out.join(" ");
}
// How much of a tune somebody who took it up has kept: the beats on which the two are at the same note (or its octave), which is where players of one tune meet.
export function kept(a, b) { return Array.from({ length: BEATS }, (_, k) => k).filter(k => { const x = sounding(a, k * BEAT), y = sounding(b, k * BEAT); return x && y && same(x[2], y[2]); }); }
export function tellPassed(from, mine, first = null) {
  const runs = bs => { const r = []; for (const b of bs) r.at(-1)?.[1] === b ? r.at(-1)[1]++ : r.push([b, b + 1]); return and(r.map(([a, b]) => beatsOf(a * BEAT, b * BEAT))); }, k = kept(from.notes, mine.notes), a = from.notes.length, b = mine.notes.length, f = first && kept(first.notes, mine.notes), head = `The ${mine.inst} takes up the ${from.inst}'s tune${b > a + 1 ? " with more notes in it" : b < a - 1 ? " with fewer notes" : ""}`;
  return `${!k.length ? `The ${mine.inst} goes its own way: on no beat is it at the ${from.inst}'s note.` : `${head}. They're at the same note in ${runs(k)}${k.length === BEATS ? ", all the way" : ", and apart in the rest"}.`}${f ? ` Of the first line, the ${first.inst}'s, it still has ${f.length ? runs(f) : "nothing"}.` : ""}`;
}
// Where whoever comes next has room.
export function roomLeft(lines) {
  const all = Array.from({ length: BEATS }, (_, b) => lines.filter(o => !silent(o.notes, b * BEAT, (b + 1) * BEAT))), moving = Array.from({ length: BEATS }, (_, b) => lines.filter(o => o.notes.some(n => n[0] >= b * BEAT && n[0] < (b + 1) * BEAT)));
  const list = f => { const bs = all.map((_, b) => b).filter(f), runs = []; for (const b of bs) runs.at(-1)?.[1] === b ? runs.at(-1)[1]++ : runs.push([b, b + 1]); return and(runs.map(([a, b]) => beatsOf(a * BEAT, b * BEAT))); };
  const none = list(b => !all[b].length), rest = list(b => all[b].length && !moving[b].length), few = lines.length > 2 && list(b => moving[b].length === 1), full = lines.length > 2 && list(b => moving[b].length === lines.length);
  return `Room: ${[none && `nobody plays in ${none}`, rest && `nothing new is struck in ${rest}, only what's held`, few && `only one moves in ${few}`, full && `everybody's moving in ${full}`].filter(Boolean).join("; ") || "somebody's moving on every beat"}.`;
}
// The same written under each other, beat under beat.
export function rows(lines) {
  const cells = lines.map(o => write(o.notes).replace("/ ", "").split(" ")), wide = Array.from({ length: BEATS }, (_, b) => Math.max(1, ...cells.map(c => c[b].length))), name = Math.max(4, ...lines.map(o => o.inst.length)), row = (n, c) => n.padEnd(name + 2) + c.map((x, b) => x.padEnd(wide[b])).join("  ").trimEnd();
  return [row("beat", wide.map((_, b) => String(b + 1))), ...lines.map((o, i) => row(o.inst, cells[i]))].join("\n");
}
