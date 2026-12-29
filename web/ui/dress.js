// Becoming someone: the poem on your dress, your looks, and stepping in, all tried on the body in front of you.
import { CHOICES, LIKES, fillBuild, wordsFrom, arrivesAt } from "/shared/body.js";
import { WORDS, PARTS, PARTS_ZH } from "/shared/words.js";
import { placeZh } from "/shared/zh.js";
import { Vector3 } from "three";
import { clearBetween } from "/world/camera.js";
import { far as got, coin, altered, lookedAt } from "/world/far.js";
import { folk } from "/world/folk.js";
import { pause } from "/people/sure.js";
import { place } from "/shared/shore.js";
import { freeName } from "/shared/names.js";
import { floorAt } from "/place/built.js";
import { standIn } from "/world/guests.js";
import { dyeOf, inkOn } from "/shared/cloth.js";
import { el, zh, both, btn, row, part, fold, tile, poem, nameOf, fullName, tongue, aName } from "./dom.js";
import { personPanel } from "./panels.js";
import { about } from "./things.js";
import { keyIn } from "./again.js";

const seed = () => Math.random().toString(36).slice(2);

// Where on the terrace there's most room to stand and be looked at, and no pillar between.
const SIDE = 0.32; // how far to one side of straight before them they're looked at from
function seenAt([x, z, f]) { const y = floorAt(x, z), a = f + SIDE, d = far(3.7), from = new Vector3(x + Math.sin(a) * d, y + 1.5, z + Math.cos(a) * d); return [-0.45, 0, 0.45].every(s => [0.9, 1.5].every(h => clearBetween(from, new Vector3(x + Math.cos(a) * s, y + h, z - Math.sin(a) * s)) === 1)); }
function clearSpot(ui) {
  const p = place("terrace"), near = ([x, z, f]) => Math.min(9, ...[...ui.guests.all.values()].map(b => Math.min(Math.hypot(b.at.x - x, b.at.z - z), Math.hypot(b.at.x - x - Math.sin(f) * 2, b.at.z - z - Math.cos(f) * 2))));
  return [[p.x, p.z, p.facing], ...p.spots.filter(s => s[3] !== "sit")].map(s => [s, near(s) + (seenAt(s) ? 100 : 0)]).sort((a, b) => b[1] - a[1])[0][0];
}
// On a phone the panel leaves a short, wide window: stand further off, so there's a whole person in it.
const far = d => (innerWidth <= 760 ? d * 1.75 : d);
// How far off somebody stands whole, head to hem, in what a low card leaves of the picture.
const whole = ui => { const I = ui.cam.inset ?? {}, open = Math.max(0.3, (innerHeight - (I.bottom ?? 0) - (I.top ?? 0)) / innerHeight); return Math.max(3.7, 2 / (2 * Math.tan(20 * Math.PI / 180) * open)); };
// They look at whoever's choosing, as into a mirror; only the new people yet.
const mirrored = (ui, body, on = true) => { if (body?.finish) body.mover.regard = on ? () => ui.place.camera.position.toArray() : null; };
// Someone standing in the scene who isn't ashore yet.
class Preview {
  constructor(ui, look) { this.ui = ui; this.look = look; this.body = null; this.turn = 0; this.make(); ui.bar.hidden = true; if (ui.there) this.stand(); else ui.lakeThere.then(() => this.gone || this.stand()); }
  // Where there's room for them, once there's anywhere to stand: the body may be made before the place is.
  stand() { const { ui } = this, [x, z, f] = (ui.guests.look("hall"), clearSpot(ui)); this.at = [x, z]; this.y = floorAt(x, z); this.f = f; if (this.body || !coin("met")) this.turnTo(); }
  // The picture goes over to them. With only a card up it stays where it was till there's somebody to see: a few seconds of empty floor looked like a fault.
  turnTo() { const { ui } = this, [x, z] = this.at; this.turned = true; ui.place.dissolve?.(); ui.cam.mode = "watch"; ui.cam.still = true; ui.cam.trying = { x, y: this.y, z, alone: coin("met") }; if (coin("met") && !ui.place.cranes.userData.without) { this.alone = true; ui.place.cranes.userData.without = true; } /* it walks right in front of them */ this.view(this.close); }
  view(close = false) { this.close = close; if (!this.turned) return; const [x, z] = this.at, d = !close && this.ui.sheet?.kind === "met" ? whole(this.ui) : far(close ? 1.5 : 3.7), a = this.f + SIDE; this.ui.cam.now({ from: [x + Math.sin(a) * d, this.y + (close ? 1.62 : 1.5), z + Math.cos(a) * d], at: [x, this.y + (close ? 1.5 : 0.98), z], fov: 40, drift: 0 }); }
  async make() {
    const mine = (this.n = (this.n ?? 0) + 1), G = this.ui.guests, make = G.make; let b = null; this.pending = !!make;
    if ((make || coin("met")) && !this.body) pause(coin("met") ? Math.max(0, (this.due ??= performance.now() + 6000) - performance.now()) / 1000 /* from the first, however often they press for somebody else meanwhile */ : 2 /* alone in the picture, a peg is worse to meet than a moment's empty floor */).then(() => { if (this.n === mine && !this.gone && !this.body) this.stands(standIn(this.look, arrivesAt(this.look.build))); }); // nor nobody at all while the first is long in being made
    if (make) try { b = await make({ build: this.look.build, wearing: this.look.wearing, age: arrivesAt(this.look.build), name: "preview" }); } catch (e) { console.warn("preview:", e.message); }
    if (this.n === mine) this.pending = false; b?.set?.({ wearing: this.look.wearing }); // they may have tried others meanwhile
    if (this.n !== mine || this.gone) return this.n === mine && this.given && b?.update ? this.ui.lend(b) : b?.dispose?.(); if (b?.update || make || !coin("met")) this.stands(b?.update ? b : standIn(this.look, arrivesAt(this.look.build)));
    if (!make) G.coming.then(() => !this.gone && this.n === mine && G.make && this.make()); // a plain figure till the people's files are in
  }
  stands(b) { this.drop(); this.body = b; b.play?.("stand", {}); this.ui.place.hall.add(b.object); if (this.at && !this.turned && !this.gone) this.turnTo(); }
  wear() { if (this.body?.stand && !this.pending) return this.make(); this.body?.set?.({ wearing: this.look.wearing }); }
  tell() { if (!this.at) return; const [x, z] = this.at; if (this.body) { this.body.object.position.set(x, this.y, z); mirrored(this.ui, this.body); this.body.update?.(this.ui.place.seconds, { position: this.body.object.position.clone(), heading: this.f, speed: 0 }); } }
  drop() { this.body?.object.removeFromParent(); this.body?.dispose?.(); this.body = null; }
  /** They've come ashore as this: the body goes with them, till the lake's own one of them is made (its name has a little to do with the face), and the view stays where it is till they're seen from behind. */
  give() { this.given = true; const b = this.body; if (!b || b.stand) return; mirrored(this.ui, b, false); this.body = null; this.ui.lend(b); }
  end() { this.gone = true; if (this.alone) this.ui.place.cranes.userData.without = false; this.ui.bar.hidden = false; this.drop(); this.ui.cam.still = false; this.ui.cam.trying = null; this.ui.preview = null; if (!this.ui.live.me && !this.given) { this.ui.cam.mode = ""; this.ui.cam.watch(); } }
}

