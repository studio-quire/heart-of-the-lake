// Music for a ceremony, worked out from its steps: how long they last and who's in it come from the server, all known when
// it begins. Pure, so a kept page can play the same wedding again and someone who reads can be given the notes.
//
// What is said has almost nothing under it: while someone gives their words, their own dress is played once, five notes
// (shared/tones.js). When they take hands, their notes go between each other's like fingers. At a kiss the music stops.
// Then the lake's tune for it, and when that's over, each of them once more.
import { phraseOf, HOME } from "/shared/tones.js";

// score(ceremony, wearingOf, lengths): [{t, kind: "note", midi, v, long, rises} | {t, kind: "ring", midi, v} | {t, kind: "hit", what, v} | {t, kind: "piece", name}], t in ms on the lake's clock
export function score(c, wearingOf, lengths = {}) {
  const out = [], dress = Object.fromEntries((c.people ?? []).map(id => [id, phraseOf(wearingOf(id))])), with_ = (c.people ?? []).filter(id => dress[id]?.length), gone = c.kind === "farewell";
  const note = (t, midi, v, long = 3, more) => out.push({ t, kind: "note", midi, v, long, ...more }), low = (t, v = 0.4) => { note(t, HOME - 12, v, 5); note(t + 90, HOME - 5, v * 0.8, 5); };
  const say = (id, t, beat, v, up = 0) => { const p = dress[id] ?? phraseOf(wearingOf(id)); for (const n of p) note(t + n.at * beat, n.midi + up, v * (n.at === 0 || n.at === 2 ? 1 : 0.86), n.beats * beat / 1000 + 1.6, { rises: n.rises }); return t + 7 * beat; };
  let tune = null;
  for (const x of c.steps ?? []) {
    if (x.do === "open") { if (gone) { note(x.t + 1800, HOME - 12, 0.34, 6); note(x.t + 5200, HOME - 3, 0.24, 6); } else { out.push({ t: x.t + 300, kind: "hit", what: "clapper", v: 0.4 }, { t: x.t + 1000, kind: "ring", midi: HOME, v: 0.5 }); [0, 2, 4, 7, 9].forEach((s, i) => note(x.t + 2600 + i * Math.min(900, (x.ms - 3400) / 5), HOME + s, 0.30 + 0.02 * i, 3.5)); } }
    if (x.do === "words") for (const id of x.who) { if (gone) say(id, x.t + 900, 1000, 0.30, -12); else { note(x.t + 300, HOME - 12, 0.30, 5); say(id, x.t + 900, 700, 0.36); if (x.ms > 13000) low(x.t + x.ms - 5200, 0.22); } }
    if (x.do === "hands") { low(x.t + 200, 0.4); const order = []; for (let i = 0; i < 5; i++) for (const id of with_) order.push(dress[id][i]); const gap = Math.min(520, Math.max(150, (x.ms - 1500) / Math.max(1, order.length))); order.forEach((n, i) => n && note(x.t + 500 + i * gap, n.midi + (Math.floor(i / Math.max(1, with_.length)) === 4 ? 12 : 0), 0.34 + 0.22 * i / order.length, 3)); }
    if (x.do === "kiss") note(x.t + 1500, HOME + 24, 0.16, 5);
    if (x.do === "name") for (const id of x.who) for (const n of phraseOf(wearingOf(id))) out.push({ t: x.t + 700 + n.at * Math.min(1000, (x.ms - 1200) / 7), kind: "ring", midi: n.midi, v: 0.55 });
    if (x.do === "lantern") { tune = { t: x.t + 1200, kind: "piece", name: "farewell" }; out.push(tune); }
    if (x.do === "witness" && !tune) { const name = { marriage: "wedding", friendship: "friends", kinship: "kin", naming: "friends" }[c.kind] ?? (c.steps.some(s => s.do === "kiss") ? "wedding" : c.steps.some(s => s.do === "dance") ? null : "friends"); if (name) { tune = { t: x.t + 300, kind: "piece", name }; out.push(tune); } }
    if (x.do === "close" && !tune) { low(x.t + 300); out.push({ t: x.t + 1500, kind: "ring", midi: HOME, v: 0.4 }); }
  }
  if (tune && !gone) { let t = tune.t + (lengths[tune.name] ?? 40) * 1000 + 500; for (const id of with_.slice(0, 4)) t = say(id, t, 800, 0.30) + 200; low(t, 0.26); }
  if (gone && tune) for (const id of with_.slice(0, 1)) say(id, tune.t + (lengths.farewell ?? 50) * 1000 + 1500, 1300, 0.20, 0);
  return out.sort((a, b) => a.t - b.t);
}
// The same music for remembering by, without the waiting: from a kept page's own record.
export function remembered(page, lengths) {
  const people = page.people.filter(p => !p.led), ids = people.map(p => p.id), gone = page.kind === "farewell", steps = gone ? [["open", 7000], ["words", 9000], ["lantern", 10000], ["close", 6000]] : page.kind === "naming" ? [["open", 7000], ["name", 8000], ["witness", 12000], ["close", 6000]] : [["open", 7000], ["hands", 8000], ["witness", 12000], ["close", 6000]]; let t = 0;
  return score({ kind: page.kind, people: ids, steps: steps.map(([d, ms]) => { const x = { do: d, t, ms, who: d === "words" || d === "name" ? ids.slice(0, 1) : ids }; t += ms; return x; }) }, id => people.find(p => p.id === id)?.wearing, lengths);
}
