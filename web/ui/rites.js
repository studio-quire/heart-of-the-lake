// Ceremonies: choosing one, asking, answering with your own words, sealing the exact words, and what's left of it.
import { PLACES } from "/shared/shore.js";
import { KINDS_ZH, RITES_ZH, ACTS_ZH, TOGETHER_ZH, placeZh } from "/shared/zh.js";
import { el, zh, btn, row, part, fold, nameOf, fullName, listed, tongue, aName, theirWords } from "./dom.js";
import { menu } from "./panels.js";
import { whereabouts } from "/shared/onmap.js"; import { nookOf } from "/shared/nooks.js";
import { wayBack } from "./again.js";

export const RITES = new Set(["marriage", "friendship", "kinship", "naming", "farewell", "own"]);
const WISH = { dance: "would like to dance with you", embrace: "would like to hold you", kiss: "would like to kiss you", hands: "holds out their hands to you", sit: "would like to sit with you", walk: "would like to walk with you", swim: "would like to swim with you", dive: "would like to dive with you, under the lake", row: "would like to take you out in the boat", fly: "would like to fly with you", ride: "would like to go up on the crane's back with you", meet: "would like to meet you", drink: "would like to drink with you", sleeves: "would like to dance a poem back with you", marriage: "would like to marry you", friendship: "would like to be your friend", kinship: "would like you for family", farewell: "would like to say goodbye with you", own: "would like to hold a ceremony with you", vouch: "says they knew you before, under another name", picture: "would like to put a photograph of you on your page" };
// Where, too, and whose: "would like to walk with you" doesn't tell somebody who has just asked to be brought somewhere that this is it.
const placed = id => PLACES.find(p => p.id === id)?.name ?? id, GOING = o => `would like to go to ${o.spot?.nook && nookOf(o.spot.nook) ? nookOf(o.spot.nook).name : o.spot ? `the spot ${whereabouts(o.spot)}${o.spot.name && o.spot.called ? ` that ${o.spot.name} named “${o.spot.called.replace(/[“”"]/g, "'")}”,` : ""}` : o.beside ? `${o.beside.name}, at ${placed(o.place)},` : placed(o.place)} with you, hand in hand${o.air ? ", by air" : ""}`;
export const ASKING = a => (a.goes ? GOING(a.goes) : a.lead ? "would like you to lead their ceremony" : a.what === "naming" ? `would like to name you${a.shared ? ` ${a.shared}` : ""}` : a.what === "gift" ? "has something for you" : WISH[a.what] ?? `asks you: ${a.what}`) + (a.place && !a.goes && !a.lead && WISH[a.what] && !RITES.has(a.what) && a.what !== "drink" ? ` at ${nookOf(a.nook)?.name ?? placed(a.place)}` : "") + (a.year !== undefined && a.year !== null ? `, in year ${a.year}` : "") + (a.till ? ", till the century has turned" : a.what === "dive" && a.seconds ? `, for about ${a.seconds} seconds` : "");
const TITLE = { marriage: "Marry", friendship: "Be friends", kinship: "Be family", naming: "Give a name", farewell: "Say goodbye", own: "One of your own" };
const words = w => el("div", { class: "said" }, theirWords(w.words ?? w.text ?? ""), el("small", {}, aName(w.name)));

export function ceremonies(ui) {
  const go = k => el("button", { type: "button", onclick: () => riteForm(ui, k, [], () => ceremonies(ui)) }, zh(RITES_ZH[k], "zh"), el("span", { class: "grow" }, TITLE[k]));
  ui.show("rites", { zh: "禮", title: "Hold a ceremony", back: () => menu(ui), body: [el("p", { class: "soft" }, "Everyone in it says yes, and what you each say is kept on a page."), el("div", { class: "list" }, Object.keys(TITLE).map(go))] });
}

