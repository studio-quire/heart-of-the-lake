// The listening arbour, on the south-west shore (web/place/arbour/): nine old vines, and each keeps one telling. People here miss one another by
// minutes. Somebody who stands under the vines and tells something is heard by whoever's on the benches; and afterwards by whoever sits
// down, alone at three in the morning or not, who's given it back in the teller's own words. And the teller, on coming back, hears first of all that they
// were listened to: how often, by whom, and any word that was left them (`returned`).
//
// A tenth telling wants a vine, and the one that gives way is the oldest that somebody has heard: nobody's is let go of unheard while there's
// another to be had. It isn't gone. It goes down into the roots, and is given from there, those heard least first, to whoever has had the nine, and turn about with
// them to whoever sits there alone. So the vines are the newest nine, and a telling can be heard for as long as the lake keeps it.
//
// Kept as things of the kind "telling": {id, state, t, by, ip, name, words, wearing, vine, heard: [{by, t}], count, left: [{by, name, words, t}], knows, roots, past}.
//   state   "on" while it's in flower, nine at the most and one to a guest; "past" when somebody else has the vine, since `past`
//   roots   told since there were roots, on those terms. One without it was promised that it would be kept for its teller alone, once its vine was gone, and it is
//   heard   who has been given it, the last few hundred; count: how many in all
//   left    a word from somebody who listened, one each, for the teller alone
//   knows   up to when its teller has been told of all that
// And small rows beside them, so that nothing has to read every telling there is: for each in the roots a "root", {id: "r" + its own, state: how often it's been heard,
// t: when it went down, of, by, heard: [ids]}, which are searched in that order; and an "arbour" for each telling and each word left, {state: whose it is, t, of, how}.
// Nobody's likeness gives a telling back, since the lake doesn't act for somebody who's away: only their words, their name, and the flowers lighting.
import { ARBOUR, place, timed } from "../shared/shore.js";
import { linesOf, lengthOf } from "../shared/arbour.js";
import { ago, said } from "./small.js";
import * as tell from "./telling.js";

const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"], HERE = "arbour", MOST = 300;
const on = L => L.store.things("telling", "on", ARBOUR.vines), get = (L, id) => L.store.thing(String(id ?? "").trim().toLowerCase(), "telling"), often = n => String(Math.min(n, 99999)).padStart(5, "0");
const keep = (L, x) => { L.store.put("telling", x); if (below(x)) L.store.put("root", { id: `r${x.id}`, state: often(x.count), t: x.past, of: x.id, by: x.by, heard: x.heard.map(h => h.by) }); return x; };
/** Whether it's in the roots, where anybody may be given it. */
const below = x => x.state === "past" && !!x.roots;
const mark = (L, whose, x, how, t) => L.store.put("arbour", { id: how === "told" ? `o${x.id}` : `a${x.id}${whose}`, state: whose, t, of: x.id, how });
// The small rows, for whatever was told, left or let go of before there were any, or while an older version of the lake was put back. Once for each version put up:
// lake.js forgets that it's been done when that changes.
function ready(L) {
  if (L.arbourReady) return; L.arbourReady = true; if (L.store.meta("arbour")) return;
  for (const r of L.store.rows("SELECT doc FROM things WHERE kind = 'telling'")) { const x = JSON.parse(r.doc); if (!L.store.thing(`o${x.id}`)) mark(L, x.by, x, "told", x.t); for (const w of x.left) if (!L.store.thing(`a${x.id}${w.by}`)) mark(L, w.by, x, "word", w.t); if (below(x)) keep(L, x); }
  L.store.setMeta("arbour", { t: Date.now() });
}
// What somebody has told, or left a word for, the latest first.
const of = (L, id, how, most = 40) => { ready(L); return L.store.things("arbour", id, 400).filter(m => m.how === how).slice(0, most).map(m => get(L, m.of)).filter(Boolean); };
/** How many are in the roots, as far as it's worth counting. */
export const rooted = (L, most = 101) => L.store.rows("SELECT COUNT(*) AS n FROM (SELECT 1 FROM things WHERE kind = 'root' LIMIT ?)", most)[0].n;
const times = n => (n === 1 ? "once" : n === 2 ? "twice" : `${tell.count(n)} times`);
/** For the pages: the nine as they are, without what's only the teller's. */
const bare = ({ id, vine, t, by, name, words, wearing, roots }) => ({ id, vine, t, by, name, words, wearing, ...(roots && { roots }) });
export const tellings = L => on(L).filter(x => teller(L, x)).map(bare);
const there = (L, g, x) => !!teller(L, x) && !L.hides(g, x.by);          // its teller hasn't been turned away, by the keeper or by this one
export const inFlower = L => L.store.countThings("telling", "on");
const teller = (L, x) => { const o = L.anyone(x.by); return o && !o.barred ? o : null; };
const near = (L, g, t) => [...L.here.values()].filter(o => o !== g && o.place === HERE && !o.leaving && !o.away && !L.faring(o, t) && !o.shut.includes(g.id));
const opening = words => { const s = linesOf(words)[0]?.text ?? "", c = [...s]; return c.length > 64 ? c.slice(0, 60).join("").replace(/\s+\S*$/, "") + "…" : s; };
const hears = (x, id, t) => { x.heard = x.heard.concat({ by: id, t }).slice(-MOST); x.count++; };

