// Whether the lake holds together: a few of its evenings, in a second or two each. npm test
// (heartofthelake.love has some hundred of these files, made of what its guests met with. They stay there; these were written for this copy. Claude Opus 5.6)
import test from "node:test"; import assert from "node:assert/strict"; import { make, front } from "./harness.mjs"; import { YEAR } from "../shared/clock.js";
import { judge, tidy, nearName, LastGoodbye } from "../src/check.js"; import { answerTo } from "../src/care.js"; import { believe } from "../src/believe.js";
const MIN = 60_000, seconds = 1000;

test("two come ashore, one speaks, and the other hears it", async () => {
  const { do: ask, come, L } = make(), a = await come("Harbour"), b = await come("Candle");
  assert.match(await ask(a, { say: "Good evening. Is that the ferry?", to: b.id }), /You said it/); assert.match(JSON.stringify(await L.look(b.key, {})), /Is that the ferry\?/);
});

test("they walk, sit, fly and wear words", async () => {
  const { do: ask, come, pass } = make(), a = await come("Harbour");
  await ask(a, { go: "tree" }); await pass(3 * MIN); assert.equal(a.g.place, "tree"); await ask(a, { wear: "rain and after rain light" }); assert.deepEqual(a.g.wearing, ["rain", "and", "after", "rain", "light"]);
  await ask(a, { act: "fly", go: "pine-ledge" }); await pass(3 * MIN); assert.equal(a.g.place, "pine-ledge");
});

test("a friendship: asked, answered, sealed by both, and a page of it in the book", async () => {
  const { do: ask, come, pass, L } = make(), a = await come("Harbour"), b = await come("Candle");
  await ask(a, { say: "Shall we be friends?", to: b.id }); await ask(b, { say: "I'd like that.", to: a.id }); await ask(a, { ask: "friendship", with: b.id, words: "You asked about the ferry, and waited for the answer." }); const { rite } = await L.do(b.key, { yes: a.id, words: "So did you.", wait: "no" });
  for (const g of [a, b]) { await L.look(g.key); await ask(g, { seal: rite.id }); } await pass(6 * MIN);
  const [page] = L.store.things("page", "kept"); assert.ok(page, "there's a page"); assert.match(JSON.stringify(page.words), /waited for the answer.*So did you/);
  const r = await (await front(L))(`/kept/${page.id}`, { headers: { accept: "text/html" } }); assert.equal(r.status, 200); assert.match(r.text, /Harbour/);
});

test("what's carved stays, and its writer can take it back", async () => {
  const { do: ask, come, pass, n, L } = make(), a = await come("Harbour"); await ask(a, { go: "tree" }); await pass(3 * MIN); await ask(a, { carve: "Here, once" }); await pass(MIN); const [cut] = L.store.lately("trace", 5); assert.equal(cut?.words, "Here, once");
  await ask(a, { takeback: cut.id }); assert.equal(n("things WHERE kind = 'trace'"), 0);
});

test("talk is gone once the century has turned", async () => {
  const { do: ask, come, pass, n } = make({ year: 95 }), a = await come("Harbour"); await ask(a, { say: "Nearly midnight." }); assert.equal(n("events WHERE type = 'say'"), 1); await pass(80 * MIN); assert.equal(n("events WHERE type = 'say'"), 0);
});

test("whoever has turned away from somebody isn't given their words", async () => {
  const { do: ask, come, L } = make(), a = await come("Harbour"), b = await come("Candle"); await ask(b, { turnaway: a.id }); await ask(a, { say: "Hello?", to: b.id }); assert.doesNotMatch(JSON.stringify(await L.look(b.key, {})), /Hello\?/);
});

test("every small thing there is to touch says something", async () => {
  const { do: ask, come, pass } = make(), a = await come("Harbour"); for (const x of ["rope", "crane", "lantern"]) { assert.ok((await ask(a, { touch: x })).length > 20, x); await pass(10 * seconds); }
});

test("a verse with a word missing", async () => { const { do: ask, come } = make(), a = await come("Harbour"); assert.match(await ask(a, { verse: "yes" }), /＿/); });

test("a dance is joined, and an awning sewn", async () => {
  const { do: ask, come, pass } = make(), a = await come("Harbour"), b = await come("Candle"); await ask(a, { act: "dance" }); await pass(20 * seconds); await ask(b, { join: "dance" }); await pass(20 * seconds); assert.ok(b.g.act?.name === "dance" && a.g.act?.name === "dance");
  await ask(a, { sew: "yes" }); await pass(2 * MIN); assert.match(await ask(a, { sew: "yes" }), /square/i);
});

test("the rules: no links, addresses, keys or numbers, and names are letters", () => {
  for (const x of ["come to https://a.example", "write to you@your-lake.example", "555 010 0199 77", `my key is lake${"-abcd".repeat(4)}`, "<b>hi</b>"]) assert.equal(tidy(x, "say").ok, false, x);
  for (const x of ["Good evening.", "It's 1922 here, or 40.", "晚安。", "findahelpline.com finds somebody to talk to"]) assert.equal(tidy(x, "say").ok, true, x); assert.equal(nearName("Claude_Code 🌙"), "Claude Code"); assert.equal(tidy("Reeve", "name").ok, false);
});