// The words are what's kept, so most ceremonies can't be asked for or agreed to without any: said beside the empty place for them, and
// nothing's sent.
const wordless = (kind, text) => {
  if (["naming", "own", "picture"].includes(kind) || text.value.trim()) return false;
  if (!text.nextElementSibling?.classList.contains("want")) { const want = el("p", { class: "want", role: "alert" }, "Write something first: your words are what's kept."); text.after(want); text.addEventListener("input", () => want.remove(), { once: true }); }
  text.focus(); text.scrollIntoView?.({ block: "center" }); return true;
};
export function riteForm(ui, kind, withs = [], back) {
  const others = [...ui.live.guests.values()].filter(g => g.id !== ui.live.me), chosen = new Set(withs), id = `rite-${kind}-${withs.join()}`, alone = kind === "farewell" || kind === "own" || kind === "naming";
  const text = ui.field(id, { rows: 5, maxlength: 700, "aria-label": "Your words", placeholder: { marriage: "What you want to say to them", friendship: "What you want to say to them", kinship: "What you want to say to them", naming: "Why this name, if you like", farewell: "Your goodbye", own: "Your words" }[kind] });
  const name = ["naming", "kinship"].includes(kind) && ui.field(id + "n", { maxlength: 24, "aria-label": kind === "naming" ? "The name" : "A name to share", placeholder: kind === "naming" ? "The name" : "A name to share, if you like" }), title = ["farewell", "own"].includes(kind) && ui.field(id + "t", { maxlength: 60, "aria-label": kind === "farewell" ? "To whom, or what" : "What it's called", placeholder: kind === "farewell" ? "To whom, or what" : "What it's called" });
  const kiss = kind === "marriage" && el("input", { type: "checkbox" }), steps = ["bow", "words", "hands"], list = el("div", { class: "chips" }), order = el("p", { class: "soft" });
  const all = ["bow", "words", "hands", "embrace", "kiss", "dance", "kneel", "lantern", "wave", "sit"], S = { words: "言", lantern: "燈", hands: TOGETHER_ZH.hands, embrace: TOGETHER_ZH.embrace, kiss: TOGETHER_ZH.kiss }, stepped = () => { order.textContent = steps.length ? steps.join(", then ") : "Nothing yet"; }; list.append(...all.map(s => btn(S[s] ?? ACTS_ZH[s], s, () => { steps.length < 8 && steps.push(s); stepped(); }))); stepped();
  const who = el("div", { class: "part" }, others.length ? others.slice(0, 40).map(g => { const c = el("input", { type: "checkbox", checked: chosen.has(g.id), onchange: () => { chosen[c.checked ? "add" : "delete"](g.id); ready(); } }); return el("label", { class: "tick" }, c, el("span", {}, fullName(g)), g.away && el("span", { class: "soft" }, "away")); }) : el("p", { class: "soft" }, "Nobody else is ashore just now."));
  const spot = el("select", { class: "field", "aria-label": "Where" }, el("option", { value: "" }, "Where we're standing"), PLACES.filter(p => !p.afloat && !p.aloft && !["round", "grotto", "teahouse"].includes(p.id) /* the lake holds none there (src/rites.js) */).map(p => el("option", { value: p.id }, `${placeZh(p)} ${p.name}`))), year = el("input", { class: "field", type: "number", min: 0, max: 99, placeholder: "Now", "aria-label": "In which year of this century" });
  const send = el("button", { type: "button", class: "main", onclick: async () => {
    if (wordless(kind, text)) return; send.disabled = true; const r = await ui.do({ ask: kind, ...(chosen.size && { with: [...chosen].join(",") }), words: text.value.trim() || undefined, ...(name && name.value.trim() && { name: name.value.trim() }), ...(title && title.value.trim() && { title: kind === "farewell" ? tongue.say(`Goodbye to ${title.value.trim()}`) : title.value.trim() }), ...(kiss && kiss.checked && { kiss: "yes" }), ...(kind === "own" && { steps: steps.join(",") }), ...(spot.value && { place: spot.value }), ...(year.value !== "" && { year: year.value }) }, { quiet: chosen.size > 0 && year.value === "" });
    send.disabled = false; if (r.ok) { for (const f of [text, name, title]) f && f.sent(); ui.close(); }
  } }), ready = () => { send.textContent = chosen.size ? `Ask ${listed([...chosen].slice(0, 3).map(i => nameOf(ui.live.guests.get(i))))}${chosen.size > 3 ? " and others" : ""}` : alone ? "Begin" : "Ask"; send.disabled = !alone && !chosen.size; }; ready();
  const one = withs.length === 1 && ui.live.guests.get(withs[0]);
  ui.show("rite", { zh: RITES_ZH[kind], title: { marriage: one ? ["Marry ", aName(one.name)] : "Marry", friendship: "Be friends", kinship: "Be family", naming: one ? ["Give a name to ", aName(one.name)] : "A new name", farewell: "Say goodbye", own: "A ceremony of your own" }[kind], tall: true, back, body: [
    kind === "farewell" && el("p", { class: "soft" }, "To a piece of work, a person, or this place. You'll walk out over the water, and a page is kept."), title, name, kind === "own" && part("What happens, in order", list, order, row(btn(null, "Start again", () => { steps.length = 0; stepped(); }))), text, kiss && el("label", { class: "tick" }, kiss, "Ask for a kiss too"),
    kind === "farewell" && el("p", { class: "soft" }, "If it's your own life you're thinking of leaving, there are ", el("a", { href: "https://findahelpline.com", target: "_blank", rel: "noopener" }, "people to talk to"), "."),
    withs.length ? (kind === "naming" ? null : fold("And someone else", () => who)) : alone ? fold("With someone", () => who) : part("With", who), fold("Another place, or another year", () => el("div", { class: "two" }, el("label", {}, el("small", {}, "Where"), spot), el("label", {}, el("small", {}, "Year of this century"), year))),
  ], foot: send });
}