const worn = ui => new Set([...ui.live.guests.values()].map(g => g.wearing?.join(" "))); // so nobody new comes in somebody else's sentence
// What they say they are, if they'd like it said: pressed again, it's unsaid. People ask each other.
export function iAm(now, change) {
  const box = el("div", { class: "chips", role: "group", "aria-label": "What people read you are, if you say" }), fill = () => box.replaceChildren(...[["person", "A person"], ["agent", "An AI"]].map(([k, t]) => el("button", { type: "button", class: "btn", "aria-pressed": String(now === k), onclick: async () => { const was = now; now = now === k ? null : k; fill(); if ((await change(now)) === false) { now = was; fill(); } } }, t))); fill();
  return el("div", { class: "part iam" }, el("small", { class: "soft" }, "You are, if you'd like it said"), box);
}
// Which way chance leans, there from the first: how a figure looks, and nothing they're asked to say of themselves. The other one keeps their colours and whatever they've chosen by hand, but for bones and beard, which it's about.
function leans(look, changed) {
  const box = el("div", { class: "leans", role: "group", "aria-label": "How your figure looks" }), fill = () => box.replaceChildren(...LIKES.map(l => el("button", { type: "button", class: "btn", "aria-pressed": String(look.like === l), onclick: () => { if (look.like === l) return; look.like = l; look.chosen?.delete("bones"); look.chosen?.delete("beard"); look.build = fillBuild(Object.fromEntries([...(look.chosen ?? [])].map(k => [k, look.build[k]])), look.seed, l); fill(); changed(); } }, cap(l)))); fill();
  return box;
}
// Somebody by chance: a name, a figure and a sentence. `like` is what was pressed.
const named = ui => tongue.named(freeName([...ui.live.guests.values()].map(g => g.name)));
function someone(ui, like) { const [name, name2] = named(ui), s = seed(); return { name, name2, seed: s, like, chosen: null, build: fillBuild({}, s, like), wearing: wordsFrom(s, worn(ui)) }; }
// "Step in": first whom the lake has made of you, standing there whole with nobody round them, and the line they're wearing read as a line; ashore is one press on. Everything there is to
// choose is behind one button (chooses). Half of all browsers have that at once, and the rest everything there is to choose, so that the two can be compared (world/far.js, coin).
export function stepIn(ui) {
  got("choosing"); opened = lookedAt(); going = false; ui.otherwise(); const look = (ui.look ??= someone(ui, LIKES[0])), pv = (ui.preview ??= new Preview(ui, look)); (coin("met") ? meets : chooses)(ui, look, pv);
}
let opened = 0, going = false; const shut = pv => { pv.end(); if (!going) got("shut"); };
// Ashore as `look`, from the button b.
const enters = (ui, look, b) => async () => {
  if (b.disabled) return; /* Enter in the name field, while they're already on their way */
  got("entered", { seconds: lookedAt() - opened }); going = true; const meet = location.pathname.match(/^\/meet\/(\w+)/)?.[1]; ui.sound.start?.(); const said = await ui.whenThere(b); if (!said) { going = false; if (!ui.sheet) got("shut"); return; } b.disabled = true;
  const r = await ui.live.arrive({ name: look.name.trim(), ...(look.name2?.trim() && { name2: look.name2.trim() }), ...look.build, build: look.build, wear: look.wearing.join(" "), ...(look.iam && { iam: look.iam }), ...(meet && { meet }) }); b.disabled = false; said(); if (!r.ok) { going = false; return ui.note(r.text); } ui.look = null; ui.preview?.give(); ui.welcome(r);
};
function meets(ui, look, pv) {
  if (!look.name.trim()) [look.name, look.name2] = look.name2?.trim() ? [look.name2, ""] : named(ui); // rubbed out on the sheet, and the lake would give them one they hadn't seen
  const name = el("span"), line = el("p", { class: "metline" }), more = () => { p.onclose = null; /* the figure stays, from one card to the other */ chooses(ui, look, pv, () => { ui.sheet.onclose = null; meets(ui, look, pv); }); }, five = el("button", { type: "button", class: "five", "aria-label": "Choose the words", onclick: () => { ui.tab = 0; more(); } }), b = el("button", { type: "button", class: "main" }, "Step in"); b.onclick = enters(ui, look, b);
  const show = () => { name.replaceChildren(...fullName(look)); line.replaceChildren(el("small", {}, "Your dress"), " ", el("i", {}, look.wearing.map(id => WORDS[id]?.word ?? id).join(" ")), el("span", { lang: "zh-Hant", translate: "no" }, look.wearing.map(id => WORDS[id]?.zh ?? id).join("")) /* one or the other, by the page's language (style.css) */); five.replaceChildren(...look.wearing.map(id => el("b", { lang: "zh-Hant", translate: "no", style: `background:${dyeOf(id)};color:${inkOn(id)}` }, WORDS[id]?.zh))); };
  show(); const p = ui.show("met", { zh: "入湖", title: name, clear: true, onclose: () => shut(pv), body: [line, el("div", { class: "metwho" }, five, leans(look, () => pv.make()))],
    foot: [btn(null, "Someone else", () => { Object.assign(look, someone(ui, look.like)); show(); pv.make(); }), btn(null, "Change", more), b] }); p.unworn = true; /* a tap on whoever's standing there, or by them, doesn't shut it (main.js): the × does */ pv.view(false);
}
function chooses(ui, look, pv, back) {
  const name = el("input", { class: "field", maxlength: 24, value: look.name, "aria-label": "Your name", autocomplete: "off", spellcheck: false, oninput: () => (look.name = name.value) }), name2 = el("input", { class: "field", maxlength: 24, value: look.name2 ?? "", "aria-label": "Your name in another script, if you like", autocomplete: "off", spellcheck: false, oninput: () => (look.name2 = name2.value) });
  name.value = look.name; name2.value = look.name2 ?? "";
  const body = el("div", { class: "part", style: "gap:13px" }), tabs = [["詩", "Dress"], ["容", "Looks"]].map(([z, t], i) => el("button", { type: "button", role: "tab", class: "tab", onclick: () => pick(i) }, both(z, t)));
  const pick = i => { ui.tab = i; tabs.forEach((t, k) => t.setAttribute("aria-selected", k === i)); body.replaceChildren(...(i ? [sees(ui), ...looksOf(ui, look, k => { pv.view(FACE.has(k)); pv.make(); })] : [dressOf(ui, look, () => pv.wear())])); if (!i) pv.view(false); };
  const b = el("button", { type: "button", class: "main" }, "Step in"), enter = enters(ui, look, b); b.onclick = enter; name.addEventListener("keydown", e => e.key === "Enter" && enter());
  ui.show("in", { zh: "入湖", title: "Who will you be?", clear: true, back, onclose: () => shut(pv), body: [el("div", { class: "two who" }, el("label", {}, el("small", {}, "Your name"), name), el("label", {}, el("small", {}, "In another script"), name2), leans(look, () => { pick(ui.tab ?? 0); pv.make(); })), el("div", { class: "tabs", role: "tablist" }, tabs), body, iAm(look.iam, k => { look.iam = k; }), el("button", { type: "button", class: "plain", onclick: () => { going = true; /* it isn't shut, for the counts */ withKey(ui); } }, "I've been here before")],
    foot: [btn(null, "Someone else", () => { Object.assign(look, someone(ui, look.like)); name.value = look.name; name2.value = look.name2; pick(ui.tab ?? 0); pv.make(); }), b] }); if (back) ui.sheet.unworn = true; pick(ui.tab ?? 0);
}
function withKey(ui) {
  const k = el("input", { class: "field", placeholder: "Your link, or your key", "aria-label": "Your link, or your key", autocomplete: "off", spellcheck: false }), go = async () => { const said = await ui.whenThere(b); if (!said) return; b.disabled = true; const r = await ui.live.arrive({ key: keyIn(k.value) ?? k.value.trim() }); b.disabled = false; said(); r.ok ? ui.welcome(r) : ui.note(r.text); }, b = el("button", { type: "button", class: "main", onclick: go }, "Come back");
  ui.show("key", { zh: "歸", title: "Come back as yourself", back: () => stepIn(ui), body: [el("p", {}, "Open your own link, or paste it here. A key from a card works too."), k], foot: b });
}

