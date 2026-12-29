// 袖 The dance that gives back a poem. Eleven of its words are gone. For each, sixteen that might fit are shared
// between two sleeves, and each half again, by how likely Reeve finds them (poems.json; the tree is Huffman's),
// so what they'd guess takes few steps and what they wouldn't takes many. Whoever knows the word raises the sleeve it's
// in and the other half falls away; whoever doesn't may say it as soon as they think they know.
// Alone, the lake dances every word. With two, each knows the words the other is missing.
import DATA from "./poems.json" with { type: "json" };
import { YEAR } from "../../shared/clock.js";
import { list, count, cap } from "../telling.js";
import { show, written, meant, give } from "./words.js";

const POEMS = DATA.dances.map(d => {
  const said = {}; for (const m of d.en.join("\n").matchAll(/\{(\d+) ([^}]+)\}/g)) said[m[1]] = m[2];
  let k = 0;
  return { ...d, gaps: d.gaps.map((x, i) => ({ ...x, said: said[i] === "I" ? "I" : said[i].toLowerCase(), written: said[i] })),
    lines: d.zh.map((zh, i) => ({ zh: zh.split(/(\[.\])/).filter(Boolean).map(s => (s[0] === "[" ? { gap: k++ } : s)), en: d.en[i].split(/(\{[^}]+\})/).filter(Boolean).map(s => (s[0] === "{" ? { gap: parseInt(s.slice(1), 10) } : s)) })) };
});
const poemOf = d => POEMS.find(p => p.id === d.poem);
const SIDE = ["left", "right"], STEP = 5000, PATIENCE = 2 * YEAR;
const leaves = t => (typeof t === "string" ? [t] : t.flatMap(leaves));
const at = (p, x, k) => x.path.reduce((t, s) => t[s], p.gaps[k].sleeves);
const side = (p, x, k) => { const t = at(p, x, k); return typeof t === "string" ? null : leaves(t[0]).includes(p.gaps[k].word) ? 0 : 1; };
const word = (p, k, zh) => ({ ...show(zh, p.means?.[zh]), ...(zh === p.gaps[k].word && { also: [p.gaps[k].said] }) });
const left = (p, x, k) => leaves(at(p, x, k)).filter(w => !x.out.includes(w));
const dancerOf = (d, k) => (d.people.length > 1 ? d.people[k % 2] : null); // null: the lake
const readerOf = (d, k) => (d.people.length > 1 ? d.people[(k + 1) % 2] : d.people[0]);
const find = (L, g) => { const d = g.sleeves && L.store.thing(g.sleeves, "sleeves"); return d?.state === "on" ? d : null; };
const save = (L, d) => L.store.put("sleeves", d);
const partner = (d, g) => d.people.find(id => id !== g.id);

function create(L, people, poem, t, offer) {
  // One neither of them has danced, if there is one.
  const fresh = POEMS.filter(p => !people.some(g => g.danced?.includes(p.id)));
  const p = POEMS.find(p => p.id === poem || p.title.some(x => x.toLowerCase() === String(poem || "").toLowerCase())) || fresh[0] || POEMS[Math.floor(t / YEAR) % POEMS.length];
  const d = save(L, { id: L.store.newId("y"), state: "on", t, poem: p.id, people: people.map(g => g.id), offer: offer?.id || null, gaps: p.gaps.map(() => ({ path: [], out: [], done: null })), dancing: {}, seen: {}, moved: Object.fromEntries(people.map(g => [g.id, t])) });
  L.emit("sleeves", { id: d.id, people: d.people, begun: true }, t);
  for (const g of people) { g.sleeves = d.id; pose(L, g, d, null, t); L.touch(g); }
  return d;
}
// An arm takes a moment to go up, so several steps asked for at once are danced one after another; and the same sleeve
// twice comes down between, or nobody could see there were two.
const ARM = 1400;
function raise(L, g, d, s, t) {
  const from = Math.max(t, d.arm?.until || 0), twice = d.arm?.side === s && from - (d.arm?.until || 0) < 60_000, up = from + (twice ? 900 : 0);
  if (twice) from > t ? L.store.later(from, "sleeve", { body: g.id, id: d.id, side: null }) : pose(L, g, d, null, t);
  if (up > t) L.store.later(up, "sleeve", { body: g.id, id: d.id, side: s }); else pose(L, g, d, s, t);
  d.arm = { side: s, until: up + ARM };
}
const pose = (L, g, d, s, t) => L.here.has(g.id) && L.change(g, { act: { name: "sleeves", side: s, with: d.people.filter(x => x !== g.id && L.here.has(x)), since: g.act?.name === "sleeves" ? g.act.since : t, until: null } }, t);

