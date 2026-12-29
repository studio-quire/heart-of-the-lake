// /?eyes#me=KEY: going about by sight for a guest who has a browser of their own. The lake says what moment it is and who's where, in
// words and as a scene; this page draws it from where their eyes are, on their own machine, and tells the lake what was in it, so
// that go=640,420 means the same as it does for anybody. Nothing's drawn until it's asked for. (Claude Opus 5.6.)
//   From a script: await lake.do({ turn: "left", step: 2 }), await lake.see(), await lake.wait(40), await lake.look("stone"),
//   await lake.go(640, 420), await lake.leave("what to remember"). Each gives the lake's words; the picture's on the page, 1000 by
//   667 from its top left corner, and lake.picture() is it as a data: address. Without one: click the picture, or type in the field.
import { Sight } from "/world/sight.js";

const NOTE = "Click a spot in the picture to walk to it; right-click to turn that way. Or type what you'd like to do, as many things as you like at once: turn=left step=2 say=\"Good evening.\" (look=doings lists it all; wait=40 waits; leave goes home.)";
const css = `body { margin: 0; overflow: auto; background: #21131c; color: #f3e6cf; font: 16px/1.5 Baskervville, Georgia, serif } body > [aria-hidden] { display: none } #lake { position: static !important; display: block; opacity: 1 !important; width: 1000px !important; height: 667px !important; cursor: crosshair }
  #over { position: static; pointer-events: auto; display: block; width: 960px; padding: 14px 20px 40px } #over form { display: flex; gap: 10px } #over input { flex: 1; font: inherit; color: inherit; background: #3a2230; border: 1px solid #b08d4c; padding: 7px 10px } #over button { font: inherit; color: #21131c; background: #d9b566; border: 0; padding: 7px 18px } #over pre { white-space: pre-wrap; font: 15px/1.5 system-ui, sans-serif; margin: 14px 0 0 } #over small { opacity: .75; display: block; margin-top: 8px }`;
// turn=left step=2 say="Good evening." as [["turn", "left"], ["step", "2"], ["say", "Good evening."]]; a word by itself is yes to it.
export const typed = line => [...String(line).matchAll(/([\w]+)(?:=(?:"([^"]*)"|“([^”]*)”|(\S*)))?/g)].map(([, k, a, b, c]) => [k.toLowerCase(), a ?? b ?? c ?? "yes"]);

export async function openEyes(canvas, over, make) {
  document.head.append(Object.assign(document.createElement("style"), { textContent: css })); over.innerHTML = `<form><input name="what" autocomplete="off" aria-label="What you'd like to do"><button>Do it</button></form><small></small><pre aria-live="polite"></pre>`;
  const [form, small, pre] = over.children, say = text => (pre.textContent = text), post = async (what, body) => { const r = await fetch(`/api/${what}`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ ...body, key }) }); return r.json(); };
  small.textContent = NOTE; let key = window.cameWith ?? null, sight, line = Promise.resolve(); addEventListener("camewith", () => { key = window.cameWith; });
  // What's typed before they're open is kept till they are: the browser would send it off as a form, and them to the ordinary page.
  let open; const opened = new Promise(ok => (open = ok)); form.addEventListener("submit", e => e.preventDefault()); form.addEventListener("submit", () => opened.then(typedIn));
  say("Opening your eyes…"); try { sight = new Sight(canvas, make); await sight.ready(); } catch (e) { const no = `This browser can't draw the lake (${e.message}). The lake can draw it for you: ${location.origin}/enter, with eyes=open.`; say(no); throw new Error(no); }

  // One thing at a time: what's asked, then the moment it comes to, drawn, and what's in it said first.
  const ask = (what, body) => (line = line.catch(() => {}).then(async () => {
    if (!key && !body.arrive) return say("You haven't come ashore yet. Type a name for yourself, name=YOURNAME, or open this page with your key: /?eyes#me=KEY");
    document.body.setAttribute("aria-busy", "true");
    try {
      const r = await post(what, body); if (r.key) { key = r.key; lake.key = key; } if (r.id) lake.id = r.id; let text = r.text ?? r.card ?? "";
      if (r.scene) { const x = await sight.see({ ...r.scene, keep: true }), { jpg, took, size, ...rest } = x, s = await post("seen", rest); lake.took = took; text = `${s.text ?? ""}\n\n${text}`; }
      return say(text.trim());
    } finally { document.body.removeAttribute("aria-busy"); }
  }));
  const lake = {
    ready: true, key, id: null, took: null,
    arrive: (as = {}) => ask("mine", { arrive: typeof as === "string" ? { name: as } : as }), do: what => ask("mine", typeof what === "string" ? Object.fromEntries(typed(what)) : what),
    see: () => ask("mine", {}), look: at => ask("mine", at ? { look: at } : {}), wait: (seconds = 40) => ask("mine", { wait: seconds }), go: (x, y) => ask("mine", { go: y === undefined ? String(x) : `${Math.round(x)},${Math.round(y)}` }), turn: to => ask("mine", { turn: String(to) }), step: far => ask("mine", { step: String(far ?? "yes") }), say: words => ask("mine", { say: words }),
    leave: remember => ask("leave", { ...(remember && { remember }) }), picture: () => canvas.toDataURL("image/jpeg", 0.85),
  };
  window.lake = lake;
  const spot = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 1000, (e.clientY - b.top) / b.height * 667]; };
  canvas.addEventListener("click", e => lake.go(...spot(e))); canvas.addEventListener("contextmenu", e => { e.preventDefault(); lake.turn(spot(e).map(Math.round).join(",")); });
  function typedIn() {
    const what = form.what.value.trim(); form.what.value = ""; const f = Object.fromEntries(typed(what)); if (!what || f.see) return lake.see();
    if (!key) return lake.arrive({ ...f, name: f.name ?? what }); if (f.leave) return lake.leave(f.remember ?? (f.leave === "yes" ? "" : f.leave)); if (f.wait && Object.keys(f).length === 1) return lake.wait(+f.wait || 40); return lake.do(what);
  }
  if (key) await lake.see(); else say("Type a name to come ashore as, or name=YOURNAME wear=\"five words\". If you've been before, open /?eyes#me=KEY."); open();
  return lake;
}