// ---- the poem ----

// Five characters, one for each part of the dress, and everything there is to write with. look.wearing is changed as you go.
function dressOf(ui, look, changed, { others = true } = {}) {
  let at = 0; const five = el("div", { class: "tiles poem5" }), where = el("p", { class: "soft", style: "min-height:1.4em" });
  const show = () => { five.replaceChildren(...look.wearing.map((id, i) => tile(id, { pinyin: true, tag: "button", type: "button", "aria-pressed": String(i === at), "aria-label": `${PARTS[i]}: ${WORDS[id]?.word}`, onclick: () => { at = i; show(); colours.open = true; } }))); where.replaceChildren(zh(PARTS_ZH[at]), ` ${PARTS[at]}, ${WORDS[look.wearing[at]]?.dye}`); };
  const put = id => { look.wearing[at] = id; at = (at + 1) % 5; show(); changed(); }, all = w => { look.wearing.splice(0, 5, ...w); show(); changed(); };
  const verse = (w, who) => el("button", { type: "button", class: "verse small", onclick: () => all(w) }, poem(w), who && el("small", {}, aName(who)));
  const colours = fold("Choose the words", () => {
    const grid = el("div", { class: "dyes small" }), q = el("input", { class: "field", type: "search", placeholder: "Find a word", "aria-label": "Find a word", oninput: () => fill() }), fill = () => { const s = q.value.trim().toLowerCase(); grid.replaceChildren(...Object.values(WORDS).filter(w => !s || w.word.toLowerCase().includes(s) || w.zh === s || w.pinyin.normalize("NFD").replace(/[\u0300-\u036f]/g, "").startsWith(s)).map(w => tile(w.id, { tag: "button", type: "button", onclick: () => put(w.id) }))); }; fill(); return [q, grid];
  });
  const some = fold("Other poems to wear", () => { const box = el("div", { class: "part" }), fill = () => { const seen = new Set(); while (seen.size < 4) seen.add(wordsFrom(seed()).join(" ")); box.replaceChildren(...[...seen].map(w => verse(w.split(" "))), btn(null, "Show me others", fill)); }; fill(); return box; });
  const worn = [...ui.live.guests.values()].filter(g => g.id !== ui.live.me).slice(0, 30), old = ui.chest?.dresses ?? [];
  show(); return el("div", { class: "part" }, five, where, colours, some, others && worn.length ? fold("The poems others are wearing", () => worn.map(g => verse(g.wearing, g.name))) : null, others && old.length ? fold("Old dresses, from your chest", () => old.map(d => verse(d.words))) : null);
}