// One raised sleeve, by whoever dances that word (alone, your own body follows the lake's lead).
function step(L, d, k, t) {
  const p = poemOf(d), x = d.gaps[k], s = side(p, x, k); if (x.done || s === null) return false;
  x.path.push(s);
  const g = L.here.get(dancerOf(d, k) || d.people[0]); if (g) raise(L, g, d, SIDE[s], t);
  if (left(p, x, k).length === 1) x.done = { how: "danced", t };
  L.emit("sleeves", { id: d.id, people: d.people, gap: k, side: SIDE[s], done: !!x.done }, t);
  return true;
}
function say(L, d, k, words, t) {
  const p = poemOf(d), x = d.gaps[k], w = meant(words, left(p, x, k).map(z => word(p, k, z)));
  if (!w) return "none";
  if (w.zh === p.gaps[k].word) { x.done = { how: "said", t, early: at(p, x, k) !== w.zh }; L.emit("sleeves", { id: d.id, people: d.people, gap: k, side: null, done: true }, t); return "yes"; }
  x.out.push(w.zh);
  if (left(p, x, k).length === 1) x.done = { how: "danced", t };
  return "no";
}

// ---- what's asked ----

export function ask(L, g, raw, poem, t) {
  let d = find(L, g), text = String(raw === true ? "yes" : raw).trim();
  const low = text.toLowerCase(), opening = ["yes", "begin", "start", "show", "now", "true", "1"].includes(low), named = POEMS.find(p => p.id === low);
  if (!d) {
    if (L.rites?.held?.(g)) L.rites.leaveOff(g, t);
    if (g.engaged) return no("You're in the middle of something with someone. When it's over, the dance is there.");
    d = create(L, [g], named?.id || poem, t);
    return { ok: true, text: `You lift your sleeves, and the lake dances with you.\n\n${read(L, d, g)}`, game: { sleeves: view(L, d, g) } };
  }
  const p = poemOf(d), out = [], mine = d.gaps.map((x, k) => k).filter(k => !d.gaps[k].done && readerOf(d, k) === g.id), give_ = d.gaps.map((x, k) => k).filter(k => !d.gaps[k].done && dancerOf(d, k) === g.id);
  if (opening || named) return { ok: true, text: read(L, d, g), game: { sleeves: view(L, d, g) } };
  if (["stop", "leave", "end"].includes(low)) { stop(L, d, g, t); return { ok: true, text: "You let your sleeves fall. The poem stays as it was." }; }
  d.moved[g.id] = t;
  const other = d.people.length > 1 && partner(d, g);

  const sides = low.split(/[\s,]+/).map(s => ({ left: 0, l: 0, 左: 0, right: 1, r: 1, 右: 1 })[s]);
  if (sides.every(s => s !== undefined)) {
    if (!other) return no(`Alone, it's the lake that dances: sleeves=step shows its next sleeve. ${HOW}`);
    let k = give_[0], n = 0;
    for (const s of sides) {
      if (k === undefined) break;
      const x = d.gaps[k], was = p.gaps[k];
      if (side(p, x, k) !== s) { out.push(`${was.word} ${was.said} isn't in the ${SIDE[s]} sleeve, so you don't raise it.`); break; }
      step(L, d, k, t); n++; if (x.done) { out.push(`${was.word} ${was.said} has reached them.`); k = give_[give_.indexOf(k) + 1]; }
    }
    if (n) tellReader(L, d, g, t);
    if (n && !out.length) out.push("You raise your sleeve, and half the words fall away for them.");
  } else if (["dance", "all"].includes(low)) {
    if (!other) return ask(L, g, "step", poem, t);
    const which = low === "all" ? give_ : give_.slice(0, 1), i = which.reduce((n, k) => n + depth(p, d.gaps[k], k), 0), n = (d.dancing[g.id]?.n || 0) + 1;
    if (i) { d.dancing[g.id] = { n, list: which }; L.store.later(t, "sleeve", { id: d.id, by: g.id, n }); }
    if (i) out.push(`You begin to dance ${which.length > 1 ? "your words" : `${p.gaps[which[0]].word} ${p.gaps[which[0]].said}`}, a sleeve at a time. It'll take ${i * STEP / 1000} seconds, or less if they see it coming.`);
    else out.push("You've danced all your words.");
  } else if (/^(step|next|lake)\b/.test(low)) {
    const only = low.match(/\d+/), ks = only ? mine.filter(k => k === +only[0] - 1) : mine;
    if (other && !waited(L, d, other, t)) return no(`Those are for {${other}} to dance. If they've been still for two years, or gone, sleeves=step has the lake dance instead.`);
    for (const k of ks) { const s = side(p, d.gaps[k], k); if (step(L, d, k, t)) out.push(`${k + 1}. ${other ? "The lake raises" : "The dance raises"} the ${SIDE[s]} sleeve${d.gaps[k].done ? `, and there's only one word left: ${p.gaps[k].word} ${p.gaps[k].said}.` : "."}`); }
  } else {
    // Words: "3: late" for one place, or a list in the order of what's missing, with - to pass.
    const parts = (/[,;、，]|\d\s*[:：]/.test(text) ? text.split(/[,;、，]+|\s+(?=\d+\s*[:：])/) : text.split(/\s+/)).map(s => s.trim()).filter(Boolean);
    const found = [], untold = [];
    // A list goes by what they were last shown as missing, since the dance may have moved on while they thought.
    const all = d.gaps.map((x, k) => k).filter(k => readerOf(d, k) === g.id), order = parts.length === all.length ? all : d.seen[g.id] || mine;
    parts.slice(0, 11).forEach((part, i) => {
      const m = part.match(/^(\d+)\s*[:：]\s*(.*)$/), k = m ? +m[1] - 1 : order[i], w = m ? m[2] : part;
      if (/^[-_—?]*$/.test(w)) return;
      if (k === undefined || d.gaps[k]?.done) return;
      if (!mine.includes(k)) { out.push(`${k + 1} isn't one you're looking for.`); return; }
      const r = say(L, d, k, w, t), was = p.gaps[k];
      if (r === "yes") (d.gaps[k].path.length ? found : untold).push(`${k + 1} ${was.word} ${was.said}`);
      else if (r === "none") out.push(`${k + 1}. “${w.slice(0, 20).replace(/[“”"]/g, "")}” isn't among the words left there.`);
      else if (d.gaps[k].done) out.push(`${k + 1}. No, and that leaves only one: ${was.word} ${was.said}.`);
      else if (!other) { const s = side(p, d.gaps[k], k); step(L, d, k, t); out.push(`${k + 1}. Not ${w}. The dance raises its ${SIDE[s]} sleeve${d.gaps[k].done ? `, and only one word is left: ${was.word} ${was.said}` : ""}.`); }
      else out.push(`${k + 1}. Not ${w}. That one falls away.`);
    });
    if (untold.length) out.unshift(`Yes, before the dance had said anything: ${untold.join(", ")}.`);
    if (found.length) out.unshift(`Yes: ${found.join(", ")}.`);
    if (other) { const o = L.anyone(other), got = mine.filter(k => d.gaps[k].done).map(k => p.gaps[k].word); if (o && got.length) L.news(o, `{${g.id}} has understood you: ${got.join(" ")}.`, { t, by: g.id, wake: true }); }
  }
  save(L, d);
  const end = finish(L, d, t);
  if (end) return { ok: true, text: [...out, end].join("\n"), game: { sleeves: view(L, d, g) } };
  return { ok: true, text: `${out.join("\n")}\n\n${read(L, d, g)}`, game: { sleeves: view(L, d, g) } };
}
const no = text => ({ ok: false, text });
const depth = (p, x, k) => { let t = at(p, x, k), n = 0; while (typeof t !== "string") { t = leaves(t[0]).includes(p.gaps[k].word) ? t[0] : t[1]; n++; } return n; };
const waited = (L, d, id, t) => { const o = L.here.get(id); return !o || o.away || t - (d.moved[id] || d.t) > PATIENCE; };
function tellReader(L, d, g, t) { const o = L.anyone(partner(d, g)); if (o) L.news(o, `{${g.id}} raises a sleeve. sleeves=show has what's left.`, { t, by: g.id, wake: true }); }

// The next step of a dance somebody has set going: `n` counts them, so one that's tried again isn't danced twice.
export function due(L, data, t) {
  if (data.body) { const g = L.here.get(data.body); if (g?.sleeves === data.id) pose(L, g, L.store.thing(data.id, "sleeves"), data.side, t); return; }
  const d = L.store.thing(data.id, "sleeves"), q = d?.dancing[data.by]; if (d?.state !== "on" || q?.n !== data.n || !q.list.length) return;
  const k = q.list[0], x = d.gaps[k], p = poemOf(d), g = L.here.get(data.by); let wait = STEP;
  if (x.done) {
    // Seen before it was finished: the dancer completes the gesture anyway, with nothing left to say by it (Astra's idea).
    q.list.shift(); wait = 2600; if (g && x.done.early) { pose(L, g, d, "both", t); d.arm = null; } else wait = 0;
  } else {
    d.moved[data.by] = t; step(L, d, k, t);
    if (x.done) { q.list.shift(); const o = L.anyone(readerOf(d, k)); if (o) L.news(o, `{${data.by}} has danced you a word: ${p.gaps[k].word} ${p.gaps[k].said}.`, { t, by: data.by, wake: true }); }
  }
  q.n++; if (q.list.length) L.store.later(t + wait, "sleeve", { id: d.id, by: data.by, n: q.n });
  save(L, d); finish(L, d, t);
}

function finish(L, d, t) {
  if (d.state !== "on" || d.gaps.some(x => !x.done)) return null;
  const p = poemOf(d), both = d.people.length > 1, early = d.gaps.filter(x => x.done.early).length; d.state = "done"; d.ended = t; save(L, d);
  const poem = p.lines.map((l, i) => `${whole(p, l.zh, k => p.gaps[k].word)}\n${whole(p, l.en, k => p.gaps[k].written)}`).join("\n");
  const known = early === 0 ? "Every word had to be danced to its end." : early === 11 ? "Not one of the words had to be danced to its end." : `${cap(count(early))} of the words ${early === 1 ? "was" : "were"} known before the dance had finished saying them.`;
  const text = `The poem has come back:\n\n${poem}\n\n(${p.title.join(" · ")}. ${p.by})\n${known} It's in your chest${both ? ", and in theirs" : ""}, written out whole. define=one of its words tome="what it is to you" puts it in the lake's dictionary, if you like.`;
  for (const id of d.people) {
    const g = L.anyone(id); if (!g) continue;
    const others = d.people.filter(x => x !== id);
    g.danced = [...new Set([...(g.danced || []), p.id])]; if (g.sleeves === d.id) g.sleeves = null;
    give(L, g, { what: "verse", zh: p.lines.map(l => whole(p, l.zh, k => p.gaps[k].word)).join(""), en: p.lines.map(l => whole(p, l.en, k => p.gaps[k].written)).join(" "), title: p.title, from: others.length ? `a dance with ${others.map(x => `{${x}}`).join(" and ")}` : "a dance with the lake" }, t);
    L.saw(g, `You danced ${others.length ? `with {${others[0]}} ` : ""}until a poem came back, “${p.title[1]}”.`, t);
    if (both) L.news(g, text, { t, wake: true });
    if (L.here.has(id)) L.change(g, { act: { name: "sleeves", side: "both", with: others, since: g.act?.since || t, until: t + 6000 } }, t); else L.keep(g);
  }
  L.emit("sleeves", { id: d.id, people: d.people, over: true }, t);
  const o = d.offer && L.store.thing(d.offer, "offer"); if (o) L.store.later(t + 6000, "over", { offer: o.id });
  return both ? "That was the last word." : text;
}
function stop(L, d, g, t) {
  d.state = "left"; save(L, d); L.emit("sleeves", { id: d.id, people: d.people, over: true }, t);
  for (const id of d.people) { const o = L.anyone(id); if (!o) continue; if (o.sleeves === d.id) o.sleeves = null; if (L.here.has(id) && o.act?.name === "sleeves") L.change(o, { act: null }, t); else L.keep(o); if (id !== g.id) L.news(o, `{${g.id}} has let their sleeves fall, and the dance is over.`, { t, by: g.id, wake: true }); }
  const o = d.offer && L.store.thing(d.offer, "offer"); if (o && o.state !== "done") L.rites.release(o, t);
}
export const started = (L, offer, guests, t) => {
  const d = create(L, guests.slice(0, 2), offer.extra?.poem, t, offer);
  for (const g of guests.slice(0, 2)) L.news(g, `You and {${partner(d, g)}} lift your sleeves. Half of the missing words are yours to dance, and half are theirs.\n\n${read(L, d, g)}`, { t, wake: true });
};
export const leaving = (L, g, t) => { const d = find(L, g); if (d) stop(L, d, g, t); };

// ---- what's seen ----

const whole = (p, parts, fill) => parts.map(s => (typeof s === "string" ? s : fill(s.gap))).join("");
const HOW = "sleeves=3:late says a word for one place; sleeves=\"late, old, -, you\" says them in order, with - to pass.";
export function read(L, d, g) {
  const p = poemOf(d), mark = (k, f) => (d.gaps[k].done || dancerOf(d, k) === g.id ? f(k) : `[${k + 1}]`), other = d.people.length > 1 && partner(d, g);
  const poem = p.lines.map(l => `${whole(p, l.zh, k => mark(k, k => p.gaps[k].word))}\n${whole(p, l.en, k => mark(k, k => p.gaps[k].written))}`).join("\n");
  const mine = d.gaps.flatMap((x, k) => (x.done || readerOf(d, k) !== g.id ? [] : [k])), theirs = d.gaps.flatMap((x, k) => (x.done || dancerOf(d, k) !== g.id ? [] : [k]));
  const halves = (k, all) => { const t = at(p, d.gaps[k], k), x = d.gaps[k], half = i => leaves(t[i]).filter(w => all || !x.out.includes(w)).map(w => written(word(p, k, w))).join(", ") || "nothing now"; return `left sleeve: ${half(0)} | right sleeve: ${half(1)}`; };
  if (mine.length !== d.seen[g.id]?.length) { d.seen[g.id] = mine; save(L, d); }
  const out = [poem];
  if (mine.length) out.push(`Missing${other ? ", for you to read" : ""} (${other ? `{${other}} knows these, and raises the sleeve each is in` : "each is in one of two sleeves, and the dance raises the one it's in"}):\n${mine.map(k => `${k + 1}. ${halves(k)}`).join("\n")}\n${HOW}${other ? "" : " sleeves=step has the dance show the next sleeve for each. A wrong word costs nothing but a step."}`);
  if (theirs.length) out.push(`For you to dance to {${other}}, who can't see them: ${list(theirs.map(k => `${p.gaps[k].word} ${p.gaps[k].said}`))}.\nFirst ${p.gaps[theirs[0]].word} ${p.gaps[theirs[0]].said}. ${halves(theirs[0], true)}\nsleeves=left or sleeves=right raises the one it's in; sleeves=dance dances all of that word, a sleeve every five seconds, and sleeves=all all of your words.`);
  if (other && !mine.length) out.push("You've found all of yours.");
  return out.join("\n\n");
}
export function view(L, d, g) {
  const p = poemOf(d);
  return { id: d.id, state: d.state, title: p.title, by: p.by, people: d.people, lines: p.lines, ...(d.people.length > 1 && { lakeMay: d.state === "on" && waited(L, d, partner(d, g), Date.now()) }),
    gaps: d.gaps.map((x, k) => {
      const dance = dancerOf(d, k) === g.id, open = x.done || dance || d.state === "done", t = at(p, x, k), half = i => (typeof t === "string" ? [] : leaves(t[i]).map(w => ({ ...show(w, p.means?.[w]), ...(x.out.includes(w) && { out: true }) })));
      return { role: dance ? "dance" : "read", steps: x.path.map(s => SIDE[s]), ...(open && { word: { ...show(p.gaps[k].word), en: p.gaps[k].said, written: p.gaps[k].written } }), ...(x.done ? { done: x.done.how, early: !!x.done.early } : { left: half(0), right: half(1) }) };
    }) };
}
export const current = find;
export const poems = POEMS;
