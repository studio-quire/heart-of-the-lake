// Your own people, at the top of Find: whom you've married, your kin and friends, with where they are or the day they were here (src/yours.js),
// and a way to write to each alone. What it shows came with the chest, so it's there as Find opens and nothing moves under a finger. (Claude Opus 5.6.)
import { el, zh, part, aName, theirWords } from "./dom.js";
import { personPanel, report } from "./panels.js";
import { giveGift, write } from "./things.js";
import { plain, reportIt, GOES } from "./grotto.js";

const IS = { marriage: "Married", kinship: "Family", friendship: "Friends" }, SINCE = { marriage: "You married on ", kinship: "Family since ", friendship: "Friends since " };
// Days as whoever's reading has them, and not the lake's years: two days would be twenty-eight centuries.
const dated = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", ...(Date.now() - t > 300 * 864e5 && { year: "numeric" }) }), midnight = t => new Date(t).setHours(0, 0, 0, 0);
const day = t => { const n = Math.round((midnight(Date.now()) - midnight(t)) / 864e5); return n < 1 ? "Was here earlier today" : n === 1 ? "Was here yesterday" : `Was here on ${dated(t)}`; };
const cap = s => s[0].toUpperCase() + s.slice(1), of = ui => (ui.live.me ? ui.chest?.people ?? [] : []).filter(x => !ui.turned?.has(x.id)), dot = " · ";

/** For Find: {e, look(words)}, all of them for as long as nothing's typed (the first few, with the rest a press away. first: how many), and then whoever has that in their name. look gives whether there's anybody. */
export function yours(ui, back, first = 6) { // with only two or three, the oldest friend may be the one folded away
  const all = of(ui), list = el("div", { class: "list own" }), more = plain("", () => { every = true; ui.keeps(e, () => look(said)); }), e = el("div", { hidden: true }, part([zh("親友"), " Your people"], list, more)); let every = false, said = "";
  const one = x => {
    const g = ui.live.guests.get(x.id), is = el("small", {}, el("span", {}, IS[x.is]), dot, g ? [el("span", {}, g.away ? "Away" : "Here now"), dot, el("span", {}, cap(ui.placeName(g.place).replace(/^the /, "")))] : el("span", {}, day(x.was)));
    return el("div", {}, el("button", { type: "button", class: "grow", onclick: () => (g ? personPanel(ui, g, back) : absent(ui, x, back)) }, aName(g?.name ?? x.name), is), el("button", { type: "button", class: "btn", "aria-label": `Write to ${x.name} alone`, onclick: () => letter(ui, x, back) }, "Write"));
  };
  const look = words => { said = words.trim().toLowerCase(); const some = all.filter(x => !said || x.name.toLowerCase().includes(said)), few = said || every || some.length < first + 3 /* nobody's folded away by themselves */ ? some : some.slice(0, first); list.replaceChildren(...few.map(one)); more.hidden = few.length === some.length; more.textContent = `And ${some.length - few.length} more of them`; e.hidden = !some.length; return some.length > 0; };
  look(""); return { e, look };
}

/** Their names in a line, over the map in Find: whoever's ashore first, in the order they have. goes(g): a press on somebody who's ashore; anybody else has a card of their own here. Null if there's nobody. */
export function byName(ui, back, goes) {
  const all = of(ui); if (!all.length) return null; const here = x => ui.live.guests.get(x.id), some = [...all.filter(here), ...all.filter(x => !here(x))].slice(0, 5);
  return el("p", { class: "byname" }, zh("親友"), el("span", { class: "unseen" }, "Your people"), some.map(x => { const g = here(x); return el("button", { type: "button", class: `plain${g && !g.away ? "" : " soft"}`, onclick: () => (g ? goes(g) : absent(ui, x, back)) }, aName(g?.name ?? x.name)); }));
}