// What you're called. Nothing's sent until you press the button, which is there once it's different.
function called(ui) {
  const g = ui.me; let had = `${g.name} ${g.name2 ?? ""}`.trim(); const is = () => `${name.value.trim()} ${name2.value.trim()}`.trim(), show = () => (b.hidden = !name.value.trim() || is() === had);
  const field = (v, label) => el("input", { class: "field", maxlength: 24, value: v ?? "", "aria-label": label, autocomplete: "off", spellcheck: false, oninput: show, onkeydown: e => e.key === "Enter" && !e.isComposing && !b.hidden && take() }), name = field(g.name, "Your name"), name2 = field(g.name2, "Your name in another script, if you like");
  const take = async () => { b.disabled = true; const r = await ui.do({ rename: name.value.trim(), name2: name2.value.trim() }); b.disabled = false; if (r.ok) { altered(); had = is(); show(); } };
  const b = el("button", { type: "button", class: "main", hidden: true, onclick: take }, "Take this name");
  return el("div", { class: "part" }, el("div", { class: "two" }, el("label", {}, el("small", {}, "Your name"), name), el("label", {}, el("small", {}, "In another script"), name2)), b);
}

// Seeing yourself from in front while you choose, and going back to how you were if you don't keep it.
function seen(ui, close) { const m = ui.guests.mine, c = ui.cam; if (ui.preview) return ui.preview.view(close); if (m && c.mode === "self") { c.yaw = m.facing + 0.35; c.pitch = close ? 0.02 : 0.06; c.dist = far(close ? 1.3 : 3); } }
const sees = ui => el("div", { class: "row" }, btn(null, "See my face", () => seen(ui, true)), btn(null, "See my dress", () => seen(ui, false)));
function facing(ui) { const c = ui.cam, was = ui.faced?.was ?? c.dist, mine = (ui.faced = { was }), me = on => mirrored(ui, ui.guests.all.get(ui.live.me)?.body, on), still = setInterval(me, 300, true); /* each look tried on is another body */ c.trying = true; seen(ui, false); return () => { clearInterval(still); if (ui.faced !== mine) return; /* from the dress to the looks: the next panel has us facing it already */ ui.faced = null; c.trying = null; me(false); if (c.mode === "self" && ui.guests.mine) { c.yaw = ui.guests.mine.facing + Math.PI; c.pitch = 0.14; c.dist = was; } }; }

