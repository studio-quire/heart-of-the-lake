// A song's own page: laid like bricks as the strings are (strip.js), and played again, each note lighting as it sounds. The page is whole without this. (Claude Opus 5.6)
import { el } from "/ui/dom.js"; import { bricks } from "./strip.js"; import { Desk } from "/sound/desk.js"; import { Players } from "/sound/players.js"; import { perform, ready } from "/shared/playing.js";
const song = JSON.parse(document.getElementById("song").textContent), spot = document.querySelector(".bricks"), { map, rows } = bricks(song.lines), root = el("div", { class: "strip strung" }, map), b = el("button", { type: "button" }), say = on => b.replaceChildren(el("span", { lang: "zh-Hant", translate: "no" }, on ? "止" : "聽"), el("span", {}, on ? " Stop" : " Hear it")); say(false); spot.append(root, el("p", { class: "again" }, b));
let desk = null, players = null, on = null;
const dark = () => { for (const r of root.querySelectorAll(".on")) r.classList.remove("on"); }, stop = () => { players?.hush(); on = null; say(false); dark(); };
b.addEventListener("click", async () => {
  if (on) return stop(); const me = (on = {}); say(true);
  try { desk ??= new Desk(new (window.AudioContext || window.webkitAudioContext)()); await desk.c.resume(); desk.out.gain.value = 1; players ??= new Players(desk); const r = ready({ ...song, whole: song.state === "whole" }); await players.ready([...new Set(r.lines.map(l => l.inst))]); if (on !== me) return;
    const p = perform(r), t0 = desk.c.currentTime + .2; let next = 0; const tick = setInterval(() => { if (on !== me) return clearInterval(tick); const t = desk.c.currentTime - t0; while (p.notes[next]?.at < t + .5) players.note(p.notes[next], t0 + p.notes[next++].at); if (t > p.ends + 2) { clearInterval(tick); stop(); } }, 90);
    const draw = () => { if (on !== me) return; const t = desk.c.currentTime - t0; dark(); for (const n of p.notes) if (t >= n.at && t < n.at + n.long) { const k = r.of[n.who], a = r.lines[n.who].notes[n.note][0], h = rows[k].halves[a >= 48 ? 1 : 0]; h?.querySelector(`[data-at="${a}"]`)?.classList.add("on"); rows[k].who.classList.add("on"); } requestAnimationFrame(draw); }; draw();
  } catch (e) { console.warn("the song:", e); if (on === me) stop(); }
});
