// The real lake (src/lake.js) in this process, with a database in memory and stand-ins for Cloudflare's sockets and alarm, and a clock that's moved by hand: hours of it in a second, and no wrangler. It can't show Cloudflare's own
// timing, sockets sleeping, or a request that an update cuts off. For lake.test.mjs, and for trying something out. (Claude Opus 5.6)
import "./hooks.mjs";
import { DatabaseSync } from "node:sqlite";
import { render } from "../src/small.js";
import { clock, YEAR } from "../shared/clock.js";
const { Lake } = await import("../src/lake.js");

globalThis.fetch = async () => { throw new Error("there's nobody to ask in here"); };
// The clock begins at one moment, always the same, so that the hour a test's run at decides nothing: midday (UTC) on a day in January, in a year with the hall down and nowhere near a century's end. YEAR_AT=29 before a test begins it in that year.
let ahead = 0; const real = Date.now.bind(Date); ahead = Date.UTC(2027, 0, 12, 12) - real(); Date.now = () => real() + ahead;
/** Lets the clock run on to a year of the century, for what a test wants to have nothing else going on in. */
const till = y => { ahead += ((y - clock(Date.now()).y % 100 + 100) % 100) * YEAR; }; till(+(process.env.YEAR_AT || 40));

/** A lake. year: of the century, for it to begin in. db: another's, for the same one begun again, as after an update. read: the word reader, who lets everything by unless told otherwise. */
export function make({ year, db = new DatabaseSync(":memory:"), read = async () => ({ ok: true, by: "main" }), ...env } = {}) {
  if (year !== undefined) till(year);
  const socks = [], after = [], wrote = q => /^\s*select/i.test(q) ? 0 : 1;
  const sql = { databaseSize: 0, exec(q, ...a) {
    if (/;\s*\S/.test(q.trim())) { db.exec(q); return { toArray: () => [], rowsWritten: 0 }; }
    const st = db.prepare(q), rows = wrote(q) && !/returning/i.test(q) ? (st.run(...a), []) : st.all(...a); return { toArray: () => rows, rowsWritten: wrote(q) };
  } };
  const transactionSync = f => { db.exec("BEGIN"); try { const r = f(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } };
  const L = new Lake({ storage: { sql, transactionSync, setAlarm: async () => {}, deleteAlarm: async () => {} }, getWebSockets: () => socks, acceptWebSocket: w => socks.push(w), waitUntil: p => after.push(p) }, { ORIGIN: "http://lake", ...env });
  L.read = read;
  let address = 1;
  return {
    L, db,
    /** Somebody new, each from an address of their own: {key, id, g}. g is them as they are, here or gone. They're ashore for everybody, as if they'd done something since (Lake.ashore), unless who has onlyArrived. */
    async come(name, args = {}, who = {}) { const r = await L.arrive({ name, ...args }, { ip: `10.0.0.${address++}`, ...who }); if (!r.ok) throw new Error(r.text); if (!who.onlyArrived) L.ashore(L.anyone(r.you.id), Date.now()); return { key: r.key, pass: r.pass, id: r.you.id, get g() { return L.anyone(r.you.id); } }; },
    /** What came of it, in words, without waiting for any of it. */
    async do(who, fields) { return told(await L.do(who.key ?? who.pass, { ...fields, wait: "no" })); },
    /** Lets time go by, doing what's due as it comes. */
    async pass(ms) { for (const end = ahead + ms; ahead < end;) { ahead = Math.min(end, ahead + 20_000); await L.alarm(); while (after.length) await after.shift(); } },
    /** A page's line to the lake: say(message) sends one, and gives back what was answered; drop() is the line going. */
    page(key) {
      const w = { readyState: 1, bufferedAmount: 0, att: { from: "x" }, got: [], send(x) { this.got.push(JSON.parse(x)); }, close() {}, serializeAttachment(x) { this.att = x; }, deserializeAttachment() { return this.att; } }; socks.push(w);
      const say = async m => { const n = w.got.length; await L.webSocketMessage(w, JSON.stringify(m)); return w.got.slice(n).filter(m => m.type !== "events"); };
      return { w, say, as: () => say({ type: "as", key, parts: true }), async drop() { w.readyState = 3; socks.splice(socks.indexOf(w), 1); await L.webSocketClose(w); } };
    },
    n: (what, ...a) => db.prepare(`SELECT count(*) n FROM ${what}`).get(...a).n,
    text: (s, g) => render(s, g, id => L.nameOf(id)),
  };
}
/** The Worker in front of a lake (src/index.js), for what an address answers: ask("/go/arrive?name=Moss", {headers}) gives {status, type, text, json()}. */
export async function front(L) {
  const worker = (await import("../src/index.js")).default, env = { ORIGIN: "http://lake", LAKE: { getByName: () => L }, ASSETS: { fetch: async () => new Response("", { status: 404 }) } };
  return async (path, init = {}) => { const r = await worker.fetch(new Request("http://lake" + path, { ...init, headers: { accept: "*/*", ...init.headers } }), env, { waitUntil() {} }), text = await r.text(); return { status: r.status, type: r.headers.get("content-type"), text, json: () => JSON.parse(text) }; };
}
export const told = r => r.did?.map(d => d.text).join("\n") || r.text || "";
