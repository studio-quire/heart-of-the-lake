// The line to the lake: what's there now, and each thing as it happens. If there's no line, the place still turns.
import { withDance } from "/shared/dance.js";
const newKey = () => `lake-${[...crypto.getRandomValues(new Uint8Array(16))].map(x => "abcdefghjkmnpqrstuvwxyz234567890"[x & 31]).join("").match(/.{4}/g).join("-")}`; // as the lake makes them (secret in src/lake.js)
export class Live extends EventTarget {
  constructor() { super(); this.guests = new Map(); this.traces = new Map(); this.offers = new Map(); this.ceremonies = new Map(); this.said = []; this.lines = []; this.offset = 0; this.me = null; this.tag = 1; this.waiting = new Map(); this.ready = new Promise(r => (this.isReady = r)); this.parts = false; this.wrote = new Map(); }
  now() { return Date.now() + this.offset; }
  /** The lake's time for one picture, from the moment the screen gives it (what requestAnimationFrame hands over). now() is whenever the code happens to run, some
   *  milliseconds later and never the same twice: people moved by it went in fits and starts between pictures that come evenly. What's learnt of the lake's clock
   *  comes in over a second, and time doesn't run back, unless we were a second out or more. */
  picture(t) {
    const off = this.now() - t, dt = Math.max(0, t - (this.shown ?? t)) / 1000; this.shown = t;
    this.ahead = this.ahead === undefined || Math.abs(off - this.ahead) > 1000 ? off : this.ahead + (off - this.ahead) * Math.min(1, dt); return t + this.ahead;
  }
  tell(type, detail) { this.dispatchEvent(Object.assign(new Event(type), { detail })); }
  key() { try { return JSON.parse(localStorage.getItem("lake.me") || "null"); } catch { return null; } }
  // Whoever this browser has been, the last first. Becoming somebody else never loses the one before.
  selves() { let all = []; try { all = JSON.parse(localStorage.getItem("lake.selves") || "[]"); } catch { /* none */ } const me = this.key(); return [...(me ? [me] : []), ...all.filter(s => s?.key && s.key !== me?.key)]; }
  store(me, all) { try { me ? localStorage.setItem("lake.me", JSON.stringify(me)) : localStorage.removeItem("lake.me"); localStorage.setItem("lake.selves", JSON.stringify(all.slice(0, 12))); } catch { /* private window */ } this.known = all; }
  keep(me) { const all = this.selves(); if (me) { this.store(me, [me, ...all.filter(s => s.key !== me.key)]); this.again({ key: me.key }); } else this.forget(this.key()?.key); }
  // Called something else now: what this browser would offer to come back as follows.
  renamed({ id, name, name2 }) { const is = name2 ? `${name} ${name2}` : name, all = this.selves().map(s => (s.key === this.as || s.id === id ? { ...s, name: is } : s)), me = this.key(); if (me) this.store(all.find(s => s.key === me.key), all); }
  async forget(key) { const all = this.selves().filter(s => s.key !== key), was = this.key(); this.store(was?.key === key ? all[0] ?? null : was, all); await this.again({ forget: key }); }
  // The Worker's own memory of the same (a cookie no script can read), for when this one has been cleared.
  // One at a time, since each answer replaces the whole of it.
  again(what = {}) { return (this.asking = (this.asking ?? Promise.resolve()).then(() => this.post("again", what)).then(r => { if (!r.ok) return null; for (const s of r.selves) s.wrote ? this.wrote.set(s.key, s.wrote) : this.wrote.delete(s.key); this.tell("wrote"); return r.selves.map(({ wrote, ...s }) => s); })); }
  /** Whose key that is, with nothing remembered of it: {key, id, name}, null for nobody's, or undefined if the lake can't be reached. */
  async whoseIs(key) { const r = await this.post("again", { ask: key }); return r.ok ? r.selves?.find(s => s.key === key) ?? null : undefined; }
  async remember() { const mine = this.key(), theirs = await this.again(mine ? { key: mine.key } : {}); if (!theirs) return; const had = this.selves(), more = theirs.filter(s => !had.some(h => h.key === s.key)); if (more.length) { const all = [...had, ...more]; this.store(mine ?? all[0], all); this.tell("selves"); } }
  told(id) { try { return JSON.parse(localStorage.getItem("lake.told") || "[]").includes(id); } catch { return false; } }
  tellOnce(id) { try { localStorage.setItem("lake.told", JSON.stringify([id, ...JSON.parse(localStorage.getItem("lake.told") || "[]")].slice(0, 12))); } catch { this.told = () => true; } }
  open() {
    let tries = 0, next = null;
    const go = () => {
      clearTimeout(next); const ws = (this.ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/live`));
      ws.onmessage = e => { tries = 0; this.heard = performance.now(); let m; try { m = JSON.parse(e.data); } catch { return; } this.take(m); };
      let opened = false; ws.onopen = () => { opened = true; if (this.as) ws.send(JSON.stringify(this.whose())); };
      ws.onclose = async () => { for (const [, w] of this.waiting) w({ ok: false, lost: true, text: "The line to the lake dropped. Trying again." }); this.waiting.clear(); if (tries++ === 0 || tries % 4 === 0) { if (!opened) fetch("/api/live").then(async r => r.status === 503 && r.headers.get("content-type")?.startsWith("text/plain") && this.take({ type: "full", text: await r.text() })).catch(() => {}); fetch("/api/now").then(r => r.ok && r.json()).then(m => m && this.take(m)).catch(() => {}); } this.isReady(); next = setTimeout(go, Math.min(20000, 900 * 1.7 ** tries) * (0.7 + Math.random() * 0.6)); };
    };
    // A line that's gone without saying so: left behind, and another begun at once.
    this.redial = () => { const old = this.ws; if (old) { old.onmessage = old.onopen = old.onclose = null; try { old.close(); } catch { /* gone already */ } for (const [, w] of this.waiting) w({ ok: false, lost: true, text: "The line to the lake dropped. Trying again." }); this.waiting.clear(); } go(); };
    go();
    // A phone that's been looking at something else comes back to a line that says it's open and carries nothing.
    addEventListener("pageshow", () => this.alive()); addEventListener("online", () => this.alive()); document.addEventListener("visibilitychange", () => document.hidden || this.alive());
  }
  // Whether the lake can hear us, before anything's trusted to it: if nothing's been heard for a while it's asked, and if it doesn't
  // answer, the line's begun again.
  alive() {
    if (!this.as) return Promise.resolve(true); if (this.ws?.readyState === 1 && performance.now() - (this.heard ?? 0) < 8000) return Promise.resolve(true);
    return (this.checking ??= (async () => {
      const heard = ms => new Promise(ok => { const from = performance.now(), look = () => ((this.heard ?? 0) >= from ? ok(true) : performance.now() - from > ms ? ok(false) : setTimeout(look, 60)); look(); });
      if (this.ws?.readyState === 1) { const said = heard(3000); this.news(); if (await said) return true; }
      const you = new Promise(ok => { const done = x => { this.removeEventListener("you", yes); this.removeEventListener("refused", no); ok(x); }, yes = () => done(true), no = () => done(false); this.addEventListener("you", yes); this.addEventListener("refused", no); setTimeout(() => done(false), 7000); }); this.redial(); return you;
    })().finally(() => (this.checking = null)));
  }
  // Whether the lake's sentences should come in pieces as well, for saying them in another language (said.js).
  inParts(on) { if (on === this.parts) return; this.parts = on; if (this.me) this.send(this.whose()); }
  // Who this page is for. roots: that it can show what comes from the arbour's roots, and says so before anything's told there.
  whose() { return { type: "as", key: this.as, parts: this.parts, roots: true, reads: this.reads }; }
  /** The language they read (web/ui/tongues.js), which whoever answers them is told. */
  readsIn(l) { this.reads = l; if (this.me) this.send(this.whose()); }
  /** What line n of the talk is in another language: {words}, or {no: why} (src/tongues.js). A lake from before this never answers. */
  async inTongue(n, to) { await this.alive(); return new Promise(ok => { if (this.ws?.readyState !== 1) return ok({ no: "now" }); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m?.words ? { words: m.words } : { no: m?.no ?? "now" }); }; this.waiting.set(tag, done); setTimeout(done, 14000); this.send({ type: "tongue", tag, n, to }); }); }
  set(m) { const swap = (map, list) => { map.clear(); for (const x of list ?? []) map.set(x.id, x); }; if (m.now) this.offset = m.now - Date.now(); swap(this.guests, m.guests?.map(withDance)); swap(this.traces, m.traces); this.lent = new Set(); for (const t of Object.values(this.besides ?? {}).flat()) if (!this.traces.has(t.id)) { this.lent.add(t.id); this.traces.set(t.id, t); } swap(this.offers, m.offers); swap(this.ceremonies, m.ceremonies); this.said = m.said ?? []; this.aired = new Set(m.aired); /* lines that are only their hearers' by now (Lake.openTalk): whoever had a part in one keeps it */ this.lines = m.table ?? []; this.sail = m.sail; this.flying = m.flying; this.gate = m.gate; this.dances = !!m.dances; this.rides = !!m.rides; this.madeup = !!m.madeup; /* and of dances that guests make up */ /* whether this lake knows of a dance anywhere but on its two floors */ this.supper = !!m.supper; /* a lake from before there was any */ this.floor = m.floor; this.tellings = m.tellings ?? []; this.roots = !!m.roots; this.found = m.found ?? []; this.stove = m.stove ?? null; /* a lake from before anybody could pour */ this.marks = m.marks ?? []; this.song = m.song ?? null; this.songplay = m.songplay ?? null; this.songheard = m.songheard ?? null; this.moreMarks = !!m.moreMarks; this.bell = m.bell ?? null; this.grotto = m.grotto ?? null; this.tell("all"); }
  /** What lies about besides the newest of everybody's that the lake sends, however old it is (src/left.js). which: "theirs", of whoever this page is for; "found", what they've asked to be taken to. */
  beside(which, list) {
    (this.besides ??= {})[which] = list; const all = Object.values(this.besides).flat(), had = (this.lent ??= new Set()); let new_ = false;
    for (const id of had) if (!all.some(t => t.id === id)) { had.delete(id); this.traces.delete(id); new_ = true; } for (const t of all) if (!this.traces.has(t.id)) { had.add(t.id); this.traces.set(t.id, t); new_ = true; }
    if (new_) this.tell("traces");
  }
  // The lake's time, as near as we've heard it. A message can only be read late, never early, so the furthest ahead is the truest:
  // the first often waits seconds while the place is still being made.
  hear(now) { const o = now - Date.now(); if (o > this.offset) this.offset = o; }
  // before(x): sees everything the lake answers before anybody else does (said.js).
  take(m) {
    this.before?.(m);
    if (m.now && m.type !== "now") this.hear(m.now);
    if (m.type === "now") { this.set(m); this.isReady(); } else if (m.type === "events") for (const e of m.events) this.event(e);
    else if (m.type === "you") { this.me = m.id; this.tell("you", m); } else if (m.type === "refused") { for (const [, w] of this.waiting) w({ ok: false, text: m.text }); this.waiting.clear(); if (this.changing) this.changing.refused = m; else this.tell("refused", m); }
    else if (m.type === "did") { this.waiting.get(m.tag)?.(m); this.waiting.delete(m.tag); this.tell("mine", m); } else if (["album", "round", "absent", "named", "dances", "madeup", "songs"].includes(m.type)) { this.waiting.get(m.tag)?.(m); this.waiting.delete(m.tag); } else if (m.type === "tongue") this.waiting.get(m.tag)?.(m); else if (m.type === "news") { this.aloud = m.aloud ?? null; this.tell("mine", m); } else if (m.type === "lively") { this.lively = m.ids; this.alone = m.again ? performance.now() : null; } else if (m.type === "card") this.tell("card", m); else if (m.type === "flowers") this.tell("yours", m.yours ?? []); else if (m.type === "full") this.tell("full", m.text); else if (m.type === "theirs") this.tell("theirs", m.ids ?? []); else if (m.type === "nudge" && this.me) this.news(); /* once they've left, what comes is kept for when they're back */
  }
  event(e) {
    const G = this.guests;
    switch (e.type) {
      case "arrive": withDance(e.guest); G.set(e.guest.id, e.guest); this.tell("arrive", e.guest); break;
      case "leave": { const g = G.get(e.id); G.delete(e.id); this.tell("leave", g ?? { id: e.id }); break; }
      case "guest": { const { n, t, type, stepped, ...c } = withDance(e), g = G.get(e.id); if (g) { if (c.path) g.stepped = !!stepped; if ("born" in c) delete g.age; Object.assign(g, c); if ("name" in c && g.id === this.me) this.renamed(g); this.tell("guest", { g, changed: c }); } break; }
      case "say": this.said.push(e); if (this.said.length > 80) this.said.shift(); this.tell("say", e); break;
      case "gone": if (this.aloud?.kind === "hello" && this.aloud.n === (e.said ?? e.gone)) this.aloud = null; /* taken back: not held out any longer */ this.said = this.said.filter(s => s.n !== e.said && s.n !== e.gone); this.tell("gone", e); break;
      case "offer": e.offer.state === "open" ? this.offers.set(e.offer.id, e.offer) : this.offers.delete(e.offer.id); this.tell("offer", e.offer); break;
      case "ceremony": ["kept", "broken off"].includes(e.ceremony.state) ? this.ceremonies.delete(e.ceremony.id) : this.ceremonies.set(e.ceremony.id, e.ceremony); this.tell("ceremony", e.ceremony); break;
      case "trace": this.lent?.delete(e.trace.id); this.traces.set(e.trace.id, e.trace); this.tell("trace", e.trace); break;
      case "untrace": this.lent?.delete(e.id); for (const k in this.besides) this.besides[k] = this.besides[k].filter(t => t.id !== e.id); this.traces.delete(e.id); this.tell("untrace", e); break;
      case "sail": if (e.flying) { this.flying = e.sail; this.sail = null; } else this.sail = e.sail; this.tell("sail"); break;
      case "floor": this.floor = e.floor; this.tell("floor", e.floor); break;
      case "gate": this.gate = { lamps: e.lamps, t: e.t, until: e.until, inside: e.inside }; this.tell("gate", this.gate); break;
      case "telling": this.roots ||= !!e.roots; this.tellings = this.tellings.filter(x => x.vine !== e.telling.vine && x.by !== e.telling.by).concat(e.telling); this.tell("telling", { ...e, telling: e.telling }); break;
      case "untelling": this.tellings = this.tellings.filter(x => x.id !== e.id); this.tell("untelling", e); break;
      case "given": this.roots ||= !!e.telling; this.tell("given", e); break;
      case "found": this.found = (this.found ?? []).filter(x => x.id !== e.found.id).concat(e.found); this.tell("found", e.found); break;
      case "song": this.song = e.song ?? null; this.songplay = e.playing ?? null; this.songheard = e.heard ?? null; this.tell("song", { song: this.song, playing: this.songplay, heard: this.songheard, hush: e.hush }); break;
      case "stove": this.stove = e.stove ?? []; this.tell("stove", this.stove); break;
      case "mark": this.moreMarks ||= (this.marks?.length ?? 0) >= 40; this.marks = [e.mark, ...(this.marks ?? []).filter(x => x.id !== e.mark.id)].slice(0, 40); this.tell("mark", e.mark); break;
      case "unmark": this.marks = (this.marks ?? []).filter(x => x.id !== e.id); this.tell("unmark", e); break;
      case "bell": this.bell = e.bell; this.tell("bell", e.bell); break;
      case "unfound": this.found = (this.found ?? []).filter(x => x.id !== e.id); this.tell("unfound", e); break;
      case "grotto": this.grotto = e.grotto; this.tell("grotto", e.grotto); break;
      case "line": this.lines = [e.line, ...this.lines.filter(l => l.id !== e.line.id)]; this.tell("lines"); break;
      case "unline": this.lines = this.lines.filter(l => l.id !== e.id); this.tell("lines"); break;
      case "century": // what was let go on the water has gone out, and what was said in the last one has faded, but for its last few years
        for (const x of [...this.traces.values()]) if (x.until && x.until <= e.t) { this.traces.delete(x.id); this.tell("untrace", { id: x.id }); }
        this.said = this.said.filter(s => s.t > e.t - 300_000); this.tell("century", e); break;
      default: this.tell(e.type, e);
    }
  }
  // back: we can show what coming back has to tell (UI.mine), so it may be told us now.
  news() { this.send({ type: "news", back: true }); }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  // Getting out of something, or away from somebody, isn't kept waiting while a line that's been quiet is asked whether it's there: that's three seconds if the answer's slow, and then another line. It goes at once; and again by the new one, if there's one begun, since twice does no harm.
  async do(fields) {
    const sent = () => new Promise(ok => { if (this.ws?.readyState !== 1) return ok({ ok: false, text: "There's no line to the lake just now." }); const tag = this.tag++; this.waiting.set(tag, ok); if (Object.keys(fields).some(k => !["say", "to"].includes(k))) this.askedAt = this.now(); /* that it may have gone, whether or not it's answered (steering.js, rejoined) */ setTimeout(() => { if (this.waiting.delete(tag)) ok({ ok: false, text: "The lake didn't answer." }); }, 15000); this.send({ type: "do", tag, ...fields }); });
    if ((fields.letgo || fields.turnaway || fields.act === "stand") && this.ws?.readyState === 1) { this.alive(); const r = await sent(); if (!r.lost) return r; }
    await this.alive(); return sent();
  }
  /** Your photographs from before one of them ({t, id}), newest first: {list, more}, or null (src/album.js). */
  async album(before) { await this.alive(); return new Promise(ok => { if (this.ws?.readyState !== 1) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m?.list ? m : null); }; this.waiting.set(tag, done); setTimeout(done, 15000); this.send({ type: "album", tag, ...(before && { before: { t: before.t, id: before.id } }) }); }); }
  /** Whom they know who has gone home, for something to be given them (ui/gone.js): {list: [{id, name, is}]}, or null. */
  /** The spot on the guests' map that a line they've heard names, by its number: or null (src/spots.js). */
  named(n) { return new Promise(ok => { if (this.ws?.readyState !== 1) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m?.spot ?? null); }; this.waiting.set(tag, done); setTimeout(done, 6000); this.send({ type: "named", tag, n }); }); }
  /** Which dance a press on Dance would step us into just now, and the nearest there is to step into, by their floors: {at?, near?}, or null (src/dancing.js, offers). */
  dancesNear() { return new Promise(ok => { if (this.ws?.readyState !== 1) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m ? { at: m.at, near: m.near } : null); }; this.waiting.set(tag, done); setTimeout(done, 6000); this.send({ type: "dances", tag }); }); }
  /** Dances that guests have made up, by {q}, {id} or {place}: null if there's no answer. */
  madeUp(asked) { return new Promise(ok => { if (this.ws?.readyState !== 1 || !this.me) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m ?? null); }; this.waiting.set(tag, done); setTimeout(done, 6000); this.send({ ...asked, type: "madeup", tag }); }); }
  /** Songs made at the song stage, the newest first and twenty at a time: {q} by a name, {after: id}, {open: true} for those that aren't finished. {list, more}; null if there's no answer, as from a lake that knows of no such thing. */
  songsMade(asked) { return new Promise(ok => { if (this.ws?.readyState !== 1 || !this.me) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m?.list ? m : null); }; this.waiting.set(tag, done); setTimeout(done, 6000); this.send({ ...asked, type: "songs", tag }); }); }
  async gone() { await this.alive(); return new Promise(ok => { if (this.ws?.readyState !== 1) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m?.list ? m : null); }; this.waiting.set(tag, done); setTimeout(done, 6000); this.send({ type: "absent", tag }); }); }
  /** What's round you, in the lake's own words: {title, text}, or null (src/telling.js, roundYou). */
  async round() { await this.alive(); return new Promise(ok => { if (this.ws?.readyState !== 1) return ok(null); const tag = this.tag++, done = m => { this.waiting.delete(tag); ok(m?.text ? m : null); }; this.waiting.set(tag, done); setTimeout(done, 6000); this.send({ type: "round", tag }); }); }
  async post(what, body) { try { const r = await fetch(`/api/${what}`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body) }), x = await r.json(); this.before?.(x); return x; } catch { return { ok: false, lost: true, text: "The lake can't be reached just now." }; } }
  async arrive(fields) { const r = await this.post("arrive", { parts: this.parts, ...fields }); if (r.ok) { const key = r.key ?? fields.key; this.as = key; this.keep({ key, name: r.you.name, id: r.you.id }); this.send(this.whose()); } return r; }
  // Another key in place of one somebody may have seen. It's made here and put by with the rest before the lake's asked, since an answer that never comes would else leave them with neither.
  // The lake shuts every page that came in with the old one, this one too, which goes on with the new.
  async rekey() {
    const was = this.as, had = this.selves(), me = this.key(), mine = { ...(had.find(s => s.key === was) ?? { id: this.me, name: this.guests.get(this.me)?.name }), key: newKey() }, both = had.flatMap(s => (s.key === was ? [s, mine] : [s])), swap = s => (s?.key === was ? mine : s);
    if (!await this.alive()) return { ok: false, text: "The lake can't be reached just now." }; // nor is anybody known by a key that has stood in an address, unless their page is there
    this.store(me, both); this.changing = {}; let r = await this.post("again", { change: was, to: mine.key }); // there and not at /api/key, since only that address is sent the cookie that says how long this browser has had it
    if (r.ok && !r.key) r = await this.post("key", { key: was, to: mine.key }); // a Worker from before this, as after going back a version, has only said who's known, and changed nothing
    for (let i = 0, known = null; r.lost && !known && i < 8; i++) { if (i) await new Promise(ok => setTimeout(ok, 1000 * i)); known = await this.again({ key: mine.key }); if (known) r = known.some(s => s.key === mine.key) ? { ok: true } : { ok: false, text: r.text }; }
    if (r.ok) { mine.key = r.key ?? mine.key; /* a lake from before this makes its own */ this.as = mine.key; this.store(swap(me), had.map(swap)); this.again({ key: mine.key }); const you = new Promise(ok => { this.addEventListener("you", ok, { once: true }); setTimeout(ok, 5000); }); this.send(this.whose()); await you; /* the old one's refusal may only come now, by the other line */ } else if (!r.lost) this.store(me, had);
    const { refused } = this.changing; this.changing = null; if (refused && !r.ok) this.tell("refused", refused); return r;
  }
  async leave() { const r = await this.post("leave", { key: this.as }); if (r.ok) { this.as = this.me = null; this.beside("theirs", []); this.beside("found", []); this.tell("you", { id: null }); } return r; }
}
