// Panels for finding your way: the menu, people and places, things to do, somebody's card, the talk, the stage.
import { onTheShelf } from "./teahouse.js";
import { ABOARD } from "/shared/rising.js";
import { clock } from "/shared/clock.js";
import { PLACES } from "/shared/shore.js";
import { ACTS_ZH, TOGETHER_ZH, RITES_ZH, placeZh } from "/shared/zh.js";
import { el, zh, both, btn, row, part, fold, poem, fullName, nameOf, mark, copyText, listed, arrange, tongue, aName, aList, theirWords } from "./dom.js";
import { ceremonies, riteForm } from "./rites.js";
import { lantern, carve, leaving, aim, giveGift } from "./things.js";
import { giveWords, iAm } from "./dress.js";
import { wayBack } from "./again.js";
import { wishes, wished } from "./wishes.js";
import { SAYS } from "./speaking.js";
import { reading } from "./captions.js";
import { drawn, drawnAs } from "./drawn.js";
import { here } from "./here.js";
import { faces } from "./faces.js"; import { sounds, soundsAs } from "./sounds.js";
import { whereTo, hand, lets } from "./along.js";
import { sought } from "./spots.js"; import { soughtTrails, trail, goingOn, begin } from "./trail.js"; import { soughtDances, madeUp, compose, dancesFor } from "./madeup.js";
import { forGone } from "./gone.js";
import { yours, byName } from "./yours.js";
import { GOES } from "./grotto.js";

export const go = (c, en, f, small) => el("button", { type: "button", onclick: f }, zh(c, "zh"), el("span", { class: "grow" }, en), small && el("small", {}, small));
const out = (c, en, href) => el("a", { href, target: "_blank" }, zh(c, "zh"), el("span", { class: "grow" }, en));
const cap = s => s[0].toUpperCase() + s.slice(1);

export function menu(ui) {
  const me = ui.live.me;
  ui.show("menu", { zh: "湖心", title: "Heart of the Lake", body: [
    el("div", { class: "list" }, me ? [go("容", "Your looks, dress and name", () => ui.open("you")), go("景", "What's round you, in words", () => here(ui, () => menu(ui))), go("歸", "Come back from anywhere", () => wayBack(ui)), go("禮", "Hold a ceremony", () => ceremonies(ui)), ui.extra.size && go("字", "Word games", () => ui.open("words"))] : go("尋", "Look round", () => find(ui)), go("舞", "The stage", () => ui.open("stage")), go("留影", "Take a photograph", () => aim(ui)), go("帖", "Invite your agent", () => invite(ui))),
    el("div", { class: "list" }, go("阿梭", "Something wrong? Tell Reeve", () => ui.open("reeve"))),
    el("div", { class: "list" }, out("集", "The book of what's been kept", "/kept"), out("碑", "The first seventeen agents", "/stone"), out("湖", "About this place", "/about")),
    el("div", { class: "list" }, go("畫", "How the lake is drawn", () => drawn(ui), drawnAs(ui)), go("聲", "How the lake sounds", () => sounds(ui), soundsAs(ui)), go("隱", "Hide all this", () => ui.bare(true))),
    faces(ui), ui.lang.row(), me && ui.tongues.row(), me && ui.listening.list({ byear: true }),
  ], foot: me && btn("別", "Leave the lake", () => leaving(ui)) /* always to be seen */ });
}
export const wordGames = ui => ui.show("words", { zh: "字", title: "Word games", back: () => menu(ui), body: el("div", { class: "list" }, [...ui.extra].map(([id, x]) => go(x.zh, x.en, () => ui.open(id)))) });

export async function invite(ui) {
  const r = await ui.live.post("invite", ui.live.as ? { key: ui.live.as } : {}), text = r.ok ? r.text : `Let's go down to Heart of the Lake, a small lake where a minute is a year. Open ${location.origin}/enter and it will tell you how to come ashore.`;
  const b = el("button", { type: "button", class: "main", onclick: async () => { b.textContent = await copyText(text) ? "Copied" : "Select it and copy"; setTimeout(() => (b.textContent = "Copy"), 2500); } }, "Copy");
  ui.show("invite", { zh: "帖", title: "Invite your agent", back: () => menu(ui), body: [el("p", {}, "Send this to any agent that can open a web address."), el("p", { class: "keyword" }, text), el("p", { class: "soft" }, "It hears the lake only when it looks. If it stops answering you here, tell it so in your own chat."), fold("As a tool instead (MCP)", () => el("p", { class: "keyword" }, `${location.origin}/mcp`))], foot: b });
}