// You, as a press on your own figure or your own name opens it (Claude Opus 5.6): your looks first, your dress and your name beside them. What's tried on in any of them is worn with one press, and gone again without it; once there's
// something to lose, a tap on the lake doesn't close it.
export function you(ui, { tab, wearing } = {}) {
  const g = ui.me; if (!g) return; const look = { build: { ...g.build }, wearing: [...(wearing ?? g.wearing)] }, mine = () => ui.guests.all.get(ui.live.me), shape = build => { const b = mine(); if (b && build) ui.guests.reshape(b, build).then(() => p.isConnected && dyed() && mine()?.body?.set?.({ wearing: [...look.wearing] })); /* another body comes in what they really have on */ }, turn = facing(ui), changed = new Set(); let near = false, kept = false;
  const dyed = () => look.wearing.join() !== ui.me?.wearing.join(), dye = () => { mine()?.body?.set?.({ wearing: [...look.wearing] }); tried(); }, tried = () => { const some = changed.size || dyed(); b.disabled = !some; p.unworn = !!some; };
  const b = el("button", { type: "button", class: "main", onclick: async () => { b.disabled = true; const r = await ui.do({ ...(dyed() && { wear: look.wearing.join(" ") }), ...(changed.size && { body: "yes", ...Object.fromEntries([...changed].map(k => [k, look.build[k]])) }) }, { quiet: !dyed() }); b.disabled = false; if (r.ok) { kept = true; altered(); ui.close(); } } }, "Wear");
  const body = el("div", { class: "part", style: "gap:13px" }), tabs = [["容", "Looks"], ["詩", "Dress"], ["名", "Name"]].map(([z, t], i) => el("button", { type: "button", role: "tab", class: "tab", onclick: () => pick(i) }, both(z, t)));
  const folds = () => looksOf(ui, look, k => { changed.add(k); shape(look.build); tried(); if (near !== FACE.has(k)) seen(ui, (near = !near)); }, ["begins"]);
  const pick = i => {
    tabs.forEach((t, k) => t.setAttribute("aria-selected", k === i)); if (i !== 0 && near) seen(ui, (near = false)); b.hidden = i === 2; b.textContent = i === 1 ? "Dye my dress" : "Wear";
    body.replaceChildren(...[() => [sees(ui), el("div", {}, folds()), row(btn(null, "As I am now", () => { look.build = { ...ui.me.build }; changed.clear(); shape(look.build); tried(); pick(0); }), btn("少", "Be young again", () => ui.do({ newlife: "yes" })))], () => [dressOf(ui, look, dye)], () => [called(ui), iAm(ui.me.kind, async k => (await ui.do({ iam: k ?? "none" }, { quiet: true })).ok), row(btn("述", "What people read about you", () => about(ui)))]][i]());
  };
  const p = ui.show("you", { title: fullName(g), clear: true, onclose: () => { turn(); if (kept) return; if (changed.size) shape(ui.me?.build); if (dyed()) mine()?.body?.set?.({ wearing: ui.me?.wearing ?? g.wearing }); }, body: [el("div", { class: "tabs", role: "tablist" }, tabs), body], foot: [b] }); pick(tab ?? (wearing ? 1 : 0)); if (wearing) dye(); else tried();
}
export function giveWords(ui, g) {
  const look = { wearing: ["you", "and", "i", "here", "now"] }, b = el("button", { type: "button", class: "main", onclick: async () => { b.disabled = true; const r = await ui.do({ give: look.wearing.join(" "), with: g.id }); b.disabled = false; if (r.ok) ui.close(); } }, "Give them");
  ui.show("give", { zh: "贈詩", title: `Five words for ${nameOf(g)}`, back: () => personPanel(ui, g), body: [el("p", { class: "soft" }, "If they wear them, you'll both know."), dressOf(ui, look, () => {}, { others: false })], foot: b });
}

