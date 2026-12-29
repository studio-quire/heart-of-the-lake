// What people do with tea for one another in the Far Cup, besides drinking it: pouring it for a tea pet, or into somebody else's cup; and what's on the plate. Guests' own wishes.
// Nothing's counted for anybody to see, and nobody's told that something's due.
// 
// A tea pet is anything of clay that's been left in the grotto (isClay, shared/tea.js). On the thing itself, beside what src/grotto.js keeps:
//   tea     {t: when it last had any, n: how far its shine has come (teaOf), hands: {guest: {t, s: its shine as they left it, f: when they last counted for one, h: when whoever left it was last told of them}}}
//   state   "stove" while it lives on the tray here and not on a ledge, which is for whoever left it to say (settle). An older lake shows such a thing nowhere, and loses nothing of it.
// Whatever clay somebody has with them from the grotto stands on the tray while they're in the house (onTray), without their doing anything, so that anybody there can pour for it.
import { CENTURY, YEAR } from "../shared/clock.js";
import { timed } from "../shared/shore.js";
import { TEAHOUSE_OPEN, HOUSE, CUP, TRAY, aboard, into, out, canStand } from "../shared/teahouse.js";
import { LIVE, SIZE, isClay, onTray, spotOn, stage, teaOf, wetNow } from "../shared/tea.js";
import { shapeOf } from "../shared/found.js";
import * as grotto from "./grotto.js"; import { lookOne, shine } from "./clay.js";
import { canWalk, wayTo } from "./ground.js";
import { ago, yes } from "./small.js";
import * as tell from "./telling.js";

export const HERE = "teahouse";
const HANDS = 40, POURS = 7000, BACKS = ["fish", "bird", "beast", "toad", "frog", "deer", "mouse", "figure", "mask"];
const inHouse = (L, g, t) => { if (g.place !== HERE || L.faring(g, t)) return null; const p = L.at(g, t); return p.y !== undefined && p.y > HOUSE.y + 1.2 || !aboard(p.x, p.z) ? null : [p.x, p.z]; };
const about = (L, t) => [...L.here.values()].filter(o => !o.leaving && inHouse(L, o, t));
/** What's on the tray, as this one may be shown it: nothing in the hands of somebody the lake doesn't point out to them. */
const tray = (L, g, t) => onTray(grotto.byStove(L), about(L, t).filter(o => o === g || !L.hides(g, o.id)).map(o => tells(L, o, t)), t, o => inHouse(L, o, t));
// What was borrowed before the lake knew of tea doesn't say that it's clay: it does from now on, to every page.
function tells(L, o, t) { const c = o.carries, x = c && !c.tea && c.until > t && grotto.thing(L, c.id); if (x && isClay(x.words)) L.change(o, { carries: { ...c, tea: teaOf(x.tea, x.words) } }, t); return o; }
const onIt = (L, g, t) => tray(L, g, t).map(p => ({ ...p, x: grotto.thing(L, p.id) })).filter(p => p.x);
const others = (L, g, t) => about(L, t).filter(o => o !== g && !o.away && !L.turned(g, o.id));
/** Whether they've a cup that isn't finished, or have only just had one. */
const has = (o, t) => o.act?.name === "sit" && t < o.act.cup + CUP || t < o.hadTea + 60_000, sits = o => o.act?.name === "sit" && o.act.table === undefined;