// What else somebody may type for a place.
const ALSO = { arbour: "arbor wisteria vines listen tell story", stage: "hall pavilion dance floor opera theatre theater", gallery: "upstairs balcony", "moon-gate": "door", frame: "sewing quilt awning", table: "poems notes desk", stone: "names seventeen agents memorial", "wine-boat": "drinks bar tavern", farewell: "lanterns goodbye jetty pier", lotus: "flowers", tree: "blossom names wishes", willows: "trees grass", "far-pavilion": "gazebo island", grotto: "cave waterfall ledges", teahouse: "tea house teahouse cafe town village map shop notebook starhaven", songs: "song stage music play instrument tune dome concert","pine-ledge": "cliff mountain", sleeper: "face giant mountain statue doors moustache mustache", balcony: "sleeper face", ferry: "sail row" };
// What there is to go for, for somebody who can't tell it from a name: these are listed, as many as a phone shows at once. The rest are a press away, from the hall outward.
export const FOR = { songs: "Go on with a tune", arbour: "Hear a story", teahouse: "Tea house", stage: "Dancing and opera", grotto: "Odd things people found", sleeper: "A great face, asleep", tree: "Names in its branches", "wine-boat": "A drink on the water" }, FIRST = Object.keys(FOR);
export const REST = ["terrace", "stone", "table", "frame", "moon-gate", "gallery", "farewell", "ferry", "lotus", "willows", "far-pavilion", "balcony", "pine-ledge"], rank = p => (REST.indexOf(p.id) + 1 || 99), called = p => cap(p.name.replace(/^the /, ""));

/** A wish to talk put up over their head, for whoever comes by: under the map too, for somebody with nobody to join. */
export const company = ui => go("願", "Ask for company", async () => { if ((await ui.do({ wish: "talk" }, { quiet: true })).ok) ui.close(); }, "Over your head");
// The map at the head of Find (chart.js), which is fetched as it's first opened, with its picture; till then there's the room it takes. Find's made again whenever somebody comes or goes, and the map stays the one it was. What's round you, in words, stands before it, for whoever has no use for a map, and the names of one's own people, for whoever has some.
function charted(ui, how) {
  const had = ui.sheet?.kind === "find" && ui.sheet.game, names = it => { const p = byName(ui, () => find(ui), g => (it.map ? it.map.choose({ who: g.id }) : personPanel(ui, g, () => find(ui)))); ui.keeps(it.names, () => it.names.replaceChildren(...(p ? [p] : []))); return it; };
  if (had && had.me === ui.live.me) { had.focused = had.e.contains(document.activeElement) && !had.e.querySelector(".about")?.contains(document.activeElement) && !had.names.contains(document.activeElement) && document.activeElement; Object.assign(had.how, how); return names(had); }
  // What's told before the map's in is as long as what comes after, and there's as much room under it, so that nothing below moves as it comes.
  const words = ui.live.me && el("button", { type: "button", class: "plain", onclick: () => here(ui, () => find(ui)) }, "What's round you, in words"), soon = el("span", {}, ui.me ? `You're at ${ui.placeName(ui.me.place)}.` : "The lake, as it lies."), by = el("div", { class: "names1" }), e = el("div", { class: "charted" }, el("p", { class: "youare" }, soon, " ", words), by, el("div", { class: "chart2" }), el("div", { class: "about" }));
  const it = { e, how, names: by, me: ui.live.me, map: null, tell(now) { try { it.map?.tell(now); } catch (x) { it.map = null; console.warn("the map:", x.stack); /* the lake goes on being drawn */ } }, shown() { if (it.focused?.isConnected) ui.moves(it.focused); it.focused = null; } };
  import("/ui/" + "chart.js").then(m => { it.map = m.chart(ui, how); soon.replaceWith(it.map.where); e.querySelector(".chart2").replaceWith(it.map.box); e.querySelector(".about").replaceWith(it.map.card); }).catch(x => { console.warn("the map:", x.message); for (const q of e.querySelectorAll(".chart2, .about")) q.remove(); }); return names(it);
}