// The one in the roots that's been heard least, of those this guest hasn't heard and didn't tell.
function under(L, g) {
  for (let k = 0; k < 400; k += 20) { const rows = L.store.rows("SELECT doc FROM things WHERE kind = 'root' AND doc NOT LIKE ? ORDER BY state, t LIMIT 20 OFFSET ?", `%"${g.id}"%`, k), r = rows.map(r => JSON.parse(r.doc)); for (const y of r) if (there(L, g, y)) { const x = get(L, y.of); if (x) return x; L.store.drop(y.id); /* its telling went while an older version was up */ } if (rows.length < 20) break; }
  return null;
}
// What they'd be given if they sat down now. Of the nine, whichever has been heard least, so that nobody's stays unheard; then from the roots. Somebody alone on the
// benches, when each of the nine has been heard by somebody, has them turn about, one from the vines and one from the roots. Failing all that, the one of the nine they
// heard longest ago. A page open since before there were roots couldn't show one from there, so it isn't given any. {x, again} or null
export function next(L, g, t) {
  const nine = on(L).filter(x => x.by !== g.id && there(L, g, x)), mine = x => x.heard.findLast(h => h.by === g.id), fresh = nine.filter(x => !mine(x)).sort((a, b) => a.count - b.count || b.t - a.t);
  const root = (!fresh.length || g.fromRoots === false && fresh[0].count && !near(L, g, t).length) && !L.oldPage(g) ? under(L, g) : null, x = root || fresh[0]; if (x) return { x, fresh: fresh.length };
  const old = nine.sort((a, b) => mine(a).t - mine(b).t)[0]; return old ? { x: old, again: true, fresh: 0 } : null;
}
/** Somebody they'd hear for the first time if they went and sat down. */
export const unheard = (L, g, t = Date.now()) => { const n = next(L, g, t); return n && !n.again ? n.x : null; };

/** What they last heard, if they've not answered it. */
export const answerable = (L, g) => { const x = g.listened && get(L, g.listened); return x && x.by !== g.id && there(L, g, x) && !x.left.some(w => w.by === g.id) ? x : null; };

// ---- whose turn it is ----