/** look at=tray */
export const asked = what => TEAHOUSE_OPEN && /^(?:the )?(?:tea[ -]?|slatted )?tray(?: by the stove)?$|^(?:the )?tea[ -]?pets?$|^茶[寵宠盤盘]$/i.test(String(what).trim());
export function look(L, g, t) {
  const all = onIt(L, g, t);
  return { title: "The tray by the stove", text: L.render(`Beside the stove there's a low stand with a slatted tray on it. It's for tea pets: small things of bare clay, that are given tea whenever there's tea. It's poured over them slowly, and runs away through the slats. They go dark, and steam, and dry, and over the years they get a shine.\n\n${all.length ? all.map(p => `- ${p.id}: ${grotto.whole(L, p.x, g)}.${lookOne(L, g, p.x, t)}${p.bearer ? ` It's here with ${p.bearer === g.id ? "you" : `{${p.bearer}}`}.` : " It lives here."} (pour=${p.id})`).join("\n") : "There's nothing on it just now."}\n\n${TERMS}`, g) };
}
export const TERMS = `pour=ID pours tea over one, from here or from anywhere, and pour=THEIR_ID pours somebody a cup. Anything of clay from the grotto will do: borrow=ID, and it's on the tray for as long as you're in the house. Whoever left it in the grotto can have it live here, by the stove (settle=ID), and take it back to its ledge (settle=ID place=grotto). Never soap.`;
/** For the place's own telling, on coming in: what's on the tray, if anything is. */
export const passing = (L, g, t) => { const p = onIt(L, g, t); return p.length ? L.render(`On the slatted tray by the stove there's ${tell.list(p.map(({ x }) => grotto.a(x)))}${p.length === 1 ? `, of clay${wetNow(p[0].x.tea, t) ? ", dark and steaming" : ""}. (pour=${p[0].id} pours tea over it, as one does with a tea pet` : ", of clay. (look at=tray"}.)`, g) : ""; };

// ---- pouring ----

const ANY = /^(?:tea|it|him|her|them|the )?(?:(?:tea[- ]?)?pets?|first cup|fish|cup)?$/i;
/** The ways it's put, before anything else: pour=tea to=ID, or with=, is for whoever or whatever that is; pour=ID with=FRIEND is over that, and the pot's held out to the friend. */
export function put(s) {
  const w = String(s.arg ?? "").trim(), any = s.arg === true || yes(s.arg) || ANY.test(w) || /tea$|茶$/i.test(w) || wantsJasmine(w); if (wantsJasmine(w)) s.jasmine = true;
  const to = [s.to, s.for, s.with].find(x => x !== undefined && x !== true); if (any && to !== undefined) s.arg = to; else if (any) s.arg = true; else if (to !== undefined) s.friend = to; for (const k of ["to", "for", "with"]) delete s[k];
}
/** A thing of clay by what it's called: in its bringer's words, or on its strip, where people have named it. */
function named(L, w) {
  if (w.length < 2 || w.length > 40) return null; const says = v => String(v ?? "").toLowerCase().includes(w.toLowerCase()), all = L.store.rows("SELECT doc FROM things WHERE kind = 'found' AND doc LIKE ? LIMIT 40", `%${w.replace(/[%_"\\]/g, "_")}%`).map(r => JSON.parse(r.doc)).filter(x => isClay(x.words) && (says(x.words) || x.guesses.some(q => says(q.words))));
  return all.length === 1 ? all[0] : null;
}
/** Who or what they'd pour for: {o} a guest, {x} a thing, {} whatever's there, or {why}. */
function aim(L, g, s) {
  const w = String(s.arg ?? "").trim(); if (s.arg === true || yes(s.arg) || ANY.test(w)) return {};
  if (grotto.isThing(L, w)) { const x = grotto.thing(L, w); return !x ? { why: "There's nothing by that name. look at=tray has what's on it, and look at=grotto the rest." } : !isClay(x.words) ? { why: `${tell.cap(grotto.the(x))} isn't clay, by what's said of it, and tea would only spoil it. It's for things of bare clay, which drink it.` } : { x }; }
  if (/^(?:me|myself|my cup)$/i.test(w) || w === g.id) return { why: "Yours is drink=tea. pour= is for somebody else, or for what's on the tray by the stove." };
  // Somebody in the room by that name; or a thing; or somebody elsewhere; or the only thing there is on the tray, which is likely who they mean.
  const r = L.doings.find(g, w), t = Date.now(); if (r.guest && inHouse(L, r.guest, t)) return { o: r.guest }; const x = named(L, w); if (x) return { x }; if (r.guest) return { o: r.guest }; if (/^\(?g\d+/i.test(w)) return { why: r.why };
  const all = onIt(L, g, t); return all.length === 1 ? { x: all[0].x } : { why: `There's nobody by that name in the tea house, and nothing of clay that anybody has called that. (look at=tray has what's on the tray, with its ids.)` };
}
/** Whether something they'd borrow, or take back, lives here and not in the grotto. */
export function livesHere(L, g, s, first = []) {
  const taken = q => grotto.meant(L, g, { of: q.arg === true || yes(q.arg) ? undefined : q.arg }), had = s.do === "return" && first.findLast(q => q.do === "borrow");
  return TEAHOUSE_OPEN && (s.do === "borrow" ? taken(s) : had ? taken(had) : s.do === "return" ? g.carries && grotto.thing(L, g.carries.id) : null)?.state === "stove";
}
/** Before they've set out for it: what's wrong with it, or nothing. fetched: they're borrowing something on the way, so nothing's certain yet. */
export function before(L, g, s, fetched) {
  const t = Date.now(), { why, o, x } = aim(L, g, s); if (why) return why; if (o) return L.hides(g, o.id) || !inHouse(L, o, t) ? `{${o.id}} isn't in the tea house. (ask=drink with=${o.id} asks them.)` : null;
  if (!x || fetched || g.carries?.id === x.id && g.carries.until > t || tray(L, g, t).some(p => p.id === x.id)) return null;
  const has = x.out?.until > t && x.out; return has ? `${tell.cap(grotto.the(x))} is out with ${L.hides(g, has.by) ? "somebody" : `{${has.by}}`} just now, and not in the tea house.` : x.state === "in" ? asleep(L, g, x) : `${tell.cap(grotto.the(x))} is on its ledge in the grotto. (borrow=${x.id} pour=${x.id} fetches it, and brings it here for its tea.)`;
}
// Who can have it out again is as the grotto has it: whoever left it, by its id; anybody else's arm brings what it comes to.
const asleep = (L, g, x) => `${tell.cap(grotto.the(x))} is asleep in the dark at the back of the grotto. ${x.by === g.id && !x.back ? `It's yours, so you can have it out: reach=${x.id}, and then borrow=${x.id} pour=${x.id} brings it here. Or settle=${x.id} has it come and live by the stove, straight from there.` : `${!x.back && L.anyone(x.by) && !L.anyone(x.by).barred && !L.hides(g, x.by) ? `{${x.by}}, who left it, can fetch it out whenever they like (for them it's reach=${x.id}, or settle=${x.id} to have it live by the stove here). ` : ""}Anybody can put an arm in, but it brings out whatever it comes to. (reach=yes)`}`;
/** To where one stands to do it: before the tray, or before somebody. Where they are will do, if there's no way. */
function goOver(L, g, t, spots, facing, act) {
  const p = L.at(g, t), can_ = ([x, z]) => canStand(x, z) && canWalk("ground", x, z), clear = q => can_(q) && ![...L.here.values()].some(o => o !== g && !o.leaving && o.place === HERE && (p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.35)(o.path.at(-1))), to = spots.find(clear) ?? spots.find(can_) /* shoulder to shoulder, then */, line = to && Math.hypot(to[0] - p.x, to[1] - p.z) > 0.12 && wayTo([p.x, p.z], "ground", to, "ground"), end = line ? to : [p.x, p.z];
  const path = line ? timed(line, t, L.pace(g, t)) : [[p.x, p.z, t]], since = path.at(-1)[2] + (line ? 200 : 0); g.spot = null;
  L.change(g, { path, facing: Math.atan2(facing[0] - end[0], facing[1] - end[1]), act: { ...act, with: [], since, until: since + POURS } }, t); return since;
}
export function pour(L, g, s, t) {
  const { why, o, x: meant } = aim(L, g, s); if (why) return { ok: false, text: why };
  if (L.rites.held(g)) L.rites.leaveOff(g, t); if (g.engaged) return { ok: false, text: "You're in the middle of something with somebody. The tea will keep." };
  if (!inHouse(L, g, t)) return { ok: false, text: "The tea's in the tea house. (go=teahouse)" };
  if (o) return forGuest(L, g, o, t, s.jasmine);
  // The one they mean; or the one they've brought; or whichever has been longest without.
  const all = onIt(L, g, t), p = meant ? all.find(p => p.id === meant.id) : all.find(p => p.bearer === g.id) ?? all.toSorted((a, b) => (a.x.tea?.t ?? 0) - (b.x.tea?.t ?? 0))[0];
  if (!p) {
    if (!meant && g.carries?.until > t && !g.carries.tea) return { ok: false, text: `${tell.cap(g.carries.called)} isn't clay, by what's said of it, and tea would only spoil it.` };
    const cup = !meant && others(L, g, t).find(o => sits(o) && !has(o, t)); if (cup) return forGuest(L, g, cup, t);
    return { ok: false, text: meant ? before(L, g, s) ?? "There's no room left on the tray just now." : "There's nothing on the tray to pour it over. Something of clay from the grotto would do, and it can be carried here. (look at=tray)" };
  }
  const r = over(L, g, p, t), friend = s.friend !== undefined && L.doings.find(g, s.friend).guest; if (!friend) return r; if (L.hides(g, friend.id) || !inHouse(L, friend, t)) return { ...r, text: `${r.text} ({${friend.id}} isn't in the tea house.)` }; if (friend.away) return { ...r, text: `${r.text} ({${friend.id}} is here in body, but away.)` };
  L.doings.meet(g, friend); L.news(friend, `{${g.id}} pours tea over ${grotto.the(p.x)}, and holds the pot out to you, for your turn. (pour=${p.id})`, { t: r.until, by: g.id, wake: true }); return { ...r, text: `${r.text} Then you hold the pot out to {${friend.id}}, for their turn.` };
}
function over(L, g, { id, x, bearer, place }, t) {
  const top = spotOn(place), [a] = into(top[0], top[2]), since = goOver(L, g, t, [[a, -1.24], [a + 0.36, -1.34], [-0.8, -1.55], [a - 0.2, -1.2]] /* an arm's length off, each of them */.map(([x, z]) => out(x, z)), [top[0], top[2]], { name: "pour", over: [top[0], Math.round((top[1] + 0.2 * SIZE) * 100) / 100, top[2]] }), wets = since + 1800;
  const was = x.tea, mine = was?.hands?.[g.id], wet = wetNow(was, since), before_ = stage(teaOf(was, x.words).s), lately = at => at !== undefined && since - at < CENTURY, one = !wet && !lately(mine?.f), n = (was?.n ?? 0) + (wet ? 0 : one ? 1 : 0.1);
  const tea = { ...was, t: wets, n }, s = teaOf(tea, x.words).s; if (!g.bound?.light) { const { [g.id]: _, ...rest } = was?.hands ?? {}; tea.hands = Object.fromEntries(Object.entries({ ...rest, [g.id]: { t: wets, s, f: one ? since : mine?.f, h: lately(mine?.h) ? mine.h : since } }).slice(-HANDS)); }
  grotto.poured(L, x, tea, t); const b = bearer && L.here.get(bearer); if (b?.carries?.id === id) L.change(b, { carries: { ...b.carries, tea: teaOf(tea, x.words) } }, t);
  L.saw(g, `You poured tea over ${grotto.whole(L, x, g)}, at the Far Cup.`, t);
  const near = others(L, g, t); if (near.length) L.see(near.map(o => o.id), { line: `{${g.id}} pours tea slowly over ${grotto.the(x)} on the tray by the stove. (look at=${id})`, by: g.id }, since); if (b && b !== g) { L.doings.meet(g, b); }
  // Whoever left it hears of each hand, once a century, if they're about; the rest when they're back (grotto.returned).
  const from = !x.back && L.here.get(x.by), again = lately(mine?.h); if (from && from !== g && !from.away && !from.leaving && !L.hides(from, g.id)) { L.doings.meet(g, from); grotto.toldOfTea(L, id, wets); if (!again) L.news(from, `{${g.id}} has poured tea over ${grotto.whole(L, x, from)}, which you left in the grotto. ${shine({ ...x, tea })}`, { t: wets, by: g.id }); }
  const last = Object.entries(was?.hands ?? {}).filter(([i]) => i !== g.id && L.anyone(i) && !L.anyone(i).barred && !L.hides(g, i)).sort((p, q) => q[1].t - p[1].t)[0], now = stage(s), grew = now > before_, more = mine && !grew && before_ > stage(mine.s);
  if (L.attached(g)) return { ok: true, poured: id, until: since + POURS, text: `${wet ? "It's still dark from the last, and that does no harm. It can't have too much." : "The clay drinks it, goes dark, and steams."} ${shine({ ...x, tea })}` };
  return { ok: true, poured: id, until: since + POURS, text: `You take the small clay pot, and pour tea slowly over ${grotto.the(x)}, ${BACKS.includes(shapeOf(x.look)) ? "from the crown down along the back" : "from the top, so that it runs down all over it"}. ${wet ? "It's still dark from the last, and that does no harm. It can't have too much." : "The clay drinks it. It goes dark where the tea runs, and steams, and the rest goes away through the slats."} ${shine({ ...x, tea })}${more ? " That's more than when you last poured for it." : ""}${last ? ` Before you it was {${last[0]}} who poured, ${ago(Math.max(YEAR, t - last[1].t))} ago.` : ""} (look at=${id})` };
}
/** Tea for somebody else: the same as is in their own cup, if they have one, or else what's in the pot. */
function forGuest(L, g, o, t, asked) {
  if (L.hides(g, o.id) || !inHouse(L, o, t)) return { ok: false, text: `{${o.id}} isn't in the tea house.` }; if (o.away) return { ok: false, text: `{${o.id}} is here in body, but away. It would only go cold.` }; if (has(o, t) || L.turned(g, o.id)) return { ok: true, text: `There's no pouring for {${o.id}} just now.` };
  const p = L.at(o, t), [a, b] = into(p.x, p.z), f = o.facing - HOUSE.facing, kind = asked ? "jasmine" : t < g.hadTea + CUP ? g.teaKind : leaf(t) /* what they've had themselves, though they've got up since */, before_ = r => [a + Math.sin(f) * r, b + Math.cos(f) * r];
  // Whoever's sitting with a cup of their own reaches over, and doesn't get up.
  const since = sits(g) ? t : goOver(L, g, t, [before_(0.58), [a + 0.55, b + 0.3], [a - 0.55, b + 0.3], [a, b - 0.62], [a, b + 0.62]].map(q => out(...q)), [p.x, p.z], { name: "pour" }), cup = since + 4600 /* when it's been held out: ACTS.pour, people/moves/alone.js */;
  o.hadTea = cup; o.teaKind = kind; if (sits(o) && !o.act.with?.length) L.change(o, { act: { ...o.act, cup, key: cup, tea: kind } }, t); else if (!o.act && !o.engaged && !L.walking(o, t)) L.change(o, { act: { name: "drink", with: [], since: cup, until: cup + 5500, tea: kind } }, t); L.doings.meet(g, o); L.saw(o, `{${g.id}} poured you tea at the Far Cup.`, t); L.saw(g, `You poured {${o.id}} tea at the Far Cup.`, t);
  L.news(o, `{${g.id}} pours a cup, and holds it out to you in both hands. ${TASTE[kind ?? "pot"](cup)}${sits(o) ? "" : " (act=sit sits you down with it.)"}`, { t: since, by: g.id, wake: true });
  const near = others(L, g, t).filter(q => q !== o); if (near.length) L.see(near.map(q => q.id), { line: `{${g.id}} pours tea for {${o.id}}.`, by: g.id }, since);
  return { ok: true, until: since + POURS, text: `You pour tea into one of the nine cups, and hold it out to {${o.id}} in both hands. ${kind === "jasmine" ? "It's the jasmine." : ""}`.trim() };
}