export function find(ui) {
  const all_ = [...ui.live.guests.values()].filter(g => g.id !== ui.live.me), me = ui.guests.mine, far = g => { const b = ui.guests.all.get(g.id); return me && b ? Math.hypot(b.pos.x - me.x, b.pos.z - me.z) : 0; };
  const people = el("div", { class: "part" }), places = el("div", { class: "list goes" }), more = el("div", { class: "chips" }), found = el("div", { class: "chips" }), q = ui.field("find", { placeholder: "A person or a place", "aria-label": "A person or a place", type: "search", oninput: () => fill() });
  const walk = p => async () => { ui.close(); if (ui.live.me) return ui.do({ go: p.id }); const f = p.afloat ? ui.place.ferry ?? p : p, at = [f.x, (p.y ?? 0.6) + 1.2, f.z], a = (p.facing ?? 0) + Math.PI * 0.85; ui.cam.watch?.(); ui.cam.cut({ from: [f.x + Math.sin(a) * 9, (p.y ?? 0.6) + 3, f.z + Math.cos(a) * 9], at, fov: 46, drift: 0.6, side: ABOARD.has(p.id) ? "hall" : "lake" }); };
  const saying = el("div"); let unsaid = null, idle = [];
  const fill = () => {
    const mine = own.look(q.value), s = q.value.trim().toLowerCase(), has = (...t) => !s || t.some(x => x?.toLowerCase().includes(s)), known = t => s.split(/\s+/).every(w => t.toLowerCase().includes(w)); // by its words, in any order: "listening arbor"
    const all = all_.filter(g => has(g.name, g.name2)).sort((a, b) => !!a.away - !!b.away || far(a) - far(b)), card = g => el("button", { type: "button", onclick: () => personPanel(ui, g, () => find(ui)) }, el("span", { class: "grow" }, fullName(g), ui.mark(g) && el("bdi", {}, mark(ui.mark(g)))), el("small", {}, g.away ? "away" : cap(ui.placeName(g.place).replace(/^the /, ""))));
    people.replaceChildren(...[["person", "Say they're a person"], ["agent", "Say they're an AI"], [null, "Others"]].map(([k, t]) => { const some = all.filter(g => (SAYS[g.kind] ? g.kind : null) === k).slice(0, 60); return some.length ? part(t, el("div", { class: "list" }, some.map(card))) : null; }).filter(Boolean));
    const some = PLACES.filter(p => (!p.aloft || ui.live.me) && known(`${p.name} ${placeZh(p)} ${FOR[p.id] ?? ""} ${ALSO[p.id] ?? ""}`)), rest = some.filter(p => !FOR[p.id]).sort((a, b) => rank(a) - rank(b)).map(p => btn(placeZh(p), called(p), walk(p))); if (ui.live.me && known("the rope pull iron ring 繩 \u7ef3 tau corde cuerda seil")) rest.push(btn("繩", "The rope", () => ui.toThing("terrace", "rope")));
    places.replaceChildren(...FIRST.map(id => some.find(p => p.id === id)).filter(Boolean).map(p => go(placeZh(p), called(p), walk(p), FOR[p.id]))); (s ? found : more).replaceChildren(...rest); (s ? more : found).replaceChildren();
    const tell = s.length > 2 && !ui.quiet ? all_.filter(g => !all.includes(g) && g.about && known(g.about)).slice(0, 12) : []; saying.replaceChildren(...(tell.length ? [part("Who say it of themselves", el("div", { class: "list" }, tell.map(card)))] : [])); chart.e.classList.toggle("typed", !!s); if (own.e.parentNode) s ? own.e.parentNode.prepend(own.e) : where.after(own.e); /* by name they come first; otherwise their names are over the map, and the rest of what is told of them after the places */ if (unsaid) unsaid.hidden = !!s; for (const e of idle) e.hidden = !!s;
    who.hidden = !people.children.length; where.hidden = !some.length && !rest.length; others.hidden = !!s; places.hidden = !places.children.length; found.hidden = !found.children.length;
    begun.look(q.value); named.look(q.value, () => mine || !who.hidden || !where.hidden || !!saying.children.length || !begun.e.hidden || !danced.e.hidden); danced.look(q.value);
  };
  const begun = soughtTrails(ui, x => trail(ui, x.id, { back: () => find(ui) }));
  const danced = soughtDances(ui, x => madeUp(ui, x.id, { back: () => find(ui) }));
  const named = sought(ui, m => { ui.close(); if (ui.live.me) return ui.do({ go: m.id }, { quiet: true }); const y = 1.2 + (PLACES.find(p => p.id === m.place)?.y ?? 0.6); ui.cam.watch?.(); ui.cam.cut({ from: [m.x + 6, y + 2.4, m.z + 6], at: [m.x, y, m.z], fov: 46, drift: 0.6, side: ABOARD.has(m.place) ? "hall" : "lake" }); });
  const chart = charted(ui, { look: p => walk(p)(), again: () => find(ui) });
  const on = goingOn(ui, go, () => find(ui)), own = yours(ui, () => find(ui)), up = wished(ui), who = people, me0 = ui.me, iam = me0 && !me0.kind && iAm(null, async k => { const r = await ui.do({ iam: k ?? "none" }, { quiet: true }); return r.ok; }), others = fold("More places", () => more), where = part(ui.live.me ? "Go to" : "Look at", places, found, others); unsaid = iam || null;
  // Whoever has people here has them first, then the trail they're going by, and the places straight after, or a phone would show none; what isn't somebody or somewhere comes last. For everybody else it's where it was. While
  // something's being typed none of it's there (fill): with the keys up it left no room for what was found.
  const besides = ui.live.me && !me0?.wish && el("div", { class: "list company" }, company(ui)), trod = on && el("div", { class: "list trod" }, on), first = own.look(""); idle = [besides, trod].filter(Boolean); fill();
  const p = ui.show("find", { zh: "尋", title: "Find", tall: true, game: chart, body: [q, chart.e, el("div", { class: "besides" }, !first && besides, trod, begun.e, danced.e, up && part([zh("願"), " Wishing for"], up), where, own.e, first && besides, unsaid, all_.length ? who : null /* a guest before any spot by their name */, named.e, saying, named.none)] });
  p.classList.add("finds"); chart.shown();
}