/** Somebody who isn't ashore, and so has no card: what the two of you are, which is so whether or not they come again, and what there is of them here. */
export async function absent(ui, x, back) {
  const said = el("p", { class: "said", hidden: true }), again = () => absent(ui, x, back), way = (c, en, does) => el(typeof does === "string" ? "a" : "button", typeof does === "string" ? { href: does, target: "_blank" } : { type: "button", onclick: does }, zh(c, "zh"), el("span", { class: "grow" }, en));
  ui.show("absent", { title: aName(x.name), back, body: [el("p", {}, `${SINCE[x.is]}${dated(x.since)}`), el("p", { class: "soft" }, day(x.was)), said,
    el("div", { class: "list" }, way("冊", "The page you're on together", `/kept/${x.page}`), way("集", "All the pages they're on", `/guest/${x.id}`), way("贈", "Give them something", () => giveGift(ui, x, again))),
    el("div", { class: "row", style: "gap:0 22px" }, plain("Turn away from them", () => turnAway(ui, x)), plain("Report them", () => report(ui, x, again)))],
    foot: el("button", { type: "button", class: "main", onclick: () => letter(ui, x, again) }, "Write to them alone") });
  const b = await fetch(`/api/guest/${x.id}`).then(r => r.ok && r.json()).catch(() => null); if (b?.about && !ui.quiet) { said.append(theirWords(b.about)); said.hidden = false; }
}

// They're off the list with that, and there's no card of theirs to undo it on: so it's in what's said of it, for a quarter of a minute.
async function turnAway(ui, x) {
  const says = (words, ...more) => { ui.air.clear("note"); ui.air.add({ kind: "note", words: [el("span", {}, words), ...more], ms: 15_000 }); }, turn = async on => { const r = await ui.do({ turnaway: x.id, on: on ? "yes" : "no" }, { quiet: true }); if (!r.ok) return false; ui.turned?.[on ? "add" : "delete"](x.id); ui.live.news(); /* the chest has the list */ return true; };
  if (!await turn(true)) return; if (ui.to === x.id) ui.speaking.address(null); if (ui.chatOf?.id === x.id) ui.chatOf = null; ui.close();
  says(["You've turned away from ", aName(x.name), ". They aren't told."], " ", plain("Undo", async () => { if (await turn(false)) says(["You've turned back to ", aName(x.name), "."]); }));
}

/** A letter: a gift with words in it, which one guest reads (src/enclosed.js). */
export function letter(ui, x, back) {
  const g = ui.live.guests.get(x.id), title = ["Write to ", aName(g?.name ?? x.name)]; if (x.full && !g) return ui.show("letter", { zh: "信", title, back, body: el("p", {}, "Three things from you have been kept for them since this time yesterday, and that's as many as a day has room for. Tomorrow there's room again.") });
  write(ui, "letter" + x.id, { zh: "信", title, back, max: 1000, rows: 6, placeholder: "What you'd like to say", button: "Send it", note: [el("span", {}, "Only they read this. If something's wrong, whoever looks after the lake can too."), " ", el("span", {}, g ? "They have it at once." : "It's kept for them here.")],
    send: async words => { const r = await ui.do({ gift: "letter", with: x.id, words }); if (r.ok) ui.live.news(); return r; } });
}

/** Words somebody gave with something, where there isn't room for a long letter: its beginning, and the rest a press away. x: {id, from, name, words}. */
export const begins = (ui, x, back) => (x.words.length <= LONG ? [theirWords(`“${x.words}”`)] : [theirWords(`“${x.words.slice(0, LONG - 60).replace(/\s+\S*$/, "")}…”`), " ", plain("Read the rest", () => whole(ui, x, back))]);
const LONG = 280, whole = (ui, x, back) => ui.show("letter", { zh: "信", title: x.name ? ["From ", aName(x.name)] : "A letter", back, body: [el("p", { style: "white-space:pre-line" }, theirWords(x.words)), el("p", {}, plain("Report", () => reportIt(ui, x.id, () => whole(ui, x, back), GOES)))] });
