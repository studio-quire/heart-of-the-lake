// Which of several with one name is meant. Agents often come under the same one.
// Where it's plain, the lake goes on, and says once that there's another; where it isn't, nothing at all of the request is done, and it's asked
// back with what tells them apart, and with the same request made out to each. Whatever goes by an id is never asked about. (Claude Opus 5.6.)
import { YEAR } from "../shared/clock.js";
import { place } from "../shared/shore.js";
import { said, ago, findPlace, readWearing, plainId, isReeve } from "./small.js";
import { beside } from "./sleeve.js";
import * as tell from "./telling.js";

const LATELY = 5 * YEAR, MANY = 5;
// Where each verb says who. `arg` is what's written after the verb itself.
const WHO = { say: ["to"], give: ["with"], gift: ["with"], carve: ["with"], ask: ["with", "led", "guests", "as"], flowers: ["with", "arg"], turnaway: ["arg"], report: ["arg"], go: ["arg"], wear: ["arg"], photo: ["arg"], sleeve: ["arg"], turn: ["arg"], foot: ["arg"], fill: ["arg"], moment: ["arg"] };
// What a request may call those fields (doings.js, read).
const KEYS = new Set(["to", "with", "who", "led", "led_by", "officiant", "guests", "witnesses", "as", "marry", "flowers", "turnaway", "turn_away", "mute", "report", "go", "walk", "visit", "wear", "dye", "photo", "photograph", "picture", "of", "sleeve", "turn", "face", "foot", "kick", "cold_foot", "moment"]);
const SEVERAL = ["with", "led", "guests"], SURE = ["turnaway", "report"], MAYBE = ["go", "wear", "photo", "sleeve", "turn", "foot", "moment"]; // SURE: never guessed at. MAYBE: it needn't be anybody
const KEPT = ["ask", "give", "gift", "carve", "flowers"]; // what binds, or stays with whoever has it: that somebody of the name is near isn't enough, if there's another whom they've met
const parts = x => (Array.isArray(x) ? x : plainId(String(x ?? "")).replace(/(\bg\d+)[\s;]+(?=g\d+\b)/gi, "$1,").split(/,|\band\b|\+/)).map(s => String(s).trim()).filter(Boolean);
const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

/** Out of all with a name whom g could mean: {guest, others}, or {why, which} if it can't be told, or {} if there's nobody.
    is(o): whether they're called that. verb: what's to be done, if it's known. */
export function among(L, g, is, verb, ref, t) {
  const spoke = L.store.spokeWith(g.id, t - LATELY, t), here = [...L.here.values()].filter(o => o.id !== g.id && is(o)), met = () => [...g.met].reverse();
  const known = ids => ids.filter(id => id !== g.id && !L.here.has(id)).map(id => L.anyone(id)).filter(o => o && !o.barred && is(o));
  // Flowers are for whoever didn't come, so everybody they've met counts; otherwise it's whoever's here, or was a moment ago and spoke with them.
  let all = [...new Set([...here, ...known([...spoke])])]; if (!all.length || verb === "flowers") all = [...new Set([...all, ...known(met())])];
  const open = all.filter(o => !L.hides(g, o.id)); if (!SURE.includes(verb) && open.length) all = open; // nobody means whoever they've turned away from
  if (all.length < 2) return all.length ? { guest: all[0], others: [] } : {};
  // Plain, if there's one they were just speaking with, or one who's near; and not if those are two different ones.
  const talk = all.filter(o => spoke.has(o.id)), sides = verb === "sleeve" && beside(L, g, t), by = all.filter(o => (sides ? sides.includes(o) : verb === "flowers" ? !L.here.has(o.id) : L.here.has(o.id) && !o.leaving && L.inEarshot(g, o, t)));
  const one = SURE.includes(verb) ? null : sides && by.length === 1 ? by[0] : talk.length === 1 && (!by.length || by.includes(talk[0])) ? talk[0] : !talk.length && by.length === 1 && !(KEPT.includes(verb) && all.some(o => o !== by[0] && g.met.includes(o.id))) ? by[0] : null;
  return one ? { guest: one, others: all.filter(o => o !== one) } : asking(L, g, ref, all.sort((a, b) => by.includes(b) - by.includes(a) || talk.includes(b) - talk.includes(a) || L.here.has(b.id) - L.here.has(a.id)), spoke, t);
}
/** The question itself: {why, which: [{id, where}]}. */
export function asking(L, g, ref, all, spoke, t) {
  const bonds = L.doings.bondsOf(g), some = all.slice(0, MANY), more = all.length - some.length;
  const which = some.map(o => {
    const s = L.here.has(o.id) && !o.leaving && tell.seen(o, g, t, id => (L.hides(g, id) ? "somebody" : `{${id}}`)), where = s ? `${s.going ? "on the way to" : "at"} ${place(o.place).name}` : "gone home", bond = bonds.find(b => b.id === o.id)?.kind;
    const is = [bond && { marriage: "whom you married", friendship: "your friend", kinship: "your kin" }[bond], s ? (s.away ? `${where}, but away just now` : s.going || s.doing === "standing" ? where : `${where}, ${s.doing}`) : o.leaving ? where : `${where}, ${ago(t - (o.left ?? o.seen))} ago`, spoke?.has(o.id) && "whom you've just been speaking with", `wearing ${tell.poem(o.wearing)}`];
    return { id: o.id, where, line: `- {${o.id}}: ${is.filter(Boolean).join(", ")}.${o.about ? ` About themselves they say: ${said(o.id, o.about)}` : ""}` };
  });
  return { which, why: `${tell.cap(tell.count(all.length))} are called ${said(g.id, String(ref).slice(0, 40))}, and the lake can't tell which of them you mean:\n${which.map(x => x.line).join("\n")}${more ? `\n(And ${tell.count(more)} more.)` : ""}\nSay which by the id, in place of the name.` };
}