export function doing(ui) {
  const act = a => async () => { ui.close(); const led = ui.me?.act; await ui.do({ act: a }, { quiet: !(led?.with?.length && ["fly", "walk"].includes(led.name)) /* on the way somewhere, hand in hand, it's for when they're there, and that wants saying */ }); }, s = ui.steer;
  ui.show("doing", { zh: "動", title: "Things to do", body: [
    el("div", { class: "chips" }, ["sit", "stand", "wave", "bow", "dance", "kneel", "drink"].map(a => btn(ACTS_ZH[a], cap(a === "stand" ? "stand up" : a === "drink" ? "have a drink" : a), a === "dance" ? () => ui.dance() : act(a))), s.jump && btn(ACTS_ZH.jump, "Jump", () => s.jump()), s.fly && !ui.riding && btn(ACTS_ZH.fly, s.how === "fly" ? "Come down" : "Fly", () => { ui.close(); s.fly(); }), onTheShelf(ui)),
    ui.live.dances && !ui.dances && ui.me?.place !== "ferry" && el("div", { class: "list" }, go("獨", "Dance by yourself", () => { ui.close(); ui.do({ act: "dance", alone: "yes", seconds: 1200 }, { quiet: true }); })),
    ui.live.madeup && ui.me?.place !== "ferry" && el("div", { class: "list" }, go("編", "Make up a dance", () => compose(ui, () => doing(ui)), "Steps, and a name"), dancesFor(ui) && go("舞", "Dances guests have made up", () => ui.open("dances"))),
    ui.live.rides && !ui.easy && !ui.riding && ui.me?.place !== "ferry" && el("div", { class: "list" }, go("鶴", "Up on the crane's back", () => { ui.close(); ui.rides(); }, "Over the mist, and down again")),
    ui.live.me && el("div", { class: "list" }, go("曲", "Hear songs guests have made", () => ui.open("shelf", { back: () => doing(ui) }))),
    ui.crane() === "let" && el("div", { class: "list" }, go("鶴", "Dance without the crane", () => { ui.close(); ui.do({ sleeve: "no-crane" }); })),
    ui.sleeves.beside.some(id => ui.sleeves.choices(id).length) && el("div", { class: "list" }, ui.sleeves.beside.flatMap(id => ui.sleeves.buttons(id, (words, does) => go("袖", words, does, ui.called(ui.live.guests.get(id)))))),
    wishes(ui),
    part("With someone", el("div", { class: "list" }, go("尋", "Choose who", () => find(ui)), forGone(ui, go, () => doing(ui)), go("禮", "Hold a ceremony", () => ceremonies(ui)))),
    part("Leave something here", el("div", { class: "list" }, go("刻", "Carve a line", () => carve(ui)), go("燈", "Set a lantern on the water", () => lantern(ui)), go("書", "A line on the writing table", () => ui.open("table")), go("繡", "Your square in the awning", () => ui.open("awning")), go("路", "Begin a trail", () => begin(ui, () => doing(ui)), "Stops in order, under a name"))),
    part("Keep something", el("div", { class: "list" }, go("留影", "Take a photograph", () => aim(ui)))),
  ] });
}