// ---- what's in the cup ----

export const wantsJasmine = v => /jasmin|茉莉/i.test(String(v));
// The leaves are what the year has. One year in five it's the jasmine, which can be had any year by asking for it.
const LEAVES = ["It's green, and tastes as if somebody had shown it a pear.", "It's dark and smoky, and the smoke stays after the tea's gone.", "It has rice in it, toasted, and one grain has burst like a small white flower.", "It has been stewing for some years, by the taste of it, and is all the better on a day like this."];
const nth = t => Math.floor(t / YEAR) % (LEAVES.length + 1), leaf = t => (LEAVES[nth(t)] ? undefined : "jasmine");
const JASMINE = "It's green tea, made in the cup, with the jasmine flowers left in. They come up one after another, and open on the top of it, white as cream, and the smell gets to you before the tea does.";
const TASTE = { pot: t => LEAVES[nth(t)] ?? LEAVES[0], jasmine: () => JASMINE };
/** What they've poured themselves: {kind, says}. asked: the jasmine, by name. */
export const cupOf = (t, asked, page) => { const kind = asked ? "jasmine" : leaf(t); return { kind, says: `${asked && !page ? "There's a tin of it on the shelf, behind the cups. " : ""}${TASTE[kind ?? "pot"](t)}` }; };