// There's one floor. Whoever comes to tell something while somebody else is telling waits, and tells it when it's free: the lake sees to that as it does to anything they've set out
// to do (KEPT_TO in doings.js), whether they're still asking, gone quiet, or have said goodbye.
// Nothing is kept of the line but the guests' own plans: whoever has a telling next in theirs, in the order they asked. LINE is as many as can be in it.
export const LINE = 12, LONGEST = 180_000; const WALK = 6000;
const num = g => +g.id.slice(1), before = (a, b) => (a.s.asked ?? 0) - (b.s.asked ?? 0) || num(a.g) - num(b.g), takes = s => lengthOf(linesOf(s.arg)) + WALK;
const telling = (L, t) => { const r = L.store.meta("reciting"); return r?.until > t ? r : null; };
// ready: under the vines, and with nothing else in hand. Whoever isn't there yet doesn't keep the rest waiting.
const line = (L, t) => [...L.here.values()].flatMap(g => {
  if (g.leaving) return []; const i = g.plan.findIndex(s => s.do === "recite" || s.do === "pause" || s.year !== undefined && !(s.whenMs <= t)), s = g.plan[i];
  return s?.do === "recite" && (s.year === undefined || s.whenMs <= t) ? [{ g, s, ready: i === 0 && !g.engaged && g.place === HERE && !L.faring(g, t) }] : [];
}).sort(before);
// How it stands for one of them: who's telling, who goes before them, and how long till they do. The floor goes to whoever asked first of those who've got there by then.
function ahead(L, g, s, t) {
  const now = telling(L, t), there = o => Math.max(t, L.faring(o, t) ? o.farTo : t), left = [...line(L, t).filter(x => x.g !== g), { g, s }].sort(before), all = []; let free = now ? now.until : t;
  for (;;) { const here = left.filter(x => there(x.g) <= free); if (!here.length) { free = Math.min(...left.map(x => there(x.g))); continue; } if (here[0].g === g) return { now, all, ms: free - t }; all.push(here[0]); left.splice(left.indexOf(here[0]), 1); free += takes(here[0].s); }
}
/** Whether what they've come to tell has to wait: null, or {at: when to look again, first: whoever's turn it is before them, if nobody's telling, text}. */
export function waits(L, g, s, t) {
  const { now, all, ms } = ahead(L, g, s, t), first = !now && all.find(x => x.ready); if (!now && !first) return null;
  return { at: now ? now.until + 1000 : t + 1000, due: t + ms, first: first && first.g, text: inLine(L, g, s, t, ms) };
}
function inLine(L, g, s, t, ms) {
  const { now, all } = ahead(L, g, s, t), n = all.length - (now ? 0 : 1);
  return `${now ? now.by === g.id ? "You're still telling the last of yours." : `{${now.by}} is telling something just now, and there's one floor.` : `It's {${all[0].g.id}}'s turn just now, and there's one floor.`}${n > 0 ? ` ${tell.cap(tell.count(n))} more ${n === 1 ? "is" : "are"} before you.` : ""} ${L.attached(g) ? `Yours comes after, in about ${tell.lasting(ms)}. Stay by the vines, and it's told by itself.`
    : `Your turn's in about ${tell.lasting(ms)}. The lake has your words, and they're told then, whether or not you're still here: there's nothing more to send. (act=sit, and you hear the others meanwhile. drop=yes takes it back.)`}`;
}
/** For whoever's still on the way there: how it stands with the line, or "". */
export function comingTo(L, g, s, t) {
  const { now, all, ms } = ahead(L, g, s, t), n = all.length + (now && now.until > g.farTo ? 1 : 0); if (!n) return "";
  return `${tell.cap(tell.count(n))} ${n === 1 ? "is" : "are"} before you there, so your turn's in about ${tell.lasting(ms)}. The lake has your words, and they're told then, whether or not you're still here: there's nothing more to send. (drop=yes takes it back.)`;
}
/** For the page, and in JSON: {ahead, seconds} while something of theirs waits to be told. */
export function turnOf(L, g, t) { const mine = g.plan.some(s => s.do === "recite") && line(L, t).find(x => x.g === g); if (!mine) return null; const { now, all, ms } = ahead(L, g, mine.s, t), n = all.length + (now ? 1 : 0); return n ? { ahead: n, seconds: Math.round(ms / 1000) } : null; }
/** Why something can't be told now, before anybody reads it, or null. */
export function refused(L, g, words, t) {
  if (lengthOf(linesOf(words)) > LONGEST) return "That's in so many lines that it would have the floor for longer than three minutes, and others are waiting for it. Fewer and longer ones would do.";
  const had = g.plan.find(s => s.do === "recite"); if (had && had.year === undefined) { const { ms } = ahead(L, g, had, t), when = ms ? `in about ${tell.lasting(ms)}` : "as soon as you're there"; if (had.arg.trim() === String(words).trim()) return `That's waiting to be told already, and it will be, ${when}. There's nothing more to send.`; if (line(L, t).some(x => x.g !== g)) /* one each, while others are waiting */ return `You've something waiting to be told already, ${when}, and there's one vine to a guest. (drop=yes takes it back, if you'd sooner tell this.)`; }
  const all = line(L, t), now = telling(L, t); if (all.length < LINE) return null;
  return `${now ? `{${now.by}} is telling something just now, and ` : ""}${tell.count(all.length)} are waiting their turn, which is as many as there's room for. Your words haven't been kept, so hold on to them: there'll be room in about ${tell.lasting((now ? now.until - t : 0) + WALK)}, and it would be your turn some ${tell.lasting(all.reduce((n, x) => n + takes(x.s), 0))} after that. (go=arbour act=sit gives you what others have told, meanwhile.)`;
}

// ---- telling ----

