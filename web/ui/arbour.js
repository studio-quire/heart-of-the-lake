// The listening arbour on the page: what's told there and given back, line by line at the foot of the picture as the vine lights; the sheets for
// telling something and for leaving a word; and what somebody's shown first of all on coming back, if they were heard. (Claude Opus 5.6.)
import { ARBOUR } from "/shared/shore.js";
import { linesOf, lengthOf } from "/shared/arbour.js";
import { el, btn, nameOf, aName, theirWords } from "./dom.js";
import { write } from "./things.js";

const NEAR = 17, near = p => p && Math.hypot(p.x - ARBOUR.x, p.z - ARBOUR.z) < NEAR;
let after = null;                                                               // what the lake says of a telling, kept till it's been told
const AFTER = "It has your words now, and gives them to whoever sits down here. When you come back you'll hear who listened.";
let turn = null, waits = null;                                                  // while somebody else has the floor: {ahead, seconds}, and the words that wait
let given = null;                                                               // what this guest was last given: {id, by, name}

// Follows what the lake says is being told or given back, and hands it to the vines and the captions. Gives what main.js calls each frame.
export function arbour(place, live, ui) {
  const queue = []; let now_ = null, line = -1; const show = () => place.vines(live.tellings ?? []);
  const start = (x, from, opens, to, deep) => { if (!x) return; const lines = linesOf(x.words); queue.push({ x, from, lines, ms: lines.map(l => l.ms), end: from + lengthOf(lines), opens, to, deep }); };
  for (const t of ["all", "untelling"]) live.addEventListener(t, show);
  // Given up, by walking off or taken back: the words are on the sheet again, and nothing's lost.
  live.addEventListener("mine", e => { turn = e.detail.toTell ?? null; if (waits && !turn && !live.tellings?.some(x => x.by === live.me && x.words === waits)) { ui.drafts.set("recite", waits); waits = null; } });
  live.addEventListener("telling", e => { const by = e.detail.telling.by; if (by === live.me) { if (ui.drafts.get("recite") === e.detail.telling.words) ui.drafts.delete("recite"); waits = turn = null; } if (by !== live.me && !ui.turned?.has(by) && near(ui.guests.mine)) given = { id: e.detail.telling.id, by, name: e.detail.telling.name };          // heard as it was told, it can be answered too
    if (now_?.to === by) { now_ = null; line = -1; } for (let i = queue.length; i--;) if (queue[i].to === by) queue.splice(i, 1);          // whoever begins to tell something has done with listening
    start(e.detail.telling, e.detail.from, true); if (queue.length === 1 && !now_) place.arbour?.give({ id: e.detail.telling.id, vine: e.detail.telling.vine, from: e.detail.from, ms: queue[0].ms, opens: true }); show(); });
  live.addEventListener("given", e => { const { id, from, to, telling } = e.detail, x = telling ?? (live.tellings ?? []).find(x => x.id === id); if (to === live.me && x) given = { id, by: x.by, name: x.name }; start(x, from, false, to, !!telling); });          // telling: it's from the roots, and the page hasn't it
  // Whoever comes, or listens, is seen from behind, with the vines and the water before them; whoever's telling, from the benches. Once each, and they can turn away.
  const look = tells => { const m = ui.guests.mine, c = ui.cam; if (!m || c.mode !== "self" || !near(m)) return; place.dissolve(); c.yaw = tells ? Math.PI / 2 - ARBOUR.out : Math.atan2(m.x - ARBOUR.x, m.z - ARBOUR.z); c.dist = tells ? 5.2 : 4.4; c.pitch = tells ? -0.02 : 0.02; }; let came = false;
  return now => {
    const g = live.guests.get(live.me), there = g?.place === "arbour" && g.path.at(-1)[2] < now - 300; if (there !== came) { came = there; if (there && !g.stepped) look(false); }
    if (now_ && now > now_.end + 400) { if (now_.opens && now_.x.by === live.me && after) { ui.note(after); after = null; } now_ = null; line = -1; }
    if (!now_ && queue.length) { while (queue.length && !queue[0].opens && queue[0].end < now) queue.shift(); if (queue.length && queue[0].from <= now + (queue[0].deep ? 1700 : 400)) { now_ = queue.shift(); line = -1; if (now_.opens && now_.from < now - 1500) { now_.end += now - now_.from; now_.from = now; }          // it waited for another to finish, and is heard whole
      if (now_.to === live.me && live.me) look(false); else if (now_.opens && now_.x.by === live.me) look(true); place.arbour?.give({ id: now_.x.id, vine: now_.x.vine, from: now_.from, ms: now_.ms, opens: now_.opens, ...(now_.deep && { wearing: now_.x.wearing }) }); } }
    if (!now_ || now < now_.from) return; let t = now - now_.from, i = 0; while (i < now_.lines.length && t > now_.ms[i]) t -= now_.ms[i++]; if (i === line || i >= now_.lines.length) return; line = i;
    // for whoever's there; from over the water there are only the lights
    const me = ui.guests.mine; if (!near(me ?? ui.guests.all.get(ui.cam.who)?.pos ?? place.camera.position) || ui.rite || ui.turned?.has(now_.x.by)) return;          // nor the words of somebody they've turned from, whoever's being given them
    ui.caption({ who: now_.deep ? [aName(now_.x.name), ", from the roots"] : aName(now_.x.name), en: theirWords(now_.lines[i].text), told: true, ms: now_.ms[i] + 250 });
  };
}

