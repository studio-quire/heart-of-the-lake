// The map in Find: the whole lake, painted by the lake's own renderer from high in the south , a picture for each season; over it the names of its places, where you are and which way you're looking, where people are,
// the way to whichever place is pressed and how long it is, and one press to be taken there. Fetched when Find's first opened. What the lake itself has no names for isn't on it: guests' names for spots are the tea house's map's, and Find finds
// them by name. It shows nobody Find wouldn't. (Claude Opus 5.6.)
import { place, nearestPlace, ferryAt, shoreline } from "/shared/shore.js";
import { wayTo } from "/shared/going.js";
import { onChart, EYE, PICTURE, HALL_BOX } from "/shared/chart.js";
import { whereabouts } from "/shared/onmap.js";
import { clock } from "/shared/clock.js";
import { placeZh } from "/shared/zh.js";
import { dyeOf } from "/shared/cloth.js";
import { el, zh, btn, aName } from "./dom.js";
import { whither } from "./here.js";
import { danceFloor } from "/shared/dance.js";
import { personPanel, called, company, FOR } from "./panels.js";
import { letter } from "./yours.js";
import { hand, lets } from "./along.js";

// What's on it, the likeliest to be gone to first: where there isn't room for every name, the first have theirs. side: where the name goes, for choice. wide: how far from its middle, in metres, the name keeps. The hall is one, with its rooms in it.
const ROOMS = ["stage", "table", "frame", "gallery", "moon-gate", "stone"], S = (id, side, wide = 2, more) => ({ id, p: place(id), side, wide, go: id, ids: [id], ...more });
const SPOTS = [
  { id: "hall", p: { x: 0, z: 0, y: 3 }, side: ["t"], wide: 14, go: "terrace", ids: ["terrace", ...ROOMS], zh: "水閣", en: "The hall" },
  S("songs", ["b"], 5), S("sleeper", ["b"], 14, { ids: ["sleeper", "balcony"] }), S("teahouse", ["b"], 4), S("tree", ["b"], 4), S("arbour", ["b", "l", "bl"], 4), S("grotto", ["r", "br", "tr"], 5), S("wine-boat", ["r", "br"], 5), S("far-pavilion", ["b", "br"], 3), S("willows", ["r", "br"], 1), S("farewell", ["l", "bl", "tl"], 3), S("lotus", ["l", "bl"], 4), S("pine-ledge", ["t", "b"], 3), S("ferry", ["t"], 3),
].filter(s => s.p).map(s => ({ zh: placeZh(s.p), en: s.en ?? called(s.p), ...s }));
const MORE = { ...FOR, hall: "Where most people meet", farewell: "Lanterns, and goodbyes", lotus: "A crooked bridge over the flowers", willows: "Quiet, with grass to sit on", "far-pavilion": "Small, by a waterfall", "pine-ledge": "High up: you fly there", ferry: "Between the hall and the far pavilion", teahouse: "Tea, and a map guests write on" };
const spotOf = id => SPOTS.find(s => s.ids.includes(id)), HOME = onChart(0, 0, 0), POINTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"], INK = "#2b1420", CREAM = "#fff3d9", RED = "#b32c27";
/** The strongest of the five colours somebody has on. */
const strong = wearing => (wearing ?? []).map(id => dyeOf(id)).sort((a, b) => vivid(b) - vivid(a))[0] ?? "#7a5a68", vivid = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return Math.max(...c) - Math.min(...c); };
const still = matchMedia("(prefers-reduced-motion: reduce)");
let kept = null;                                                                  // what was pressed, for whoever comes back from somebody's card

/** How long something takes, as the lake says it. */
const lasting = s => (s < 52 ? `about ${Math.max(5, Math.round(s / 5) * 5)} seconds` : s < 90 ? "about a minute" : `about ${Math.round(s / 60)} minutes`);

