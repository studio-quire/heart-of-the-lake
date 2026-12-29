// A kept page's one button: its ceremony's music again (sound/kept.js), and what's sung along the foot while it plays.
// Made here, not in the page, so that without scripts, or in a saved copy, there's no button that does nothing.
import { Remembered } from "/sound/kept.js";

const el = (tag, cls, lang) => { const e = document.createElement(tag); if (cls) e.className = cls; if (lang) e.lang = lang, e.translate = false; return e; };
const id = location.pathname.split("/")[2], under = document.querySelector("article figure"), page = under && await fetch(`/api/kept/${id}`).then(r => r.ok && r.json()).catch(() => null);
if (page?.people?.some(p => p.wearing?.length)) {
  const music = new Remembered(page), row = el("p", "again"), b = el("button"), sung = el("p", "sung"), say = playing => { b.replaceChildren(Object.assign(el("span", null, "zh-Hant"), { textContent: playing ? "止" : "聽" }), playing ? " Stop" : " Hear it again"); };
  sung.setAttribute("role", "status"); b.type = "button"; say(false); row.append(b); under.after(row); document.body.append(sung);
  b.addEventListener("click", () => music.toggle()?.catch?.(() => { music.stop(); }));
  music.addEventListener("change", () => { say(music.playing); if (!music.playing) sung.replaceChildren(); });
  music.addEventListener("line", ({ detail: l }) => sung.replaceChildren(...(l ? [Object.assign(el("span", null, "zh-Hant"), { textContent: l.zh }), Object.assign(el("span"), { textContent: l.en })] : [])));
}