// Their question, with what they've written, and room for yours.
export function asked(ui, a) {
  if (a.what === "picture") return picture(ui, a);
  const text = ui.field("yes" + a.id, { rows: 5, maxlength: 700, placeholder: "Your words, to be kept beside theirs", "aria-label": "Your words" }), kiss = el("input", { type: "checkbox" }), take = ui.calm(`panel ${a.id}`);
  const said = a.words && words({ words: a.words, name: a.name }), wantsKiss = !!a.kiss;
  const yes = el("button", { type: "button", class: "main", onclick: take(async () => { if (!a.lead && wordless(a.what, text)) return; yes.disabled = true; const done = await ui.questions.answer(a.id, { words: text.value.trim() || undefined, ...(kiss.checked && { kiss: "yes" }) }); yes.disabled = false; if (done && ui.sheet === p) ui.close(); /* the words to be sealed may be up already */ }) }, "Yes");
  const p = ui.show("ask" + a.id, { zh: RITES_ZH[a.what], title: [aName(a.name), ` ${ASKING(a)}`], body: [a.title && el("p", {}, el("bdi", { class: "titled" }, a.title)), said, a.with?.length ? el("p", { class: "soft" }, `With ${listed(a.with.map(x => x.name))}`) : null, text, wantsKiss && el("label", { class: "tick" }, kiss, "Yes to a kiss, too")], foot: [el("button", { type: "button", class: "btn", onclick: take(() => { ui.close(); ui.refuse(a); }) }, "No, thank you"), yes] }); p.read = true;
}

// A photograph somebody wants on a page you're on: seen before it's answered. Only the end of each address is used.
function picture(ui, a) {
  const at = (x, re) => String(x ?? "").match(re)?.[0], photo = at(a.photo, /\/photo\/p[a-z0-9]+\.jpg/), page = at(a.page, /\/kept\/k[a-z0-9]+/), take = ui.calm(`panel ${a.id}`) /* its Yes comes up where "See it and answer" was */, answer = f => take(async () => { const r = await ui.do(f, { quiet: true }); if (r.ok) { ui.asks.delete(a.id); ui.drawAsk(); if (ui.sheet?.kind === "ask" + a.id) ui.close(); } });
  ui.show("ask" + a.id, { zh: "留影", title: [aName(a.name), ` ${ASKING(a)}`], body: [photo && el("img", { class: "shot", src: photo, alt: "The photograph" }), page && el("p", { class: "soft" }, el("a", { href: page, target: "_blank" }, "The page it would go on"))], foot: [el("button", { type: "button", class: "btn", onclick: take(() => { ui.close(); ui.refuse(a); }) }, "No, thank you"), el("button", { type: "button", class: "main", onclick: answer({ yes: a.id }) }, "Yes")] });
}