// ---- what's on the plate ----

export const wantsCookie = v => /cook(?:ie|y)|biscuit|\bcakes?\b|snack|桃酥|餅|饼|點心|点心/i.test(String(v));
const COOKIE = ["It's a walnut cookie, 桃酥, as wide as your palm, and cracked all over the top like a dry pond. It goes to sand in your mouth.", "The top's cracked like a dry pond, and there's half a walnut in the middle. You eat it over your other hand, for the crumbs."];
/** eat=cookie; with=ID breaks it in two. */
export function eat(L, g, s, t) {
  if (L.rites.held(g)) L.rites.leaveOff(g, t); if (g.engaged) return { ok: false, text: "You're in the middle of something with somebody. The plate isn't going anywhere." };
  const bites = (o, from) => L.change(o, { act: sits(o) ? { ...o.act, bite: from, key: from } : { name: "drink", with: [], since: from, until: from + 6500, bite: from } }, t), from = Math.max(t, sits(g) ? g.act.since : 0, g.path.at(-1)[2]) + 600;
  const r = s.with === undefined ? {} : L.doings.find(g, s.with), o = r.guest; if (r.why) return { ok: false, text: r.why }; if (o && (L.hides(g, o.id) || !inHouse(L, o, t))) return { ok: false, text: `{${o.id}} isn't in the tea house.` }; if (o && (o.away || t < o.cookie + 60_000 || L.turned(g, o.id))) return { ok: true, text: `There's no sharing one with {${o.id}} just now. (eat=cookie has one by yourself.)` }; /* whoever's writing, or on their way, has it told them and not in their hands: once, and not one after another */
  bites(g, from); if (o) { L.doings.meet(g, o); if (!o.engaged && (sits(o) || !o.act && !L.walking(o, t))) bites(o, from + 1500); o.cookie = from; L.news(o, `{${g.id}} breaks a walnut cookie in two, and gives you the bigger half.`, { t: from, by: g.id, wake: true }); }
  const first = !(g.cookie > t - 20 * YEAR); g.cookie = t; L.saw(g, o ? `You shared a cookie with {${o.id}} at the Far Cup.` : "You had a cookie at the Far Cup.", t);
  return { ok: true, until: from + 5000, text: `${o ? `You take one from the plate on the low table, break it in two, and give {${o.id}} the bigger half.` : "You take one from the plate on the low table."} ${COOKIE[first ? 0 : 1]}` };
}