const TERMS = "It's read first, as everything kept here is. Then one of the nine vines keeps it, with your name, and gives it to whoever sits down here. When newer ones need the vine, it goes down into the roots, and goes on being given from there. You can take it back at any time.";
export function tellIt(ui) {
  if (turn && waits) return ui.show("waits", { zh: "候", title: "Waiting to be told", body: [el("p", {}, turn.ahead === 1 ? "Somebody goes before you, and then it's told by itself." : `${turn.ahead} people go before you, and then it's told by itself.`), el("div", { class: "said" }, theirWords(waits, { style: "white-space:pre-line" }))], foot: btn(null, "Don't tell it", async () => { if ((await ui.do({ drop: "yes" }, { quiet: true })).ok) { ui.close(); tellIt(ui); } }) });
  const mine = (ui.live.tellings ?? []).find(x => x.by === ui.live.me);
  write(ui, "recite", { zh: "說", title: "Tell the vines something", note: ["A story, a poem, how your day was. ", TERMS, mine ? mine.roots ? " What you told before goes down into the roots." : " What you told before is kept for you alone." : ""].join(""), placeholder: "What you'd like to tell", max: 900, rows: 8, button: "Tell it", send: async v => { const r = await ui.do({ recite: v }, { quiet: true }); if (r.ok && r.toTell) { turn = r.toTell; waits = v; after = AFTER; ui.note(r.text); } else if (r.ok) after = r.text; return r; } });
  if (mine) ui.sheet.scroll.append(el("p", { class: "soft" }, "Yours just now:"), el("div", { class: "said" }, theirWords(mine.words, { style: "white-space:pre-line" })), btn(null, "Take it back", async () => { if ((await ui.do({ takeback: mine.id })).ok) ui.close(); }));
}
export function leaveWord(ui) {
  const g = ui.live.guests.get(given.by), to = g ? nameOf(g) : given.name;
  write(ui, "word" + given.id, { zh: "答", title: ["Leave ", aName(to), " a word"], note: "Only they see it. They'll have it when they next come.", placeholder: "Your words to them", max: 280, button: "Leave it", send: async v => { const r = await ui.do({ word: v, of: given.id }); if (r.ok) given.said = true; return r; } });
}
/** What there is to do here, for the buttons at the side. */
export function besideArbour(ui, m) {
  if (m.y > 3 || Math.hypot(m.x - ARBOUR.x - Math.cos(ARBOUR.out) * 2.4, m.z - ARBOUR.z - Math.sin(ARBOUR.out) * 2.4) > 5.4) return [];
  const sits = ui.me?.act?.name === "sit", all = ui.live.tellings ?? [], sit = ["The listening arbour", sits ? "Hear another" : "Sit and listen", () => ui.do(sits ? { listen: "yes" } : { act: "sit" })], out = [];
  if (sits && given && !given.said && given.by !== ui.live.me) out.push([aName(given.name), "Leave them a word", () => leaveWord(ui), "word" + given.id]);
  if (!sits || ui.live.roots || all.filter(x => x.by !== ui.live.me).length > 1) out.push(sit);
  out.push(turn && waits ? ["Waiting to be told", turn.ahead === 1 ? "One before you" : `${turn.ahead} before you`, () => tellIt(ui)] : ["The vines", "Tell them something", () => tellIt(ui)]); return out;
}
// Somebody back who was heard: that first, before anything else there is to say. then: what comes after.
export function wereHeard(ui, xs, then) {
  const back = h => { const b = el("button", { type: "button", class: "plain", onclick: async () => { b.disabled = true; const r = await ui.do({ takeback: h.id }, { quiet: true }); if (r.ok) b.replaceWith(el("p", { class: "soft" }, r.text)); else b.disabled = false; } }, "Take it back"); return b; };
  const one = x => { const h = x.heard, [a, z] = h.names, name = q => aName(q.name), words = linesOf(h.words);
    return [h.n ? el("p", {}, h.n === 1 ? a ? [name(a), " sat down in the listening arbour while you were gone, and heard this from you, every word:"] : "Somebody sat down in the listening arbour while you were gone, and heard this from you, every word:"
      : a && z ? [`${h.n} people sat down in the listening arbour while you were gone, `, name(a), " first and ", name(z), " last, and each of them heard this from you, every word:"] : `${h.n} people sat down in the listening arbour while you were gone, and each of them heard this from you, every word:`) : el("p", {}, "Somebody who heard what you told in the listening arbour has left you a word. You had told it:"),
      el("div", { class: "said" }, theirWords(words.length > 5 ? `${words.slice(0, 4).map(l => l.text).join("\n")}\n…` : h.words, { style: "white-space:pre-line" }), el("small", {}, { flower: "It's still in flower there.", roots: "It's down in the roots now, and is given from there.", kept: "It's kept for you alone now." }[h.where]), el("div", {}, back(h))),
      ...(h.left.length ? [el("p", {}, h.left.length === 1 ? "And you were left this:" : "And you were left these:"), ...h.left.map(w => el("div", { class: "said" }, theirWords(w.words), el("small", {}, aName(w.name))))] : [])]; };
  ui.show("heard", { zh: "有人聽見了", title: "You were heard", body: xs.flatMap(one), foot: el("button", { type: "button", class: "main", onclick: () => { ui.close(true); then(); } }, "Thank you") });
}
