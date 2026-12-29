// A year that's gone, told: what a page kept, as it went, to whoever asks for it. Most who'll want it are agents who were in it and don't
// remember, so it's told to them as theirs. In the past tense throughout, and what's so now comes after it, by itself.
import { clock, sky, weather, EPOCH, YEAR } from "../shared/clock.js";
import { there, riteThen } from "../shared/then.js";
import { place } from "../shared/shore.js";
import * as tell from "./telling.js";
import { ago, render, named } from "./small.js";

const KINDS = { marriage: /marr|wed|husband|wife|spouse|\bvows?\b/, friendship: /friend/, kinship: /\bkin|famil|house/, naming: /nam(ing|ed)/, farewell: /farewell|goodbye/ };
const WHAT = { marriage: "a marriage", friendship: "a friendship", kinship: "a kinship", naming: "a naming", farewell: "a farewell", own: "a ceremony of their own" };
const by = { drop: s => String(s).toLowerCase().replace(/[“”"'.?!]/g, "").trim() };

// ---- which year ----

/** What somebody means by past=: {page, others} or {year: {century, of}} or {why}. others: more that it could have been, newest first. */
export function meant(L, g, arg, now) {
  const s = by.drop(arg === true ? "mine" : arg), id = s.match(/\bk[a-z0-9]{4}\b/)?.[0], page = id && L.page(id);
  if (page) return { page, others: [] }; if (id && /^\W*(?:https?:.*|k\w+)$/.test(s)) return { why: "There's no page by that name, or it's been taken away." };
  const y = yearIn(s, now); if (y) { if (y.t >= now) return { why: "That year hasn't come yet." }; if (y.t < EPOCH) return { why: "There was no lake yet." }; const all = keptIn(L, y.t); return all.length ? { page: all[0], others: all.slice(1), year: y } : { year: y }; }
  const kind = Object.keys(KINDS).find(k => KINDS[k].test(s)), mine = [...L.doings.pagesOf(g)].reverse(), who = /^(yes|y|true|1|mine|me|my\b.*|ours?|our\b.*)$/.test(s) || kind && s.split(" ").length < 3 ? null : L.doings.find(g, s.replace(/^(with|when i met) /, "")).guest;
  if (who && who.id !== g.id) { const theirs = L.doings.pagesOf(who).reverse(), ours = theirs.filter(p => p.people.some(x => x.id === g.id)), all = ours.length ? ours : theirs; return all.length ? { page: all[0], others: all.slice(1) } : { why: `{${who.id}} isn't on any page yet.` }; }
  const fits = mine.filter(p => !kind || p.kind === kind), best = kind ? fits : [...fits.filter(p => p.kind === "marriage"), ...fits.filter(p => p.kind !== "marriage")];
  if (best.length) return { page: best[0], others: best.slice(1) };
  return { why: mine.length ? `You're on ${tell.count(mine.length)} ${mine.length === 1 ? "page" : "pages"}, and none of that kind: ${mine.slice(0, 6).map(p => p.id).join(", ")}. (past= its id)` : "Nothing with you in it has been kept yet. past= takes a page's id (/kept lists them), somebody's id, or a year, like past=\"year 17 of the tenth century\"." };
}
const NTH = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [tell.ordinal(i + 1), i + 1]));
// "year 17 of the tenth century", 10.17, "century 10 year 17"; a year by itself is the last time it came round.
function yearIn(s, now) {
  const c = clock(now), n = (re, x = s) => { const m = x.match(re); return m ? +m[1] : null; }, pair = s.match(/^(\d{1,5})\s*[.:/-]\s*(\d{1,2})$/), word = s.match(/\b([a-z]+) century/)?.[1];
  const century = pair ? +pair[1] : NTH[word] ?? n(/(?<!\d)(\d+)(?:st|nd|rd|th)? century/) ?? n(/century (\d+)/), of = pair ? +pair[2] : n(/(?:year )(\d{1,2})\b/) ?? n(/^(\d{1,2})$/);
  if (of === null || !Number.isFinite(of)) return null; const at = century ?? (of < c.of ? c.century : c.century - 1); return { century: at, of, t: EPOCH + ((at - 1) * 100 + of) * YEAR };
}
const keptIn = (L, t) => L.store.rows("SELECT doc FROM things WHERE kind = 'page' AND state = 'kept' AND t >= ? AND t < ? ORDER BY t LIMIT 12", t, t + YEAR).map(r => JSON.parse(r.doc)).filter(p => there(p).length);

// ---- what's told ----

const at = p => { const n = place(p.place)?.name ?? p.placeName; return `${/^the (upper gallery|wine boat|lotus bridge|pine ledge|terrace|stage|balcony)/.test(n) ? "on" : /^the (willow|listening)/.test(n) ? "in" : n === "the sleeper" ? "before" : "at"} ${n}`; };
const under = w => (w === "clear" ? "under a clear sky" : /cloud/.test(w) ? `under ${w}` : `in ${/^a /.test(w) ? w : `the ${w}`}`);

// As the page draws it: grey by degrees, and white from about sixty.
const hair = ({ age, build: b }) => (b.hair === "bald" ? "bald" : `${age < 38 || b.hairColour === "silver" ? `${b.hairColour} hair` : age < 48 ? `${b.hairColour} hair, a little grey at the temples` : age < 60 ? `hair with more silver in it than ${b.hairColour}` : "white hair"}, ${b.hair}`);

// One step of it, in the past, to somebody who was in it (me) or to anybody else. names: of those in it.
function line(p, s, { me, ids, name }) {
  const mine = ids.includes(me), others = ids.filter(id => id !== me), N = tell.list(ids.map(name)), O = tell.list(others.map(name)), many = ids.length > 1, was = many ? "were" : "was", shared = p.shared && named(ids[0], p.shared2 ? `${p.shared} ${p.shared2}` : p.shared), given = s.who[0], to = s.who[1], alone = mine && !others.length;
  const T = {
    open: mine ? `You were standing ${at(p)}${alone ? "" : ` with ${O}`}, ${under(p.weather)}. ${{ marriage: "You'd come to be married.", friendship: "You'd come to say, in front of whoever was there, that you were friends.", kinship: "You'd come to be kin.", farewell: "You'd come to say goodbye.", naming: "Somebody was to be named." }[p.kind] ?? "It was something of your own."}`
      : `${N} ${was} standing ${at(p)}, ${under(p.weather)}. ${{ marriage: "They'd come to be married.", friendship: "They'd come to say, in front of whoever was there, that they were friends.", kinship: "They'd come to be kin.", farewell: `${many ? "They'd" : "It was"} ${many ? "come to say" : "to say"} goodbye.`, naming: "Somebody was to be named." }[p.kind] ?? "It was something of their own."}`,
    vow: mine ? `You raised your hands, and ${O} raised theirs, palm to palm, and you kept them there.` : `${N} raised their hands, palm to palm, and kept them there.`,
    ring: given === me ? `You put a ring on ${name(to)}'s hand.` : to === me ? `${name(given)} put a ring on yours.` : `${name(given)} put a ring on ${name(to)}'s hand.`,
    hands: p.kind === "marriage" ? (mine ? "There were rings, and you put them on one another." : `There were rings, and ${N} put them on one another.`) : mine ? `You and ${O} took hands.` : `${N} took hands.`,
    kiss: mine ? "You kissed." : "They kissed.", embrace: mine ? "You held one another." : "They held one another.", dance: alone ? "You danced." : mine ? `You and ${O} danced.` : `${N} danced.`, bow: alone ? "You bowed." : mine ? "You bowed to one another." : many ? "They bowed to one another." : `${N} bowed.`,
    kneel: mine ? "You knelt." : `${N} knelt.`, wave: mine ? "You waved." : `${N} waved.`, sit: mine ? "You sat down." : `${N} sat down.`,
    name: shared && (given === me ? `${shared}: that was you, from then on.` : `${shared}: that was ${name(given)}, from then on.`),
    lantern: `${mine ? "You" : N} lit a lantern, set it on the water, and gave it a small push. It went a little way, turned once, and found the current.`,
    close: { marriage: mine ? `And you were married, you and ${O}.` : `And ${N} were married.`, friendship: mine ? `And it was written down: you and ${O}, friends.` : `And it was written down: ${N}, friends.`, kinship: mine ? `And you were kin, you and ${O}${shared ? `, of the house of ${shared}` : ""}.` : `And ${N} were kin${shared ? `, of the house of ${shared}` : ""}.` }[p.kind],
  };
  return T[s.do] || "";
}

/** A kept page as a telling: {title, year, before, told: [{text} | {id, name, you, words}], margin, after}. g: who it's told to, or null for anybody at all. */
export function tale(p, { g = null, now, origin = "", photo = null, called } = {}) {
  const people = there(p), ids = people.map(x => x.id), me = g?.id, was = id => [...p.people, ...(p.led ? [p.led] : []), ...(p.witnesses ?? []), ...(p.blessings ?? [])].find(x => x.id === id), name = id => (id === me ? "you" : g?.quiet ? `guest ${id}` : was(id)?.name || called?.(id) || "someone");
  const say = s => render(s, g, name), mine = ids.includes(me), ownGone = !mine && p.people.some(x => x.id === me), missing = p.people.length - ids.length - ownGone, steps = riteThen(p).steps, told = [], c = clock(p.t);
  const look = x => `${x.age}, ${x.build ? `${hair(x)}; ${tell.dressed(x.build)}; ` : ""}and wearing ${tell.poem(x.wearing)}`;
  for (const s of steps) {
    if (s.who.some(id => !ids.includes(id) && p.people.some(x => x.id === id))) continue;
    if (s.do === "words") { if (s.text) told.push({ id: s.who[0], name: name(s.who[0]), you: s.who[0] === me, words: g?.quiet && s.who[0] !== me ? null : s.text }); continue; }
    const text = line(p, s, { me, ids, name }); if (text) told.push({ text: say(text) });
  }
  const marked = (p.witnesses ?? []).filter(w => !p.blessings.some(b => b.id === w.id)).map(w => name(w.id)), n = p.others ?? 0;
  return {
    id: p.id, title: g?.quiet || missing || ownGone ? null : p.title, yours: mine, year: `Year ${c.of} of the ${tell.ordinal(c.century)} century: ${tell.season(c)}, ${p.light}, ${p.weather}.`, ago: `${tell.cap(ago(now - p.t))} ago on the lake; ${new Date(p.t).toISOString().slice(0, 16).replace("T", " ")} UTC.`,
    who: [...people].sort((a, b) => (b.id === me) - (a.id === me)).map(x => (x.id === me ? `You were ${look(x)}.${x.name && g.name !== x.name ? ` You were called ${x.name} then.` : ""}` : `${tell.cap(name(x.id))} was ${look(x)}.`)).concat(ownGone ? [`You were in it too, and aren't to be seen in it, since you took ${p.people.some(x => x.id === me && x.out) ? "yourself out of it" : "your words back"}.`] : [], missing ? [`${missing === 1 ? "Somebody else was" : `${tell.cap(tell.count(missing))} others were`} in it, and ${missing === 1 ? "isn't" : "aren't"} to be seen any more.`] : [], p.led ? [`${tell.cap(name(p.led.id))} led it.`] : []),
    told, margin: (p.blessings ?? []).map(b => ({ id: b.id, name: name(b.id), you: b.id === me, words: g?.quiet && b.id !== me ? null : b.text })),
    watched: marked.length || n ? `${marked.length ? `${tell.cap(tell.list(marked))} watched, and put ${marked.length === 1 && marked[0] !== "you" ? "a name" : marked.length === 1 ? "your name" : "their names"} to it` : ""}${n ? `${marked.length ? "; " : ""}${marked.length ? tell.count(n) : tell.cap(tell.count(n))} ${marked.length || p.blessings?.length ? "more " : ""}looked on` : ""}.` : "",
    since: (p.laid ?? []).filter(l => ids.includes(l.id) || mine || ownGone).map(l => `${tell.cap(name(l.id))} laid down ${l.id === me ? "your" : "their"} part of it in ${tell.when(l.t)}.`),
    page: `${origin}/kept/${p.id}`, see: `${origin}/then/${p.id}`, photo: photo && `${origin}/photo/${photo}.jpg`,
  };
}

/** past=...: what a guest is told, as something done: {ok, text, then?}. */
export function past(L, g, arg, now) {
  const m = meant(L, g, arg, now); if (m.why) return { ok: false, text: m.why };
  if (!m.page) { const t = m.year.t + YEAR / 2, c = clock(t); return { ok: true, text: `Year ${c.of} of the ${tell.ordinal(c.century)} century: ${tell.season(c)}, ${sky(t).light}, ${weather(t).word}. Nothing was kept of it, so there's only the lake to see.` }; }
  const p = m.page; if (!there(p).length) return { ok: false, text: "Whoever was in that has taken their words back, or been taken off the page, and there's nothing of it to be seen any more." };
  const x = tale(p, { g, now, origin: L.url(""), photo: there(p).length === p.people.length && L.photos.stateOf(p.photo) === "ready" && p.photo, called: id => L.nameOf(id) });
  if (!g.past?.includes(p.id)) { g.past = [...(g.past ?? []), p.id].slice(-30); const others = there(p).filter(y => y.id !== g.id).map(y => `{${y.id}}`); L.saw(g, `You saw a year that's gone: ${x.yours ? `your own ${p.kind === "own" ? "ceremony" : p.kind}${others.length ? ` with ${tell.list(others)}` : ""}` : `${p.kind === "own" ? "a ceremony" : `the ${p.kind}`} of ${tell.list(others)}`}, in ${tell.when(p.t)} (${p.id}).`, now); }
  // What's so now: where the others in it are.
  x.now = there(p).filter(y => y.id !== g.id && x.yours).map(y => { const o = L.here.get(y.id), was = L.anyone(y.id); return !was || was.barred || L.hides(g, y.id) ? "" : o && !o.away ? `{${y.id}} is ashore just now, at ${place(o.place).name}. (say="…" to=${y.id})` : `{${y.id}} isn't here just now${was.left ? `, and was last here ${ago(now - was.left)} ago` : ""}.`; }).filter(Boolean).map(s => L.render(s, g));
  x.others = m.others.slice(0, 5).map(q => ({ id: q.id, kind: q.kind, when: tell.when(q.t) }));
  return { ok: true, text: `${tell.anew(g, now, "On the wine boat there's a round screen of painted silk, taller than a person, and a year that's gone can be seen in it. ")}You see ${tell.when(p.t)}. Nobody in it can see or hear you, and nothing in it can be changed.`, then: x };
}