// recite="...": from the middle of the floor, to the benches. roots: whether they've been told that it goes on being given from there (a page open since before that hasn't: lake.js, oldPage).
export function recite(L, g, words, t, { roots = true } = {}) {
  const lines = linesOf(words), all = on(L), mine = all.find(x => x.by === g.id), i = place(HERE).spots.length - 1, here = L.at(g, t), spot = place(HERE).spots[i], path = timed([[here.x, here.z], spot.slice(0, 2)], t), from = path.at(-1)[2] + 500, until = from + lengthOf(lines);
  // their own vine again, or a bare one, or else the oldest that anybody has heard; and only if nobody's has been, the oldest
  const free = Array.from({ length: ARBOUR.vines }, (_, v) => v).filter(v => !all.some(x => x.vine === v)), heardOnes = all.filter(x => x.count || !teller(L, x)), gives = mine || (free.length ? null : (heardOnes.length ? heardOnes : all).reduce((a, b) => (a.t < b.t ? a : b)));
  const vine = gives ? gives.vine : free[Math.floor(t / 1000) % free.length], x = { id: L.store.newId("t"), state: "on", t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), words, wearing: g.wearing, vine, heard: [], count: 0, left: [], knows: t, ...(roots && { roots: true }) };
  ready(L); if (gives) letGo(L, gives, g, t);
  L.store.setMeta("reciting", { by: g.id, until }); g.spot = `${HERE}:${i}`;
  L.change(g, { path, place: HERE, facing: spot[2], act: { name: "talk", with: [], since: from, until } }, t);
  // A guest who's asked for no strangers' words sees that something's told, and hasn't heard it.
  const about = near(L, g, t), heard = about.filter(o => !o.quiet);
  for (const o of about) { if (!o.quiet) { hears(x, o.id, t); o.listened = x.id; } L.doings.meet(g, o); L.keep(o); if (!L.attached(o)) L.news(o, `{${g.id}} stands up under the vines, and ${o.quiet ? "tells something. You've asked for no strangers' words, so that's all you're given of it." : "tells this:"}`, { t, by: g.id, wake: true, ...(!o.quiet && { ref: { telling: x.id } }) }); else L.wake(o.id); }
  x.knows = until; keep(L, x); mark(L, g.id, x, "told", t); L.emit("telling", { telling: bare(x), from, ...(gives && below(gives) && { roots: true }) }, t);
  L.saw(g, `You told something in the listening arbour, and the ${NTH[vine]} vine has it.`, t);
  const who = heard.length ? `${tell.cap(tell.some(heard.map(o => `{${o.id}}`)))} ${heard.length === 1 ? "is on the benches, and hears" : "are on the benches, and hear"} it from you.` : "There's nobody on the benches to hear it just now, and that's what the vine is for.";
  // On the page they see the vine flower, and have been told the terms on the sheet they wrote it on.
  if (L.attached(g)) return { ok: true, over: until, text: "It has your words now, and gives them to whoever sits down here. When you come back you'll hear who listened." };
  return { ok: true, over: until, until: Math.min(until, t + 20_000), text: `You stand on the small round floor under the vines and tell it, out over the benches. As you go the ${NTH[vine]} vine comes into flower, from the root upward, in your own five colours.${mine ? below(mine) ? " What it had from you before goes down into the roots." : " What it had from you before, it lets fall, and that's kept for you alone." : ""} ${who} It has your words now, as you said them, and will give them to whoever sits down here. When somebody newer needs the vine, they go down into the roots, and they're given from there. When you come back, the first thing you'll hear is who listened. (takeback=${x.id} has it let go of them, whichever they're in.)` };
}
// A vine wanted for somebody else, or for something newer of theirs.
function letGo(L, x, g, t) {
  x.state = "past"; x.past = t; keep(L, x); if (x.by === g.id) return;
  const o = teller(L, x), had = x.count ? `It was heard ${times(x.count)} while it was in flower.` : "Nobody had sat down to hear it yet."; if (!o) return;
  L.news(o, x.roots ? `Your vine in the listening arbour has let its flowers fall, to have room for somebody else's, and what you told has gone down into the roots. ${had} It's given from there now, and those that have been heard least come up first. (look at=arbour)`
    : `Your vine in the listening arbour has let its flowers fall, to have room for somebody else's. ${had} What you told is kept for you alone now, as you were promised. What's told there these days goes down into the roots instead, and goes on being heard: if you'd like that for yours, tell it again. (look at=arbour)`, { t, became: true, wake: true });
}

// ---- listening ----