/** how.look(p): for whoever isn't ashore, the camera goes there. how.again(): Find, afresh. Gives its three parts (where one is; the map; what's told under it) and tell(now), for each frame. */
export function chart(ui, how) {
  const { live, guests, place: lake } = ui, img = el("img", { alt: "", draggable: "false", onload: () => { lost = false; img.hidden = false; }, onerror: () => { lost = img.hidden = true; } }), c = el("canvas", {}), names = el("div", { class: "labs" }), card = el("div", { class: "about" }), where = el("span", {}), g = c.getContext("2d"), hall = new Image();
  const box = el("div", { class: "chart2", role: "application", tabindex: "0", "aria-label": "Map of the lake. The arrow keys go from place to place, and Enter takes you to one. Everything on it is in the lists too." }, el("div", { class: "scene", "aria-hidden": "true" }, img, c, names));
  let sel = kept, W = 0, H = 0, season = "", folk = [], counts = new Map(), labs = new Map(), drawn = 0, looked = -1e9, over = null, saidAt = "", lost = false;
  kept = null; const more = g => () => { kept = sel; personPanel(ui, g, () => how.again()); };
  const me = () => (live.me ? guests.all.get(live.me) : null), apart = () => lake.hallNow.up;

  // ---- where things are ----

  /** Where somebody is over the lake, whichever ground they're on. */
  const at = b => (b.aboard && apart() ? b.at.clone().applyMatrix4(lake.hall.matrixWorld) : b.at);
  const toPic = (x, z, y = 0) => { const [u, v] = onChart(x, z, y); return [u * W, v * H]; };
  const spotAt = s => { if (s.id === "ferry") { const f = ferryAt(live.now()); return toPic(f.x, f.z, 1); } if (s.id === "hall" && apart()) { const h = lake.hallNow; return toPic(h.x, h.z, h.y + 3); } return toPic(s.p.x, s.p.z, s.p.y ?? 0); };
  const all = () => [...guests.all.values()].filter(b => b.g.id !== live.me && live.guests.has(b.g.id) && !b.g.own && b.g.id !== "g0"), family = () => (live.me && ui.chest?.people || []).filter(x => !ui.turned?.has(x.id)), mine = () => new Set(family().map(x => x.id));
  // Who's drawn, in no more than their colour: nobody they've turned from, and nobody who's away.
  const people = () => all().filter(b => !b.g.away && !ui.turned?.has(b.g.id));
  // Which place somebody's at: of one's own people it's what Find says, and that's told by their name at its mark, with nothing of theirs that moves. So nobody's followed about.
  // Of anybody else it's where they are, and on the way between two places that's neither.
  const whose = (b, kin) => { if (kin.has(b.g.id) || !(b.g.path.at(-1)[2] > live.now())) return spotOf(b.g.place); if (b.aboard && apart()) return SPOTS[0]; const p = nearestPlace([b.at.x, b.at.z]); return Math.hypot(p.x - b.at.x, p.z - b.at.z) < 12 ? spotOf(p.id) : null; };
  /** How many of those at a place are dancing: on the red floor or the black one if there are two, and anywhere else once there are three, as the lake tells of it. None of a ring with somebody in it they've turned from. */
  const dancing = here => [...guests.dances(live.now())].reduce((n, [at, them]) => n + (them.length >= (danceFloor(at)?.here ? 3 : 2) && !them.some(b => ui.turned?.has(b.g.id)) ? them.filter(b => here.includes(b)).length : 0), 0), dances = n => (n > 1 ? `${n} are dancing.` : null);
  /** Whether somebody they've turned from is at a place. */
  const shunned = s => all().some(b => ui.turned?.has(b.g.id) && s.ids.includes(b.g.place));

  // ---- the way there ----

  const flies = () => { const m = ui.me; return m?.act?.name === "fly" && m.path.at(-1)[2] > live.now(); };
  /** The way from where they are, as the lake would take them: {line: [[x, z, y]], air, s}. */
  // Worked out again once they've moved a metre, or something else about it has changed, and not at every drawing: round a crag it's some milliseconds.
  let had = null; const way = to => { const b = me(); if (!b || !to) return null; const h = lake.hallNow, is = [to.place, Math.round(to.x), Math.round(to.z), ui.me.place, flies(), ui.me.act?.name, b.aboard, h.up && live.now() >> 9].join(); if (had?.is === is && Math.hypot(had.x - b.at.x, had.y - b.at.y, had.z - b.at.z) < 1) return had.way; had = { is, x: b.at.x, y: b.at.y, z: b.at.z, way: goes(b, to) }; return had.way; };
  const goes = (b, to) => wayTo({ at: [b.at.x, b.at.y, b.at.z], from: ui.me.place === "ferry" ? "ferry" : guests.mine && guests.mine.y < 2.6 ? nearestPlace([b.at.x, b.at.z]).id : ui.me.place, aboard: b.aboard && apart(), flying: flies() || ui.me.act?.name === "row" && ui.me.act.until > live.now() /* out of the rowing boat it's by air too */, age: guests.age(b.g) }, to, lake.hallNow);
  /** What's left of the way they're on, or null. */
  function going() { const m = ui.me, now = live.now(); if (!m || !ui.onway?.on) return null; const end = m.path.at(-1), b = me(); if (!b) return null; const p = at(b), h = apart() && b.aboard ? v => { const q = b.at.clone().set(v[0], v[2], v[1]).applyMatrix4(lake.hall.matrixWorld); return [q.x, q.z, q.y]; } : v => v; return { line: [[p.x, p.z, p.y], ...m.path.filter(q => q[2] > now).map(q => h([q[0], q[1], q[3] ?? 0.7]))], s: (end[2] - now) / 1000, air: flies() }; }
  const at_ = () => (sel?.who ? spotOf(live.guests.get(sel.who)?.place) : SPOTS.find(s => s.id === sel?.spot)); // the place that's pressed, or where whoever's pressed is
  const target = () => { const s = at_(); if (!s) return null; const p = s.id === "ferry" ? ferryAt(live.now()) : place(s.go); return { x: p.x, z: p.z, place: s.go }; };
  /** Which way and how long: a line of ours. */
  const told = (w, t, is = "It's") => { if (!w) return null; const [n, to] = whither(ui, t.x, t.z), by = w.boat ? "" : w.air ? " by air" : " on foot"; if (apart()) return w.s ? `${is} ${lasting(w.s)}${by}.` : null; return w.boat ? `${is} ${to}.` : n < 4 ? `${is} right beside you.` : `${is} ${to}, ${lasting(w.s)}${by}.`; };

  // ---- the card under it ----

  const go = (id, joins) => { ui.close(); if (!live.me) return how.look(place(id)); return ui.do({ go: id }, { joins }); };
  const amAt = s => !!s && !!live.me && s.ids.includes(ui.me?.place) && !ui.onway?.on;
  // Told again only when there's something else to tell, so that nothing's taken from under a finger or a reader. `line`: which way it is and how long, as it was put last.
  let line = "", key = "";
  function fill() {
    if (sel?.who && (!live.guests.has(sel.who) || ui.turned?.has(sel.who))) sel = null; const s = SPOTS.find(s => s.id === sel?.spot), who = sel?.who && live.guests.get(sel.who), on = !!ui.onway?.on, held = hand(ui), here = s && (counts.get(s.id) ?? []), most = [...counts].filter(([, l]) => l.length).sort((a, b) => b[1].length - a[1].length).slice(0, 2), off = SPOTS.filter(shunned).map(s => s.id);
    const t = target(), w = live.me && t && !amAt(at_()) ? way(t) : null; line = told(w, t, who ? "They're" : "It's") ?? ""; const is = [line, sel?.spot ?? sel?.who, live.me, on, !!held, ui.me?.place, apart(), here?.map(b => b.g.id), here && dancing(here), who?.place, off, !!ui.me?.wish, !sel && most.map(([id, l]) => id + l.length), !most.length && all().length > 0].join("|"); if (is === key) return; key = is;
    const main = (words, f) => el("button", { type: "button", class: "main", onclick: f }, words), soft = words => words && el("p", { class: "soft" }, words), plain = (words, f) => el("button", { type: "button", class: "plain", onclick: f }, words), body = [], SHUN = "Somebody you've turned from is there.";
    if (who) { const x = family().find(x => x.id === who.id); body.push(el("div", { class: "named" }, el("div", {}, el("h3", {}, ui.called(who)), el("small", {}, called(place(who.place) ?? { name: who.place }))), live.me && main("Go to them", () => { ui.close(); ui.do({ go: who.id }, { quiet: true }); })), soft(line), el("p", { class: "here" }, x && plain("Write to them alone", () => { kept = sel; letter(ui, x, () => how.again()); }), plain("More about them", more(who)))); }
    else if (s) {
      const kin = mine(), few = [...here].sort((a, b) => kin.has(b.g.id) - kin.has(a.g.id)).slice(0, 3);
      body.push(el("div", { class: "named" }, el("div", {}, el("h3", {}, zh(s.zh, "zh"), el("span", {}, s.en)), el("small", {}, amAt(s) ? "You're here." : s.id === "hall" && apart() ? "Up in the air just now" : MORE[s.id])), !amAt(s) && main(live.me ? "Take me there" : "Look there", () => go(s.go, here.length > 0))), off.includes(s.id) && el("p", {}, SHUN), soft(line), soft(dances(dancing(here))),
        here.length > 0 && el("p", { class: "here" }, el("small", {}, "Here now"), few.map(b => plain(ui.called(b.g), more(b.g))), here.length > few.length && el("small", {}, `and ${here.length - few.length} more`)),
        s.id === "songs" && live.me && el("p", { class: "here" }, plain("Hear the songs made there", () => ui.open("shelf", { back: () => how.again() }))),
        s.id === "hall" && live.me && el("div", { class: "chips" }, ROOMS.map(id => btn(null, /^zh/.test(ui.lang?.now ?? "") ? zh(placeZh(place(id))) : called(place(id)), () => go(id)))));
    } else body.push(on && el("div", { class: "named" }, el("p", {}, `You're on your way to ${held?.nook ?? place(ui.me.place)?.name ?? "the terrace"}.`), btn(null, held ? lets(held) : "Stop here", held ? () => ui.do({ letgo: "yes" }, { quiet: true }) : stop)), most.length ? el("h3", { class: "folk" }, "Where people are") : el("p", {}, all().length ? "Nobody to join just now." : "Nobody else is ashore just now."), most.length > 0 && el("div", { class: "list" }, most.map(([id, l]) => {
      const s = SPOTS.find(s => s.id === id), words = [el("b", { class: "n" }, String(l.length)), zh(s.zh, "zh"), el("span", { class: "grow" }, el("span", {}, s.en), off.includes(id) && el("small", {}, SHUN))]; return amAt(s) ? el("div", {}, words, el("small", {}, "You're with them")) : el("button", { type: "button", onclick: () => go(s.go, true) }, words, el("small", {}, live.me ? "Join them" : "Look there")); })),
      soft(live.me ? "Press a place to see the way there." : "Press a place to look at it."), !most.length && !on && live.me && !ui.me?.wish && el("div", { class: "list company" }, company(ui)));
    ui.keeps(card, () => card.replaceChildren(...body.filter(Boolean)));
  }
  // Where they are, on their feet or in the water; or if they were being flown, still in the air, and how to come down.
  function stop() { if (!ui.steer.halts()) return; const air = ui.steer.how === "fly"; ui.onway.stops(); looked = -1e9; if (air) ui.note("You've stopped where you are, in the air. To come down: Do, and then Come down."); }
  function choose(next, aloud) {
    sel = next; fill(); label(); draw(); if (!aloud) return;
    const s = SPOTS.find(s => s.id === sel?.spot), there = s ? counts.get(s.id) ?? [] : [], n = there.length; if (s) ui.heardOnly(`${s.en}. `, MORE[s.id] ? `${MORE[s.id]}. ` : "", n ? `${n} here now. ` : "", (d => d && d + " ")(dances(dancing(there))) || "", amAt(s) ? "You're here." : line);
  }

  // ---- names on it ----

  const lab = (id, make) => { let l = labs.get(id); if (!l) labs.set(id, (l = { e: make() })), names.append(l.e); return l; };
  /** Each name beside what it's of, where it lies over no other: one's own people, then places with company, then the likeliest. The rest are there when they're pressed. */
  function label() {
    if (!W) return; const seen = new Set(), taken = [], kin = mine(), b = me(), over_ = (r, q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1], m = W / EYE.wide, pins = SPOTS.filter(s => !s.ids.includes("terrace") && s.id !== "ferry").map(s => { const [x, y] = spotAt(s); return { s, r: [x - 5, y - 5, x + 5, y + 5] }; }) /* a name that lay on another place's mark would be taken for that one's */;
    // bare: only how many are there, where there's no room for the name.
    const put = (l, [x, y], rx, ry, first, must, own, bare = false) => {
      if (!!l.bare !== bare) { l.bare = bare; l.e.classList.toggle("bare", bare); l.w = l.h = null; } const hits = r => taken.some(q => over_(r, q)) || pins.some(p => p.s !== own && over_(r, p.r));
      const w = l.w ??= l.e.offsetWidth, h = l.h ??= l.e.offsetHeight, G = bare ? 1 : 4, all = { t: [x - w / 2, y - ry - G - h], b: [x - w / 2, y + ry + G], l: [x - rx - G - w, y - h / 2], r: [x + rx + G, y - h / 2], tr: [x + rx * 0.7, y - ry - G - h], tl: [x - rx * 0.7 - w, y - ry - G - h], br: [x + rx * 0.7, y + ry + G], bl: [x - rx * 0.7 - w, y + ry + G] }, tries = [...new Set([l.k, ...first, "b", "t", "r", "l", "br", "bl", "tr", "tl"].filter(Boolean))];
      const lies = k => { const X = Math.max(3, Math.min(W - w - 3, all[k][0])), Y = Math.max(3, Math.min(H - h - 3, all[k][1])); return { X, Y, r: [X - 1, Y - 1, X + w + 1, Y + h + 1], off: X !== all[k][0] && "lr".includes(k) }; }, k = tries.find(k => (q => !q.off && !hits(q.r))(lies(k))) ?? (must ? first[0] : null);
      if (k) { const q = lies(k); taken.push(q.r); l.k = k; l.e.style.transform = `translate(${q.X.toFixed(1)}px, ${q.Y.toFixed(1)}px)`; l.e.classList.remove("no"); return; }
      l.k = null; if (counts.get(own?.id)?.length && !bare && l.is) return put(l, [x, y], rx, ry, first, must, own, true); l.e.classList.add("no");
    };
    if (b) { const [x, y] = toPic(at(b).x, at(b).z, at(b).y); taken.push([x - 9, y - 9, x + 9, y + 9]); } { const [x, y] = spotAt(SPOTS[0]); taken.push([x - 13 * m, y - 9 * m, x + 13 * m, y + 9 * m]); }
    const theirs = family().map(x => live.guests.get(x.id)).filter(g => g && !g.away); for (const spot of SPOTS) { const xs = theirs.filter(g => spotOf(g.place) === spot); if (!xs.length) continue; const id = "p" + spot.id, names = xs.map(g => g.name), is = names.join(), l = lab(id, () => el("span", { class: "lab kin" })), first = spot.id === "hall" ? ["b", "r"] : ["t", ...spot.side]; seen.add(id); l.who = xs.length === 1 ? xs[0].id : null; l.at = spot.id; if (l.is !== is) { l.is = is; l.w = l.h = null; l.e.replaceChildren(aName(names[0]), names.length > 1 ? `+${names.length - 1}` : ""); } put(l, spotAt(spot), Math.max(5, spot.wide * m), Math.max(5, spot.wide * m * 0.74), first, !!l.who && l.who === sel?.who, spot); }
    for (const s of [...SPOTS].sort((a, b) => (b.id === sel?.spot || b === over) - (a.id === sel?.spot || a === over) || (counts.get(b.id)?.length ?? 0) - (counts.get(a.id)?.length ?? 0))) {
      const n = counts.get(s.id)?.length ?? 0, l = lab(s.id, () => el("span", { class: "lab" }, zh(s.zh, "zh"), el("span", {}, s.en), el("b", {}))), is = `${n}`; seen.add(s.id); if (l.is !== is) { l.is = is; l.e.lastChild.textContent = n || ""; l.w = l.h = null; }
      const on = s.id === sel?.spot; if (l.on !== on) { l.on = on; l.e.classList.toggle("on", on); } if (s.id === "ferry" && !on && !n && over !== s) { l.e.classList.add("no"); continue; } put(l, spotAt(s), Math.max(5, s.wide * m), Math.max(5, s.wide * m * 0.74), s.side, on, s);
    }
    for (const [id, l] of labs) if (!seen.has(id)) { l.e.remove(); labs.delete(id); }
  }

  // ---- the drawing over the picture ----

  function draw() {
    const w = box.clientWidth, h = Math.round(w * PICTURE[1] / PICTURE[0]), D = Math.min(3, devicePixelRatio || 1); if (!w) return; if (w !== W) { W = w; H = h; c.width = W * D; c.height = H * D; for (const l of labs.values()) l.w = l.h = l.k = null; label(); }
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = "round"; const u = Math.max(0.85, Math.min(1.5, W / 380)), now = live.now(), t = performance.now(), b = me();
    if (lost) { g.fillStyle = "#d9c98f"; g.fillRect(0, 0, W, H); g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, R = shoreline(a); g[i ? "lineTo" : "moveTo"](...toPic(Math.cos(a) * R, Math.sin(a) * R)); } g.fillStyle = "#7f9d92"; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); { const [x, y] = spotAt(SPOTS[0]); g.beginPath(); g.ellipse(x, y, 15.4 * W / EYE.wide, 11.4 * W / EYE.wide, 0, 0, 7); g.fillStyle = "#c0683c"; g.fill(); g.stroke(); } } // the picture never came: the lake's own outline
    { const q = lake.hallNow, [x, y] = onChart(q.x, q.z, q.y), [l, o, bw, bh] = HALL_BOX; if (hall.complete && hall.naturalWidth) g.drawImage(hall, (l + x - HOME[0]) * W, (o + y - HOME[1]) * H, bw * W, bh * H); }
    { const f = ferryAt(now), [x, y] = toPic(f.x, f.z, 0.4), [x2, y2] = toPic(f.x + Math.sin(f.facing) * 4, f.z + Math.cos(f.facing) * 4, 0.4), a = Math.atan2(y2 - y, x2 - x); g.save(); g.translate(x, y); g.rotate(a); g.scale(u, u); g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(0, 4.6, 8, -0.4); g.quadraticCurveTo(0, -3.8, -7, 0); g.fillStyle = "#7d3423"; g.fill(); g.lineWidth = 0.8; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#e9c987"; g.fillRect(-3.4, -2.6, 6.4, 5); g.strokeRect(-3.4, -2.6, 6.4, 5); g.restore(); }
    const kin = mine(), home = new Set(family().map(x => live.guests.get(x.id)).filter(g => g && !g.away).map(g => spotOf(g.place))); for (const s of SPOTS) { if (s.id === "hall" || s.id === "ferry") continue; const [x, y] = spotAt(s); g.beginPath(); g.moveTo(x, y - 3.6 * u); g.lineTo(x + 3.6 * u, y); g.lineTo(x, y + 3.6 * u); g.lineTo(x - 3.6 * u, y); g.closePath(); g.lineWidth = 2; g.strokeStyle = CREAM; g.stroke(); g.fillStyle = home.has(s) ? "#ffc94d" : "#8d1f1e"; g.fill(); } // gold: one of their own is there
    // The way: brushed in red on a pale ground, in dashes that go toward its end.
    const G = !sel && going(), w_ = G || b && sel && !amAt(at_()) && way(target());
    if (w_) { const P = new Path2D(); w_.line.forEach((q, i) => P[i ? "lineTo" : "moveTo"](...toPic(q[0], q[1], q[2]))); g.lineWidth = 5.4 * u; g.strokeStyle = "#fff3d9e0"; g.stroke(P); g.setLineDash(w_.air ? [0.1, 5.4 * u] : [6 * u, 5 * u]); g.lineDashOffset = still.matches ? 0 : -t / 70 % (110 * u); g.lineWidth = (w_.air ? 3.4 : 2.6) * u; g.strokeStyle = RED; g.stroke(P); g.setLineDash([]); const end = w_.line.at(-1), [x, y] = toPic(...end); g.beginPath(); g.arc(x, y, 5.5 * u, 0, 7); g.fillStyle = CREAM; g.fill(); g.beginPath(); g.arc(x, y, 3.4 * u, 0, 7); g.fillStyle = RED; g.fill(); }
    // Everybody but one's own people, in the strongest of the colours they have on.
    for (const o of folk) { if (kin.has(o.g.id)) continue; const p = at(o), [x, y] = toPic(p.x, p.z, p.y + 0.9), r = (folk.length > 14 ? 2.8 : 3.4) * u; g.beginPath(); g.arc(x, y, r + 1.3 * u, 0, 7); g.fillStyle = CREAM; g.fill(); g.lineWidth = 0.7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = (o.dye ??= strong(o.g.wearing)); g.fill(); }
    if (!b) return; const p = at(b), [x, y] = toPic(p.x, p.z, p.y + 0.9), a = facing(), [fx, fy] = toPic(p.x + Math.sin(a) * 10, p.z - Math.cos(a) * 10, p.y + 0.9), k = Math.atan2(fy - y, fx - x), R = 30 * u;
    { const f = g.createRadialGradient(x, y, 3, x, y, R); f.addColorStop(0, "#fff6d8f0"); f.addColorStop(1, "#fff6d800"); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, k - 0.52, k + 0.52); g.closePath(); g.fillStyle = f; g.fill(); }
    if (!still.matches) { const q = (t % 2600) / 2600; g.beginPath(); g.arc(x, y, (7 + 15 * q) * u, 0, 7); g.lineWidth = 1.8 * u; g.strokeStyle = `rgba(179, 44, 39, ${(0.8 * (1 - q)).toFixed(2)})`; g.stroke(); }
    g.save(); g.translate(x, y); g.rotate(k); g.scale(u, u); g.beginPath(); g.moveTo(10.5, 0); g.lineTo(-7, 7); g.lineTo(-3.6, 0); g.lineTo(-7, -7); g.closePath(); g.lineWidth = 4.4; g.strokeStyle = CREAM; g.stroke(); g.fillStyle = RED; g.fill(); g.lineWidth = 0.8; g.strokeStyle = INK; g.stroke(); g.restore();
  }
  /** Which way they're looking over the lake: 0 north, turning east. */
  const facing = () => { const m = lake.camera.matrixWorld.elements; return Math.atan2(-m[8], m[10]) - (apart() && lake.side === "hall" ? lake.hallNow.turn : 0); };
  /** Where they are, in a line; and which way they're looking, for whoever has it read out. */
  function stands() {
    const b = me(), m = ui.me, says = (short, whole) => { if (short + whole === saidAt) return; saidAt = short + whole; where.replaceChildren(el("span", { "aria-hidden": String(!!whole) }, short), whole ? el("span", { class: "unseen" }, whole) : ""); }; if (!b || !m) return says("The lake, as it lies.", "");
    const way = POINTS[((Math.round(facing() / (Math.PI / 4)) % 8) + 8) % 8], p = place(m.place), near = nearestPlace([b.at.x, b.at.z]), by = q => q && !q.up && !q.aloft && !q.afloat && Math.hypot(q.x - b.at.x, q.z - b.at.z) < (q.id === "terrace" ? 9 : 6), set = !ui.onway?.on && p && (p.up || p.aloft || p.afloat) ? p : [p, near].find(by);
    const at = set ? `at ${set.name}` : whereabouts({ x: b.at.x, z: b.at.z, place: near.id }); says(`You're ${at}.`, `You're ${at}, looking ${way}.`);
  }

  function tell(now) {
    const t = performance.now(); if (t - drawn < 66 || !box.isConnected) return; drawn = t; const is = clock(now).season; if (is !== season) { season = is; lost = false; img.src = `/place/chart/${is}.webp`; hall.src = `/place/chart/hall-${is}.webp`; }
    if (t - looked > 600) { looked = t; folk = people(); counts = new Map(SPOTS.map(s => [s.id, []])); const kin = mine(), held = hand(ui)?.ids ?? []; for (const b of folk) if (!b.g.still && !held.includes(b.g.id) /* not a page that's only been left open, nor whoever has them by the hand */) counts.get(whose(b, kin)?.id)?.push(b); stands(); fill(); label(); }
    draw();
  }

  // ---- pressing it ----

  // A mark under the finger, whatever name lies near it; or else a name; or else the nearest within reach.
  const near = ev => { const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height, m = W / EYE.wide, far = SPOTS.map(s => { const [a, b] = spotAt(s), d = Math.hypot(a - x, b - y), wide = s.id === "hall" ? 13 : 0; return { s, d: Math.max(0, d - wide * m), q: Math.max(0, d - s.wide * m * 0.8) }; }), under = far.filter(f => f.s.id !== "ferry").sort((a, b) => a.d - b.d)[0]; if (under.d < 12) return { spot: under.s.id };
    for (const [id, l] of labs) { if (l.e.classList.contains("no")) continue; const q = l.e.getBoundingClientRect(); if (ev.clientX > q.left - 4 && ev.clientX < q.right + 4 && ev.clientY > q.top - 5 && ev.clientY < q.bottom + 5) return l.at ? (l.who ? { who: l.who } : { spot: l.at }) : { spot: id }; }
    const next = far.sort((a, b) => a.q - b.q)[0]; return next.q < 46 ? { spot: next.s.id } : null; };
  box.addEventListener("click", ev => { if (ev.detail === 0) return; const n = near(ev); choose(n); });
  box.addEventListener("pointermove", ev => { if (ev.pointerType !== "mouse") return; const n = near(ev), s = n?.spot && SPOTS.find(s => s.id === n.spot); box.style.cursor = n ? "pointer" : ""; if ((s ?? null) !== over) { over = s ?? null; label(); } }); box.addEventListener("pointerleave", () => { if (over) { over = null; label(); } });
  box.addEventListener("keydown", ev => {
    const to = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!to && !["Enter", " "].includes(ev.key)) return; ev.preventDefault(); ev.stopPropagation(); if (!to) return void card.querySelector(".main")?.click();
    const b = me(), s = SPOTS.find(s => s.id === sel?.spot), [x, y] = s ? spotAt(s) : b ? toPic(at(b).x, at(b).z, at(b).y) : [W / 2, H / 2], next = SPOTS.filter(q => q !== s).map(q => { const [a, b] = spotAt(q), dx = a - x, dy = b - y, on = dx * to[0] + dy * to[1], off = Math.abs(dx * to[1]) + Math.abs(dy * to[0]); return { q, on, d: on + off * 2.2 }; }).filter(o => o.on > 3).sort((a, b) => a.d - b.d)[0]; if (next) choose({ spot: next.q.id }, true);
  });
  document.fonts?.ready.then(() => { for (const l of labs.values()) l.w = l.h = null; label(); });
  return { where, box, card, tell, choose };
}