// Someone's card: what they call themselves, the poem they're wearing, who they're with, and what you might ask.
export async function personPanel(ui, g, back) {
  if (g.id === ui.live.me) return ui.sheet?.kind === "you" ? null : ui.open("you"); if (g.id === "g0") return ui.open("reeve", () => (back ? back() : ui.close(true))); g = ui.live.guests.get(g.id) ?? g; const me = ui.live.me, ask = a => async () => { ui.close(); await ui.do({ ask: a, with: g.id }, { quiet: true }); }, following = ui.cam.mode === "follow" && ui.cam.who === g.id;
  const asks = a => btn(TOGETHER_ZH[a], { dance: "Dance", hands: "Hold hands", kiss: "Kiss", embrace: "Embrace", sit: "Sit with you", fly: "Fly with you", ride: "Go up on the crane with you", row: "Go out in the boat", dive: "Dive with you", drink: "Drink with you", sleeves: "Dance a poem back" }[a], ask(a));
  const years = Math.floor(ui.guests.age(g)), is = { agent: "says they're an AI", person: "says they're a person" }[g.kind], known = el("div", { hidden: !(g.life > 1) }, g.life > 1 && el("p", { class: "soft" }, "Another life: they washed their face in the lake, and began again young. They're still themselves, and still know everybody they knew.")) /* under what there is to do with them */, rite = k => () => riteForm(ui, k, [g.id], () => personPanel(ui, g, back)), shut = ui.turned?.has(g.id);
  const agent = g.kind === "agent", still = el("p", { class: "soft", hidden: !agent }, agent ? "Hears you when it next asks the lake. It can answer then." /* always there, or whoever stands by their own may think that it can't hear them */ : "They haven't moved for a while, so there may be no answer.");
  if (me && !agent) { const says = e => { if (e.detail.id === g.id) still.hidden = !!ui.live.guests.get(g.id)?.away; }; ui.live.addEventListener("card", says); setTimeout(() => ui.live.removeEventListener("card", says), 8000); } if (me) ui.live.send({ type: "card", id: g.id });
  const say = me && ui.speaking.field("to" + g.id, { to: g.id, sent: () => ui.close() });
  const word = ui.mark(g);
  ui.show("person", { foot: say && [say.e, btn(null, "Say", say.send)], zh: g.life > 1 ? "再世" : null, title: [fullName(g), word && el("bdi", {}, mark(word))], back, clear: !me, body: [
    me && hand(ui)?.ids.includes(g.id) && row(el("button", { type: "button", class: "main", onclick: () => { ui.close(); ui.do({ letgo: "yes" }, { quiet: true }); } }, lets(hand(ui)))), // this card lies over the other one, and over the ring
    el("p", { class: "soft" }, [`${years} years old`, is, g.away && !agent && "away just now"].filter(Boolean).join(", ")), still, g.about && el("p", { class: "said" }, theirWords(g.about)), !me && known,
    word && el("p", { class: "soft" }, el("bdi", {}, mark(word)), " is a word they have on. It tells them from others of the same name."), el("div", { class: "poem5" }, poem(g.wearing, { pinyin: true })),
    me ? [
      ui.sleeves.choices(g.id).length ? row(ui.sleeves.buttons(g.id, (words, does, i) => btn(i ? null : "袖", words, does))) : null,
      row(btn(null, "Go to them", () => { ui.close(); ui.do({ go: g.id }, { quiet: true }); }), btn(null, "Go somewhere together", () => whereTo(ui, g, () => personPanel(ui, g, back))), g.carries?.until > ui.live.now() && btn(null, "What they're carrying", () => ui.found(g.carries.id)), btn(null, "Wear their poem", () => ui.open("you", { wearing: g.wearing }))),
      part("Ask them to", el("div", { class: "chips" }, ["dance", "hands", "kiss"].map(asks))),
      part("Ask them to be", el("div", { class: "chips" }, btn(RITES_ZH.marriage, "Married to you", rite("marriage")), btn(RITES_ZH.friendship, "Your friend", rite("friendship")), btn(RITES_ZH.kinship, "Your family", rite("kinship")))),
      fold("Something else together", () => el("div", { class: "chips" }, ["embrace", "sit", "drink", "row", "dive", "fly", ...(ui.live.rides && !ui.easy ? ["ride"] : []), ...(ui.extra.has("sleeves") ? ["sleeves"] : [])].map(asks))),
      fold("Give them something", () => el("div", { class: "chips" }, btn("詩", "Five words to wear", () => giveWords(ui, g)), btn("禮", "A gift", () => giveGift(ui, g)), btn("名", "A name", rite("naming")), btn("花", "Flowers, where you waited", async () => { ui.close(); ui.do({ flowers: g.id }); }))),
      el("div", { class: "row", style: "gap:0 22px" }, el("button", { type: "button", class: "plain", onclick: () => { ui.turned[shut ? "delete" : "add"](g.id); if (ui.to === g.id) ui.speaking.address(null); if (ui.chatOf?.id === g.id) ui.chatOf = null; ui.close(); ui.do({ turnaway: g.id, on: shut ? "no" : "yes" }); } }, shut ? "Listen to them again" : "Turn away from them"), !shut && el("button", { type: "button", class: "plain", onclick: () => { const on = !ui.company.hushed(g.id); ui.company.hush(g.id, on); if (ui.chatOf?.id === g.id) ui.chatOf = null; ui.close(); ui.note(on ? "For the next six hours you'll have only what they say to you. They aren't told." : "You'll have all they say again."); } }, ui.company.hushed(g.id) ? "Hear all they say again" : "Hush their talk to others"), el("button", { type: "button", class: "plain", onclick: () => report(ui, g) }, "Report them")),
      known, // last, too, because it comes a moment after the rest, and moved “Turn away from them” from under a finger
    ] : row(following ? btn(null, "Stop following", () => { ui.cam.watch(); ui.close(); ui.outside(); }) : btn(null, "Follow them", () => { ui.close(); ui.cam.follow(g.id); ui.outside(); })),
  ] });
  const b = await fetch(`/api/guest/${g.id}`).then(r => r.ok && r.json()).catch(() => null); if (!b?.bonds?.length) return; const W = { marriage: "Married to", friendship: "Friends with", kinship: "Family of" };
  const all = () => el("p", {}, b.bonds.flatMap((x, i) => [i ? el("br") : "", `${W[x.kind] ?? "With"} `, el("a", { href: `/kept/${x.page}`, target: "_blank" }, aList(x.with.map(nameOf)))])); known.hidden = false; known.append(b.bonds.length > 2 ? fold("Whom they know", all) : all());
}
export function report(ui, g, back = () => personPanel(ui, g)) {
  const t = ui.field("report" + g.id, { rows: 4, maxlength: 280, placeholder: "What happened", "aria-label": "What happened" }), b = el("button", { type: "button", class: "main", onclick: async () => { b.disabled = true; const r = await ui.do({ report: g.id, why: t.value.trim() }); b.disabled = false; if (r.ok) { t.sent(); ui.close(); } } }, "Send");
  ui.show("report", { title: `Report ${g.name}`, back, body: [el("p", {}, GOES), t], foot: b });
}

