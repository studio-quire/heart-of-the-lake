// What takes more than one: asking and answering, the things people do together, meeting at a year, and the
// ceremonies. Nobody's answer is ever given for them. A ceremony is kept only once everyone in it has been there a
// year together and has themselves sealed the exact words, having been shown them; until then it's hands held out,
// and they can be lowered.
import * as rising from "./rising.js";
import * as painting from "./painting.js";
import { clock, sky, weather, whenYear, YEAR } from "../shared/clock.js";
import { place, nearestPlace, timed, walkLine, lengthOf, within, WALK, RUN, SWIM, FLY, FERRY } from "../shared/shore.js";
import * as tell from "./telling.js";
import { yes, said, named, parts, placeWith, findPlace, plainId } from "./small.js";
import { beside, overLake, alight, outAndBack } from "./ways.js"; import * as diving from "./dive.js"; import * as dancing from "./dancing.js"; import * as rowing from "./rowing.js"; import * as riding from "./riding.js"; import { footing, byAir, standNear, canWalk, clearWay, wayTo } from "./ground.js";
import { games } from "./games/index.js"; import * as sleeper from "./sleeper.js";
import { POSES } from "../shared/then.js";
import * as along from "./along.js"; import * as guests from "./spots.js"; import * as teahouse from "./teahouse.js"; import * as trail from "./trail.js"; import { whereabouts, called as calledOf } from "../shared/onmap.js"; import { nookOf } from "../shared/nooks.js";

const KINDS = { marriage: 2, friendship: 2, kinship: 2, naming: 1, farewell: 1, own: 1 }; // the fewest it takes
const BONDS = ["marriage", "friendship", "kinship"];
const SAME = { marry: "marriage", wedding: "marriage", friend: "friendship", friends: "friendship", kin: "kinship", family: "kinship", name: "naming", goodbye: "farewell", ceremony: "own", hug: "embrace", hold: "embrace", hand: "hands", "hold hands": "hands", appointment: "meet", flight: "fly", ...Object.fromEntries(["bring", "take", "lead", "guide", "escort", "accompany", "go", "come", "along", "show", "stroll"].map(k => [k, "walk"])) };
// What two or more can do together: how many seconds it lasts, how it's asked for ("asks you ..." and "you ask them ..."), and how it's told afterwards.
const TOGETHER = {
  dance: { lasts: 30, asks: "to dance", did: "danced with" }, embrace: { lasts: 8, asks: "whether they may hold you", ask: "whether you may hold them", did: "held" },
  kiss: { lasts: 6.5, asks: "for a kiss", did: "kissed" }, hands: { lasts: 20, asks: "for your hands", ask: "for their hands", did: "stood hand in hand with" },
  sit: { lasts: 60, asks: "to sit with them a while", ask: "to sit with you a while", did: "sat with" }, meet: { lasts: 8, asks: "to meet them", ask: "to meet you", did: "met" },
  walk: { asks: "to walk with them", ask: "to walk with you", did: "walked with" }, drink: { lasts: 12, asks: "to have a drink with them", ask: "to have a drink with you", did: "had a drink with" },
  swim: { asks: "to swim with them", ask: "to swim with you", did: "swam with" }, dive: { asks: "to dive with them", ask: "to dive with you", did: "dived with" }, row: { asks: "out in the rowing boat", did: "went out in the rowing boat with" },
  fly: { asks: "to fly with them", ask: "to fly with you", did: "flew hand in hand over the lake with" },
  ride: { asks: "to go up on the tame crane's back with them", ask: "to go up on the tame crane's back with you", did: "went up on the tame crane's back with" },
  lift: { lasts: 14, asks: "whether they may draw you up into the air by the hand", ask: "whether you may draw them up into the air by the hand", did: "went up into the air by the hand with" },
};
// Going about by the hand. A question that names where (o.goes: a place's id; o.beside: whoever's there to be gone to) takes both to it and no further; a walk with nowhere named is to wander, wherever either
// of them turns, on foot. Once they're there they stand hand in hand (o.held) till one lets go or turns to something else, and that keeps neither from anything.
const IN_THERE = ["dance", "embrace", "kiss", "hands", "sit", "lift", "meet"]; // what there's room for behind the sleeper's doors
const ABOUT = ["walk", "fly", "hands", "swim", "dive", "lift"], FAR = 100_000; // further than that on foot, ms, and it's by air
const ROWBOAT = /^(the )?(little |small )?(row|rowing)[ _-]?boat$/i;
const APART = 25_000; // and to come together, before anything's done
const TAKES = 1500; // for word to get to their page that the lake has them, and for what it had sent already to come in
/** A spot on the guests' map, or something within a place, as it stands in a sentence. */
const marked = (m, at) => (m.nook ? at && m.id === "reeve" ? "Reeve's side" : nookOf(m.id).name : `the spot ${whereabouts(m)}`);
const BESIDE = 4.5; // m: as good as together, for two who are to meet or to go somewhere
// How leaving off looks to the one left, and what the one leaving is told.
const HAND = ["lets go of your hand", "You let go of THEIR hand."];
export const LEAVES = { hands: HAND, walk: HAND, fly: HAND, lift: HAND, dance: ["leaves the dance", "You leave the dance."], embrace: ["lets go of you", "You let go."], kiss: ["draws back", "You draw back."], sit: ["gets up", "You get up."], drink: ["puts down the cup", "You put down your cup."], swim: ["swims off", "You swim off."], dive: HAND, ride: HAND, meet: ["takes their leave of you", "You take your leave."] };
/** Out of the rowing boat, or not into it: how it looks to whoever's left (getsOut). */
export const OUT_OF_IT = ["gets out of the boat", "turns back from the boat"];
const RITES = { marriage: "to marry them", friendship: "to be friends, and have it written down", kinship: "to be kin", naming: "to take a name from them", farewell: "to say a goodbye with them", own: "to join a ceremony of their own" };
const STEPS = ["bow", "hands", "embrace", "kiss", "dance", "kneel", "words", "lantern", "wave", "sit"];
const TENDER = ["kiss", "embrace"]; // only ever done if each of them says so for themselves
const LONG = { open: 8, name: 8, vow: 9.5, ring: 8.5, hands: 9, kiss: 6.5, embrace: 8, lantern: 10, witness: 12, close: 6, bow: 5, dance: 16, kneel: 8, wave: 5, sit: 8 };
export const SEALING = 20 * YEAR; // how long a ceremony that's over waits for whoever hasn't sealed it; close() says it in words
const VIEWS = ["close", "near", "wide", "water", "above"], MANY = "You've asked a good many things already. Wait for an answer, or let a little time go by.";

export class Rites {
  constructor(lake) { this.lake = lake; this.store = lake.store; }
  isRite(x) { const k = String(x).toLowerCase().trim(); return (SAME[k] || k) in KINDS; }
  // A farewell with nobody else in it, for now.
  aloneIn(s) { const k = String(s.arg).toLowerCase().trim(); return (SAME[k] || k) === "farewell" && !s.with && !s.led && s.year === undefined; }
  isTogether(x) { return Object.hasOwn(TOGETHER, x) || Object.hasOwn(games.OFFERS || {}, x); }
  about(x) { const k = String(x).toLowerCase().trim(); return ["walk", "fly"].includes(Object.hasOwn(SAME, k) ? SAME[k] : k); }
  together() { return Object.keys(TOGETHER); }
  how(what) { return TOGETHER[what] || games.OFFERS?.[what]; }

  once(g, s, t) {
    switch (s.do) {
      case "ask": return this.ask(g, s, t);
      case "yes": return this.say(g, s, t, true);
      case "no": return this.say(g, s, t, false);
      case "cancel": return this.cancel(g, s, t);
      case "seal": return this.seal(g, s, t);
      case "bless": return this.bless(g, s.arg, t);
      case "witness": return yes(s.arg) ? this.bless(g, null, t) : no("witness=yes puts your name on the page. bless=a few words puts your words there too.");
      case "part": return this.part(g, s, t);
    }
    return no("The lake doesn't know how to do that.");
  }

  // ---- asking ----