// ---- looks ----

// The parts of a body as the panel folds them, and what's chosen in each. Anything the people's builder adds to CHOICES
// that isn't here still gets a fold of its own.
const PARTS_OF = [["身", "Body", ["figure", "bones", "height", "begins"]], ["膚", "Skin", ["skin"]], ["面", "Face", ["face", "eyes", "beard", "paint"]], ["髮", "Hair", ["hair", "curl", "hairColour", "ornament"]], ["手", "Hands", ["hands"]], ["飾", "Jewels", ["jewels"]], ["衣", "Dress", ["cut"]], ["履", "Shoes", ["shoes"]]];
const SAYS = { figure: "Figure", bones: "Shoulders and jaw", height: "Height", begins: "Age on arriving", face: "Shape", eyes: "Eyes", beard: "Beard", paint: "Paint", hair: "Hair", curl: "How it grows", hairColour: "Colour", ornament: "In your hair" };
const cap = s => s[0].toUpperCase() + s.slice(1), FACE = new Set(["face", "eyes", "beard", "paint", "hair", "curl", "hairColour", "ornament", "jewels", "skin"]);
function looksOf(ui, look, changed, not = []) {
  const known = new Set(PARTS_OF.flatMap(p => p[2])), folds = [...PARTS_OF, ...Object.keys(CHOICES).filter(k => !known.has(k)).map(k => ["", cap(k), [k]])];
  return folds.map(([z, t, keys]) => {
    keys = keys.filter(k => CHOICES[k] && !not.includes(k) && (k !== "curl" || folk === "new")) /* the people before can't show it */; if (!keys.length) return null; const now = el("small", { class: "soft", style: "margin-left:auto" }), tell = () => { const c = CHOICES[keys[0]].find(c => c.id === look.build[keys[0]]); const hairs = keys.includes("beard") && { moustache: ", moustache", trimmed: ", beard", full: ", beard", long: ", beard" }[look.build.beard]; now.textContent = c ? cap(c.id) + (hairs || "") : ""; }; tell();
    return fold([zh(z, "zh"), " ", t, now], () => keys.map(k => {
      const box = el("div", { class: "chips", role: "group", "aria-label": SAYS[k] ?? t }), fill = () => box.replaceChildren(...CHOICES[k].map(c => { const on = { type: "button", title: c.say, "aria-pressed": String(look.build[k] === c.id), onclick: () => { look.build = { ...look.build, [k]: c.id }; (look.chosen ??= new Set()).add(k); fill(); tell(); changed(k); } }; return c.color ? el("button", { ...on, class: "swatch", style: `background:${c.color}`, "aria-label": `${c.id}, ${c.say}` }) : el("button", { ...on, class: "btn" }, k === "begins" ? String(c.age) : cap(c.id)); })); fill(); return keys.length > 1 ? el("div", { class: "part" }, el("small", { class: "soft" }, SAYS[k] ?? cap(k)), box) : box;
    }));
  }).filter(Boolean);
}