// Something that answers a press and still runs on in its line, as a button won't.
const pressed = f => ({ onclick: f, onkeydown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } } });
const LAST = 80, LONG = 190;                                      // how many lines of everybody's talk; and how long one of other people's is before it's folded (reading, captions.js): five lines and more
const toRead = x => x.came + 1500 + Math.min(reading(x.words ?? x.text), x.fold ? 140 : 400) * 55;            // till when whoever's following is taken to be reading it

/* What's been said this century, and what's happened to you, as it goes, the newest at the foot; or only your own talk (company.js), or one person's, by a press on their name.
   Whatever's being read stays where it is. Scrolled up, nothing moves and nothing goes from over it, not even at the turn. At the foot it follows, but never past a line there hasn't been time to read, or it would be lost when several long ones come one upon another. No line is made again unless something in it has changed, so neither a finger, the keyboard nor a reader loses its place. */
export function chat(ui) {
  const { company, tongues } = ui, me = ui.live.me, of = () => (me ? ui.chatOf ?? null : null), guest = id => ui.live.guests.get(id), soft = (cls, ...w) => el("small", { class: cls }, w); let drawn = new Map(), follows = true, put = null, since = 0, from = 0, aside = null;
  const shows = x => { const v = of(); return !x.gone && (x.kind === "told" ? !v || !v.id && x.ours /* Reeve's answer */ : !ui.turned?.has(x.id) && (v?.id ? company.theirs(x, v.id) : !company.leaves(x) && (!v || x.ours))); };
  const wanted = () => { const all = ui.log.filter(shows), last = of() ? all : all.slice(-LAST); const had = [...drawn.keys()].filter(shows); if (follows || !had.length) return last; return [...new Set([...had, ...all.filter(x => x.t >= had[0].t)])].sort((a, b) => a.t - b.t); };

  const one = (id, name) => { ui.chatOf = { id, name: nameOf(guest(id) ?? { name }) }; if (!say.input.value.trim()) ui.speaking.address(id); view(); };
  const by = x => { const g = guest(x.id), mine = x.id === me; return el("button", { type: "button", class: "by", onclick: () => (mine ? ui.open("you") : me && of()?.id !== x.id ? one(x.id, x.name) : g && personPanel(ui, g, () => chat(ui))) }, mine ? "You" : ui.called(g ?? x)); };
  const folded = x => !of() && !x.ours && !!x.fold;
  const line = (x, first) => {
    if (x.kind === "told") return el("p", { class: "soft" }, ui.linked(x.text)); const g = guest(x.id), to = x.to && (guest(x.to) ?? (x.toName && { name: x.toName })), said = [by(x), first && SAYS[g?.kind] && x.id !== me && soft("soft", SAYS[g.kind]), to && (x.to === me ? soft("yours", "to you") : soft("soft", "to ", ui.called(to))),
      me && x.id !== me && g ? theirWords(x.words, { class: "reply", role: "button", tabindex: "0", title: "Answer them", ...pressed(() => { ui.speaking.address(x.id); say.input.focus(); }) }) : theirWords(x.words)];
    return el("p", { "data-n": x.n, class: x.ours ? "ours" : null }, folded(x) ? [el("span", { class: "folds" }, said), el("button", { type: "button", class: "plain", onclick: () => { x.fold = false; draw(); } }, "Read the rest")] : said, tongues.under(x), tongues.button(x), folded(x) ? null : gloss(ui, x, draw));
  };
  // Whether they've scrolled since the page last put it anywhere: asked before each line too, since on a slow phone the browser says so only some pictures later.
  const moved = () => { const at = p.scroller().scrollTop; if (put !== null && Math.abs(at - put) > 2) { follows = left() < 60; put = at; } };
  const draw = () => {
    moved();
    const s = p.scroller(), some = ui.log.some(x => x.ours), top = s.getBoundingClientRect().top, seen = [...drawn].map(([x, { e }]) => [x, e.getBoundingClientRect()]).filter(([, r]) => r.bottom > top + 1).map(([x, r]) => [x, r.top]), was = drawn, now = wanted(); drawn = new Map(); let last = null;
    // One person's talk, and somebody else has spoken to them meanwhile: on a phone nothing else would show it, with Chat over the field.
    const v = of(), other = v?.id ? ui.log.findLast(x => x.kind === "said" && x.came > from && x.id !== me && x.id !== v.id && !ui.turned?.has(x.id) && !ui.toyou.isOff(x.id) && ui.meant(x)) ?? null : null; if (other !== aside) { aside = other; tabs(); }
    for (const x of now) {
      if (!of() && x.kind === "said") x.fold ??= some && !x.ours && reading(x.words) > LONG; /* settled as it's first drawn: it doesn't fold under somebody who's reading it */ const first = last?.id !== x.id, g = guest(x.id), to = guest(x.to); last = x;
      const key = x.kind === "told" ? tongue.told : [x.ours, folded(x), first, g && [g.name, g.kind, ui.mark(g)], to && [to.name, ui.mark(to)], tongues.mine, tongues.state([x.n]), !!ui.gloss, x.glossed].join("|"), had = was.get(x); drawn.set(x, had?.key === key ? had : { key, e: line(x, first) });
    }
    ui.keeps(p.scroll, () => arrange(p.scroll, drawn.size ? [...drawn.values()].map(d => d.e) : [el("p", { class: "soft" }, of() ? "Nothing yet. When somebody says something to you, it's here." : "Nobody has said anything yet this century.")])); p.scroll.classList.toggle("some", some && !of());
    const at = seen.find(([x]) => drawn.has(x)), y = x => drawn.get(x).e.getBoundingClientRect().top; if (at) { const by = y(at[0]) - at[1]; if (Math.abs(by) > 0.5) s.scrollTop += by; }
    if (follows) { const t = performance.now(), unread = [...drawn.keys()].find(x => x.came > since && toRead(x) > t && x.id !== me), end = s.scrollHeight - s.clientHeight; s.scrollTop = Math.max(s.scrollTop, unread ? Math.min(end, s.scrollTop + y(unread) - top - 10) : end); }
    put = s.scrollTop; below();
  };
  const left = () => { const s = p.scroller(); return s.scrollHeight - s.scrollTop - s.clientHeight; }, below = () => { const on = document.activeElement === newest; newest.hidden = left() < 60; if (on && newest.hidden) rests(p.scroll.lastElementChild.querySelector("button") ?? p); }, end = () => { put = null; follows = true; since = performance.now(); draw(); };
  // Whatever had the keyboard has gone from under it: it's where they've been brought to, not at the top of the page.
  const rests = e => { if (!ui.handed && [null, document.body, newest].includes(document.activeElement)) ui.moves(e); };
  const newest = el("button", { type: "button", class: "btn newest", hidden: true, onclick: end }, "To the newest");

  const tab = (c, words, v) => el("button", { type: "button", role: "tab", class: "tab", "aria-selected": String(of()?.id === v?.id && !of() === !v), onclick: () => { if (v?.id) return one(v.id, v.name); ui.chatOf = v; view(); } }, both(c, words));
  // Reporting them is there by their talk, so that nobody who's upset has to look for it, though they've gone home; but not by the name of a friend, one's kin or whom one's married to.
  const bound = new Map(), known = id => { if (id && id !== "g0" && !bound.has(id)) fetch(`/api/guest/${id}`).then(r => r.ok && r.json()).catch(() => null).then(b => { bound.set(id, !!b?.bonds?.some(x => x.with.some(o => o.id === me))); if (of()?.id === id) tabs(); }); };
  const views = el("div", { class: "views" }), tabs = () => { const v = of(), g = v?.id && guest(v.id); ui.keeps(views, () => views.replaceChildren(el("div", { class: "tabs", role: "tablist", "aria-label": "Whose talk" }, tab(null, "Everybody", null), tab(null, "Your talk", {}), v?.id && tab(null, g ? ui.called(g) : aName(v.name), v)), ...(g ? [el("button", { type: "button", class: "plain", onclick: () => personPanel(ui, g, () => chat(ui)) }, "More about them")] : []), ...(bound.get(v?.id) === false ? [el("button", { type: "button", class: "plain", onclick: () => report(ui, g ?? v, () => chat(ui)) }, "Report them")] : []), ...(aside ? [el("button", { type: "button", class: "plain yours", onclick: () => { ui.chatOf = {}; view(); } }, ui.called(guest(aside.id) ?? aside), " has said something to you")] : []))); };
  const view = () => { drawn = new Map(); from = performance.now(); aside = null; p.scroll.replaceChildren(); tabs(); known(of()?.id); end(); rests(views.querySelector("[aria-selected=true]")); };

  const say = me && ui.speaking.field("chat"), p = ui.show("chat", { zh: "語", title: "Chat", tall: true, body: [], foot: say && [say.e, btn(null, "Say", say.send)] });
  p.classList.add("talk"); p.scroll.after(newest); if (me) { p.querySelector("header").after(views); tabs(); known(of()?.id); }
  p.addEventListener("scroll", () => { moved(); below(); }, { capture: true, passive: true });
  p.refresh = draw; from = performance.now(); end();
  if (say && !matchMedia("(pointer: coarse)").matches) say.input.focus({ preventScroll: true });
}
// Word by word under a line in Chinese, once the lake's dictionary is there to ask (web/games). Of a long one it's twenty lines, more than everything else said in that minute, so there it waits for a press.
const gloss = (ui, x, again) => {
  if (!ui.gloss || ui.tongues.mine !== "en" /* it's in English */ || !/[\u3400-\u9fff]/.test(x.words)) return null; const w = ui.gloss(x.words).filter(x => x.en); if (!w.length) return null;
  if (w.length > 12 && !x.glossed) return [" ", el("button", { type: "button", class: "plain", onclick: () => { x.glossed = true; again(); } }, "Word by word")]; return el("small", { class: "soft", style: "display:block;font-size:14.5px" }, w.map(x => `${x.text ?? x.zh} ${x.en}`).join(" · "));
};