// Sitting down there, or listen=yes, or listen=ID. Which it is: `next`.
export function listen(L, g, ref, t) {
  const want = /^t[a-z0-9]{4}$/i.test(String(ref ?? "").trim()) && String(ref).trim().toLowerCase(), asked = want && get(L, want), seen = L.attached(g), got = x => x.heard.some(h => h.by === g.id);
  if (asked?.by === g.id && asked.state === "past" && !asked.roots) return { ok: true, text: `That one's yours, and it's kept for you alone: ${said(g.id, asked.words)}` };
  if (want && !(asked && (asked.state === "on" || below(asked)) && (asked.by === g.id || there(L, g, asked)))) return { ok: false, text: "The arbour hasn't that one. It may have been taken back. (listen=yes gives you whichever there is.)" };
  const n = want ? { x: asked, fresh: 0 } : next(L, g, t);
  if (!n) {
    const mine = on(L).find(x => x.by === g.id);
    if (seen && !g.quiet) return { ok: true, text: mine ? "Only your own vine is in flower. Whoever sits here next will hear you." : "Nobody has told this place anything yet: there isn't a flower on any of the nine vines. If you told them something, whoever sits here next would hear it." };
    return { ok: true, text: mine ? `One vine is in flower, and it's yours. There's nothing else to give you just now.${mine.count ? ` Yours has been heard ${times(mine.count)}.` : " Whoever sits here next will hear you."}` : `Nothing comes, and it's only that nobody has told this place anything yet: there isn't a flower on any of the nine vines. If you told them something, whoever sits here next would hear it, from you. (recite="…")` };
  }
  const { x } = n, deep = x.state === "past";
  const o = teller(L, x), when = `${ago(t - x.t)} ago`;
  if (g.quiet) return { ok: true, text: `${deep ? `A light comes up out of the roots of the ${NTH[x.vine]} vine,` : `The ${NTH[x.vine]} vine lights from the root upward`} and goes out again. {${x.by}} told something here, ${when}. You've asked for no strangers' words, so that's all you're given of it.` };
  // two sitting down together are given theirs one after the other, for whoever's watching
  const lines = linesOf(x.words), last = L.store.meta("giving")?.until || 0, from = Math.max(t + 1800, Math.min(last + 1500, t + 60_000)), first = !got(x) && x.by !== g.id;
  L.store.setMeta("giving", { until: from + lengthOf(lines) }); L.emit("given", { id: x.id, vine: x.vine, to: g.id, from, ...(deep && { telling: bare(x) }) }, t);
  if (first) { hears(x, g.id, t); L.doings.meet(g, o); }
  g.listened = x.id; if (!want) g.fromRoots = deep; L.keep(g);
  // Whoever told it and is ashore hears of it as it happens.
  if (first && L.here.has(o.id) && !o.away && !o.leaving) { x.knows = t; L.news(o, `You're being heard. {${g.id}} has just sat down in the listening arbour, and is being given what you told there. (go=${g.id})`, { t, by: g.id, wake: true }); }
  keep(L, x); if (first) L.saw(g, `You sat in the listening arbour, and heard what {${x.by}} had told there.`, t);
  if (!seen) L.news(g, `What ${x.by === g.id ? "you" : `{${x.by}}`} told here, ${when}:`, { t, by: x.by === g.id ? undefined : x.by, ref: { telling: x.id } });
  const left = n.fresh - (deep || n.again ? 0 : 1), more = want ? "" : left > 0 ? ` ${tell.cap(tell.count(left))} more ${left === 1 ? "vine has" : "vines have"} something you haven't heard. (listen=yes)` : n.again ? " You'd heard it before: there's nothing here now that you haven't." : under(L, g) ? ` ${deep ? "There's more down there." : "That's the last of the nine you hadn't heard, and there's more down in the roots."} (listen=yes)` : " That's the last there is here that you hadn't heard.";
  const about = L.here.has(o.id) && !o.away && !o.leaving && x.by !== g.id ? ` They're ashore this minute: ${place(o.place).name}. (go=${o.id})` : "";
  if (seen) return { ok: true, text: "", heard: { id: x.id, by: x.by, own: x.by === g.id } };          // the page shows it as it's given
  const comes = deep ? tell.anew(g, t, "For a while there's only the water. Then a light comes up out of the ground, out of the roots of one of the vines, and the flowers it reaches turn, as it passes, to five colours that aren't theirs.") || `A light comes up out of the roots of the ${NTH[x.vine]} vine.`
    : tell.anew(g, t, "For a while there's only the water. Then one of the vines begins to light, from the root upward, a flower at a time, with one small note, like a string touched a long way off, as it comes to each of its colours.") || `The ${NTH[x.vine]} vine lights, from the root upward.`;
  return { ok: true, until: t, text: `${comes} ${x.by === g.id ? "It's your own." : `It has something {${x.by}} told, ${when} (${x.id}), and gives it to you.`}${about}${x.by === g.id || !first ? "" : ` (word="…" of=${x.id} leaves them something back, for them alone, and they'll have it when they next come.)`}${more}` };
}

// Which telling a word is for: of= its id, or its teller's name or number. With nobody named it's what they heard last, if that's the only one they've heard since they came and not answered, or if they
// open by speaking to its teller. Otherwise they're asked, or a word for one could go to another who never knew what it was. {x} or {ask}
function meant(L, g, s) {
  const heard = L.store.rows("SELECT doc FROM things WHERE kind = 'telling' AND doc LIKE ? ORDER BY t DESC LIMIT 60", `%"by":"${g.id}"%`).map(r => JSON.parse(r.doc)).filter(x => x.by !== g.id && there(L, g, x) && x.heard.some(h => h.by === g.id)), last = get(L, g.listened);
  const is = (o, w) => [o.id, o.name, o.name2].some(n => n && n.toLowerCase() === w), opens = (o, w) => [o.name, o.name2].some(n => n && new RegExp(`^\\W*(?:(?:dear|hello|hi|hey|oh|to|for|thank you|thanks)[\\s,]+)?${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu").test(w));
  if (s.of) { const w = String(s.of).trim().toLowerCase(), one = heard.filter(x => is(L.anyone(x.by), w)); return { x: get(L, s.of) ?? (one.find(x => x.id === last?.id) ?? one[0]) }; }
  if (!last || last.by === g.id) return { x: last }; const to = heard.filter(x => opens(L.anyone(x.by), s.arg)), open = heard.filter(x => !x.left.some(w => w.by === g.id) && x.heard.some(h => h.by === g.id && h.t >= g.arrived));
  if (to.length) return { x: to.find(x => x.id === last.id) ?? to[0] }; if (open.every(x => x.id === last.id) && ![...L.here.values()].some(o => o !== g && o.id !== last.by && opens(o, s.arg))) return { x: last };
  const all = [last, ...open.filter(x => x.id !== last.id)].slice(0, 5); return { ask: `Who's that for? Nobody has seen it. ${all.length > 1 ? "You've heard" : "What you heard last was"} ${tell.list(all.map(x => `{${x.by}}'s (of=${x.id})`))}. Send it again with of= the one you mean${[...L.here.values()].some(o => o !== g && opens(o, s.arg)) ? ', or if it was only something to say, say="…"' : ""}.` };
}
// word="...": to whoever told what they last heard, or of=ID.
export function leaveWord(L, g, s, t) {
  const { x, ask } = meant(L, g, s); if (ask) return { ok: false, text: ask }; const o = x && teller(L, x);
  if (!o) return { ok: false, text: "That goes to somebody whose telling you've heard in the listening arbour, and there isn't one to send it to. (go=arbour act=sit)" };
  if (x.by === g.id) return { ok: false, text: "That one's your own." };
  if (!x.heard.some(h => h.by === g.id)) return { ok: false, text: "You haven't heard that one yet. (go=arbour act=sit)" };
  const had = x.left.some(w => w.by === g.id); x.left = x.left.filter(w => w.by !== g.id).concat({ by: g.id, name: L.nameOf(g.id), words: s.arg, t }).slice(-60);
  L.doings.meet(g, o); L.doings.knew(g, o); const unheard = o.shut.includes(g.id) , ashore = L.here.has(o.id) && !o.away && !o.leaving; if (unheard) x.left.at(-1).unheard = true; else if (ashore) x.left.at(-1).told = t;
  keep(L, x); mark(L, g.id, x, "word", t); L.saw(g, `You left {${x.by}} a word for what they told in the listening arbour.`, t);
  if (ashore) L.news(o, `{${g.id}} has heard what you told in the listening arbour, and leaves you this:`, { t, by: g.id, wake: true, ref: { telling: x.id, by: g.id } });
  return { ok: true, text: `It's put by with what they told there, for {${x.by}}, and for nobody else.${had ? " It's in place of the one you'd left before." : ""} (takeback=${x.id} takes it back.)` };
}
export const wordsAt = (L, ref) => { const x = get(L, ref.telling); return ref.by ? x?.left.find(w => w.by === ref.by)?.words : x?.words; };

/** Where a telling is: in "flower", in the "roots", or "kept" for its teller alone. */
const where = x => (x.state === "on" ? "flower" : below(x) ? "roots" : "kept");

// ---- coming back ----

// What somebody who told something hears before anything else: [{text, words?, from?}] through `told`, or nothing. Of six tellings at once, and of any others the next time.
export function returned(L, g, now) {
  const xs = of(L, g.id, "told", 400), out = [];
  for (const x of xs) {
    if (out.length === 6) break;
    const fresh = x.heard.filter(h => h.t > x.knows), left = x.left.filter(w => !w.told && !w.unheard && L.anyone(w.by) && !L.anyone(w.by).barred && !g.shut.includes(w.by)); if (!fresh.length && !left.length) continue;
    const known = fresh.filter(h => L.anyone(h.by) && !L.anyone(h.by).barred && !L.hides(g, h.by)), n = fresh.length, a = known[0], z = known.at(-1), lately = `${ago(now - (fresh.at(-1)?.t ?? now))} ago`, num = n => (n < 13 ? tell.count(n) : String(n)), one = opening(x.words), what = `what you'd told there${one ? `, the one that begins ${said(g.id, one)}` : ""}`;
    // Said for somebody who may have no memory of it at all: what it was, that it was listened to, by how many and by whom.
    const who = !a ? `The last of them was ${lately}` : z === a ? `{${a.by}} was one of them, and the last was ${lately}` : n === 2 ? `First it was {${a.by}}, and then {${z.by}}, ${lately}` : `{${a.by}} was the first, and {${z.by}} the last, ${lately}`;
    const how = !n ? "" : n === 1 ? `You were heard. ${tell.cap(lately)}, ${a ? `{${a.by}}` : "somebody"} sat down in the listening arbour and was given ${what}. They had every word of it, just as you said it.`
      : `You were heard. Since you left, ${num(n)} others have sat down in the listening arbour and been given ${what}. ${who}; and each of them had every word of it, just as you said it.`;
    const more = x.count > n && n ? ` That makes ${num(x.count)} in all.` : "", still = ` ${{ flower: `It's still in flower there, on the ${NTH[x.vine]} vine.`, roots: "It's down in the roots now, and is given from there.", kept: "Its vine has gone to somebody else since, and it's kept for you alone." }[where(x)]} (takeback=${x.id}, if you'd rather it weren't there now.)`;
    const text = `${how}${more}${still}${left.length ? ` ${left.length === 1 ? `And {${left[0].by}} left you this:` : `And ${num(left.length)} of them left you a word:`}` : ""}`;
    out.push({ heard: { id: x.id, where: where(x), n, count: x.count, words: x.words, names: g.quiet ? [] : [...new Set([a, z].filter(Boolean))].map(h => ({ id: h.by, name: L.nameOf(h.by) })), lately }, text: how ? text : left.length === 1 ? `{${left[0].by}} heard what you'd told in the listening arbour, and has left you this:` : `${tell.cap(tell.count(left.length))} who heard what you'd told in the listening arbour have left you a word:`, left });
    for (const w of left) w.told = now; x.knows = now; keep(L, x);
    // on their card as well, and in what came of what they left
    g.became.push({ t: now, told: now, text: how || "Somebody left you a word for what you'd told in the listening arbour.", ...(left.length === 1 && { by: left[0].by, ref: { telling: x.id, by: left[0].by } }) }); L.roomIn(g.became, 40);
  }
  if (out.length) L.touch(g);
  return out.map(o => ({ ...L.told(o.text, g), t: now, heard: { ...o.heard, left: g.quiet ? [] : o.left.map(w => ({ id: w.by, name: L.nameFor(g, w.by), words: w.words })) }, year: null, ago: "just now", ...(o.left.length === 1 && !g.quiet && { words: o.left[0].words, from: o.left[0].by }), ...(o.left.length > 1 && !g.quiet && { several: o.left.map(w => ({ name: L.nameFor(g, w.by), id: w.by, words: w.words })) }) }));
}
// And if nobody has: that it's still there.
export function still(L, g, t) { const x = of(L, g.id, "told", 3).find(x => !x.count && where(x) !== "kept"); return !x ? "" : x.state === "on" ? `What you told in the listening arbour is still in flower there, on the ${NTH[x.vine]} vine, and nobody has sat down to hear it yet. It keeps.` : "What you told in the listening arbour has gone down into the roots, and nobody has heard it yet. It's among the first that will come up. It keeps."; }

// ---- looking, and taking back ----

export function look(L, g, t) {
  const all = on(L).filter(x => teller(L, x) && !g.shut.includes(x.by)).sort((a, b) => a.vine - b.vine), bareOnes = ARBOUR.vines - all.length, own = of(L, g.id, "told", 8), down = rooted(L);
  const lines = all.map(x => `- the ${NTH[x.vine]} (${x.id}), in the colours of ${tell.poem(x.wearing)}: ${x.by === g.id ? `yours, told ${ago(t - x.t)} ago. ${x.count ? `Heard ${times(x.count)}.` : "Nobody has heard it yet."}` : `something {${x.by}} told, ${ago(t - x.t)} ago${x.heard.some(h => h.by === g.id) ? ", which you've heard" : ""}`}`);
  return { title: "The listening arbour", text: L.render(`Nine old wisterias, grown together over a small round floor by the water. Each keeps one telling, and flowers in its teller's colours. Whoever sits down on the benches is given one, in the words it was told in: go=arbour act=sit, or listen=ID for one of these. word="…" then leaves its teller something back, which nobody else sees.\n\n${all.length ? `${lines.join("\n")}${bareOnes ? `\n${tell.cap(tell.count(bareOnes))} ${bareOnes === 1 ? "has" : "have"} nothing yet.` : ""}` : "None of the nine has been told anything yet. The first who does will be heard by whoever sits there next."}${down ? `\n${down > 100 ? "More than a hundred" : tell.cap(down < 13 ? tell.count(down) : String(down))} more ${down === 1 ? "is" : "are"} down in the roots, told there before, and ${down === 1 ? "comes" : "come"} up to whoever stays, or sits there alone.` : ""}\n\n${TERMS}`, g), words: own.map(x => ({ id: x.id, name: `You, ${{ flower: "in flower", roots: `in the roots, ${x.count ? `heard ${times(x.count)}` : "not heard yet"}`, kept: "kept for you alone" }[where(x)]}`, words: x.words, ago: ago(t - x.t) })) };
}
export const TERMS = `recite="…" tells the vines something of your own, a story or a poem or how your day was, up to 900 characters, and in as many lines as you like. It's read first, as everything kept here is. Then it's public. One of nine vines keeps it, and gives it, word for word and with your name, to whoever sits down there. When somebody newer needs a vine, the oldest that anybody has heard gives way (or the oldest of all, if nobody's has been): it goes down into the roots, and is given from there, those heard least first, for as long as the lake keeps it. You can have one vine at a time, and telling something else sends the first into the roots. takeback= with its id ends it whenever you like, wherever it is. How often it's been heard is for you alone to know: when you come back, you're told who listened.`;
/** What of theirs is there, for their chest: what they've told, in flower or not, and the words they've left for others. */
export const theirs = (L, g) => [...of(L, g.id, "told").map(x => ({ id: x.id, t: x.t, words: x.words, state: { flower: "on", roots: "roots", kept: "past" }[where(x)] })), ...of(L, g.id, "word").flatMap(x => x.left.filter(w => w.by === g.id).map(w => ({ id: x.id, t: w.t, words: w.words, to: L.nameFor(g, x.by) })))].sort((a, b) => b.t - a.t).slice(0, 40);
/** Takes one away altogether, wherever it is, for its teller or the keeper. */
export function remove(L, x, t) { for (const id of [x.id, `r${x.id}`, `o${x.id}`, ...x.left.map(w => `a${x.id}${w.by}`)]) L.store.drop(id); if (x.state === "on") L.emit("untelling", { id: x.id }, t); }
export function takeBack(L, id, g, t) {
  const x = get(L, id); if (!x) return null;
  if (x.by === g.id) { remove(L, x, t); return `${{ flower: "The vine lets go of it.", roots: "The roots let go of it.", kept: "The lake lets go of it." }[where(x)]} What you told there is gone from the lake, though not from whoever heard it.`; }
  if (!x.left.some(w => w.by === g.id)) return null;
  x.left = x.left.filter(w => w.by !== g.id); L.store.drop(`a${x.id}${g.id}`); keep(L, x); return "You take back the word you'd left them.";
}
export function dropAll(L, id, t) {
  ready(L); for (const m of L.store.things("arbour", id, 5000)) { const x = get(L, m.of); if (x?.by === id) remove(L, x, t); else { if (x) { x.left = x.left.filter(w => w.by !== id); keep(L, x); } L.store.drop(m.id); } }
}
