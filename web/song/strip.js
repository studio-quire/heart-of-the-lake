// A line by finger (Claude Opus 5.6). What a guest meets who goes on with a song: whose tune it is, the half of it that stays, and nine strings to put their own four
// beats on. Whoever begins one has two halves to fill, one after the other. It's drawn into a panel (web/ui/songs.js), which says what it's called and sends it.
//   strip({song: {scale, lines: [{name, inst, notes}...]}, sound, free: [instruments]}) gives {body, foot, stop()}; give({inst, notes}) when it's played
// The map above is laid like bricks: each guest's a row, and the half they kept is one block with the row it came from, so who goes on from whom is seen before it's read.
import { el, aName } from "../ui/dom.js"; import { BEAT, midi } from "/shared/lines.js"; import { tried } from "/shared/tried.js"; import { halfOf } from "/shared/songstage.js"; import { Players } from "../sound/players.js";
const NS = "http://www.w3.org/2000/svg", HALF = 48, COLS = 8, COL = HALF / COLS, svg = (tag, props = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); e.append(...kids); return e; };
// The seven, each in a few strokes: long boards, a pear, a stick with a bow across it, flutes upright and aslant, a cluster of pipes.
const DRAWN = {
  qin: "M3 19 27 9q3 0 3 2L6 23q-3 0-3-4Zm5 1L28 11M8 22 29 12", zheng: "M2 20 26 8q4 0 5 4L7 25q-4 0-5-5ZM8 18l3 5M13 15l3 5M18 13l3 5M23 10l3 5", pipa: "M16 3v9M13 5h6M13 8h6M16 12c-8 4-9 17 0 17s8-13 0-17Zm-3 12h6", xiao: "M14 3h4v26h-4ZM16 9v.1M16 13v.1M16 17v.1M16 21v.1",
  dizi: "M3 21 28 8l1.5 3L4.5 24.500ZM11 18.500v.1M16 16v.1M19.5 14v.1M23 12.300v.1", erhu: "M15 3v20M11 6h8M11 9h8M11 23h8v5h-8ZM23 6c4 6 3 13-1 19M23 6 21 26", sheng: "M9 21q7 5 14 0l-2 7H11ZM10 21V9M13 22V5M16 22V3M19 22V5M22 21V9",
};
export const drawn = inst => svg("svg", { viewBox: "0 0 32 32", class: "drawn", "aria-hidden": "true" }, svg("path", { d: DRAWN[inst] }));
/** What each is called here. */
export const CALLED = { qin: "guqin", zheng: "guzheng", pipa: "pipa", xiao: "xiao", dizi: "dizi", erhu: "erhu", sheng: "sheng" };
// Whose half each is: a new one's the guest's who made it; a kept one goes on being theirs, or whoever kept it's if they've taken it back.
const makers = lines => { const m = [[0, 0]]; for (let k = 1; k < lines.length; k++) m.push(k % 2 ? [k, m[k - 1][1]] : [m[k - 1][0], k]); return m.map(([a, b], k) => [a, b].map(x => (lines[x].gone && x < k ? k : x))); };
const beads = (notes, half) => { const s = svg("svg", { viewBox: "0 0 48 30", preserveAspectRatio: "none", class: "beads" }); for (const [a, d, p] of halfOf(notes, half)) s.append(svg("rect", { x: a + .6, y: 27 - p * 2.8, width: Math.max(2.4, d - 1.2), height: 2.6, rx: 1.3, "data-at": a + half * HALF, "data-long": d })); return s; };
/** The song as bricks: lines [{name, inst, notes, you?, gone?}]. Gives {map, rows: [{who, halves: [svg, svg]}]}. pick(half): for whoever has both halves of theirs to fill. from: the first that's shown of a long one. */
export function bricks(lines, { at = null, pick = null, from = 0 } = {}) {
  const map = el("div", { class: "map", role: "img" }), rows = [], M = makers(lines); map.style.setProperty("--n", lines.length - from);
  lines.forEach((l, k) => { const who = el("div", { class: `who${l.you ? " you" : ""}`, style: `--row:${k - from + 1};--hue:var(--g${k % 5})` }, l.gone ? el("span", {}, "–") : [drawn(l.inst), l.you || l.own ? el("b", {}, "You") : l.name ? aName(l.name) : el("span", {}, "Somebody")]); if (k >= from) map.append(who); rows.push({ who, halves: [] }); });
  for (const side of [0, 1]) for (let k = from; k < lines.length;) {
    const m = M[k][side]; let e = k; while (e + 1 < lines.length && M[e + 1][side] === m) e++; if (lines[m].gone) { k = e + 1; continue; }
    const mine = !!lines[m].you, empty = mine && !halfOf(lines[m].notes, side).length, b = el("div", { class: `half${mine ? " yours" : ""}${empty ? " empty" : ""}${mine && at === side ? " now" : ""}`, style: `--row:${k - from + 1};--span:${e - k + 1};--col:${side + 2};--hue:var(--g${m % 5})`, ...(mine && pick && { onclick: () => pick(side) }) });
    for (let j = k; j <= e; j++) {
      // In the row of whoever's making theirs, the half that stays says whose it is: drawn over again it looked as though the page had filled it in for them.
      if (lines[j].you && m !== j) { const { name, own } = lines[m]; b.append(el("span", { class: "stays" }, own ? "Yours, kept" : name ? [aName(name), "'s, kept"] : "Theirs, kept")); continue; }
      const r = beads(lines[j].gone ? [] : lines[j].notes, side); b.append(r); rows[j].halves[side] = r; } map.append(b); k = e + 1;
  }
  map.setAttribute("aria-label", lines.filter(l => !l.gone).map(l => `${l.you ? "You" : l.name || "Somebody"}: ${CALLED[l.inst]}`).join(", ")); return { map, rows };
}