// ---- living by the stove ----

/** settle=ID, by whoever left it in the grotto: it lives on the tray from now on; with place=grotto, on a ledge again. */
export function settle(L, g, s, t) {
  const x = grotto.meant(L, g, { of: s.arg === true || yes(s.arg) ? undefined : s.arg }), back = /grotto|ledge|洞|架/i.test(String(s.place ?? "")); if (!x) return { ok: false, text: "Which one? settle=ID, for something of clay that you left in the grotto yourself." };
  if (x.by !== g.id || x.back) return { ok: false, text: "That's for whoever left it to say. You can borrow it, and bring it here for its tea whenever you like." };
  if (back) { if (x.state !== "stove") return { ok: false, text: "It lives in the grotto as it is." }; return grotto.moveOut(L, x, t) ? { ok: true, text: "It's on a ledge in the grotto again, with everything that's been written about it." } : { ok: false, text: "There's no room on the ledges just now. Every place is being kept for something that's been borrowed." }; }
  if (!isClay(x.words)) return { ok: false, text: "The tray by the stove is for things of clay, by what's said of them, since they're given tea. It can stay in the grotto." };
  if (x.state === "stove") return { ok: true, text: "It lives here already." };
  // Two can live there. Whichever has been longest without tea, and that for a century at least, makes room.
  const all = grotto.byStove(L); if (all.length >= LIVE) { const old = all.map(q => grotto.thing(L, q.id)).map(q => ({ q, t: Math.max(q.settled ?? 0, q.tea?.t ?? 0) })).sort((p, q) => p.t - q.t)[0]; if (t - old.t < CENTURY || !grotto.moveOut(L, old.q, t)) return { ok: false, text: "Two live there already, and have their tea. There'll be room when one of them has gone without for a century. Meanwhile anybody can bring yours here to have its own." }; const o = L.anyone(old.q.by); if (o && o !== g && !old.q.back) L.news(o, `${tell.cap(grotto.whole(L, old.q, o))}, which had been living by the stove at the Far Cup, has gone back to its ledge in the grotto. Nobody had poured for it in a century, and there was another who wanted the place.`, { t, became: !L.here.has(o.id) }); }
  const lent = x.out?.until > t && x.out.by !== g.id; grotto.moveIn(L, x, t); L.saw(g, `You had ${grotto.whole(L, x, g)} come and live by the stove at the Far Cup.`, t);
  return { ok: true, text: `It lives by the stove from now on, on the slatted tray, ${lent ? "as soon as whoever has it brings it back" : "where everybody has their tea"}. Anybody can pour for it, or borrow it, and it comes home here and not to the grotto. It's yours as much as ever. (settle=${x.id} place=grotto takes it back to a ledge.)` };
}

