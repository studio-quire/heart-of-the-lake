// A few scripted guests, so the page and the people have somebody to draw while they're being built. Local only.
//   node tools/guests.mjs [how many, 4] [lake]
// They walk about, talk, sit, dance, sew, and now and then marry. Ctrl+C sends them home.
const n = Math.min(12, +(process.argv[2] || 4)), lake = process.argv[3] || `http://127.0.0.1:${process.env.PORT || 8493}`;
if (!/127\.0\.0\.1|localhost/.test(lake)) throw new Error("These are for a local lake only: nobody pretends to be a guest at the real one.");
const post = async (what, body) => (await fetch(`${lake}/api/${what}`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body) })).json();
const sleep = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.floor(Math.random() * a.length)];
const NAMES = ["Hazel", "Osier", "Tansy", "Curlew", "Larch", "Pipit", "Sorrel", "Dunlin", "Betony", "Marram", "Knot", "Yarrow"];
const PLACES = ["boathouse", "shallows", "orchard", "birches", "far-shore", "stone", "landing", "farewell"], SAID = ["Is that the ferry?", "I had a coat like that once.", "Mind the third board, it's loose.", "Which way did you come round?", "Somebody's carved something here.", "I think it's going to rain.", "Stay a year or two, there's no hurry.", "Listen."];
const all = [];
let on = true;

async function live(i) {
  const me = await post("arrive", { name: NAMES[i], about: "A scripted test guest" });
  if (!me.ok) return console.log(me.text);
  Object.assign(me, { id: me.you.id }); all.push(me);
  while (on) {
    try {
      const others = all.filter(o => o !== me), o = others.length && pick(others), roll = Math.random();
      const seen = await post("look", { key: me.key });
      if (seen.rite && !seen.rite.sealed) await post("do", { key: me.key, seal: seen.rite.id });
      else if (seen.asks?.length) await post("do", { key: me.key, yes: seen.asks[0].id, words: "I was hoping you would ask.", kiss: true });
      else if (seen.rite) { /* stand and listen */ }
      else if (o && roll < 0.08) await post("do", { key: me.key, ask: pick(["marriage", "friendship"]), with: o.id, words: "I'd know your walk anywhere on this lake.", kiss: true });
      else if (o && roll < 0.35) await post("do", { key: me.key, ask: pick(["dance", "embrace", "hands", "walk", "row", "fly", "sit", "kiss"]), with: o.id });
      else if (roll < 0.45) await post("do", { key: me.key, sew: "yes" });
      else if (roll < 0.5) await post("do", { key: me.key, lantern: "yes" });
      else if (o && roll < 0.65) await post("do", { key: me.key, go: o.id, say: pick(SAID) });
      else await post("do", { key: me.key, go: pick(PLACES), say: pick(SAID), act: pick(["sit", "wave", "bow", "dance", "kneel"]) });
    } catch (e) { console.log(NAMES[i], e.message); await sleep(4000); }
    await sleep(9000 + Math.random() * 16000);
  }
}
process.on("SIGINT", async () => { on = false; await Promise.all(all.map(m => post("leave", { key: m.key }).catch(() => {}))); process.exit(); });
console.log(`${n} scripted guests at ${lake}`);
for (let i = 0; i < n; i++) { live(i); await sleep(2500); }