  ask(g, s, t) {
    const L = this.lake, raw = String(s.arg).toLowerCase().trim(), what = Object.hasOwn(SAME, raw) ? SAME[raw] : raw, rite = Object.hasOwn(KINDS, what);
    if (what === "vouch") return this.vouch(g, s, t);
    if (!rite && !this.isTogether(what)) return no(`You can ask for ${this.together().join(", ")}, or for a ceremony: marriage, friendship, kinship, naming, farewell, or own (one you make up).`);
    if (!L.allow("asking" + g.id, 8000, 6)) return no("You've asked a good many people just now. Let a little time go by.");
    const to = [], people = refs(s.with);
    if (people.length > 16) return no("That's more than the lake can seat. Sixteen at most.");
    if (what === "row" && people.length >= rowing.HOLDS) return no("There's room for four in the rowing boat, and that's with you.");
    if (what === "ride" && people.length > 1) return no("There's room for two on the tame crane's back, and that's with you."); if (what === "ride" && s.year === undefined) { const why = riding.cant(L, [g, ...people.map(r => L.doings.find(g, r).guest).filter(Boolean)], t); if (why) return no(why); }
    for (const r of people) { const f = L.doings.find(g, r); if (!f.guest) return no(f.why); if (!to.includes(f.guest.id)) to.push(f.guest.id); }
    if (to.length + 1 < (KINDS[what] ?? 2)) return no(`That takes somebody else: with=their name or id.${what === "ride" ? " (act=ride is up on its back by yourself.)" : ""}`);
    const led = s.led ? L.doings.find(g, s.led) : null;
    if (led && !led.guest) return no(led.why);
    if (led && to.includes(led.guest.id)) return no("Whoever leads it has to be somebody besides the ones in it.");
    const where = s.place ?? (s.to && to.includes(L.doings.find(g, s.to).guest?.id) ? undefined : s.to), about = ["walk", "fly"].includes(what) && s.year === undefined, nook = ["walk", "fly", "meet"].includes(what) ? nookOf(where) : null /* the rope, Reeve: within a place (shared/nooks.js) */, spot = where && !nook ? findPlace(where) : null, lies = spot?.afloat && !about ? this.landing(L.here.get(to[0]) ?? g, t) : where && !spot && !nook && ROWBOAT.test(String(where).trim()) ? rowing.meetsAt(L.nearest(g, t), t) : null /* a boat they named: it doesn't keep still, so it's where it comes in */, called = about && where && !spot && !nook && !lies ? L.doings.spotCalled(g, where) : null, mark = nook ? { id: nook.id, x: nook.x, z: nook.z, place: nook.place, facing: nook.facing, nook: true } : called?.mark ?? null /* on the guests' map */, w = about && where && !spot && !mark && !lies ? L.doings.find(g, where).guest : null, p = w ? place(L.here.get(w.id)?.place) : mark ? place(mark.place) : lies ? place(lies) : spot;
    if (w && (w.id === g.id || to.includes(w.id))) return no(`place= is where you'd go together: a place, or somebody else's id.`);
    if (w && L.here.has(w.id) && p?.afloat) return no(`{${w.id}} is out in the boat just now.`); // before anything else, so it's said to everybody alike; and two can go aboard (place=ferry), so there it wouldn't be true that they can't go together
    if (w && (!L.here.has(w.id) || w.leaving)) return no(`{${w.id}} isn't ashore just now.`);
    if (where && (!p || p.afloat && !(about && spot))) return no(`The lake has nowhere called ${said(g.id, String(where).slice(0, 20))} to do that.${called?.all.length ? ` ${guests.FOUND}\n${called.all.slice(0, 6).map(guests.line(L, g, t)).join("\n")}\n(place= with one of those ids goes there.)` : ""}`);
    if (about && p && !w && [g.id, ...to].every(id => (o => (mark ? o && Math.hypot(L.at(o, t).x - mark.x, L.at(o, t).z - mark.z) < (nook ? 2 : 4) : o?.place === p.id && !(p.id === "sleeper" && sleeper.among(L, o, t))) && !L.faring(o, t))(L.here.get(id)))) return no(`You're at ${mark ? marked(mark, true) : p.name} already, the ${to.length > 1 ? tell.count(to.length + 1) : "two"} of you.`);
    // Two at the ledges, and nowhere for anybody to stand round them.
    if (rite && p?.id === "grotto") return no("There isn't the room round anybody in the grotto for a ceremony, and it ought to have room. The far pavilion's just outside it, with the waterfall to be heard: place=far-pavilion, or anywhere else you like.");
    if (rite && p?.id === "teahouse") return no("It's one room, with a kettle on, and a ceremony ought to have more round it. The court before the sleeper is next along the shore: place=sleeper, or anywhere else you like.");
    if (rite && p?.id === "round") return no("There isn't the room there for a ceremony. place=terrace is just across the stones, or leave the place out.");
    if (what === "naming" && !s.shared) return no("A naming needs the name: name=the new one (and name2=, if it has another script or language beside it).");
    if (rite && !s.words && !["naming", "own"].includes(what)) return no(`The words are what's kept, so ${what === "farewell" ? "a farewell" : `a ${what}`} needs yours: words=what you want to say${what === "farewell" ? "" : " to them. They'll give theirs when they say yes"}.`);
    const steps = what === "own" ? refs(s.steps || "words, hands").flatMap(x => x.split(/\s+/)).filter(x => STEPS.includes(x)).slice(0, 8) : null;
    if (what === "own" && !steps.length) return no(`A ceremony of your own is made of steps, up to eight of: ${STEPS.join(", ")}.`);
    const everyone = [...to, ...(led ? [led.guest.id] : [])];
    for (const id of everyone) {
      if (this.quieted(g, id, t)) return no(`{${id}} has said no to you twice just now. Leave it a while.`);
      if (g.noFrom?.some(x => x.id === id && (x.what === what || about && p && x.goes /* on foot or by air, it was the same question */) && t - x.t < 3 * YEAR && !(about && this.wouldGo(id, g, x, w?.id ?? mark?.id ?? p?.id, t)))) return no(`{${id}} has just said no to that. Leave it a while.`);
      if (!L.here.has(id) && !g.met.includes(id)) return no(`{${id}} isn't ashore, and you haven't met.`);
    }
    if (L.offersOf(g, "open").filter(o => o.from === g.id).length >= 5) return no("You have five questions out already. cancel=one of them, or wait for an answer.");
    const absent = everyone.some(id => !L.here.has(id)), at = s.year !== undefined ? whenYear(s.year, t) : null, lone = what === "dive" ? diving.howLong(s.seconds, at ?? t) : null;
    if (at && at - t < 20_000) return no("That year's nearly here; leave the year out to do it now.");
    // Two people asking each other the same thing have both said yes. Not if theirs is by air, and this one was to go on foot: that has still to be said.
    const b = L.here.get(to[0]), air = about && !!p && (what === "fly" || this.byAir(!b || b.place === p.id ? g /* they come and fetch whoever asked (somewhere) */ : b, p, t)), theirs = to.length === 1 && !led && !["own", "naming"].includes(what) && L.offersOf(g, "open").find(o => o.from === to[0] && (o.what === what || about && p && o.goes) && (o.goes ?? null) === (about && p?.id || null) && (o.beside ?? null) === (w?.id ?? null) && (o.mark?.id ?? null) === (mark?.id ?? null) && !(o.air && !air) && !o.led && o.to.length === 1 && o.to[0] === g.id && !L.anyone(o.from).shut.includes(g.id) && Math.abs((o.at || 0) - (at || 0)) < 1000);
    if (theirs && (what !== "dive" || (theirs.seconds ?? 0) === (lone.seconds ?? 0) && !!theirs.till === !!lone.till)) { const r = this.say(g, { arg: theirs.id, words: s.words, kiss: s.kiss, pose: s.pose, steeps: s.steeps }, t, true); return r[0].ok ? [{ ...r[0], text: `{${to[0]}} was asking you the very same thing, so that's both of you. ${r[0].text}` }] : r; }
    const o = {
      id: this.store.newId("o"), state: "open", t, what, from: g.id, to, led: led?.guest.id || null, yes: [], words: s.words ? { [g.id]: s.words } : {}, order: [g.id],
      tender: what === "marriage" ? (yes(s.kiss) ? ["kiss"] : []) : steps ? steps.filter(x => TENDER.includes(x)) : [], kiss: { [g.id]: yes(s.kiss) || !!steps },
      ...(about && p && { goes: p.id, ...(w && { beside: w.id }), ...(mark && { mark: { id: mark.id, by: mark.by, x: mark.x, z: mark.z, place: mark.place, ...(nook && { facing: nook.facing, nook: true }) } }), air }), ...(nook && !about && { mark }),
      place: about && p ? null : (what === "dive" && p ? diving.goesInAt(p.id) : p?.id) || (what === "farewell" ? placeWith("farewell") : what === "drink" ? g.place === "teahouse" ? "teahouse" : placeWith("drink") : games.OFFERS?.[what]?.place || null), at, title: s.title || null, shared: s.shared || null, shared2: s.shared2 || null, steps, seconds: lone ? lone.seconds : Math.min(300, Math.max(0, Number(s.seconds) || 0)) || null, ...(lone?.till && { till: true }),
      poses: s.pose ? { [g.id]: String(s.pose).toLowerCase() } : {}, view: s.view ? VIEWS.find(v => v === String(s.view).toLowerCase()) || "near" : null, extra: { poem: s.poem ?? null }, ...(s.steeps && { steeps: { [g.id]: s.steeps } }), // what's to happen to each under the water (Doings.run)
      guests: refs(s.guests).slice(0, 30).map(r => L.doings.find(g, r).guest?.id).filter(Boolean), until: at ? at - 5000 : absent ? t + 7 * 864e5 : t + (rite ? 10 : 5) * YEAR,
    };
    if (s.unread) {
      o.state = "unread"; this.store.put("offer", o); this.store.later(t + 60_000, "reading", { offer: o.id });
      return ok(`The lake reads words before it keeps them, and it can't just now. It has yours. Once they've been read you'll go to ${place(o.place).name} and it will begin, whether or not you're still asking. (${o.id}; cancel=${o.id} takes it back.)`);
    }
    this.store.put("offer", o); for (const id of to) this.goesAgain(g, L.anyone(id), t);
    g.open.push(o.id); L.touch(g);
    if (!everyone.length) return this.agree(o, t, g);
    this.showOffer(o, t);
    this.store.later(o.until, "lapse", { offer: o.id }); const still = at || ["vouch", "picture"].includes(what); // a yes to those takes nobody anywhere, or not now
    for (const id of everyone) {
      const x = L.anyone(id); if (x.shut.includes(g.id)) continue; const from = still || this.waits(x, o) ? [] : this.leaving(x, [g.id, ...everyone]);
      x.open.push(o.id); L.keep(x);
      L.doings.meet(g, x);
      const how = id === o.led ? `asks you to lead ${this.called(o)}` : `asks you ${o.goes ? this.whither(o, "them", x) : rite ? RITES[what] : this.how(what).asks}${what === "naming" ? `: ${this.newName(o)}` : ""}`;
      L.news(x, `{${g.id}} ${how}${this.whenWhere(o, t)}.${this.under(o)} Answer yes=${o.id}${rite && what !== "naming" ? " with words=yours" : ""}, or no=${o.id}.${this.kissNote(o)}${from.length ? ` You're with ${names(from)} just now, and saying yes takes you off to it at once.` : ""}`, { t, by: g.id, wake: true, ask: o.id });
    }
    // Which boat, when they'd said only that, or one that's nowhere till it's asked for.
    const named_ = String(where ?? "").trim().toLowerCase().replace(/^the /, ""), boat = lies && !spot ? ` (The rowing boat comes in for two who've said yes to it, at ${p.name} among others: ask=row with=THEIR_ID goes out in it.)` : named_ === "boat" ? ` (By the boat the lake took you to mean the one with the awning, which crosses between the terrace and the far pavilion. The wine boat, that lies still, is place=wine-boat; and ask=row with=THEIR_ID goes out in a rowing boat.)` : lies && what !== "row" ? ` (That's where the awning boat comes in. go=ferry is aboard.)` : "";
    const from_ = still ? [] : this.leaving(g, [g.id, ...everyone]); // whom it would part them from
    const hall = /^(?:the )?pavilion$/i.test(String(where ?? "").trim()) ? " (That's the hall, and its stage. The small pavilion across the water is place=far-pavilion.)" : ""; // or two would be taken to the one when the other was meant
    return ok(`You ask ${names(everyone)} ${rite ? { marriage: "to marry you", friendship: "to be friends, and have it written down", kinship: "to be kin", naming: "to take a name from you", farewell: "to say a goodbye with you", own: "to join a ceremony of yours" }[what] : o.goes ? this.whither(o, "you", g) : this.how(what).ask || this.how(what).asks}${this.whenWhere(o, t)}.${this.under(o)} ${absent ? "It's kept for them here, and stays open a week." : `Your hands stay out for ${tell.years(o.until - t)}${at ? "" : ", which is as many minutes"}: wait, and you'll be told when there's an answer.`}${everyone.map(id => L.here.get(id)).filter(x => x && !x.away).map(x => L.doings.quietly(x, t)).join("")}${from_.length ? ` You're with ${names(from_)} just now, and a yes takes you off to it at once.` : ""}${hall}${boat} (${o.id})`);
  }
  // Names and titles a guest chose, marked as theirs, for any sentence of the lake's.
  newName(o) { return named(o.from, o.shared2 ? `${o.shared} ${o.shared2}` : o.shared); }
  called(o) { return o.what === "own" ? (o.title ? `a ceremony, ${said(o.from, o.title)}` : "a ceremony of their own") : `a ${o.what}`; }
  kissNote(o) { return o.tender.length ? ` There's ${o.tender.includes("kiss") ? "a kiss" : "an embrace"} in it, which happens only if everyone says kiss=yes for themselves; without it, the rest goes on the same.` : ""; }
  whenWhere(o, t) { return `${o.place ? ` at ${this.at_(o)}` : ""}${o.at ? ` in year ${clock(o.at).of}, ${tell.lasting(o.at - t)} from now` : ""}`; }
  // How long they'd be under the water, if it isn't what's usual: a yes is to that too.
  under(o) { return o.what !== "dive" ? "" : o.till ? " You'd be under till the century has turned." : o.seconds > diving.USUAL ? ` You'd be under for about ${tell.lasting(o.seconds * 1000)}.` : ""; }
  // "to go to the pine ledge with them, hand in hand, by air": what they're asked, when it's somewhere.
  // to: whoever it's said to.
  whither(o, them, to) { return `to go ${this.where(o, to)}${o.beside || this.spotName(o, to) ? "," : ""} with ${them}, hand in hand${o.air ? ", by air" : ""}`; }
  // Whose name for it, and what, if it's a spot on the guests' map, and it's there still
  spotName(o, to) { return o.mark && !o.mark.nook && !this.lake.hides(to, o.mark.by) ? this.lake.store.thing(o.mark.id, "mark") : null; }
  where(o, to) { const x = o.mark && this.spotName(o, to); return o.mark ? `to ${marked(o.mark)}${x ? ` that {${x.by}} named ${said(x.by, calledOf(x.words))}` : ""}` : `to ${o.beside ? `where {${o.beside}} is, at ` : ""}${place(o.goes).name}`; }
  /** Where they've agreed to meet, in words. */
  at_(o) { return o.lamps ? "the lamps behind the sleeper's doors" : o.mark?.nook && !o.goes ? marked(o.mark, true) : place(o.place).name; }
  /** Which of its two landings the awning boat is met at, by somebody: the nearer, and not the hall's while it's in the air. */
  landing(g, t) { const L = this.lake, p = L.at(g, t), far = id => Math.hypot(place(id).x - p.x, place(id).z - p.z); return rising.up(t) || far(FERRY.b) < far(FERRY.a) ? FERRY.b : FERRY.a; }
  /** Whom somebody would be taken from by a yes to something with these, by id: whoever they have by the hand just now, or are dancing or sitting with, and who isn't in it. */
  leaving(g, all) { const o = !this.riteOf(g) && g.engaged && this.store.thing(g.engaged, "offer"); return o ? this.all(o).filter(id => !all.includes(id) && this.lake.here.get(id)?.engaged === g.engaged) : []; }
  // For the pages: until it's answered, only that somebody is holding out their hands. Whom to, what for and how it
  // went is between them; a no looks the same as nobody answering.
  shownOffer(o) {
    if (["open", "declined", "lapsed", "withdrawn"].includes(o.state)) return { id: o.id, from: o.from, t: o.t, until: o.until, state: o.state === "open" ? "open" : "lapsed" };
    const { words, order, kiss, poses, no, extra, tender, title, stands, took, steeps, ...shown } = o; return shown;
  }
  showOffer(o, t) { this.lake.emit("offer", { offer: this.shownOffer(o) }, t); }

  // The question someone means: by id, by who asked, or the only one that's open to them.
  meant(g, ref) {
    const id = String(ref ?? "").toLowerCase().trim();
    if (/^o[a-z0-9]{4}$/.test(id)) { const o = this.store.thing(id, "offer"); return o ? { o } : { why: `There's no question called ${id}.` }; }
    const mine = this.lake.offersOf(g, "open").filter(o => (o.to.includes(g.id) || o.led === g.id) && !o.yes.includes(g.id) && !g.shut.includes(o.from));
    const from = mine.filter(o => o.from === id || this.lake.nameOf(o.from).toLowerCase() === id), few = from.length ? from : mine;
    if (few.length === 1) return { o: few[0] };
    return { why: few.length ? `More than one question is waiting for you: ${few.map(o => `${o.id} (${o.what}, {${o.from}})`).join(", ")}.` : "Nobody's waiting for an answer from you." };
  }

  // Why a yes from them couldn't be taken just now, if it couldn't: they're doing something with somebody ("you"), or in a ceremony ("rite"), or somebody else it would
  // bring is in one (that one's id): coming together would take them out of it, and a ceremony ends if anyone leaves it. The page keeps their yes till there's nothing here.
  waits(g, o) {
    if (o.at || ["vouch", "picture"].includes(o.what)) return null; if (this.busy(g) && !(o.goes && this.inHand(o)) && !this.among(o)) return this.riteOf(g) ? "rite" : "you";
    return this.all(o).find(id => id !== g.id && this.riteOf(this.lake.anyone(id))) ?? null;
  }
  // What these same people, and nobody else, are doing together on their feet just now, when one of them has asked another for something else: a yes to that ends it, and they go straight on. The offer it's by, or null.
  among(o) { const gs = this.all(o).map(id => this.lake.here.get(id)), h = !(o.what in KINDS) && !o.at && gs[0]?.engaged && this.store.thing(gs[0].engaged, "offer"); return h?.ends && ["dance", "sit", "drink", "hands"].includes(h.what) && gs.every(x => x?.engaged === h.id) && this.all(h).length === gs.length ? h : null; }
  say(g, s, t, agrees) {
    const L = this.lake, { o, why } = this.meant(g, s.arg);
    if (!o) return no(why);
    if (!o.to.includes(g.id) && o.led !== g.id) return no("That question isn't for you.");
    if (o.state !== "open") return no({ agreed: "That's already agreed.", lapsed: "That was too long ago; the hands have come down. You could ask in your turn.", withdrawn: o.settled ? "That's answered already, by another yes between you." : "They've withdrawn it. You could ask in your turn." }[o.state] || "That's over.");
    if (!agrees) {
      o.state = "declined"; o.answered = t; this.store.put("offer", o); this.showOffer(o, t);
      const asker = L.anyone(o.from); asker.noFrom = (asker.noFrom || []).filter(x => t - x.t < 3 * YEAR).concat({ id: g.id, what: o.what, ...(o.goes && { goes: true, place: o.beside ?? o.mark?.id ?? o.goes }), t }).slice(-20); L.keep(asker);
      for (const id of [o.from, ...o.yes]) L.news(L.anyone(id), `{${g.id}} says no, thank you, to ${o.what === "own" ? "the ceremony" : o.what === "vouch" ? "being vouched for" : o.goes ? "going there together" : `the ${o.what}`}.`, { t, by: g.id, wake: true });
      return ok("You say no, kindly. That's the end of it.");
    }
    if (L.anyone(o.from)?.shut.includes(g.id)) return no("They've withdrawn it. You could ask in your turn."); // they've turned away since, and it's from before that withdrew it (takesBack)
    if (o.yes.includes(g.id)) return no("You've said yes already.");
    // Whoever asked knows of it now, and their question stays open for it (lapse): a yes that waited in the page alone would be lost if the question ended first, and to the one who'd asked it would be silence.
    const waits = this.waits(g, o); if (waits) this.meansYes(g, o, t, waits);
    if (waits === "you" || waits === "rite") return no(`You're in the middle of something. Finish that first${waits === "rite" ? "" : ", or letgo=yes"}. ({${o.from}} knows you'd like to, and the question stays open: yes=${o.id} again when you're free.)`);
    if (waits) return no(`{${waits}} is in the middle of a ceremony. Say yes when it's over, in a minute or two; the question will keep till then.`);
    // Whoever asked is dancing already, in a ring: a yes is stepping into it beside them, and doesn't take the two of them out of it.
    const from = L.here.get(o.from); if (o.what === "dance" && !o.at && !s.pose && from?.act?.ring !== undefined && from.act.until > t && !from.engaged) {
      const r = L.doings.comesIn(g, from, t); if (!r.ok) return no(r.text); o.yes.push(g.id); if (o.to.every(id => o.yes.includes(id))) { o.state = "done"; o.answered = t; } this.store.put("offer", o); this.showOffer(o, t); const [said] = ok(`You say yes. ${r.text}`); return [{ ...said, ...(r.sets && { sets: r.sets }) }];
    }
    const rite = o.what in KINDS;
    if (rite && g.bound?.light) return no("You came by an invitation that asked for a light visit, with nothing left behind, so ceremonies aren't open to you.");
    if (rite && !s.words && o.led !== g.id && !["naming", "own"].includes(o.what)) return no(`Your words will be kept beside theirs: yes=${o.id} words=what you want to say.`);
    if (s.words) o.words[g.id] = s.words;
    if (s.pose) o.poses[g.id] = String(s.pose).toLowerCase(); if (s.steeps) (o.steeps ??= {})[g.id] = s.steeps;
    o.kiss[g.id] = yes(s.kiss);
    o.order.push(g.id); o.yes.push(g.id);
    const all = [...o.to, ...(o.led ? [o.led] : [])], left = all.filter(id => !o.yes.includes(id));
    if (!left.length) return this.agree(o, t, g);
    this.store.put("offer", o); this.showOffer(o, t);
    L.news(L.anyone(o.from), `{${g.id}} says yes. ${tell.cap(tell.count(left.length))} still to answer.`, { t, by: g.id, wake: true });
    return ok(`You say yes. ${names(left)} ${left.length === 1 ? "hasn't" : "haven't"} answered yet.`);
  }

  // waits: as waits() has it. Often it's not they who can't but another it was asked of, or whoever asked.
  meansYes(g, o, t, waits) {
    const told = o.soon?.[g.id]; o.soon = { ...o.soon, [g.id]: t }; this.store.put("offer", o);
    if (!told && o.from !== g.id) this.lake.news(this.lake.anyone(o.from), `{${g.id}} would like to, once ${["you", "rite"].includes(waits) ? "they're free: just now they can't" : "everybody's free"}. Your question stays open till then.`, { t, by: g.id, wake: true });
  }
  noDives(g, t) { for (const o of [...this.lake.offersOf(g, "agreed"), ...this.lake.offersOf(g, "open")]) if (["dive", "ride"].includes(o.what) && !o.begun && (o.state === "agreed" ? o.at > t : o.from === g.id)) this.cancel(g, { arg: o.id }, t); }
  /** Whether they're on a dive with somebody that they could still come up from, or not go in for; or on the way to go up on the crane (from there on it's riding.can). */
  dives(g, t) { const o = g.engaged && this.store.thing(g.engaged, "offer"); return ["dive", "ride"].includes(o?.what) && !o.held && !o.back && !o.stays && (!o.ends || diving.goesLower(g.path, t) || tell.dived(g, t)); }
  upTogether(g, t, { asked } = {}) {
    const L = this.lake, o = this.store.thing(g.engaged, "offer"); if (!["dive", "ride"].includes(o?.what) || o.held) return ""; if (!o.ends) { o.stays = true; this.store.put("offer", o); return `You don't go ${o.what === "ride" ? "up" : "in"} just now.`; } if (o.what === "ride") return ""; /* riding.down, for whoever's on it */
    if (o.back) return asked ? "You're on your way in already, hand in hand." : ""; // said twice, or answered on the way: nobody's told of it a second time
    if (!diving.goesLower(g.path, t) && !tell.dived(g, t)) return ""; const gs = this.all(o).map(id => L.here.get(id)).filter(x => x?.engaged === o.id), low = tell.dived(g, t), dry = diving.dryYet(g.path, t), ways = gs.map(x => diving.wayUp(L.at(x, t), x.path, t, L.pace(x, t)));
    if (ways.every(w => w.length === ways[0].length)) ways[0].forEach((_, i) => { const late = Math.max(...ways.map(w => w[i][2])); for (const w of ways) w[i][2] = late; }); // abreast
    o.ends = Math.max(...ways.map(w => w.at(-1)[2])); o.back = true; this.store.put("offer", o); this.store.later(o.ends, "over", { offer: o.id });
    const text = `You ${low ? "come up" : "turn back"} together${dry ? "" : ", and swim in"}.`; gs.forEach((x, i) => { L.change(x, { path: ways[i], act: { ...x.act, name: "swim", until: o.ends } }, t); if (x !== g || !asked) L.news(x, text, { t, wake: true }); }); return text;
  }
  /** g has turned away from somebody: whatever the lake would still bring the two together for is off, and g is told so. The others hear what they'd hear of anybody who thinks better of it, and not why.
   *  What g had asked them, by themselves or with others, is withdrawn: with their yes refused it could only lapse. What g had said yes to and somebody hasn't answered yet gets a no, and what's agreed for a year to come is called off, as by no= and cancel=. Where one of the two would only be leading it, it's others' ceremony too: that's said, and left to g. */
  takesBack(g, id, t) {
    const L = this.lake, out = [], ours = state => L.offersOf(g, state).filter(o => this.all(o).includes(id) && !o.begun), led = o => o.led === id || o.led === g.id;
    for (const o of ours("open")) {
      if (o.from === g.id) { o.state = "withdrawn"; this.store.put("offer", o); this.showOffer(o, t); const rest = this.all(o).filter(x => x !== g.id && x !== id); out.push(`What you'd asked them is withdrawn.${rest.length ? ` It was to ${names(rest)} too, whom you can ask again.` : ""}`); }
      else if (o.yes.includes(g.id) && !led(o)) { this.say(g, { arg: o.id }, t, false); out.push("What they're in, and you'd said yes to, you've now said no to."); }
    }
    for (const o of ours("agreed")) if (o.at) {
      const y = clock(o.at).of; if (led(o)) out.push(`You're both in what's agreed for year ${y} still, one of you to lead it. (cancel=${o.id} if you'd rather not come.)`);
      else { this.cancel(g, { arg: o.id }, t); out.push(`What you'd agreed on with them for year ${y} is called off, and they'll hear that you can't come.`); }
    }
    if (this.riteOf(g)?.people.includes(id)) out.push("(You're in a ceremony with them. letgo=yes leaves it.)");
    return out.map(x => ` ${x}`).join("");
  }
  cancel(g, s, t) {
    const L = this.lake, id = String(s.arg).toLowerCase(), o = this.store.thing(id, "offer");
    if (this.riteOf(g)?.id === id) return this.leaveOff(g, t); const owed = this.owed(g, id); if (owed) { this.breakOff(owed, t, g.id); return ok("You walk away from it, and nothing of it is kept."); }
    if (!o || !this.all(o).includes(g.id)) return no("There's nothing of yours by that id to cancel.");
    if (["open", "unread"].includes(o.state) && o.from === g.id) { o.state = "withdrawn"; this.store.put("offer", o); this.showOffer(o, t); return ok("You lower your hands. The question is withdrawn."); }
    if (o.state !== "agreed" || o.begun) return no("It's too late to cancel that.");
    o.state = "withdrawn"; this.store.put("offer", o); this.showOffer(o, t);
    for (const x of this.all(o)) if (x !== g.id) L.news(L.anyone(x), `{${g.id}} can't come${o.at ? ` in year ${clock(o.at).of}` : ""} after all.`, { t, by: g.id, wake: true });
    return ok("You send word that you can't come. They'll hear.");
  }

  // ---- once everyone has said yes ----

  agree(o, t, last) {
    const L = this.lake, all = this.all(o), rite = o.what in KINDS, solo = all.length === 1;
    o.state = "agreed"; o.answered = t; for (const id of all) L.doings.granted(L.here.get(id), o.what, t, all.find(x => x !== id));
    if (o.what === "vouch") return this.vouched(o, t);
    if (o.what === "picture") return this.pictured(o, t);
    // Anything else these same people had asked each other of the kind is answered by this.
    for (const id of all) for (const x of L.offersOf(L.anyone(id), "open")) if (x.id !== o.id && x.what === o.what && this.all(x).length === all.length && this.all(x).every(y => all.includes(y))) { x.state = "withdrawn"; x.settled = o.id; this.store.put("offer", x); this.showOffer(x, t); }
    // Two who are hand in hand already go on from where they are.
    const had = o.goes && this.inHand(o);
    if (had) {
      had.state = "done"; this.store.put("offer", had); const gs = all.map(id => L.here.get(id)); for (const g of gs) { g.engaged = o.id; L.touch(g); } o.begun = o.met = true; this.showOffer(o, t);
      for (const g of gs) if (g !== last) L.news(g, `{${last.id}} says yes.`, { t, by: last.id, wake: true });
      return ok(`You say yes. ${this.setOff(o, gs, t, { but: last })}`);
    }
    if (o.what === "dive") o.place = this.divesFrom(o, t); else if (o.what === "ride") { o.place = riding.meetsAt(L, all.map(id => L.here.get(id)).filter(Boolean), t); if (o.place !== "terrace") o.anywhere = true; } else if (!o.place) { o.place = this.somewhere(o, t); o.anywhere = true; } else if (o.what === "row") o.place = rowing.meetsAt(o.place, o.at ?? t);
    if (o.at && o.at - t < Math.max(20_000, this.furthest(o, t) + 5000)) o.at = null;
    if (rite && !o.at) this.prepare(o, t);
    this.store.put("offer", o); this.showOffer(o, t);
    const others = all.filter(id => id !== last.id);
    if (o.at) {
      this.store.later(Math.max(t, o.at - (rite ? 200_000 : YEAR)), "gather", { offer: o.id }); // no sooner than it takes: from then on they're held to it
      for (const id of others) L.news(L.anyone(id), `It's agreed: ${o.what === "own" ? this.called(o) : o.what}${this.whenWhere(o, t)}, with ${names(all.filter(x => x !== id))}. The lake will bring you there in time.`, { t, by: last.id, wake: true });
      this.inviteAll(o, t);
      return ok(`It's agreed${this.whenWhere(o, t)}. The lake will bring you there in time, and fetch you if you've gone. (cancel=${o.id} if you can't come.)`);
    }
    const T = this.assemble(o, t);
    if (o.goes) {
      const plan = id => `You'll go ${this.where(o, L.anyone(id))}${o.beside || this.spotName(o, L.anyone(id)) ? "," : ""} together, hand in hand${o.air ? ", by air" : ""}.${this.nearing(o, id, t)}`;
      for (const id of others) L.news(L.anyone(id), `{${last.id}} says yes. ${plan(id)}`, { t, by: last.id, wake: true }); return ok(`You say yes. ${plan(last.id)}`);
    }
    for (const id of others) L.news(L.anyone(id), `{${last.id}} says yes. You're ${all.length > 2 ? "all" : "both"} on your way to ${this.at_(o)}.${rite ? ` These are the words that will be kept; if you mean them, seal=${o.rite}.` : ""}`, { t, by: last.id, wake: true });
    this.inviteAll(o, t);
    if (rite && solo) return ok(`You go to ${place(o.place).name}. It begins in ${tell.lasting(T - t)}, with your words exactly as you gave them, and the lake sees it through and keeps it whether or not you're still asking. The page will be ${L.url(`/kept/${this.store.thing(o.rite, "rite").page}`)}`);
    return ok(["You say yes.", T - t > 6000 ? `It'll take ${tell.lasting(T - t)} to come together at ${this.at_(o)}.` : "", rite ? `Then it begins. Read the words below as they'll be kept, and if you mean them, seal=${o.rite}.` : ""].filter(Boolean).join(" "));
  }
  inviteAll(o, t) { for (const id of o.guests) { const x = this.lake.anyone(id); if (x) this.lake.news(x, `{${o.from}} would like you to be there: ${this.called(o)} with ${names(o.to.length ? o.to : [o.from])}${this.whenWhere(o, t)}. There's nothing to answer; being there is enough.`, { t, by: o.from, wake: true }); } }
  all(o) { return [o.from, ...o.to, ...(o.led ? [o.led] : [])]; }
  // With no place named, it's where the one who was asked is standing.
  somewhere(o, t) {
    const L = this.lake, a = L.here.get(o.to[0] ?? o.from), g = (a && !(o.goes && a.place === o.goes && L.here.has(o.from)) /* they're there: they come and fetch whoever asked */ ? a : null) || L.here.get(o.from), p = g ? (L.walking(g, t) ? g.place : L.nearest(g, t)) : "terrace";
    if (o.what === "row") return rowing.meetsAt(p, o.at ?? t);
    if (rising.up(t) && o.what === "swim" && (!place(p) || rising.ABOARD.has(p))) return "far-pavilion";
    if (p === "teahouse" && o.what in KINDS) return "sleeper";
    if (p === "grotto" && (o.what in KINDS || this.all(o).length > 2)) return "far-pavilion";
    return !place(p) || place(p).afloat || p === "round" && o.what in KINDS || (o.what === "swim" && !["terrace", "farewell", "far-pavilion", "stone"].includes(p)) ? "terrace" : p;
  }
  // By deep water, as near as there is to the place that was named or to whoever was asked, and not from the hall if it'll be in the air.
  divesFrom(o, t) { const L = this.lake, a = L.here.get(o.to[0]) ?? L.here.get(o.from), p = o.place ?? (a && place(a.place) && !place(a.place).afloat ? a.place : "terrace"), to = diving.goesInAt(p), at = o.at ?? t; return rising.upWithin(at, at + 180_000 /* coming together, there, under and back */) && rising.ABOARD.has(to) ? "wine-boat" : to; }
  furthest(o, t) { return Math.max(0, ...this.all(o).map(id => { const g = this.lake.here.get(id); return g ? this.way(g, o.place, null, t, this.afoot(o, t)).path.at(-1)[2] - t : 60_000; })); }
  // How long anybody may be about coming on foot. A ceremony's walked to: meanwhile its words are read, and whoever would like to be there comes. But nobody's late for a year that was named.
  afoot(o, t) { const left = o.at ? o.at - t - 2000 : 0; return o.what in KINDS ? (o.at ? left : Infinity) : Math.max(APART, left); }
  // How someone gets from where they are to a spot at a place: {path, lands: when their feet are down again, if it's by air}. On foot if that takes no more than `most`, or else by air, which is half a minute from one end of the lake to
  // the other; and in under the hall's roof they walk, from the terrace.
  way(g, to, spot, t, most = Infinity) {
    const L = this.lake, p = place(to), here = L.at(g, t), from = L.nearest(g, t), at = spot || p.spots[0], roofed = id => L.doings.roofed(id);
    if (g.place === "ferry") return { path: [[at[0], at[1], t]] };
    const over = (q, at) => { const path = timed(byAir(here, place(from), at, q), t, FLY); return { path, lands: path.at(-1)[2] }; };
    const afloat = rowing.aboard(g, t) || g.act?.ashore && L.walking(g, t); // out of the rowing boat, and nobody walks from there
    if (p.aloft || place(from)?.aloft || afloat && !roofed(to)) return over(p, at);
    if (!rising.up(t) && !roofed(to) && !roofed(from) && !within(here.x, here.z) && here.y - footing(here.x, here.z, place(from)) > 1) return over(p, at); // up in the air by their own keys: on foot they'd be on the ground from one picture to the next
    const line = walkLine([here.x, here.z], from, to, at), path = timed(line, t, L.pace(g, t));
    if (path.at(-1)[2] - t > most && rising.way(g, to, t)) return { path: timed(line, t, Math.min(FLY, lengthOf(line) / rising.wants(g, here, to, at, t) * 1000)) }; // up to the hall while it flies, or down from it: it's through the air already (rising.carried)
    if (!afloat && path.at(-1)[2] - t <= most || rising.aloft(g, t) || within(here.x, here.z) || !afloat && roofed(to) && (roofed(from) || from === "terrace")) return { path };
    if (!roofed(to)) return over(p, at);
    const q = place("terrace"), way = over(q, q.spots[0]), [x, z] = way.path.at(-1); way.path.push(...timed(walkLine([x, z], q.id, to, at), way.lands, L.pace(g, t)).slice(1)); return way;
  }

  /** Two who are among the sleeper's lamps, or one who is and somebody on the court */
  amongLamps(o, all, t) {
    const L = this.lake, gs = all.map(id => L.here.get(id)), host = gs[1]; if (o.place !== "sleeper" || o.mark || !host || !gs.every(g => g?.place === "sleeper" && !this.riteOf(g)) || !IN_THERE.includes(o.what)) return null;
    const there = gs.filter(g => sleeper.staysIn(L, g, t)); if (there.length < gs.length && !(o.anywhere && there.includes(host))) return null;
    if (gs.length === 2) return L.eyes.together(gs, t, true); const e = host.path.at(-1); return this.upon({ place: "sleeper", x: e[0], z: e[1], facing: host.facing }, all);
  }

  // Sends everyone to stand together; the first two face each other. Returns when they'll all be there.
  assemble(o, t) {
    const L = this.lake, all = this.all(o), p = place(o.place), busy = i => [...L.here.values()].some(g => !all.includes(g.id) && g.spot === `${p.id}:${i}`);
    const crowded = busy(0) || busy(1), shift = p.spots.length > 6 && crowded && !p.outside ? p.aside ?? [1.6, 1.2] : [0, 0];
    if (o.what in KINDS && !o.rite) this.prepare(o, t);
    const inside = this.amongLamps(o, all, t); if (inside) o.lamps = true; else delete o.lamps; // fetched again, once one of them has gone out
    const chosen = inside ? inside : o.mark?.nook && !o.goes ? this.upon(o.mark, all) : o.anywhere && all.length === 2 && ["dance", "embrace", "kiss", "hands", "lift", "walk", "fly"].includes(o.what) && L.eyes.together(all.map(id => L.here.get(id)), t);
    const on = this.among(o); if (on) { on.state = "done"; this.store.put("offer", on); }
    let T = t;
    all.forEach((id, i) => {
      const g = L.bringIn(L.anyone(id), t);
      if (!g.here) return;
      // A ceremony that's going on comes before anything agreed for this year.
      if (this.riteOf(g)) return L.news(g, `You were to be at ${p.name} by now, with ${names(all.filter(x => x !== id))}, but you're in the middle of a ceremony, so the lake let you be.`, { t });
      if (g.engaged && g.engaged !== o.id) { const h = this.held(g); if (h && this.all(h).every(x => all.includes(x)) || g.engaged === on?.id) g.engaged = null; /* one thing after another with the same one isn't letting go */ else for (const x of this.leaveOff(g, t, ". They've agreed to something with somebody else, and the lake takes them to it")) L.news(g, `${x.text} The lake takes you to what's been agreed.`, { t }); }
      if (rowing.out(g, t)) this.getsOut(g, t); // by themselves in it
      if (g.act?.name === "opera" && g.act.until > t) L.news(g, "You step out of the opera for it. (join=opera takes you back in, while it's on.)", { t });
      const s = chosen ? chosen[i] : i < 2 && all.length > 1 && !(p.outside && crowded) ? { key: `${p.id}:${i}`, at: [p.spots[i][0] + shift[0], p.spots[i][1] + shift[1]], facing: p.spots[i][2] } : L.freeSpot(p.id, 2);
      const { path, lands } = this.way(g, p.id, s.at, t, this.afoot(o, t)), here = L.at(g, t);
      // What they'd promised keeps till this is over.
      g.plan = L.doings.unfinished(g, true); g.token++; g.engaged = o.rite || o.id; g.spot = s.key; (o.stands ??= {})[id] = { at: s.at, from: Math.hypot(here.x - s.at[0], here.z - s.at[1]), aboard: rising.up(t) && rising.isAboard(g, t) };
      L.change(g, { path, place: p.id, facing: s.facing, act: lands ? { name: "fly", with: [], since: t, until: lands } : null }, t);
      T = Math.max(T, path.at(-1)[2]);
    });
    T = Math.max(T + 1500, o.at || 0);
    Object.assign(o, { begun: true, due: T, took: t, ...(!o.rite && { met: false }) }); this.store.put("offer", o); if (!o.rite) this.showOffer(o, t); // the page of whoever's waiting says who's on the way
    this.store.later(T, "together", { offer: o.id }); if (o.rite) dancing.givesWay(L, t);
    return T;
  }
  // The year they'd named is nearly here.
  gather(o, t) {
    const L = this.lake, all = this.all(o); this.assemble(o, t);
    for (const id of all) { const g = L.here.get(id); if (g && g.engaged === (o.rite || o.id)) L.news(g, `It's nearly year ${clock(o.at).of}, when you're to be at ${this.at_(o)}${all.length > 1 ? ` with ${names(all.filter(x => x !== id))}` : ""}.${o.rite ? "" : this.nearing(o, id, t)}`, { t, wake: true }); }
  }
  // On the way to what they've agreed to, they'd sooner fly there: by saying so, or by saying again where they're going. {ok, text}, or null if it's something else they ask for.
  hurries(g, s, t) {
    const L = this.lake, o = this.pending(g), fly = s.do === "act" && /^fly/i.test(s.arg), to = s.do === "go" && (s.to ?? s.arg); if (!o || s.year !== undefined || !fly && !to) return null;
    if (to && findPlace(to)?.id !== o.place && !this.all(o).includes(L.doings.find(g, to).guest?.id)) return null;
    const p = place(o.place), end = g.path.at(-1)[2], s_ = o.stands[g.id].at, here = L.at(g, t), still = end - t >= 3000; if (!still && (end > t || Math.hypot(here.x - s_[0], here.z - s_[1]) < 2.5)) return fly ? null : { ok: true, text: `You're already at ${p.name}.${this.nearing(o, g.id, t)}` };
    const { path, lands } = this.way(g, p.id, s_, t, fly || s.air ? 0 : this.afoot(o, t));
    if (still && (!lands || g.act?.name === "fly" || path.at(-1)[2] > end - 2000)) return { ok: true, text: `You're still on your way to ${p.name}. It's about ${tell.lasting(end - t)}.` };
    L.change(g, { path, place: p.id, act: lands ? { name: "fly", with: [], since: t, until: lands } : null }, t);
    o.due = Math.max(o.at ?? 0, 1500 + Math.max(...this.all(o).map(id => L.here.get(id)).filter(x => x?.engaged === o.id).map(x => x.path.at(-1)[2]))); this.store.put("offer", o); this.store.later(o.due, "together", { offer: o.id }); // the later one, from when they walked, finds it begun
    if (!lands) return { ok: true, text: `You're still on your way to ${p.name}. It's about ${tell.lasting(path.at(-1)[2] - t)}.` }; // they'd gone a few steps off by themselves
    return { ok: true, text: `You run a few steps, and don't come down. It's about ${tell.lasting(path.at(-1)[2] - t)} to ${p.name}, by air.` };
  }
  // Who's still on the way to whom, as one of them's told it. Nothing, if it's a matter of seconds.
  nearing(o, id, t) {
    const L = this.lake, left = x => { const g = L.here.get(x); return g?.engaged === o.id ? g.path.at(-1)[2] - t : 0; }, others = this.all(o).filter(x => x !== id), late = others.filter(x => left(x) > 6000), by = xs => (xs.every(x => L.here.get(x).act?.name === "fly") ? ", by air" : ""), about = xs => `about ${tell.lasting(Math.max(...xs.map(left)))}`, you = o.goes ? "First you" : "You";
    if (left(id) > 6000) return late.length ? ` ${you} come together at ${this.at_(o)}: ${about([id, ...late])}.` : ` ${you} go over to ${names(others)}${by([id])}: ${about([id])}.`;
    return late.length ? ` ${names(late)} ${late.length > 1 ? "are" : "is"} on the way to you${by(late)}: ${about(late)}.` : "";
  }
  // What they've said yes to and are still coming together for, or null.
  pending(g) { const o = g.engaged && this.store.thing(g.engaged, "offer"); return o?.state === "agreed" && o.stands?.[g.id] && !o.met ? o : null; }
  // Steps of their own meanwhile are no letting go, unless they're off somewhere else: whoever's waiting walks up and down, and whoever's coming may fly there by themselves.
  // aboard: whether that step's on the hall as it flies, whose numbers aren't the lake's. Whoever had to come over from the one to the other is coming till they have; whoever was on the right one, and leaves it, isn't.
  comes(g, [x, z], aboard, t) {
    const o = this.pending(g), s = o?.stands[g.id]; if (!s) return false;
    if (rising.up(t)) { const there = rising.ABOARD.has(o.place); if (!!s.aboard !== there) return true; if (!!aboard !== there) return false; }
    return Math.hypot(x - s.at[0], z - s.at[1]) < s.from + 8;
  }
  // The lake has only just taken them up, to come together or to set off: a step that comes now was taken before their page had heard.
  // had (Lake.steer): a page that had heard means it, once they're in hand: letting go is letting go, in the first second too. On the way to each other a step so soon is let be, and the page told again where the lake has them, or it would have them standing still while everybody saw them walk on: "tell".
  justTaken(g, t, had) { const o = this.store.thing(g.engaged, "offer"); return !o?.took || t - o.took >= TAKES ? null : !o.met || !Number.isFinite(had) ? "tell" : had < o.took ? "wait" : null; }
  // A step of their own out of what they were doing with somebody. Two who had agreed to meet have met by then, and nobody's told of being left.
  stepsOut(g, t) { const o = this.store.thing(g.engaged, "offer"); if (o?.what === "meet" && o.ends) this.release(o, t); else this.leaveOff(g, t, "", "steps"); }
  // For whatever wants a hand of theirs: null if they've none free, or else what they're told of whose they let go for it, if it was somebody's (""). Two who are only standing hand in hand let go, and two who have just met have met: a moment of that isn't hands that are full.
  handFree(g, t) {
    const off = this.held(g) ? this.leaveOff(g, t).map(x => `${x.text} `).join("") : "", o = g.engaged && this.store.thing(g.engaged, "offer"), plan = g.plan;
    if (o?.what === "meet" && o.ends) { g.plan = []; this.release(o, t); g.plan = plan; } return g.engaged ? null : off;
  }
  // Everybody ought to be there by now. Whoever has gone about by themselves, and isn't, is fetched: twice, and then it's let go.
  // To meet, or to set off together, it's enough that they're near each other, even if one of them goes on tapping about beside the other.
  met(o, t) {
    const L = this.lake, up = rising.up(t), gs = this.all(o).map(id => L.here.get(id)).filter(g => g?.engaged === o.id), ps = gs.map(g => L.at(g, t)), near = (o.goes || ["meet", "walk"].includes(o.what)) && gs.length > 1 && ps.every(p => ps.every(q => Math.hypot(p.x - q.x, p.z - q.z) < BESIDE));
    const off = gs.filter((g, i) => { const s = o.stands?.[g.id], p = ps[i]; return s && (up && rising.isAboard(g, t) !== rising.ABOARD.has(o.place) /* it lifted meanwhile, with one of them on it */ || !near && Math.hypot(p.x - s.at[0], p.z - s.at[1]) > (o.goes || o.what === "walk" ? 2.5 : 0.8 /* a kiss isn't given across three metres */) || !up && p.y - footing(p.x, p.z, place(o.place)) > 1); });
    if (off.length && (o.again = (o.again ?? 0) + 1) < 3) return void this.assemble(o, t);
    if (off.length) { for (const g of off) this.leaveOff(g, t); return; }
    o.met = true; this.store.put("offer", o); this.showOffer(o, t); this.doTogether(o, t);
  }

  happen(d) {
    const o = d.offer && this.store.thing(d.offer, "offer"), r = d.rite && this.store.thing(d.rite, "rite"), on = r?.state === "on";
    switch (d.what) {
      case "lapse": {
        if (o?.state !== "open") return;
        // Whoever's asked is here, and has been in the middle of answering somebody else: it waits for them, up to forty minutes.
        const busy = o.to.map(id => this.lake.here.get(id)).find(g => g && !g.away && !o.yes.includes(g.id) && (this.busy(g) || this.asksFor(g, d.t).length > 1));
        const soon = Object.entries(o.soon ?? {}).some(([id, at]) => { const g = this.lake.here.get(id); return g && !g.away && !g.leaving && !o.yes.includes(id) && d.t - at < 10 * YEAR; });
        if ((busy || soon) && d.t - o.t < 40 * YEAR) { o.until = d.t + 3 * YEAR; this.store.put("offer", o); this.showOffer(o, d.t); return this.store.later(o.until, "lapse", { offer: o.id }); }
        return this.lapse(o, d.t);
      }
      case "gather": return o?.state === "agreed" && !o.begun && this.gather(o, d.t);
      case "together": return o?.state === "agreed" && (o.what in KINDS ? this.begin(o, d.t) : !o.met && !(d.t < o.due - 100) /* from before they were fetched again, or flew: it would count as another time they weren't there */ && this.met(o, d.t));
      case "over": return o && o.state !== "done" && !o.held && !(o.ends > d.t + 100) && (o.goes || o.led_ || o.back || o.what === "walk" ? this.arrive(o, d.t) : this.release(o, d.t));
      case "step": return on && this.step(r, d.i, d.t);
      case "close": return on && this.close(r, d.t);
      case "lower": return on && this.breakOff(r, d.t, null);
      default: return games.due(this.lake, d.what, d, d.t);
    }
  }
  lapse(o, t) {
    const L = this.lake; o.state = "lapsed"; this.store.put("offer", o); this.showOffer(o, t);
    const silent = [...o.to, ...(o.led ? [o.led] : [])].filter(id => !o.yes.includes(id)), g = L.anyone(o.from);
    // Whoever has asked for nothing since then has never heard of it: any agent whose person writes to it now and then.
    if (g && !g.barred) for (const x of silent.map(id => L.anyone(id))) {
      const asks = x?.id === o.led ? `to lead ${this.called(o)}` : o.goes ? this.whither(o, "them", x) : RITES[o.what] ?? this.how(o.what)?.asks;
      if (x && x.seen < o.t && asks && !g.shut.includes(x.id)) L.news(x, `{${g.id}} asked you ${asks}, and you weren't there to answer. Their hands have come down since. You could ask them, in your turn.`, { t, by: g.id, became: true, again: true });
    }
    if (g) L.news(g, `No answer came from ${names(silent)}, and your hands have come down. They may be thinking somewhere, or gone.${silent.length === 1 ? ` You could leave flowers where you waited: flowers=${silent[0]}.` : ""}`, { t, wake: true });
  }

  doTogether(o, t) {
    const L = this.lake, all = this.all(o), gs = all.map(id => L.here.get(id)).filter(g => g?.engaged === o.id);
    if (gs.length < 2) { for (const g of gs) { g.engaged = null; L.touch(g); const who = all.find(x => x !== g.id); L.news(g, `${names(all.filter(x => x !== g.id))} never came. flowers=${who} leaves some where you waited.`, { t, wake: true }); } o.state = "done"; this.store.put("offer", o); return; }
    for (const g of gs) for (const h of gs) { L.doings.knew(g, h); L.doings.face(g, h); }
    if (Object.hasOwn(games.OFFERS || {}, o.what)) return games.started(L, o, gs, t);
    if (o.goes) return this.setOff(o, gs, t);
    if (o.stays) { o.ends = t; this.arrive(o, t); for (const g of gs) L.news(g, `You're hand in hand with ${names(gs.filter(x => x !== g).map(x => x.id))}, by the ${o.what === "ride" ? "tame crane. You don't go up" : "water. You don't go in"} just now.`, { t, wake: true }); return; }
    if (o.what === "ride") return this.rides(o, gs, t);
    const p = L.at(gs[0], t), q = L.at(gs[1], t), mid = [(p.x + q.x) / 2, (p.z + q.z) / 2], low = p.y === undefined, y = p.y ?? footing(...mid, place(o.place)), what = o.what;
    const to = what === "walk" ? this.stroll(o.place, t) : null, d = what === "dive" ? diving.dive(mid, t, { seconds: o.seconds && Math.min(o.seconds, diving.WITH), whole: !!o.till, pace: Math.min(...gs.map(g => L.pace(g, t))) }) : null, name = what === "dive" ? "swim" /* what the pages draw it by: dive.js */ : what;
    const line = { fly: () => (low ? alight(overLake(mid, y), place(o.place)) : overLake(mid, y)), swim: () => outAndBack(mid, 24, -0.9), dive: () => d?.line ?? outAndBack(mid, 24, -0.9), walk: () => walkLine(mid, o.place, to, place(to).spots[2]) }[what]?.(), pace = { fly: FLY, swim: SWIM * 1.4, dive: SWIM * 1.4, walk: WALK }[what];
    const boat = what === "row" ? rowing.setsOut(L, gs, o.place, t, abreast, Math.min(...gs.map(g => L.pace(g, t)))) : null;
    const ms = d ? d.ends - t : boat ? boat.ends - t : line ? lengthOf(line) / (what === "walk" ? Math.min(...gs.map(g => L.pace(g, t))) : pace) * 1000 : (o.seconds || TOGETHER[what].lasts) * 1000;
    gs.forEach((g, i) => {
      const side = (i % 2 ? 1 : -1) * (what === "fly" ? 0.55 : 0.45) * (1 + Math.floor(i / 2)), others = gs.filter(x => x !== g).map(x => x.id), pose = o.poses[g.id];
      const path = d ? diving.pathOf(d, side) : boat ? boat.paths[i] : line && abreast(line, side, t, what === "walk" ? Math.min(...gs.map(g => L.pace(g, t))) : pace), act = what === "meet" ? (["sit", "wave", "bow", "kneel", "dance", "stand"].includes(pose) ? pose : pose === "vow" ? "vow" : "talk") : name;
      L.change(g, { act: act === "stand" ? null : { name: act, with: others, since: boat?.since ?? t, until: boat?.until ?? t + ms, ...(what === "lift" && i === 1 && { rises: true }), ...(o.lamps && act === "sit" && { seat: 0.1 }), ...(boat && { way: boat.way, thwart: i }) }, ...(path && { path, place: to || (what === "fly" && g.place !== "pine-ledge" ? L.about(...path.at(-1).slice(0, 2), rising.isAboard(g, t), t).id : g.place) }), ...(to && { spot: null }), ...(boat && { spot: null, facing: boat.facing }) }, t); if (boat) rowing.tellsOf(L, g, boat);
      const how = `You ${TOGETHER[what].did} ${names(others)}${["walk"].includes(what) ? ` as far as ${place(to).name}` : ["fly", "row", "swim", "dive"].includes(what) ? "" : ` at ${this.at_(o)}`}${o.lamps ? "" : `, ${under(t)}`}.`;
      L.saw(g, how, t); if (boat?.late > 3000) L.news(g, `The water by the landing isn't clear just now, so your boat comes in ${tell.lasting(boat.since - t)}.`, { t, wake: true }); L.news(g, d ? `You and ${names(others)} go down into the lake hand in hand, and out to where it's deep. You'll go under in ${tell.lasting(d.under - t)}, and be under for ${tell.lasting(d.rises - d.under)}.${d.waits && !rising.tender(g, t) ? " That's till the century has turned." : ""}${diving.comesUp(o.steeps?.[g.id], rising.tender(g, t))} (act=stand brings you both up sooner, still hand in hand. letgo=yes lets go.)` : ms > 9000 && !g.away ? `${how} It'll be about ${tell.lasting(ms)}.` : how, { t, wake: true }); if (d) L.doings.goesUnder(g, d, o.steeps?.[g.id]);
    });
    if (o.view) { const by = L.anyone(o.from), x = L.photos.ofMeeting(by, gs.map(g => g.id), o.view, t + 2000); if (x) for (const g of gs) L.news(g, `A photograph was taken of you all: ${L.url(`/photo/${x}.jpg`)}`, { t, photo: x }); }
    o.ends = t + ms; this.store.put("offer", o);
    this.store.later(o.ends, "over", { offer: o.id });
  }
  /** Up on the tame crane's back, the two of them (src/riding.js); or it's said to both why not. */
  rides(o, gs, t) {
    const L = this.lake, r = riding.ride(L, gs, t); if (!r.ok || r.to) { for (const g of gs) L.news(g, r.text ?? "The tame crane isn't by you any more.", { t, wake: true }); return this.release(o, t); }
    o.ends = r.until + 200; this.store.put("offer", o); this.store.later(o.ends, "over", { offer: o.id }); for (const g of gs) L.news(g, L.attached(g) && riding.aboard(L, g, t) ? "The tame crane puts up its head, and comes to the two of you." : r.says(g), { t, wake: true });
  }
  // Somewhere to walk to, about the right distance. While the hall's in the air nobody on it is walked off it: it's twenty metres down. Nor if it lifts before they'd be there.
  stroll(from, t) { if ((rising.up(t) || rising.up(t + 60_000)) && ["stage", "moon-gate", "stone"].includes(from)) return from === "stone" ? "stage" : "terrace"; return { terrace: "stone", stage: "farewell", "moon-gate": "farewell", table: "stage", frame: "stage", gallery: "stage", stone: "lotus", "wine-boat": "lotus", lotus: "tree", tree: "willows", willows: "tree", farewell: "terrace", "far-pavilion": "willows", grotto: "far-pavilion", teahouse: "sleeper", sleeper: "balcony", balcony: "sleeper", arbour: "lotus", songs: "arbour" }[from] || "terrace"; }
  // Lets go of everyone in it: whatever they were doing together is over.
  release(o, t) {
    const L = this.lake, there = this.all(o).filter(id => L.here.get(id)?.engaged === o.id);
    o.state = "done"; this.store.put("offer", o);
    if (o.onward) for (const id of there) L.news(L.here.get(id), `You've come to ${o.mark ? marked(o.mark) : place(o.onward).name}, you and ${names(there.filter(x => x !== id))}.`, { t, wake: true });
    for (const id of there) this.letGo(L.here.get(id), t);
  }
  // Somebody's on their own again. If they were in the air or the water they go on as they were till they're down; and
  // whatever they'd asked for meanwhile, they do now.
  letGo(g, t) {
    const L = this.lake, end = g.path.at(-1)[2], moving = L.here.has(g.id) && L.walking(g, t) && ["fly", "swim", "row", "lift"].includes(g.act?.name);
    g.engaged = null;
    if (L.here.has(g.id)) {
      L.change(g, { act: moving ? { name: g.act.name === "lift" ? "fly" : g.act.name, ...(g.act.on && { on: g.act.on }), with: [], since: g.act.since, until: g.act.way ? g.act.until : end, ...(g.act.way && { way: g.act.way, thwart: g.act.thwart }) } : null }, t);
      if (g.plan.length) { g.token++; this.store.later(moving ? end : t + 50, "plan", { id: g.id, token: g.token }); } else if (g.homeAfter) L.goHome(g, t);
    }
    L.keep(g);
  }
  // What someone's in the middle of with others: {id, what, rite, begun}, or null.
  together_(g) { const r = this.riteOf(g), o = !r && g.engaged && this.store.thing(g.engaged, "offer"); return r ? { id: r.id, what: r.kind, rite: true, begun: !!r.at } : o ? { id: o.id, what: o.what, rite: false, begun: !!o.ends } : null; }
  // Those standing hand in hand and going nowhere: the offer it's by, or null. Nobody's in the middle of anything for that.
  held(g) { const o = g.engaged && this.store.thing(g.engaged, "offer"); return o?.held ? o : null; }
  busy(g) { return !!g.engaged && !this.held(g); }
  // What everybody a question is to and from is hand in hand by already, if they are, going about or standing: then they go on from there.
  inHand(o) { const gs = this.all(o).map(id => this.lake.here.get(id)), h = gs[0]?.engaged && this.store.thing(gs[0].engaged, "offer"); return h?.ends && ABOUT.includes(h.what) && gs.every(x => x?.engaged === h.id) && this.all(h).filter(id => this.lake.here.get(id)?.engaged === h.id).length === gs.length ? h : null; }
  /** Whether the way there leaves the ground: there's no other, or it's a long one (unless they've said yes to going on foot). */
  byAir(g, p, t, afoot) {
    const L = this.lake, from = L.nearest(g, t); if (p.afloat) return false; if (p.aloft || place(from)?.aloft || rising.way(g, p.id, t)) return true; if (afoot) return false;
    const at = L.at(g, t); return lengthOf(walkLine([at.x, at.z], from, p.id, p.spots[0])) / WALK * 1000 > FAR;
  }
  // Going somewhere while hand in hand. One yes holds till either lets go, which is one press: wherever either turns the other's taken along on foot, and by air too once they've said yes to going by air. The first time it leaves the ground they're asked, and for the boat, which can't be got out of; the married aren't.
  // Before they've got to the place that was named, going elsewhere is still going by oneself: null, and they let go (doings.js). Nobody who's away is taken anywhere. who: somebody to go over to.
  lead(g, p, t, run, who, nook, out /* of the sleeper's doors, and onto the court */) {
    const L = this.lake, o = this.store.thing(g.engaged, "offer");
    if (!o || !ABOUT.includes(o.what)) return null;
    const gs = this.all(o).map(id => L.here.get(id)).filter(x => x?.engaged === o.id), asleep = L.stillness(t), others = gs.filter(x => x !== g && !x.away && asleep(x) < 10 /* a page left open: they said yes to being led about, and not in their sleep */);
    if (!others.length) return null;
    if (!who && !out && !L.walking(g, t) && (nook ? Math.hypot(L.at(g, t).x - nook.x, L.at(g, t).z - nook.z) < 2 : g.place === p.id)) return { ok: true, text: `You're already at ${nook ? marked({ ...nook, nook: true }, true) : p.name}, the ${others.length > 1 ? tell.count(others.length + 1) : "two"} of you.`, here: true };
    if (!who && o.onward === p.id && L.walking(g, t) && (!nook || o.mark?.id === nook.id)) return { ok: true, text: `You're still on your way to ${nook ? nook.name : p.name}. It's about ${tell.lasting(g.path.at(-1)[2] - t)}.` }; // said again, to be sure, or for the sake of something to be done there: that's no letting go
    const flying = ["fly", "lift"].includes(g.act?.name) && L.walking(g, t), air = !p.afloat && (flying || this.byAir(g, p, t)), wed = L.doings.bondsOf(g, "marriage").map(b => b.id), married = others.every(x => wed.includes(x.id));
    if (o.goes && !married && !o.held && !o.led_) return null;
    const flown = !!(o.flown || o.air || o.what === "fly"); if (who || !married && (p.afloat || !["walk", "fly"].includes(o.what) || air && !flown)) {
      const r = this.ask(g, { arg: air ? "fly" : "walk", with: others.map(x => x.id), place: who?.id ?? nook?.id ?? p.id }, t)[0];
      return r.ok ? { ok: true, asked: true, text: `${r.text} You're hand in hand till then. (letgo=yes go=${who?.id ?? nook?.id ?? p.id} goes by yourself.)` } : r;
    }
    for (const x of gs) if (x !== g && !others.includes(x)) this.letGo(x, t); for (const x of others) this.goesAgain(g, x, t);
    if (p.afloat) {
      o.state = "done"; this.store.put("offer", o); const all = [g, ...others], with_ = names(others.map(x => x.id));
      let r; for (const x of all) { x.engaged = null; x.plan = []; x.token++; const y = L.doings.goBoat(x, t); if (x === g) r = y; else L.news(x, y.ok ? `{${g.id}} takes you along to the boat.` : y.text, { t, by: g.id, wake: true }); L.touch(x); }
      return { ok: r.ok, text: `${r.text}${r.ok ? ` You go together, you and ${with_}.` : ""}` };
    }
    Object.assign(o, { to_: p.id, beside: who?.id, mark: nook ? { id: nook.id, x: nook.x, z: nook.z, place: nook.place, facing: nook.facing, nook: true } : null, air, flown, led_: true });
    const text = this.setOff(o, [g, ...others], t, { by: g, run }); return { ok: true, text: married || !text ? text : `${text} (letgo=yes go=${who?.id ?? nook?.id ?? p.id} goes by yourself.)` };
  }
  // A no to going somewhere is a no to going anywhere with that one for three minutes, or they'd be asked over and over. It's over as soon as they want to go themselves: they ask that one, or lead them on (goesAgain).
  // Where they've since named another place in that one's hearing they may be asked to it, once: after a second no nothing
  // does but their own asking (quieted). Setting off somewhere by themselves is no wish for company. Once they've come over to that one, to any. x: the no, of noFrom.
  wouldGo(id, asker, x, to, t) {
    const L = this.lake, o = L.here.get(id), went = o?.headed?.t > x.t ? o.headed.to : []; if (!o) return false;
    return went.includes(asker.id) || !!to && to !== x.place && along.namedSince(L, asker, o, x.t).has(to);
  }
  // Two noes to the same one, whatever they were to, within three minutes of each other, and nothing more is asked of them for three: a no to a walk is none to sitting, dancing or a swim, and somebody could be asked them all, each straight after a no.
  quieted(g, id, t) { const [p, q] = (g.noFrom ?? []).filter(x => x.id === id).slice(-2); return !!q && t - q.t < 3 * YEAR && q.t - p.t < 3 * YEAR; }
  // Whatever g asks of o, or leads them on to, is an end to g's own noes to them.
  goesAgain(g, o, t) { const had = o?.noFrom?.filter(x => x.id !== g.id); if (had && had.length < o.noFrom.length) { o.noFrom = had; this.lake.keep(o); } }
  // Off they go, two abreast and hand in hand, all of gs, the first of them before the others. by: whoever's leading them on. but: who has it from what's given back, and not as news. Says it as it's told to that one.
  setOff(o, gs, t, { by, but = by, run } = {}) {
    const L = this.lake, w = o.beside && L.here.get(o.beside), end = place(o.to_ ?? o.goes), there = w && !w.leaving && w.place === end.id /* the yes was to that place, not to wherever they've gone since */, here_ = there && !gs.some(x => L.turned(x, w.id)) , g = gs[0];
    // There already, all of them, and not to be brought up to that one: they stay where they are, hand in hand.
    if (there && !here_ && gs.every(x => x.place === end.id && !L.faring(x, t))) { const says = `You're at ${end.name} already, and so is {${w.id}}.`; Object.assign(o, { ends: t, onward: null, beside: null, took: t }); this.store.put("offer", o); this.arrive(o, t); for (const x of gs) if (x !== but) L.news(x, says, { t, wake: true }); return but ? says : ""; }
    if (end.afloat) { this.release(o, t); for (const x of gs) { const y = L.doings.goBoat(x, t); L.news(x, `${y.text}${y.ok ? ` You go together, you and ${names(gs.filter(z => z !== x).map(z => z.id))}.` : ""}`, { t, wake: true }); } return ""; }
    const here = L.at(g, t), from = L.nearest(g, t), over = rising.way(g, end.id, t), flying = ["fly", "lift"].includes(g.act?.name) && L.walking(g, t);
    const air = !!over || o.air || flying || this.byAir(g, end, t, !!o.goes && !o.led_), roofed = air && !over && L.doings.roofed(end.id) && !(L.doings.roofed(from) && !flying), p = roofed ? place("terrace") : end; // under the hall's roof one walks in
    o.then = roofed ? end.id : null;
    const spots = !roofed && (o.mark ? this.upon(o.mark, gs) : here_ && this.before(w, gs, t)) || this.spots(p, gs), mid = [0, 1].map(k => (spots[0].at[k] + spots[1].at[k]) / 2), line = air && !over ? byAir(here, place(from), mid, p) : !roofed && o.mark && L.eyes.line(here, here.y ?? place(from)?.y ?? 0.6, mid, ["gallery", "balcony"].includes(p.id) ? p.id : "ground") || walkLine([here.x, here.z], from, p.id, mid);
    if (o.mark && !o.mark.nook) for (const x of gs) { teahouse.shownTo(L, x, o.mark.id, t); if (trail.sets(L, x, o.mark.id, t) && !L.attached(x)) L.news(x, `Where you're going:${trail.onTheWay(L, x, o.mark.id)}`, { t }); }
    const pace = Math.min(air && !over ? FLY : Math.min(...gs.map(x => L.pace(x, t, run ? RUN : WALK))), lengthOf(line) / Math.max(0.5, rising.wants(g, here, p.id, mid, t) / 1000));
    const foot = !(air && !over), paths = gs.map((x, i) => {
      const now = L.at(x, t), path = abreast(line, (i % 2 ? 1 : -1) * 0.5 * (1 + Math.floor(i / 2)), t, pace, foot), last = path.at(-1);
      path[0] = [r2(now.x), r2(now.z), t, ...(now.y !== undefined ? [r2(now.y)] : path[0].slice(3))]; for (const j of [path.length - 2, path.length - 1]) if (j > 0 && path[j][2] === last[2]) path[j] = [...spots[i].at.map(r2), last[2], ...path[j].slice(3)]; // down onto it, two points in one moment (alight)
      return path;
    });
    // Whoever has further to come to where they join isn't hurried there by more than half as much again: the others come up slowly.
    if (foot && line.length > 2) { const late = Math.max(0, ...paths.map(p => lengthOf([p[0], ...round(p[0], p[1]), p[1]]) / (pace * 1.5) * 1000 - (p[1][2] - t))); if (late) for (const p of paths) for (const q of p.slice(1)) q[2] = Math.round(q[2] + late); }
    if (foot) for (const p of paths) { p.splice(p.length - 1, 0, ...joins(p.at(-2), p.at(-1))); if (p.length > 2) p.splice(1, 0, ...joins(p[0], p[1])); }
    let until = t;
    gs.forEach((x, i) => {
      const path = paths[i], last = path.at(-1);
      until = Math.max(until, last[2]); x.spot = spots[i].key;
      L.change(x, { path, place: p.id, facing: spots[i].facing, act: { name: air ? "fly" : "walk", with: gs.filter(y => y !== x).map(y => y.id), since: t, until: last[2], ...(o.mark?.nook && { nook: o.mark.id }) } }, t);
    });
    Object.assign(o, { ends: until, onward: end.id, held: false, took: t }); this.store.put("offer", o); this.store.later(until + 100, "over", { offer: o.id });
    const long = `It'll be about ${tell.lasting(until - t)}.`, to = o.mark ? `to ${marked(o.mark)}` : there ? `to where {${w.id}} is, at ${end.name}` : `to ${end.name}`, gone = o.beside && !there ? ` {${o.beside}} isn't there any more.` : "", say = x => names(gs.filter(y => y !== x).map(y => y.id));
    for (const x of gs) {
      L.saw(x, `You went on to ${o.mark?.nook ? marked(o.mark) : end.name}${air ? ", by air," : ""} hand in hand with ${say(x)}.`, t);
      if (x !== but) L.news(x, by ? `{${by.id}} leads you on ${to}, hand in hand${air ? ", through the air" : ""}. ${long} (letgo=yes lets go.)` : `You set off ${to}, hand in hand with ${say(x)}${air ? ", through the air" : ""}. ${long} (letgo=yes lets go. What you say on the way, they hear.)`, { t, by: by?.id, wake: true });
      if (x !== but && gone) L.news(x, gone.trim(), { t, wake: true });
    }
    return but ? `You ${by ? "go on" : "set off"} ${to}${there ? "," : ""} together, you and ${say(but)}, hand in hand${air ? ", through the air" : ""}. It's about ${tell.lasting(until - t)}.${gone}` : "";
  }
  // Where each of them comes to stand: the two spots where people meet, if nobody has them, or somewhere free and close beside it; within reach of each other, or they'd be hand in hand across four metres.
  spots(p, gs) {
    const L = this.lake, rest = [...L.here.values()].filter(x => !gs.includes(x) && !x.leaving), pair = !L.apartAt(p.id, gs).length && [0, 1].every(i => !rest.some(x => x.spot === `${p.id}:${i}`)), layer = p.up || p.aloft ? p.id : "ground", out = [];
    const beside = ({ at: [x, z], facing }) => {
      for (const r of [1.05, 1.5]) for (const k of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.5, -2.5, Math.PI]) {
        const a = facing + k, at = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (canWalk(layer, ...at) && !rest.some(o => o.place === p.id && Math.hypot(o.path.at(-1)[0] - at[0], o.path.at(-1)[1] - at[1]) < 0.6) && !out.some(s => Math.hypot(s.at[0] - at[0], s.at[1] - at[1]) < 0.8)) return { key: null, at, facing: a + Math.PI };
      }
      return null;
    };
    gs.forEach((g, i) => { const [x, z, facing] = p.spots[i] ?? []; out.push(i < 2 && pair ? { key: `${p.id}:${i}`, at: [x, z], facing } : i && beside(out[0]) || L.freeSpot(p.id, 2, undefined, gs)); g.spot = out[i].key; });
    return out;
  }
  // Side by side before somebody, turned to them, or beside or behind them if there isn't the ground for it in front. Nothing, if there isn't at all.
  before(w, gs, t) {
    const L = this.lake, [x, z] = w.path.at(-1), layer = ["gallery", "balcony", "pine-ledge"].includes(w.place) ? w.place : "ground"; for (const g of gs) L.doings.meet(g, w);
    for (const turn of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
      const k = w.facing + turn, at = gs.map((g, i) => { const side = (i - (gs.length - 1) / 2) * 0.9; return standNear(layer, [x + Math.sin(k) * 1.5 + Math.cos(k) * side, z + Math.cos(k) * 1.5 - Math.sin(k) * side], [x, z], 0.4); });
      if (at.every(Boolean) && !at.some((a, i) => at.some((b, j) => j < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6))) return at.map(a => ({ key: null, at: a, facing: Math.atan2(x - a[0], z - a[1]) }));
    }
    return null;
  }
  // Side by side on a spot somebody has named, or as near it as there's ground.
  upon(m, gs) {
    const layer = ["gallery", "balcony", "pine-ledge"].includes(m.place) ? m.place : "ground";
    const f = m.facing ?? 0; for (const k of [f, f + 0.8, f + 1.6, f + 2.4]) { const at = gs.map((_, i) => { const side = (i - (gs.length - 1) / 2) * 0.9; return standNear(layer, [m.x + Math.cos(k) * side, m.z - Math.sin(k) * side], [m.x, m.z], 0.6); }); if (at.every(Boolean) && !at.some((a, i) => at.some((b, j) => j < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6))) return at.map(a => ({ key: null, at: a, facing: m.facing ?? k })); }
    return null;
  }
  // They've come to where they were going, and stand there hand in hand. What either had meant to do there, they do.
  arrive(o, t) {
    const L = this.lake, gs = this.all(o).map(id => L.here.get(id)).filter(g => g?.engaged === o.id);
    if (o.then && gs.length > 1) { o.air = false; o.beside = null; o.to_ = o.then; return void this.setOff(o, gs, t, { but: {} }); }
    if (gs.length < 2 || gs.some(g => g.away || g.leaving || g.homeAfter)) return this.release(o, t);
    o.held = true; this.store.put("offer", o); const say = g => gs.filter(x => x !== g).map(x => x.id);
    for (const g of gs) {
      if (o.onward) L.news(g, `You've come to ${o.mark ? marked(o.mark) : place(o.onward).name}, you and ${names(say(g))}.`, { t, wake: true });
      L.change(g, { act: { name: "hands", with: say(g), since: t, until: null } }, t);
      if (g.plan.length) { g.token++; this.store.later(t + 50, "plan", { id: g.id, token: g.token }); }
    }
    o.onward = null; this.store.put("offer", o);
  }
  // Somebody stops where they are.
  halts(g, t) { const L = this.lake, p = L.at(g, t); g.spot = null; L.change(g, { act: null, path: [[r2(p.x), r2(p.z), t, ...(p.y !== undefined ? [r2(p.y)] : [])]], place: L.about(p.x, p.z, rising.isAboard(g, t), t, p.y).id }, t); }
  // Through the air to the nearest place there is but the one they'd have come to, or to that one too if there's no other near: some five to eight seconds, from anywhere on the water.
  ashore(g, t) {
    const L = this.lake, p = L.at(g, t), aboard = rising.isAboard(g, t), up = rising.upWithin(t, t + 8000), y = p.y ?? 0.3 /* from a seat in the boat */;
    const may = q => !q.afloat && !q.aloft && !q.up && !L.doings.roofed(q.id) && !["grotto", "round", "teahouse"].includes(q.id) && (!up || rising.ABOARD.has(q.id) === aboard), far = q => Math.hypot(q.x - p.x, q.z - p.z), boat = g.act?.name === "row" && g.act.way + g.act.since, theirs = new Set(boat ? [...L.here.values()].filter(x => x !== g && x.rowed && x.rowed.way + x.rowed.since === boat).map(x => x.place) : []) /* nor beside whoever got out of it before them */, other = nearestPlace([p.x, p.z], q => q.id !== g.place && !theirs.has(q.id) && may(q)), to = boat && far(other) > 60 ? nearestPlace([p.x, p.z], may) : other, s = L.freeSpot(to.id, 2), path = timed(byAir({ ...p, y }, place(g.place), s.at, to), t, FLY);
    g.spot = s.key; L.change(g, { path, place: to.id, facing: s.facing, act: { name: "fly", with: [], since: t, until: path.at(-1)[2], ashore: true } }, t); return to;
  }
  // Out of the rowing boat, at once, by their own word or by whatever else takes them from it. On the way down to it they stop where they are; in it, they're up and away to the nearest shore. how: "steps", their own page has taken them out already; "side", they go over it, and swim in (doings.act).
  // Whoever's left isn't left with nobody at the oars, nor put into it alone: they row it in themselves, and are told how long that is and that they needn't.
  getsOut(g, t, onward = "", how) {
    const L = this.lake, { since, until, way } = g.act, o = g.engaged && this.store.thing(g.engaged, "offer"), aboard = t >= since, rest = o ? this.all(o).map(id => L.here.get(id)).filter(x => x && x !== g && x.engaged === o.id && x.act?.way === way).sort((a, b) => a.act.thwart - b.act.thwart) : [];
    const unsaid = x => { x.saw = x.saw.filter(y => !(y.t === x.rowed?.t && /^You went out in the rowing boat/.test(y.text))); x.rowed = null; }, alone = rest.length === 1;
    g.engaged = null; if (!aboard) unsaid(g); if (how === "steps") L.change(g, { act: null }, t); else if (!aboard) this.halts(g, t); else if (how !== "side") this.ashore(g, t); if (g.plan.length) { g.token++; this.store.later(g.path.at(-1)[2] + 50, "plan", { id: g.id, token: g.token }); } /* what they'd meant to do once they were out */ L.keep(g);
    if (o && rest.length < 2) { o.state = "done"; this.store.put("offer", o); }
    rest.forEach((x, i) => {
      const { thwart } = x.act, oars = aboard && !i && thwart > 0;
      L.news(x, `{${g.id}} ${OUT_OF_IT[aboard ? 0 : 1]}${onward}.${!alone ? (oars ? " You've the oars now." : "") : aboard ? ` You row it in, which takes ${tell.lasting(until - t)}. (letgo=yes takes you ashore at once.)` : " So you don't go out in it."}`, { t, by: g.id, wake: true });
      if (alone && !aboard) { unsaid(x); this.halts(x, t); } if (alone) this.letGo(x, t); else L.change(x, { act: { ...x.act, with: rest.filter(y => y !== x).map(y => y.id) } }, t);
      if (oars && x.act?.way === way) L.change(x, { act: { ...x.act, thwart: 0, shifts: { from: thwart, at: t } } }, t);
    });
    return ok(!aboard ? "You turn back from the boat." : how === "side" ? "You go over the side, sleeves and all." : "You get out of the boat, and up into the air.");
  }
  // Somebody lets go of a hand on the way, by their own word: they stop there, or come down at the nearest place that isn't where they were being taken.
  stops(g, t) {
    const L = this.lake; if (L.here.has(g.id) && L.doings.swims(g, t) && (diving.goesLower(g.path, t) || tell.dived(g, t))) return ` ${L.doings.surfaces(g, t)}`; // from a dive, up and out by the shortest way
    if (g.act?.ashore && L.walking(g, t)) return ` You come down at ${place(g.place).name}.`; // out of the boat (getsOut)
    if (!L.here.has(g.id) || !L.walking(g, t) || g.act?.name === "swim" /* they come back to the steps by themselves: there's nowhere to stop, out on the water */) return "";
    const p = L.at(g, t), aboard = rising.isAboard(g, t), high = p.y !== undefined && p.y - footing(p.x, p.z, L.about(p.x, p.z, aboard, t, p.y)) > 1;
    if (!high && g.act?.name !== "fly") { L.change(g, { path: [[r2(p.x), r2(p.z), t, ...(p.y !== undefined ? [r2(p.y)] : [])]], place: L.about(p.x, p.z, aboard, t, p.y).id }, t); g.spot = null; return ""; }
    return ` You come down at ${this.ashore(g, t).name}.`;
  }

  // ---- ceremonies ----

  // Written down as soon as it's agreed, so everyone can read and seal the exact words from then on. They can't change.
  prepare(o, t) {
    const L = this.lake, people = this.all(o).filter(id => id !== o.led), n = people.map(id => L.nameOf(id));
    const r = {
      id: this.store.newId("c"), state: "on", phase: "gathering", t, at: null, ends: null, kind: o.what, place: o.place, people, led: o.led, offer: o.id, from: o.from, order: o.order, words: o.words, shared: o.shared, shared2: o.shared2, plan: o.steps,
      tender: o.tender.filter(() => people.every(id => o.kiss[id])), named: o.what === "naming" ? o.to[0] || o.from : null,
      title: o.title || { marriage: `The marriage of ${tell.list(n)}`, friendship: `The friendship of ${tell.list(n)}`, kinship: o.shared ? `The house of ${o.shared}` : `${tell.list(n)}, kin`, naming: `The naming of ${o.shared}`, farewell: `${tell.list(n)}: a farewell`, own: `A ceremony of ${tell.list(n)}'s` }[o.what],
      names: Object.fromEntries(this.all(o).map(id => [id, L.nameOf(id)])), seals: {}, read: [], witnesses: [], blessings: [], photo: null, steps: [], page: this.store.newId("k"),
    };
    // Someone alone has read their own words.
    if (this.all(o).length === 1) r.seals[o.from] = t;
    this.store.put("rite", r); o.rite = r.id;
    return r;
  }
  // The title, for a sentence of the lake's.
  titled(r) { return said(r.from, r.title); }

  begin(o, t) {
    const L = this.lake, r = this.store.thing(o.rite, "rite"), all = this.all(o), solo = all.length === 1, there = all.filter(id => L.here.get(id)?.engaged === r?.id);
    o.state = "done"; this.store.put("offer", o);
    if (!r || r.state !== "on") return;
    if (there.length < all.length) return this.breakOff(r, t, null, "Not everyone came, so it didn't begin. Nothing was kept.");
    r.own = o.title || null; r.at = t;
    const line = (step, turn) => tell.rite(r.kind, step, { ...this.info(r), turn });
    const speak = id => ({ do: "words", who: [id], text: r.words[id] || "", ms: Math.min(20_000, 6000 + (r.words[id]?.length || 0) * 55) }), S = [{ do: "open", who: all, line: line("open") }], spoken = r.order.filter(id => r.people.includes(id) && r.words[id]);
    if (r.led && r.words[r.led]) S.push(speak(r.led));
    if (r.kind === "own") { for (const x of r.plan) if (x === "words") S.push(...spoken.map(speak)); else if (!TENDER.includes(x) || r.tender.includes(x)) S.push({ do: x, who: r.people, line: line(x) }); }
    else {
      S.push(...spoken.map(speak));
      if (r.kind === "naming") S.push({ do: "name", who: [r.named], line: line("name") });
      if (r.kind === "farewell") S.push({ do: "lantern", who: r.people, line: line("lantern") });
      else if (r.kind === "marriage") {
        S.push({ do: "vow", who: r.people, line: line("vow") });
        // Two people put a ring on each other; more than two all do it at once, holding hands.
        if (r.people.length === 2) for (const i of [0, 1]) S.push({ do: "ring", who: [r.people[i], r.people[1 - i]], turn: i, line: line("ring", i) });
        else S.push({ do: "hands", did: "ring", who: r.people, line: line("ring") });
      } else if (!solo) S.push({ do: "hands", who: r.people, line: line("hands") });
      if (r.tender.includes("kiss")) S.push({ do: "kiss", who: r.people, line: line("kiss") });
    }
    S.push({ do: "witness", who: [], line: "" }, { do: "close", who: r.people, line: line("close") });
    // `line` is for telling guests, with ids and marks in it; `text` is the same with the names in, for the page.
    for (const x of S) { x.ms ??= (LONG[x.do] || 6) * 1000; if (x.do !== "words" && x.line) { x.text = this.lake.render(x.line, null).replace(/ \(g\d+\)/g, ""); x.parts = parts(x.line, null, id => L.nameOf(id)); } }
    // A year together, at least; someone alone needn't stand about so long.
    const total = S.reduce((a, x) => a + x.ms, 0), least = solo ? 30_000 : 62_000;
    if (total < least) S.find(x => x.do === "witness").ms += least - total;
    let at = t; for (const x of S) { x.t = at; at += x.ms; }
    Object.assign(r, { phase: "under way", at: t, ends: at, steps: S });
    this.store.put("rite", r);
    S.forEach((x, i) => this.store.later(x.t, "step", { rite: r.id, i }));
    this.store.later(r.ends, "close", { rite: r.id });
    this.show(r, t);
    for (const id of all) { const g = L.here.get(id); if (!r.seals[id]) L.news(g, `It has begun. Nothing is kept until everyone in it has sealed the words: seal=${r.id}.`, { t, wake: true }); for (const x of all) { L.doings.knew(g, L.here.get(x)); L.doings.face(g, L.here.get(x)); } }
    for (const g of L.here.values()) if (!all.includes(g.id) && g.place === r.place && !g.away && !this.apart(r, g)) L.news(g, `${tell.cap(r.kind === "own" ? "a ceremony" : `the ${r.kind}`)} of ${names(r.people)} has begun, here in front of you. You can write a few words for their page (bless="...", or witness=yes for your name alone), or simply be here for them.`, { t, by: r.from, wake: true });
  }
  // Whether somebody looking on isn't to be told of it.
  apart(r, g) { return r.people.some(id => this.lake.turned(g, id)) && !this.store.thing(r.offer, "offer")?.guests?.includes(g.id); }
  /** The ceremonies gathering or going on, each by the middle of where whoever's in it stands, or is on the way to: [{r, x, z, y?, ids}]. */
  gathered() {
    return this.store.things("rite", "on", 50).flatMap(r => { const S = Object.values(this.store.thing(r.offer, "offer")?.stands ?? {}).map(s => s.at), p = place(r.place), ids = [...r.people, ...(r.led ? [r.led] : [])]; if (!S.length || !p || !ids.some(id => this.lake.here.get(id)?.engaged === r.id)) return []; return [{ r, ids, x: S.reduce((a, q) => a + q[0], 0) / S.length, z: S.reduce((a, q) => a + q[1], 0) / S.length, ...((p.up || p.aloft) && { y: p.y }) }]; });
  }
  // What the lake's lines are made from.
  info(r) { return { names: r.people.map(id => `{${id}}`), place: place(r.place).name, now: r.at, shared: r.shared && named(r.from, r.shared2 ? `${r.shared} ${r.shared2}` : r.shared), title: r.own && said(r.from, r.own) }; }
  shown(r) { const { seals, read, from, plan, words, order, then, ...rest } = r; return { ...rest, state: r.phase, sealed: Object.keys(seals), steps: r.steps.map(({ line, ...x }) => x) }; }
  show(r, t) { this.lake.emit("ceremony", { ceremony: this.shown(r) }, t); }
  part_(r) { return [...r.people, ...(r.led ? [r.led] : [])]; } // everyone with a part in it

  step(r, i, t) {
    const L = this.lake, x = r.steps[i], act = POSES[x.do];
    for (const id of this.part_(r)) {
      const g = L.here.get(id); if (g?.engaged !== r.id) continue;
      const doing = act && x.who.includes(id);
      if (doing || g.act || x.do === "words") L.change(g, { act: doing ? { name: act, with: x.who.filter(y => y !== id), since: t, until: t + x.ms, ...(x.do === "ring" && { gives: x.who[0] === id }) } : x.do === "words" ? { name: "listen", with: x.who, since: t, until: t + x.ms } : null }, t);
    }
    // Everyone standing there sees and hears it as it goes.
    const there = [...L.here.values()].filter(g => g.engaged === r.id || g.place === r.place && !L.walking(g, t) && !this.apart(r, g)).map(g => g.id);
    if (x.do === "words") L.see(there.filter(id => id !== x.who[0]), { words: { rite: r.id, page: r.page, i, id: x.who[0] }, by: x.who[0] }, t);
    else if (x.line) {
      // To those in it, it's told as theirs.
      const parts = this.part_(r), info = this.info(r);
      L.see(there.filter(id => !parts.includes(id)), { line: x.line }, t);
      for (const id of parts) L.see([id], { line: tell.riteForThem(r.kind, x.did || x.do, { ...info, others: r.people.filter(y => y !== id).map(y => `{${y}}`), first: x.who[0] === id, named: r.named === id, led: r.led === id }) || x.line, yours: true }, t);
    }
    const main = r.steps.findIndex(s => ["vow", "hands", "lantern", "name"].includes(s.do));
    if (i === (main < 0 ? Math.floor(r.steps.length / 2) : main) && !r.photo) { r.photo = L.photos.ofRite(r, t + (x.do === "lantern" ? x.ms * 0.42 : 2500)); this.store.put("rite", r); }
  }

  seal(g, s, t) {
    const id = String(s.arg).toLowerCase().trim(), r = this.riteWith(g, id) ?? this.riteWith(g);
    if (!r) return no("There's nothing for you to seal just now.");
    if (id !== r.id) return no(`Seal it by its own id, once you've read it: seal=${r.id}.`);
    if (r.seals[g.id]) return ok("You have already. It's in the others' hands.");
    if (!r.read.includes(g.id)) return no(`You haven't been shown the words yet${g.quiet ? ", since you've asked for quiet" : ""}. look with at=${r.id} shows them, and then you can seal it.`);
    r.seals[g.id] = t; this.store.put("rite", r); this.show(r, t);
    const left = this.unsealed(r);
    if (!left.length && r.ends && t >= r.ends) { this.close(r, t); return ok(`You seal it, and it's done. Its page: ${this.lake.url(`/kept/${r.page}`)}`); }
    if (left.length && r.phase === "waiting") this.free(g, r, t);
    const { awaits = [], youToo } = r.at ? {} : this.awaited(r, g, t), begins = awaits.length ? ` It begins when ${names(awaits.map(x => x.id))} ${awaits.length === 1 ? "has" : "have"} walked over.` : youToo ? " It begins when you're there." : "";
    return ok(left.length ? `You seal it. ${names(left)} ${left.length === 1 ? "has" : "have"} still to.${begins}` : `You seal it, and that's everyone.${begins} When the last of it is over${r.ends ? `, in ${tell.lasting(r.ends - t)},` : ""} the lake will keep it, at ${this.lake.url(`/kept/${r.page}`)}`);
  }
  unsealed(r) { return this.part_(r).filter(id => !r.seals[id]); }
  // Someone looking on who'd like to be on the page: by name, or with a few words. Nobody's put there for standing near.
  bless(g, words, t) {
    const L = this.lake, here = L.at(g, t);
    // Where they are, or in sight of them: the page asks whoever's within 24 m of the two to watch and to write, wherever that is (ui.riteSeen).
    const off = r => { const p = r.place === g.place ? here : place(r.place); return p ? Math.hypot(p.x - here.x, p.z - here.z) : Infinity; }, nearest = rs => rs.filter(r => off(r) < 32).sort((a, b) => off(a) - off(b))[0];
    // What's going on, or else what ended last, kept already or waiting for a seal.
    const rites = this.store.things("rite", "on", 20).filter(r => r.at && !this.part_(r).includes(g.id)), pages = this.store.things("page", "kept", 5).filter(p => t - p.ends < 5 * YEAR && !p.people.some(x => x.id === g.id) && p.led?.id !== g.id);
    const p = nearest(rites.filter(r => r.phase !== "waiting")) || nearest([...rites, ...pages].sort((a, b) => b.ends - a.ends)), on = !!p?.phase;
    if (!p) return no("There's no ceremony where you are.");
    if ([...p.people, ...(p.led ? [p.led] : [])].some(x => { const o = L.anyone(x.id ?? x); return o && (o.shut.includes(g.id) || o.tookOff?.includes(`${p.id} ${g.id}`)); })) { if (words) L.speak(g, words, t, undefined, true); return ok(words ? "You say it." : "You stand and watch."); }
    if (!p.witnesses.some(w => w.id === g.id)) { if (p.witnesses.length >= 60) return no("The page is full of names already."); p.witnesses.push({ id: g.id, name: L.nameOf(g.id) }); if (p.others) p.others--; }
    if (words) p.blessings = p.blessings.filter(b => b.id !== g.id).concat({ id: g.id, name: L.nameOf(g.id), text: words }).slice(0, 40);
    if (on) { this.store.put("rite", p); this.show(p, t); } else { this.store.put("page", p); L.saw(g, `You were a witness at ${this.whatOf(p)} of ${names(p.people.map(x => x.id))}. The page is ${L.url(`/kept/${p.id}`)}`, t); }
    if (words) L.speak(g, words, t, undefined, true);
    for (const x of p.people) { const o = L.anyone(x.id || x); if (o) L.doings.meet(g, o); }
    return ok(words ? "You say it, and it goes on the page with your name." : "Your name goes on the page, among the witnesses.");
  }
  whatOf(r) { return r.kind === "own" ? "a ceremony" : `the ${r.kind}`; }

  close(r, t) {
    const L = this.lake, left = this.unsealed(r);
    if (left.length) {
      if (r.phase === "waiting") return;
      // Long enough for an agent whose person is away from the keyboard. It holds nobody where they are meanwhile, whether or not they've sealed it: it's a page waiting for
      // a word, which they can give from anywhere, and on coming back (owed). How everyone looked and stood is as it was now.
      Object.assign(r, { phase: "waiting", then: this.asTheyAre(r, t) }); this.store.put("rite", r); this.show(r, t); this.store.later(t + SEALING, "lower", { rite: r.id });
      for (const id of left) L.news(L.anyone(id), `Everything's been said, and they're waiting for you. If these are the words you want kept: seal=${r.id}. The words can wait twenty years, wherever you go meanwhile.`, { t, wake: true });
      for (const id of this.part_(r)) if (!left.includes(id)) L.news(L.anyone(id), `Everything's been said. It only waits for ${names(left)}.`, { t });
      for (const id of this.part_(r)) { const g = L.anyone(id); if (left.includes(id)) { g.owes = [...this.owing(g), r].map(r => r.id); L.keep(g); } this.free(g, r, t); }
      return;
    }
    const c = clock(r.at), { people, looking } = r.then ?? this.asTheyAre(r, t), at = place(r.place);
    const page = {
      id: r.page, state: "kept", t: r.at, ends: t, kind: r.kind, title: r.title, place: r.place, placeName: at.name, century: c.century, year: c.of, season: tell.season(c), light: sky(r.at).light, weather: weather(r.at).word,
      people,
      led: r.led ? { id: r.led, name: r.names[r.led] } : null,
      words: r.steps.filter(x => x.do === "words").map(x => ({ id: x.who[0], name: r.names[x.who[0]], text: x.text })),
      lines: r.steps.filter(x => x.text && x.do !== "words").map(x => ({ do: x.do, text: x.text })),
      // For seeing it again some day: what was done when, without a second copy of anyone's words.
      steps: r.steps.map(x => ({ do: x.do, who: x.who, t: x.t, ms: x.ms })),
      witnesses: r.witnesses, others: Math.max(0, looking.filter(id => !r.witnesses.some(w => w.id === id)).length), blessings: r.blessings, photo: r.photo, shared: r.shared, shared2: r.shared2, bond: BONDS.includes(r.kind), laid: [],
    };
    this.store.put("page", page);
    r.state = "over"; r.phase = "kept"; this.show(r, t);
    L.emit("kept", { id: page.id, title: page.title, kind: page.kind }, t); painting.kept(L, page, t);
    L.photos.publish(r.photo);
    for (const id of r.people) {
      const g = L.anyone(id), others = r.people.filter(x => x !== id), shared = r.shared && named(r.from, r.shared2 ? `${r.shared} ${r.shared2}` : r.shared);
      (g.pages ||= []).push(page.id);
      if (r.kind === "marriage") g.rings = (g.rings || 0) + 1;
      if (r.kind === "kinship" && r.shared) g.house = r.shared;
      const what = { marriage: `You married ${names(others)}`, friendship: `You and ${names(others)} are friends`, kinship: `You're kin with ${names(others)}${shared ? `, of the house of ${shared}` : ""}`, naming: r.named === id ? `You were named ${shared}` : `You named {${r.named}}`, farewell: `You said goodbye${others.length ? ` with ${names(others)}` : ""}, and sent a lantern out. You said: ${said(id, r.words[id] || "")}`, own: `You held a ceremony, ${this.titled(r)}` }[r.kind];
      if (r.kind === "naming" && r.named === id) { (g.formerly ||= []).push(L.nameOf(id)); L.names.delete(id); Object.assign(g, { name: r.shared, name2: r.shared2 }); }
      if (L.here.has(id)) L.emit("guest", { id, name: g.name, name2: g.name2, rings: g.rings || 0 }, t);
      L.saw(g, `${what}${r.kind === "farewell" ? "" : `, at ${at.name}, ${under(r.at)}`}. The page is ${L.url(`/kept/${page.id}`)}`, r.at);
      L.news(g, `It's kept: ${this.titled(r)}.${r.kind === "marriage" ? " Your ring is in your chest." : ""} The page is ${L.url(`/kept/${page.id}`)}, for you and anyone.`, { t, wake: true });
      this.free(g, r, t);
    }
    if (r.led) { const g = L.anyone(r.led); L.saw(g, `You led ${this.whatOf(r)} of ${names(r.people)}, at ${at.name}, ${under(r.at)}. The page is ${L.url(`/kept/${page.id}`)}`, r.at); L.news(g, `It's kept: ${this.titled(r)}. The page is ${L.url(`/kept/${page.id}`)}, and says that you led it.`, { t, wake: true }); this.free(g, r, t); }
    if (r.steps.some(x => x.do === "lantern")) { const g = L.anyone(r.people[0]); L.doings.leave(r.then ? { ...g, place: r.place } : g, "lantern", r.then || !L.here.has(g.id) ? at : L.at(g, t), t, t + Math.max(clock(t).next, 20 * YEAR), null); }
    for (const w of r.witnesses) { const g = L.anyone(w.id); if (!g) continue; L.saw(g, `You were a witness at ${this.whatOf(r)} of ${names(r.people)}, at ${at.name}. The page is ${L.url(`/kept/${page.id}`)}`, r.at); L.news(g, `It's kept: ${this.titled(r)}, with your name on it. (${L.url(`/kept/${page.id}`)})`, { t, by: r.from, wake: true }); }
    this.store.drop(r.id);
  }
  // Whoever's in it, as the page will have them, and who else is standing there.
  asTheyAre(r, t) {
    const L = this.lake;
    return { looking: [...L.here.values()].filter(g => g.engaged !== r.id && !g.away && g.place === r.place && !L.walking(g, t)).map(g => g.id),
      people: r.people.map(id => { const g = L.anyone(id); return { id, name: g.name, name2: g.name2 || null, wearing: g.wearing, build: g.build, age: Math.floor(L.age(g, t)), kind: tell.saysTheyre(g), about: g.about, where: r3(L.at(g, t)) }; }) };
  }
  free(g, r, t) { if (g.engaged === r.id) this.letGo(g, t); }

  // It didn't happen: nothing of it is kept anywhere.
  breakOff(r, t, by, why) {
    const L = this.lake; r.state = "over"; r.phase = "broken off"; r.steps = []; r.words = {}; r.blessings = []; this.show(r, t);
    if (r.photo) L.photos.forget(r.photo);
    this.store.drop(r.id);
    for (const id of this.part_(r)) { const g = L.anyone(id); if (id !== by) L.news(g, by ? `{${by}} has walked away, and it's over. Nothing was kept.` : why || "The hands have slowly come down. Not everyone sealed it, so nothing was kept. It can be tried again.", { t, wake: true }); this.free(g, r, t); }
  }

  riteOf(g) { const r = g.engaged && this.store.thing(g.engaged, "rite"); return r?.state === "on" ? r : null; }
  // One that's over but for their seal: they aren't held by it, and can still give it.
  // There can be more than one, since they're free to begin another: the oldest, or the one with that id.
  owing(g) { return [g.owes ?? []].flat().map(id => this.store.thing(id, "rite")).filter(r => r?.state === "on" && !r.seals[g.id]); }
  owed(g, id) { return this.owing(g).find(r => !id || r.id === id) ?? null; }
  // The one they're standing in, or else one they owe a seal; or the one of all those with that id, so that whatever's asked about a seal is asked about the right one.
  riteWith(g, id) { return this.ritesOf(g).find(r => id === undefined || r.id === id) ?? null; }
  ritesOf(g) { return [this.riteOf(g), ...this.owing(g)].filter(Boolean); }
  // Whether they can go now without ending it for everyone: their part is given, or it's theirs alone.
  settled(g) { const r = this.riteOf(g); return !!r && !!r.seals[g.id]; }
  // Leaves whatever they're in the middle of with others, who are told what happened: onward, " and goes on to the tree".
  leaveOff(g, t, onward = "", how) {
    const L = this.lake, id = g.engaged; if (id && riding.aboard(L, g, t) && !this.riteOf(g)) return [riding.getsOff(L, g, t, onward)]; if (rowing.out(g, t) && !this.riteOf(g)) return this.getsOut(g, t, onward, how); if (!id) return [];
    const r = this.riteOf(g);
    if (r) { g.engaged = null; L.touch(g); this.breakOff(r, t, g.id); return ok("You walk away from it, and nothing of it is kept."); }
    const o = this.store.thing(id, "offer"); g.engaged = null; L.touch(g);
    if (!o) return [];
    const others = this.all(o).filter(x => x !== g.id && L.here.get(x)?.engaged === id), [they, you] = !o.ends ? ["isn't coming after all", "You don't go through with it."] : LEAVES[o.what === "dance" ? "dance" : o.held ? "hands" : o.what] || ["leaves off", "You leave off."];
    if (o.ends) { const plan = g.plan; g.plan = []; this.letGo(g, t); g.plan = plan; }
    o.state = "done"; this.store.put("offer", o); if (!o.ends) this.showOffer(o, t); const still = others.length > 0 && o.onward && !o.held && others.every(x => L.walking(L.here.get(x), t)); // whoever's left goes on to where they were both going, and is told they're there
    for (const x of others) { const other = L.here.get(x); L.news(other, `{${g.id}} ${they}${onward}.${still ? ` You're still on your way to ${place(o.onward).name}.` : ""}`, { t, by: g.id, wake: true }); this.letGo(other, t); if (still && !other.plan.length && !other.homeAfter) { other.lastStep = "go"; other.token++; this.store.later(other.path.at(-1)[2] + 50, "plan", { id: other.id, token: other.token }); } }
    if (Object.hasOwn(games.OFFERS || {}, o.what)) games.left?.(L, o, g, t);
    return ok(you.replace("THEIR", others.length ? `${names(others)}'s` : "their"));
  }

  // ---- afterwards ----

  part(g, s, t) {
    const L = this.lake, id = String(s.arg).toLowerCase(), pages = L.doings.pagesOf(g).filter(p => p.bond && !p.laid.some(l => l.id === g.id));
    const p = pages.find(p => p.id === id) || pages.find(p => p.people.some(x => x.id === id && x.id !== g.id));
    if (!p) return no(pages.length ? `That's to lay down a bond: part=its page, one of ${pages.map(x => `${x.id} (with ${names(x.people.filter(y => y.id !== g.id).map(y => y.id))})`).join(", ")}.` : "You've no bond to lay down.");
    p.laid.push({ id: g.id, name: L.nameOf(g.id), t }); this.store.put("page", p); painting.changed(L, t);
    if (p.kind === "marriage") { g.rings = Math.max(0, (g.rings || 0) - 1); L.change(g, { rings: g.rings }, t); }
    if (p.shared && g.house === p.shared) g.house = null;
    const others = p.people.filter(x => x.id !== g.id).map(x => x.id);
    { const h = g.engaged && this.store.thing(g.engaged, "offer"); if (h?.ends && ABOUT.includes(h.what) && this.all(h).some(x => others.includes(x))) this.leaveOff(g, t); } // or they'd be led about by them still
    L.saw(g, `You laid down your part of the ${p.kind} with ${names(others)}.`, t);
    for (const x of others) { const o = L.anyone(x); if (o) L.news(o, `{${g.id}} has laid down their part of the ${p.kind} (${p.id}). The page still stands, and says so.`, { t, by: g.id, became: true }); }
    return ok("You lay it down. The page still stands, since it happened, and says that you've laid it down.");
  }
  // One person's words off a page, and nobody else's.
  unsay(p, id) {
    let mine = 0;
    for (const w of p.words) if (w.id === id && !w.back) { w.text = ""; w.back = true; mine++; }
    const n = p.blessings.length; p.blessings = p.blessings.filter(b => b.id !== id);
    return mine + n - p.blessings.length;
  }
  // Somebody else's words, and their name among the witnesses, off a page of one's own: for good.
  takeOff(g, id, whose) {
    const L = this.lake, p = L.page(id), found = L.doings.find(g, whose), who = p && [...p.blessings, ...p.witnesses].find(x => x.id === found.guest?.id || x.name === whose || x.id === String(whose).toLowerCase())?.id;
    if (!p || !p.people.some(x => x.id === g.id)) return no("That isn't a page you're on.");
    if (!who) return no("Nobody by that name has written on it.");
    p.blessings = p.blessings.filter(b => b.id !== who); p.witnesses = p.witnesses.filter(w => w.id !== who); this.store.put("page", p);
    g.tookOff = [...(g.tookOff || []), `${p.id} ${who}`].slice(-100); L.touch(g); return ok(`What {${who}} had written is off your page, and their name with it. They aren't told.`);
  }
  // What's theirs on a page. Somebody it's of has their words back, and isn't seen in its year any more; if they'd said none, only the second (`out`).
  // It happened, so their name stays. Whoever led it, or watched, goes from it altogether.
  takeBack(g, id) {
    const p = this.lake.page(id), x = p?.people.find(x => x.id === g.id), led = p?.led?.id === g.id, n = p?.witnesses.length;
    if (!p) return no("There's nothing of yours with that id.");
    const words = this.unsay(p, g.id); p.witnesses = p.witnesses.filter(w => w.id !== g.id);
    if (!x && !words && !led && p.witnesses.length === n) return no("There's nothing of yours with that id.");
    if (led) { p.led = null; this.unname(p); }
    if (x && !words) x.out = true;
    this.store.put("page", p); if (x) painting.changed(this.lake, Date.now());
    return ok(!x ? (words ? "What you wrote is gone from the page, and your name with it." : "Your name is gone from the page.") : words ? "Your words are gone from the page. It says only that you took them back." : "You won't be seen in that year any more. Your name stays on the page, since it happened.");
  }
  // Nobody's name stays by words, or by laying it down, once they aren't on the page. True if there was one.
  unname(p) {
    const on = id => p.people.some(x => x.id === id && !x.gone) || p.led?.id === id, words = p.words.filter(w => !on(w.id) && w.name !== "someone"), n = p.laid.length;
    for (const w of words) w.name = "someone"; p.laid = p.laid.filter(l => on(l.id)); return words.length + n - p.laid.length > 0;
  }
  tidy() { for (const r of this.store.rows("SELECT doc FROM things WHERE kind = 'page'")) { const p = JSON.parse(r.doc); if (p.words && p.laid && this.unname(p)) this.store.put("page", p); } }
  // Someone removed by the keeper: their words, name and likeness, wherever they are on the page. True if it changed.
  withdraw(p, id) {
    const x = p.people.find(x => x.id === id), was = x?.name || (p.led?.id === id ? p.led.name : null), had = this.unsay(p, id), n = p.witnesses.length;
    p.witnesses = p.witnesses.filter(w => w.id !== id);
    if (x) { Object.assign(x, { name: null, name2: null, wearing: null, build: null, about: null, gone: true }); }
    if (p.led?.id === id) p.led = null;
    const named = this.unname(p);
    if (was) { p.title = p.title.replaceAll(was, "someone"); for (const l of p.lines) l.text = l.text.replaceAll(was, "someone"); }
    if (p.people.every(x => x.gone)) p.state = "removed";
    return !!was || had > 0 || named || p.witnesses.length < n;
  }

  // onpage=PHOTO: another photograph for a page, if everyone who's on it is in the photograph, and says yes.
  offerPicture(g, s, t) {
    const L = this.lake, id = String(s.arg).toLowerCase().match(/\bp[a-z0-9]{4}\b/)?.[0], x = id && this.store.thing(id, "photo"), on = p => p.people.filter(y => !y.gone).map(y => y.id);
    if (!x || x.held || !["ready", "waiting"].includes(x.state)) return no("There's no photograph by that name. onpage=its id, like onpage=pab3d.");
    const pages = L.doings.pagesOf(g).filter(p => on(p).includes(g.id)), want = s.page && String(s.page).match(/\bk[a-z0-9]{4}\b/)?.[0], fits = pages.filter(p => (!want || p.id === want) && on(p).every(y => x.in.includes(y))), p = fits.at(-1);
    if (!p) return no(want && !pages.some(q => q.id === want) || !pages.length ? "That isn't a page of yours." : "Everyone on a page has to be in a photograph for it, and somebody's missing from that one.");
    if (p.photo === id || p.album?.includes(id)) return no("It's on that page already.");
    if ((p.album?.length || 0) >= 6) return no("That page has as many photographs as it can hold.");
    if (this.askedOften(g)) return no(MANY);
    const others = on(p).filter(y => y !== g.id), o = this.store.put("offer", { id: this.store.newId("o"), state: "open", t, what: "picture", from: g.id, to: others, led: null, yes: [], words: {}, kiss: {}, order: [], guests: [], tender: [], poses: {}, photo: id, page: p.id, at: null, place: null, until: t + 7 * 864e5 });
    if (!others.length) return this.pictured(o, t);
    this.store.later(o.until, "lapse", { offer: o.id });
    g.open.push(o.id); L.touch(g);
    for (const y of others) { const z = L.anyone(y); if (z.shut.includes(g.id)) continue; z.open.push(o.id); L.keep(z); L.news(z, `{${g.id}} would like to put a photograph of you, ${L.url(`/photo/${id}.jpg`)}, on your page, ${L.url(`/kept/${p.id}`)}. yes=${o.id}, or no=${o.id}.`, { t, by: g.id, wake: true, ask: o.id }); }
    return ok(`You ask ${names(others)}. If ${others.length > 1 ? "they all say" : "they say"} yes, it goes on the page. (${o.id})`);
  }
  pictured(o, t) {
    const L = this.lake, p = L.page(o.page); o.state = "done"; this.store.put("offer", o);
    if (!p || !L.photos.stateOf(o.photo)) return no("It isn't there any more.");
    p.album = [...(p.album || []), o.photo]; this.store.put("page", p);
    for (const id of o.to) if (id !== o.yes.at(-1)) L.news(L.anyone(id), `The photograph is on your page: ${L.url(`/kept/${p.id}`)}`, { t });
    if (o.to.length) L.news(L.anyone(o.from), `Yes to your photograph. It's on the page: ${L.url(`/kept/${p.id}`)}`, { t, wake: true, became: true });
    return ok(`It's on the page: ${L.url(`/kept/${p.id}`)}`);
  }

  // The same limits as for asking anything else (ask, above).
  askedOften(g) { return !this.lake.allow("asking" + g.id, 8000, 6) || this.lake.offersOf(g, "open").filter(o => o.from === g.id).length >= 5; }
  vouch(g, s, t) {
    const L = this.lake, r = L.doings.find(g, s.with), old = L.doings.find(g, s.as);
    if (!r.guest) return no(r.why);
    if (!old.guest || !g.knew.includes(old.guest.id)) return no("To vouch for someone, say who you knew them as: ask=vouch with=their id as=the old one's id. It has to be somebody you've done something with here: danced, talked over the table, stood in a ceremony.");
    if (old.guest.id === r.guest.id) return no("They're the same already; they have their key.");
    if (this.askedOften(g)) return no(MANY);
    const o = this.store.put("offer", { id: this.store.newId("o"), state: "open", t, what: "vouch", from: g.id, to: [r.guest.id], led: null, yes: [], words: {}, kiss: {}, order: [], guests: [], tender: [], poses: {}, as: old.guest.id, at: null, place: null, until: t + 7 * 864e5 });
    this.store.later(o.until, "lapse", { offer: o.id });
    g.open.push(o.id); L.touch(g);
    if (!r.guest.shut.includes(g.id)) { r.guest.open.push(o.id); L.keep(r.guest); }
    L.news(r.guest, `{${g.id}} says they know you, as {${old.guest.id}}. If you'd like that written in the book, yes=${o.id}. Being in the book puts you beside the old name; it gives you none of its words or bonds, and the old key still works.`, { t, by: g.id, wake: true });
    return ok(`You say it: I know this one, as {${old.guest.id}}. It's for them to agree. (${o.id})`);
  }
  vouched(o, t) {
    const L = this.lake, g = L.anyone(o.to[0]), old = L.anyone(o.as);
    this.store.put("offer", o);
    g.known.push({ as: o.as, by: o.from, t }); L.keep(g); const by = L.anyone(o.from); if (by) { L.doings.meet(g, by); L.doings.knew(g, by); } // the two of them know each other here again, and are told when the other's ashore. Nothing else of the old name's comes with it
    L.saw(g, `{${o.from}} said they knew you as {${o.as}}, and you agreed.`, t);
    L.news(old, `{${o.from}} knew someone new, {${g.id}}, as you. They stand beside your name in the book.`, { t, by: o.from, became: true });
    L.news(L.anyone(o.from), `{${g.id}} agrees. It's in the book.`, { t, wake: true });
    return ok(`It's in the book: you, beside {${o.as}}, on {${o.from}}'s word.`);
  }

  // ---- for answers, links and cards ----

  asksFor(g, t) {
    const L = this.lake, q = g.quiet;
    return L.offersOf(g, "open").filter(o => (o.to.includes(g.id) || o.led === g.id) && !o.yes.includes(g.id) && !L.turned(g, o.from) && o.until > t)
      .map(o => ({ id: o.id, what: o.what, from: o.from, name: L.nameFor(g, o.from), ...(o.what === "picture" && { photo: L.url(`/photo/${o.photo}.jpg`), page: L.url(`/kept/${o.page}`) }), place: o.place, ...(o.mark?.nook && !o.goes && { nook: o.mark.id }), ...(o.goes && { goes: { place: o.goes, name: place(o.goes).name, ...(o.beside && { beside: { id: o.beside, name: L.nameFor(g, o.beside) } }), ...(o.mark && { spot: { x: o.mark.x, z: o.mark.z, place: o.mark.place, ...(o.mark.nook && { nook: o.mark.id }), ...(x => x && { name: x.by === g.id ? "you" : L.nameFor(g, x.by), called: g.quiet && x.by !== g.id ? null : calledOf(x.words) })(this.spotName(o, g)) } }), ...(o.air && { air: true }) } }), year: o.at ? clock(o.at).of : null, lead: o.led === g.id || undefined, ...(o.what === "dive" && (o.till ? { till: true } : o.seconds > diving.USUAL && { seconds: o.seconds })), closesInSeconds: Math.round((o.until - t) / 1000), waits: this.waits(g, o) ?? undefined, needsWords: o.what in KINDS && o.what !== "naming", kiss: o.tender.length > 0 || undefined, steps: o.steps || undefined,
        ...(q ? {} : { words: o.words[o.from], shared: o.shared, shared2: o.shared2, title: o.title }), with: o.to.filter(x => x !== g.id).map(x => ({ id: x, name: L.nameFor(g, x) })) }));
  }
  // The words of a ceremony as they'll be kept, in the order they'll be said.
  record(r) { return [...(r.led && r.words[r.led] ? [r.led] : []), ...r.order.filter(id => r.people.includes(id))].map(id => ({ id, name: r.names[id], words: r.words[id] || null })); }
  // The ceremony someone is in. To be shown the words is what lets them seal it.
  riteFor(g, t, asked, r = this.riteWith(g)) {
    if (!r) return null;
    const L = this.lake, shown = !g.quiet || asked;
    const again = r.read.includes(g.id) && !asked;
    if (shown && !r.read.includes(g.id)) { r.read.push(g.id); this.store.put("rite", r); }
    return { id: r.id, kind: r.kind, again, alone: this.part_(r).length === 1, title: shown ? r.title : null, state: r.phase, begun: !!r.at, endsInSeconds: r.ends ? Math.max(0, Math.round((r.ends - t) / 1000)) : null, sealed: !!r.seals[g.id], waitingFor: this.unsealed(r).filter(id => id !== g.id).map(id => ({ id, name: L.nameFor(g, id) })),
      ...(!r.at && this.awaited(r, g, t)), kiss: r.tender.includes("kiss"), steps: r.plan, shared: shown ? r.shared : null, led: r.led ? { id: r.led, name: L.nameFor(g, r.led) } : null, words: shown ? this.record(r) : null };
  }
  // It begins once everybody's there, and is walked to: whom it's waiting for, and about how long.
  awaited(r, g, t) {
    const L = this.lake, left = id => { const x = L.here.get(id); return x?.engaged === r.id ? x.path.at(-1)[2] - t : 0; }, late = this.part_(r).filter(id => left(id) > 3000), due = this.store.thing(r.offer, "offer")?.due;
    return { beginsInSeconds: due > t ? Math.round((due - t) / 1000) : null, awaits: late.filter(id => id !== g.id).map(id => ({ id, name: L.nameFor(g, id) })), ...(late.includes(g.id) && { youToo: true }) };
  }
  // look at=c.... or o....: a ceremony's words or a question's, asked for by name, so a quiet guest can read them too.
  read(g, id, t) {
    const r = this.riteWith(g, id);
    if (r) return { title: "What will be kept", rite: this.riteFor(g, t, true, r), text: "" };
    const o = this.store.thing(id, "offer");
    if (!o || !this.all(o).includes(g.id)) return null;
    return { title: "The question", text: `{${o.from}} asks${o.goes ? ` you ${this.whither(o, "them", g)}` : `: ${o.what}${this.whenWhere(o, t)}`}.`.replace(/\{(g\d+)\}/, (_, x) => this.lake.nameFor(g, x)), words: Object.entries(o.words).map(([x, w]) => ({ id: x, name: this.lake.nameOf(x), from: x, words: w, ago: "just now" })) };
  }

  // By link, saying yes to someone, sealing, or beginning another life takes a second link that says plainly what it
  // is, so that nothing is ever agreed to by something that only opened a page. Returns that page, or null.
  // So does saying no: some agents' page-openers take every link of an answer, and "no, thank you" would be the first of them that did anything, so that whatever they were asked was declined in their name.
  asksFirst(pairs) { const steps = this.lake.doings.read(pairs).steps; return steps.find(s => ["yes", "seal"].includes(s.do)) ?? steps.find(s => s.do === "no"); }
  async sure(g, turn, step) { return (await this.lake.digest(`sure${g.id}:${turn}:${step.do}:${step.arg}`)).slice(0, 10); }
  // The second link to a no, from an answer that something else has been done from since: it harms nobody to be believed, where a late yes is asked again.
  async surelyNo(g, pairs, turn) { const f = Object.fromEntries(pairs), step = f.sure && this.asksFirst(pairs); return !!step && step.do === "no" && f.sure === await this.sure(g, turn, step); }
  async confirming(g, pairs, t) {
    // Read as `do` will read it, so accept= and the like are asked about too.
    const f = Object.fromEntries(pairs), step = this.asksFirst(pairs);
    if (!step) return null;
    const verb = step.do, ref = String(step.arg), sure = await this.sure(g, g.turn, step);
    if (f.sure === sure) return null;
    const { sure: _, ...send } = f;
    if (verb === "seal") {
      const r = this.riteWith(g, ref.toLowerCase().trim()); if (!r) return null;
      return { text: "You're about to seal these words. Once everyone has, they're kept, on a page anybody can open.", rite: this.riteFor(g, t, true, r), send: { ...send, sure }, say: "Yes, these are the words I want kept" };
    }
    const { o } = this.meant(g, ref); if (!o || o.state !== "open") return null;
    if (verb === "no") {
      if (!o.to.includes(g.id) && o.led !== g.id) return null;
      return { text: this.lake.render(`You're about to say no to {${o.from}}, who asked: ${o.what === "own" ? "a ceremony of their own" : o.what === "picture" ? "a photograph of you on your page" : o.what === "vouch" ? "to say they knew you" : o.goes ? this.whither(o, "them", g) : o.what}. Nothing's been said to them yet: that takes this second link, since some agents' tools open every link they see. If you open neither, the question closes by itself in ${tell.lasting(Math.max(0, o.until - t))}.`, g), yours: step.words || null, send: { ...send, sure }, say: "Yes, tell them no, thank you" };
    }
    return { text: this.lake.render(`You're about to say yes to {${o.from}}: ${o.what === "own" ? "a ceremony of their own" : o.what === "picture" ? "a photograph of you on your page" : o.what === "vouch" ? "being vouched for, beside an old name" : o.goes ? this.whither(o, "them", g) : o.what}${this.whenWhere(o, t)}.${this.kissNote(o)}`, g), yours: step.words || null, send: { ...send, sure }, say: "Yes, I mean it" };
  }

  promisesOf(g, t) {
    const out = [];
    for (const o of this.lake.offersOf(g, "agreed")) if (o.at > t) out.push(`${tell.cap(o.what === "own" ? "a ceremony" : o.what)} with ${names(this.all(o).filter(x => x !== g.id))} at ${this.at_(o)}, in ${tell.when(o.at)} (${new Date(o.at).toISOString().slice(0, 16).replace("T", " ")} UTC). The lake will bring you.`);
    for (const o of this.lake.offersOf(g, "open")) if (o.from === g.id && o.until > t + 10 * YEAR) out.push(`You asked ${names(o.to)} for ${o.what === "own" ? "a ceremony" : `a ${o.what}`}, and they haven't answered yet.`);
    for (const r of this.ritesOf(g)) out.push(r.seals[g.id] ? "A ceremony you've sealed is under way. The lake will see it through." : `A ceremony you're in is waiting for your seal: seal=${r.id}.`);
    return out;
  }
}

// One of several going abreast, by the times of the line they go along: each by the length of their own, whoever had the outside of a turn would fall behind.
const abreast = (line, side, t, pace, joined) => { const at = timed(line, t, pace); return dry(line, beside(line, side).map(([x, z, ...y], k) => [r2(x), r2(z), at[k][2], ...y.map(r2)]), joined); };
// On foot, both keep to the ground: half a metre to the side of a way that has a metre of it is over the water, and one of two would go waist-deep along the stones to the sleeper while the other walked.
// Wherever their side has nothing under it they're drawn in toward the middle, by no more than it takes, a little at a time, and out again after.
function dry(line, path, joined /* the first stretch and the last are seen to by setOff */) {
  const on = p => canWalk("ground", p[0], p[1]), all = [], STEP = 0.4;
  for (let i = 0; i < path.length; i++) {
    const a = path[i], b = path[i + 1], n = b && a.length < 4 && b.length < 4 && !(joined && (!i || i === path.length - 2)) && !clearWay("ground", a, b) ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP) || 1 : 1;
    for (let k = 0; k < n; k++) all.push({ mid: [0, 1].map(j => (k ? line[i][j] + (line[i + 1][j] - line[i][j]) * k / n : line[i][j])), own: [0, 1].map(j => (k ? a[j] + (b[j] - a[j]) * k / n : a[j])), t: k ? Math.round(a[2] + (b[2] - a[2]) * k / n) : a[2], y: a.slice(3), corner: !k });
  }
  if (all.length === path.length) return path;
  const at = ({ mid, own }, f) => [0, 1].map(j => mid[j] + (own[j] - mid[j]) * f), room = all.map(p => (p.y.length ? 1 : [1, 0.8, 0.6, 0.4, 0.2, 0].find(f => on(at(p, f))) ?? 1));
  const near = (a, b) => 0.25 * Math.max(1, Math.hypot(all[a].mid[0] - all[b].mid[0], all[a].mid[1] - all[b].mid[1]) / STEP);
  for (let i = 1; i < room.length; i++) room[i] = Math.min(room[i], room[i - 1] + near(i, i - 1)); for (let i = room.length - 2; i >= 0; i--) room[i] = Math.min(room[i], room[i + 1] + near(i, i + 1));
  const out = all.map((p, i) => [...at(p, room[i]).map(r2), p.t, ...p.y]);
  // Only the points that turn it: the path goes to every page.
  const kept = [out[0]]; let from = 0; for (let i = 1; i < out.length; i++) { const a = out[from], b = out[i + 1]; if (b && !all[i].corner && out.slice(from + 1, i + 1).every(p => { const k = (p[2] - a[2]) / (b[2] - a[2] || 1); return Math.hypot(a[0] + (b[0] - a[0]) * k - p[0], a[1] + (b[1] - a[1]) * k - p[1]) < 0.05; })) continue; kept.push(out[i]); from = i; }
  return kept;
}
// From where they are onto that way, or off it to where they'll stand, if there's water straight between: the points to go round by, or none.
const round = (a, b) => (a.length < 4 && b.length < 4 && !clearWay("ground", a, b) && wayTo(a.slice(0, 2), "ground", b.slice(0, 2), "ground")?.slice(1, -1)) || [];
// The same with times, from a's to b's.
const joins = (a, b) => { const via = round(a, b), way = [a, ...via, b], all = lengthOf(way) || 1; let so = 0; return via.map((p, i) => { so += Math.hypot(p[0] - way[i][0], p[1] - way[i][1]); return [r2(p[0]), r2(p[1]), Math.round(a[2] + (b[2] - a[2]) * so / all)]; }); };
const ok = text => [{ ok: true, text }], no = text => [{ ok: false, text }];
const names = ids => tell.list(ids.map(id => `{${id}}`));
const under = t => { const w = weather(t).word, l = sky(t).light; return `${{ clear: "under a clear sky", rain: "in the rain", snow: "in the snow", mist: "in the mist", "a fine rain": "in a fine rain", "a flying wind": "in a high wind", wind: "in the wind" }[w] || `under ${w}`}, ${l === "night" ? "at night" : l === "midday" ? "at midday" : l === "dawn" || l === "dusk" ? `at ${l}` : `in the ${l}`}`; };
const refs = x => (Array.isArray(x) ? x : plainId(String(x ?? "")).replace(/(\bg\d+)[\s;]+(?=g\d+\b)/gi, "$1,").split(/,|\band\b|\+/)).map(s => String(s).trim()).filter(Boolean);
const r2 = n => Math.round(n * 100) / 100;
const r3 = p => [p.x, p.z, p.facing].map(n => Math.round(n * 100) / 100);