export function strip({ song, sound, free, give, say }) {
  const lines = song.lines, n = lines.length, last = lines.findLast(l => !l.gone) ?? null, begins = !last, hue = n % 5, kept = begins ? null : lines.indexOf(last); let h = begins ? 0 : n % 2 ? 0 : 1; const mine = [[], []]; let cleared = null; // what Clear took, till there's a new note: it stands where Listen was before there were any, and a thumb going back to Listen mustn't lose a tune
  let inst = free[0], playing = null, sent = false; const root = el("div", { class: "strip" }), theirs = last ? halfOf(last.notes, h) : [], stays = last ? halfOf(last.notes, 1 - h) : null, shift = (l, k) => l.map(([a, d, ...m]) => [a + k * HALF, d, ...m]);
  const whole = () => [...shift(h === 0 || begins ? mine[0] : stays, 0), ...shift(h === 1 || begins ? mine[1] : stays, 1)], done = () => (begins ? mine[0].length && mine[1].length : mine[h].length);
  // The sound card, if there's any sound to be had; without it the light still goes along.
  let players = null; const ready = async insts => { if (sound.state === "waiting") sound.start(); if (sound.state !== "on") return null; players ??= new Players(sound.desk); await players.ready(insts); return players; }, clock = () => (sound.state === "on" && sound.desk.c.state === "running" ? sound.desk.c.currentTime : performance.now() / 1000);

  // ---- the map ----
  let rows = [], laid = el("div"); const drawMap = () => { const b = bricks([...lines, { inst, notes: whole(), you: true }], { at: begins ? h : null, pick: begins ? k => turn(k) : null, from: Math.max(0, n < 5 ? 0 : n - 3) /* a whole one has a line over it as well (web/ui/songs.js), and a phone no more room */ }); rows = b.rows; laid.replaceWith((laid = b.map)); };

  // ---- the strings ----
  const W = 42, H = 34, X = c => c * W, Y = p => (9 - p) * H + H / 2, grid = svg("svg", { class: "grid", role: "application", tabindex: "0", viewBox: "0 0 336 306", preserveAspectRatio: "none" }), under = svg("g", { class: "theirs" }), over = svg("g", { class: "mine" }), light = svg("line", { class: "light", y1: 0, y2: 306, x1: -9, x2: -9 }), cursor = svg("rect", { class: "cursor", width: W, height: H, rx: 6 });
  for (let b = 0; b < 4; b++) grid.append(svg("rect", { class: b % 2 ? "beat odd" : "beat", x: b * 84, y: 0, width: 84, height: 306 })); for (let p = 1; p <= 9; p++) grid.append(svg("line", { class: `string t${(p - 1) % 5}`, x1: 0, x2: 336, y1: Y(p), y2: Y(p), "stroke-width": 2.4 - p * .16 })); grid.append(under, over, cursor, light);
  const bead = ([a, d, p]) => svg("rect", { class: "bead", x: X(a / COL) + 3, y: Y(p) - 11, width: Math.max(16, d / COL * W - 6), height: 22, rx: 11, "data-at": a, "data-long": d }); under.append(...theirs.map(bead));
  const told = (c, p) => `beat ${1 + Math.floor(c / 2)}${c % 2 ? " and a half" : ""}, string ${p}`; // the first string is the lowest
  const draw = () => {
    over.replaceChildren(...mine[h].map(bead)); const some = mine[0].length + mine[1].length > 0, next = begins && mine[h].length && !mine[1 - h].length; hint.hidden = !!mine[h].length; hint.firstChild.textContent = begins && h ? "And four more beats, to follow those" : "Touch a string to put a note there"; go.disabled = !done() && !next; if (some) cleared = null; again.hidden = !some && !cleared; again.firstChild.textContent = cleared ? "Undo" : "Clear"; go.className = done() || next ? "main" : "btn"; listen.className = go.disabled ? "main" : "btn";
    go.replaceChildren(el("span", {}, next ? "Now four more beats" : !last ? "Play it" : last.name ? ["Play it for ", aName(last.name)] : "Play it")); drawMap(); grid.setAttribute("aria-label", `Nine strings, four beats. Arrows to move, Enter to put a note down or take it off. ${mine[h].map(([a, , p]) => told(a / COL, p)).join("; ")}`);
  };
  const turn = k => { if (k === h) return; h = k; draw(); }, sounds = p => ready([inst, ...(last ? [last.inst] : [])]).then(P => P?.note({ inst, midi: midi(inst, p, song.scale), long: .7, v: .8 }, P.desk.c.currentTime)).catch(() => {});
  // A note lies at a column on a string: one at a time, and a new one cuts short whatever was sounding there.
  const after = a => mine[h].filter(x => x[0] > a).map(x => x[0]).sort((a, b) => a - b)[0] ?? HALF, put = (c, p, d = 2) => { const a = c * COL; mine[h] = mine[h].filter(x => x[0] !== a); for (const x of mine[h]) if (x[0] < a && x[0] + x[1] > a) x[1] = a - x[0]; const note = [a, Math.min(d * COL, after(a) - a), p]; mine[h].push(note); mine[h].sort((a, b) => a[0] - b[0]); return note; };
  let held = null; const cell = e => { const r = grid.getBoundingClientRect(); return [Math.min(COLS - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * COLS))), Math.min(9, Math.max(1, 9 - Math.floor((e.clientY - r.top) / r.height * 9)))]; };
  grid.addEventListener("pointerdown", e => { if (!e.isPrimary || sent) return; e.preventDefault(); try { grid.setPointerCapture(e.pointerId); } catch { /* a pointer that's gone again already */ } const [c, p] = cell(e), on = mine[h].find(x => x[2] === p && x[0] <= c * COL && x[0] + x[1] > c * COL); held = { c, p, on, moved: false, note: on ? null : put(c, p) }; if (!on) { sounds(p); draw(); } });
  // Along the string it grows longer; to another, further on, begins the next: so a stroke uphill is three notes going up.
  grid.addEventListener("pointermove", e => {
    if (!held) return; const [c, p] = cell(e); if (c === held.c && p === held.p) return; held.moved = true;
    if (held.on) { const a = held.on[0]; if (p === held.on[2] && c * COL >= a) held.on[1] = Math.min(after(a), (c + 1) * COL) - a; }
    else if (c === held.note[0] / COL) { if (p !== held.note[2]) { held.note[2] = p; sounds(p); } }
    else if (c > held.note[0] / COL) { if (p === held.note[2]) held.note[1] = Math.max(COL, Math.min(after(held.note[0]), (c + 1) * COL) - held.note[0]); else { held.note = put(c, p, 1); sounds(p); } }
    held.c = c; held.p = p; draw();
  });
  const up = () => { if (!held) return; if (held.on && !held.moved) mine[h] = mine[h].filter(x => x !== held.on); held = null; draw(); }; grid.addEventListener("pointerup", up); grid.addEventListener("pointercancel", up);
  let at = [0, 5]; const point = () => { cursor.setAttribute("x", X(at[0])); cursor.setAttribute("y", Y(at[1]) - H / 2); }; point();
  grid.addEventListener("keydown", e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (m) { at = [Math.min(7, Math.max(0, at[0] + m[0])), Math.min(9, Math.max(1, at[1] + m[1]))]; point(); if (m[1]) sounds(at[1]); say?.(told(...at), mine[h].some(x => x[0] === at[0] * COL && x[2] === at[1]) ? ", a note" : ""); } else if (e.key === "Enter" || e.key === " ") { const on = mine[h].find(x => x[0] === at[0] * COL && x[2] === at[1]); if (on) mine[h] = mine[h].filter(x => x !== on); else { put(...at); sounds(at[1]); } draw(); say?.(on ? "Taken off" : "Put down", ": ", told(...at)); } else return; e.preventDefault(); e.stopPropagation(); });

  // ---- hearing it: with theirs, round and round, and whatever's put in or taken out meanwhile ----
  const lit = (row, t) => { for (const s of rows[row]?.halves ?? []) for (const r of s?.children ?? []) { const a = +r.dataset.at; r.classList.toggle("on", t >= a && t < a + +r.dataset.long); } }, dark = () => { for (const e of root.querySelectorAll(".on")) e.classList.remove("on"); light.setAttribute("x1", -9); light.setAttribute("x2", -9); };
  function round(P) {
    const start = clock() + .12, LONG = 8.6; let loop = 0, from_ = 0, stopped = false; const me = { stop() { stopped = true; clearInterval(tick); P?.hush(); dark(); playing = null; listen.replaceChildren(...LISTEN()); } };
    const tick = setInterval(() => { // what begins in the next fifth of a second is given to the sound card; the rest may still change
      if (stopped || !P) return; const until = clock() + .22; while (true) { const from = start + loop * LONG; for (const n of tried(song, { inst, notes: whole() })) { const t = from + n.beat; if (t >= from_ && t < until) P.note(n, from + n.at); } if (from + LONG < until) loop++; else break; } from_ = until;
    }, 60);
    const show = () => { if (stopped) return; if (!root.isConnected) return me.stop(); const t = ((clock() - start) % LONG + LONG) % LONG * BEAT, x = (t - h * HALF) / HALF * 336; if (last) lit(kept, t); lit(n, t); for (const k of ["x1", "x2"]) light.setAttribute(k, x < 0 || x > 336 ? -9 : x); for (const r of grid.querySelectorAll(".bead")) r.classList.toggle("on", t - h * HALF >= +r.dataset.at && t - h * HALF < +r.dataset.at + +r.dataset.long); requestAnimationFrame(show); }; show(); return me;
  }
  const LISTEN = () => [el("i", { class: "tri", "aria-hidden": "true" }), el("span", {}, "Listen")], STOP = () => [el("i", { class: "sq", "aria-hidden": "true" }), el("span", {}, "Stop")];
  const listen = el("button", { type: "button", class: "main", onclick: async () => { if (playing) return playing.stop(); listen.replaceChildren(...STOP()); listen.classList.add("busy"); const P = await ready([inst, ...(last ? [last.inst] : [])]).catch(() => null); listen.classList.remove("busy"); if (!sent && root.isConnected) playing = round(P); } }, ...LISTEN());
  const again = el("button", { type: "button", class: "btn", hidden: true, onclick: () => { if (cleared) [mine[0], mine[1], h] = cleared; else { cleared = [mine[0], mine[1], h]; mine[0] = []; mine[1] = []; if (begins) h = 0; } draw(); } }, el("span", {}, "Clear")), hint = el("p", { class: "hint" }, el("span", {}, "Touch a string to put a note there"));
  const go = el("button", { type: "button", class: "btn", disabled: true, onclick: async () => { if (begins && !mine[1 - h].length) { turn(1 - h); grid.focus({ preventScroll: true }); return; } playing?.stop(); go.disabled = sent = true; if (!(await give({ inst, notes: whole(), half: begins ? null : h }))) { sent = false; draw(); } } });
  const picks = el("div", { class: "picks", role: "radiogroup", "aria-label": "Your instrument" }, free.map(k => el("button", { type: "button", role: "radio", "aria-checked": String(k === inst), onclick: e => { inst = k; for (const b of picks.children) b.setAttribute("aria-checked", String(b === e.currentTarget)); sounds(mine[h][0]?.[2] ?? 5); draw(); } }, drawn(k), el("small", {}, CALLED[k]))));
  root.append(laid, el("div", { class: "board" }, grid, hint), picks); root.style.setProperty("--mine", `var(--g${hue})`); root.style.setProperty("--theirs", `var(--g${(last ? makers(lines)[kept][h] : 0) % 5})`); hint.classList.toggle("high", theirs.some(x => x[2] < 3) && !theirs.some(x => x[2] > 7)); draw();
  return { body: root, foot: [listen, again, go], stop: () => playing?.stop(), get line() { return { inst, notes: whole() }; } };
}