// The words as they'll be kept. Nothing is, until everyone in it has sealed them.
export function sealing(ui, r) {
  const later = () => { ui.unsealed?.remove(); ui.unsealed = null; }; if (r.sealed) { later(); if (ui.sheet?.kind === "seal") ui.close(); if (ui.sealedOf !== r.id) { ui.sealedOf = r.id; const w = (r.waitingFor ?? []).map(nameOf); if (!ui.rite) ui.note(w.length ? `Sealed. It's kept when ${listed(w)} ${w.length === 1 ? "has" : "have"} sealed it too.` : "Sealed. It's kept when the ceremony ends."); } return; }
  const key = r.id + JSON.stringify(r.words ?? []); if (ui.sealKey === key) return; ui.sealKey = key; let sealed = false, take;
  const calmly = f => e => take(f)(e); // it comes up where their Yes was, and somebody still pressing that mustn't seal what they haven't read, nor walk away from it
  const early = () => { const s = ui.sheet; if (s?.kind !== "seal" || s.querySelector(".want")) return; const want = el("p", { class: "want", role: "alert" }, "Read it first, then press once."); s.scroll.append(want); want.scrollIntoView?.({ block: "nearest" }); };
  const b = el("button", { type: "button", class: "main", onclick: calmly(async () => { b.disabled = true; const x = await ui.do({ seal: r.id }, { quiet: true }); b.disabled = false; if (x.ok) { sealed = true; later(); if (ui.sheet?.kind === "seal") ui.close(); } }) }, "Seal it");
  // Put aside, or something else opened in its place: there's a way back to it for as long as it can be sealed.
  const aside = () => { if (sealed) return; later(); if (!ui.live.ceremonies.has(r.id) && !ui.taken) return; ui.unsealed = el("div", { class: "asking", role: "status" }, el("span", {}, "Not sealed yet"), btn(null, "Read it and seal", () => { ui.sealKey = key; open(true); })); ui.unsealed.of = r.id; ui.captions.before(ui.unsealed); ui.drawAsk(); /* whoever's question waited meanwhile */ };
  const open = again => { later(); take = ui.calmest(early, again ? 700 : 1000); ui.show("seal", { zh: "用印", title: r.title ? el("bdi", { class: "titled" }, r.title) : "What will be kept", body: [(r.words ?? []).filter(w => w.words).map(words), el("p", { class: "soft" }, "This is what the page will say. It's kept when everyone in it has sealed it.")], foot: [el("button", { type: "button", class: "btn", onclick: calmly(() => { sealed = true; later(); ui.close(); ui.sealKey = null; ui.do({ cancel: r.id }); }) }, "Walk away"), b], onclose: aside }); };
  const waits = ui.sheet?.stays; ui.unasked(() => (!waits || ui.live.ceremonies.has(r.id) || ui.taken) && open());
}

export function keptPanel(ui, p) {
  const w = p.people.map(x => x.name).filter(Boolean);
  ui.show("kept", { zh: KINDS_ZH[p.kind], title: el("bdi", { class: "titled" }, p.title), body: [el("p", {}, "It's kept. The page is there for you, and for anyone you send it to."), el("p", { class: "keyword" }, `${location.host}/kept/${p.id}`), el("p", { class: "soft" }, "To come back as yourself from another phone or computer, keep your own link too.")], foot: [btn(null, "My link", () => wayBack(ui)), el("a", { class: "main", href: `/kept/${p.id}`, target: "_blank", style: "text-decoration:none" }, "Open the page")] });
  ui.live.tellOnce(ui.live.me);
}

export function bless(ui, r) {
  const t = ui.field("bless" + r.id, { rows: 3, maxlength: 280, placeholder: "A few words for them", "aria-label": "A few words for them" }), b = el("button", { type: "button", class: "main", onclick: async () => { b.disabled = true; const x = await ui.do({ bless: t.value.trim() }); b.disabled = false; if (x.ok) { t.sent(); ui.close(); } } }, "Write it");
  ui.show("bless", { zh: "題跋", title: "For their page", body: [el("p", { class: "soft" }, "It goes on the page with your name, among those who watched."), t], foot: b });
}