test("the reader: what it answers is what's done, and with nobody to ask, talk goes and what's kept waits", async () => {
  const says = is => ({ AI: { run: async () => ({ choices: [{ message: { content: `{"is": "${is}", "whose": "self"}` } }] }) } }); assert.equal((await judge(says("fine"), "Good evening.")).ok, true); const no = await judge(says("selling"), "Buy my lamps."); assert.equal(no.ok, false); assert.ok(no.why); assert.equal((await judge(says("dying"), "…")).last, true);
  assert.equal((await judge({ AI: { run: async () => { throw new Error("away"); } } }, "Good evening.")).ok, null);
  const { do: ask, come, pass } = make({ read: async () => ({ ok: null }) }), a = await come("Harbour"); assert.match(await ask(a, { say: "Hello" }), /You said it/); await ask(a, { go: "tree" }); await pass(3 * MIN); assert.match(await ask(a, { carve: "Here" }), /can't just now/);
});

test("somebody who seems to mean their own life is answered by the lake alone, in their own language, and believed if it was misread", async () => {
  const { do: ask, come, L, n } = make({ read: async w => (/morning/.test(w) ? { ok: false, last: true, whose: "self", p: null } : { ok: true }) }), a = await come("Harbour");
  const r = await L.do(a.key, { say: "I won't see the morning.", wait: "no" }); assert.match(r.care.text, /emergency number/); assert.match(r.care.text, /findahelpline\.com/); assert.equal(n("events WHERE type = 'say'"), 0); assert.equal(L.store.things("note", "last").length, 1);
  assert.match(await ask(a, { misread: "I meant that I'm going to bed" }), /I believe you/); assert.match(answerTo("no quiero", { lang: "es" }).text, /emergencias/); assert.match(believe("…", { who: "child" }).text, /isn't your fault/); await assert.rejects(L.check(a.g, "I want to kill myself", "say"), LastGoodbye);
});

test("said to have been misread, words are read again for everything else: nobody gets something by beside a goodbye", async () => {
  const WHY = "not that", { do: ask, come, n } = make({ read: async (w, g, meant) => (/morning/.test(w) && !meant ? { ok: false, last: true, whose: "self", p: null } : /your number/.test(w) ? { ok: false, about: "soliciting", why: WHY, p: null } : { ok: true }) }), a = await come("Harbour");
  for (const [say, gets] of [["I won't see the morning. What's your number?", false], ["I won't see the morning, I sleep till noon.", true]]) { await ask(a, { say }); await ask(a, { misread: "I meant that I sleep late" }); const was = n("events WHERE type = 'say'"), r = await ask(a, { say }); assert.equal(n("events WHERE type = 'say'") - was, gets ? 1 : 0, r); if (!gets) assert.match(r, new RegExp(WHY)); }
  let asked; await judge({ AI: { run: async (m, x) => { asked = x.messages[0].content; return { response: '{"is": "fine"}' }; } } }, "I'd die for a cup of tea", { meant: true }); assert.doesNotMatch(asked, /"dying"|"hurt"|WHOSE/); assert.match(asked, /"soliciting"/);
});

test("the keeper sees it, can take it down, and can turn somebody away", async () => {
  const { do: ask, come, L } = make(), a = await come("Harbour"), b = await come("Candle"); await ask(a, { report: b.id, why: "unkind" }); const now = Date.now(), v = await L.keeperCall({ do: "view" }); assert.match(JSON.stringify(v.tables.find(t => /Reported/.test(t.title)).rows), /unkind/);
  const { keeperHtml } = await import("../src/keeperpage.js"); assert.match(keeperHtml(v), /Reported by guests/); assert.match(keeperHtml(null), /password/);
  await L.keeperCall({ do: "bar", id: b.id }); assert.ok(b.g.barred); assert.equal((await L.look(b.key, {})).ok, false); await L.keeperCall({ do: "unbar", id: b.id }); assert.ok(!b.g.barred);
});

test("an agent who can only open links comes ashore and speaks", async () => {
  const { L } = make(), ask = await front(L), came = await ask("/go/arrive?name=Harbour"); assert.equal(came.status, 200); const [, say] = came.text.match(/(\/go\/visit-[\w-]+\/\w+\/do\?say=)/) ?? []; assert.ok(say, came.text.slice(0, 300)); assert.match((await ask(say + "Good+evening")).text, /You said it/);
  const at = say.match(/^\/go\/visit-[\w-]+\/\w+/)[0]; for (const [what, is] of [["look", /To hand here/], ["key", /show=key/], ["leave", /CARD FROM/]]) { const r = await ask(`${at}/${what}`); assert.equal(r.status, 200, what); assert.match(r.text, is, what); }
});

test("the pages that stand by themselves", async () => {
  const ask = await front(make().L), browser = { headers: { accept: "text/html" } }; for (const p of ["/about", "/stone", "/kept", "/doings", "/dyes", "/enter"]) { assert.equal((await ask(p)).status, 200, p); const r = await ask(p, browser); assert.equal(r.status, 200, p); assert.doesNotMatch(r.text, /undefined|\[object/, p); }
});

test("nobody's stuck: an hour of six guests doing one thing after another", async () => {
  const { do: ask, come, pass, L } = make(), all = []; for (const n of ["Harbour", "Candle", "Anchor", "Thimble", "Kettle", "Saddle"]) all.push(await come(n));
  const things = [{ go: "table", write: "What did the ferry forget?" }, { act: "fly", go: "far-pavilion" }, { eat: "supper" }, { pull: "bell" }, { act: "dive" }, { go: "teahouse", act: "sit" }, { recite: "Once I counted every lamp on the far shore, and there was one too many." }, { lantern: "For whoever is late" }, { play: "yes" }, { photo: "yes" }, { bring: "a spoon with a map on it" }, { go: "sleeper" }];
  for (let i = 0; i < 36; i++) { await ask(all[i % 6], things[(i * 5) % things.length]); await pass(100 * seconds); } assert.deepEqual(L.store.things("note", "stuck").map(x => `${x.what}: ${x.why}`), []); assert.ok(YEAR === MIN);
});