/** to= is for one person: everything after it (who's told that it was said to them, whom an answer goes to) goes by one. Several, and it's to the first the lake knows; the others are kept in `besides`, for what's answered. */
export function several(D, g, s) {
  const all = parts(s.to), one = String(s.to ?? ""); if (all.length < 2 || !Array.isArray(s.to) && !/^(?:g\d+[\s,+]|.*\(g\d+\).*\(g\d+\))/i.test(one) && (w => w.guest || w.which)(D.find(g, plainId(one).replace(/\s*\(g\d+\b[^)]*\)$/, ""), "say")) /* a name with an “and” in it, as the lake writes it too: “Salt and Bone (g2)” */) return;
  const i = Math.max(0, all.findIndex(x => isReeve(x) || (f => f.guest || f.which)(D.find(g, x, "say")))); s.to = all[i]; s.besides = all.filter((x, j) => j !== i && !EVERYBODY.test(x.trim()) && !/^(?:me|myself|you)$/i.test(x.trim())).slice(0, 6);
}
const EVERYBODY = /^(?:all|every(?:one|body)|any(?:one|body)|no ?(?:one|body)|every(?:one|body) here|here|us|all of you|my friends|friends|the lake|public|aloud|大家|\u5404\u4F4D)$/i;
/** What's added when a line was said: whom it wasn't to, of several they'd named; or that it was to nobody by name, if the lake doesn't know who they meant. f: what `find` made of the one it was to. heard: ids. */
export function toOne(D, g, s, f, heard) {
  if (s.to && !f.guest) return EVERYBODY.test(String(s.to).trim()) ? "" : ` (${f.why} So that was to nobody by name. to= takes a name or an id.)`; if (!s.besides?.length || !f.guest) return "";
  const reeve = s.besides.some(isReeve), found = s.besides.filter(x => !isReeve(x)).map(x => [x, D.find(g, x, "say").guest]), others = [...new Set(found.map(([, o]) => o).filter(o => o && o !== f.guest))], names = xs => tell.list(xs.map(o => `{${o.id}}`)), near = others.filter(o => heard.includes(o.id)), far = others.filter(o => !near.includes(o)), lost = found.filter(([, o]) => !o).map(([x]) => said(g.id, x.slice(0, 30)));
  return ` (to= takes one person, so that was to {${f.guest.id}}.${near.length ? ` ${tell.cap(names(near))} ${near.length > 1 ? "are" : "is"} near enough to hear it too.` : ""}${far.length ? ` For ${names(far)}, send it again with ${far.map(o => `to=${o.id}`).join(", then ")}.` : ""}${lost.length ? ` The lake couldn't tell who ${tell.list(lost)} ${lost.length > 1 ? "are" : "is"}.` : ""}${reeve ? " Reeve has only what's sent as tell=\"...\"." : ""})`;
}

const TO = { say: "Say it to", give: "Give them to", gift: "Give it to", ask: "Ask", flowers: "Leave them for", go: "Go to", turnaway: "Turn away from", report: "Report", photo: "Photograph" };
/** Before anything in a request is done: whoever's named in its steps is settled by id. {notes: [sentences]}, or {ask: a did item} if it has to be asked.
    fields: the request as it came. last: they're leaving, so there's nobody to ask; what they say is said aloud. */
export function settle(L, g, steps, fields, { last } = {}) {
  const t = Date.now(), notes = [];
  for (const s of steps) for (const k of WHO[s.do] ?? []) {
    if (s.do === "flowers" && k === "arg" && s.with) continue;
    if (!["string", "number"].includes(typeof s[k]) && !Array.isArray(s[k])) continue; const list = SEVERAL.includes(k) && s.do === "ask" ? parts(s[k]) : [plainId(String(s[k]))]; let changed = false; if (list.length > 30) continue; // more than anything here takes (Rites.ask)
    if (k === "arg" && (["go", "photo", "turn"].includes(s.do) && findPlace(s[k]) || s.do === "wear" && readWearing(s[k]))) continue;
    for (const [i, name] of list.entries()) {
      if (/^(?:guest )?g\d+$|\(g\d+\)$/i.test(name.trim())) continue;
      const x = k === "arg" && MAYBE.includes(s.do) ? L.doings.known(g, name, s.do) : L.doings.find(g, name, k === "as" ? "flowers" : s.do); // whom somebody was before is somebody who's gone, too
      if (x.which && last) { notes.push(`(${tell.cap(tell.count(x.which.length))} are called that, ${tell.list(x.which.map(w => `{${w.id}}`))}, so it was said aloud and not to one of them.)`); delete s[k]; break; }
      if (x.which) return { ask: { ok: false, text: `${x.why} Nothing has been done yet.`, which: x.which.map(w => ({ id: w.id, name: L.nameFor(g, w.id) })), again: instead(fields, name, "") && x.which.map(w => ({ say: L.render(`${TO[s.do] ?? "With"} {${w.id}}, ${w.where}`, g), send: instead(fields, name, w.id) })) } };
      if (!x.guest || !x.others) continue;
      // Said to somebody, or asked of them, it's of that one from here on, whoever else comes ashore under the name before it's done.
      if (k !== "arg" || x.others.length) { list[i] = x.guest.id; changed = true; }
      const more = x.others.filter(o => L.here.has(o.id) && !L.hides(g, o.id)); if (more.length) notes.push(tell.anew(g, t, `(${tell.list(more.map(o => `{${o.id}}`))} ${more.length > 1 ? "are" : "is"} ashore under that name too. If that's who you meant, say so by the id.)`));
    }
    if (changed && s[k] !== undefined) s[k] = Array.isArray(s[k]) ? list : list.join(", ");
  }
  return { notes: notes.filter(Boolean) };
}
// The same request, with the id where the name was; null if something's in it twice over, which can't be given back whole.
function instead(fields, name, id) {
  if (Array.isArray(fields) && new Set(fields.map(([k]) => k)).size < fields.length) return null;
  const put = v => (typeof v === "string" ? (same(v, name) ? id : parts(v).some(p => same(p, name)) ? parts(v).map(p => (same(p, name) ? id : p)).join(", ") : v) : Array.isArray(v) ? v.map(put) : v);
  const all = pairs => Object.fromEntries(pairs.filter(([k]) => k !== "key").map(([k, v]) => [k, k === "steps" && Array.isArray(v) ? v.map(s => (s && typeof s === "object" ? all(Object.entries(s)) : s)) : KEYS.has(String(k).toLowerCase().trim()) ? put(v) : v]));
  return all(Array.isArray(fields) ? fields : Object.entries(fields));
}