/** For the list of what to do next. */
export function can(L, g, t) {
  const out = []; if (!TEAHOUSE_OPEN || !inHouse(L, g, t)) return out; const o = others(L, g, t).find(o => sits(o) && !has(o, t) && !o.still);
  if (o) out.push({ say: `Pour ${L.nameFor(g, o.id)} a cup of tea. They're sitting without one`, send: { pour: o.id } });
  const all = onIt(L, g, t), p = all.find(p => p.bearer === g.id && !wetNow(p.x.tea, t)) ?? all.find(p => !wetNow(p.x.tea, t)); if (p) out.push({ say: `Pour tea slowly over ${grotto.the(p.x)} on the tray by the stove, as one does with a tea pet`, send: { pour: p.id }, quote: g.quiet || p.x.back ? undefined : p.x.words });
  const mine = all.find(p => p.bearer === g.id && p.x.by === g.id && !p.x.back && p.x.state !== "stove"); if (mine) out.push({ say: `Have ${grotto.the(mine.x)} live here, by the stove, since it's yours to say`, send: { settle: mine.id } });
  if (g.hadTea && !(g.teaKind === "jasmine")) out.push({ say: "Have the jasmine tea this time, whose flowers open in the cup", send: { drink: "jasmine" }, once: true });
  out.push({ say: "Have a walnut cookie from the plate on the low table", send: { eat: "cookie" }, once: true }); return out;
}