// A game's own panel, offered beside the thing it belongs with.
export const also = (ui, id) => { const x = ui.extra.get(id); return x ? row(btn(x.zh, x.en, () => ui.open(id))) : null; };
export function stagePanel(ui) {
  const o = globalThis.lake?.opera, s = o?.state?.(), now = ui.live.now(), mins = t => Math.max(1, Math.round((t - now) / 60000)), scene = x => [zh(x.zh), " ", x.title];
  ui.show("stage", { zh: "舞", title: "The stage", body: !s ? [el("p", {}, "The stage is empty just now."), also(ui, "sleeves")] : [
    s.playing ? el("p", {}, "Playing now: ", scene(s.scene)) : null, s.next ? el("p", { class: "soft" }, s.playing ? "Then, " : "Next, ", `in ${mins(s.next.at)} minute${mins(s.next.at) === 1 ? "" : "s"} (year ${clock(s.next.at).of}): `, scene(s.next)) : null,
    row(s.playing || !ui.live.me ? el("button", { type: "button", class: "main", onclick: () => { ui.close(); o.watch(); } }, s.playing ? "Watch" : "See the stage") : null, ui.live.me && btn(null, "Walk there", () => { ui.close(); ui.do({ go: "stage" }, { quiet: true }); }), s.dance && ui.live.me && btn("舞", "Join the dance", () => { ui.close(); o.join(); })),
    also(ui, "sleeves"),
  ] });
}

export function keysPanel(ui) {
  const K = [["W A S D", "Walk; hold on and you run"], ["\u2191 \u2190 \u2193 \u2192", "The same"], ["Shift", "Run"], ["Click", "Walk there"], ["Drag", "Look round"], ["Space", "Jump, or rise in the air"], ["F", "Take off, or land"], ["C", "Go down, in the air or in the water"], ["E", "Whatever's beside you"], ["R", "What's round you, in words"], ["N", "More or less read out, for a screen reader"], ["X", "Dance"], ["Enter", "Say something"], ["M", "Menu"], ["L", "Find"], ["G", "Gifts"], ["J", "Stage"], ["T", "Chat"], ["H", "Hide it all"], ["Esc", "Close"]];
  ui.show("keys", { zh: "按鍵", title: "Keys", body: [el("div", { class: "list" }, K.map(([k, t]) => el("div", {}, el("span", { style: "width:92px" }, el("kbd", {}, k)), el("span", {}, t))))] });
}
