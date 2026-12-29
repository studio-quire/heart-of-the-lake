// The lake's memory: a few tables of JSON in the Durable Object's own database.
//   guests  everyone who has ever come, by number; the key only as a hash
//   events  what happened, in order; talk goes at `until`
//   things  offers, ceremonies, pages, lines, sails, traces, photographs, invitations: kind and state to find them by
//   due     what the lake has to do later, and when
import { packed, unpacked } from "../shared/dance.js";
// Somebody dancing where there's no floor of the lake's own is written down as code from before there was any would have it (shared/dance.js), in case that's put back over this.
const docOf = g => JSON.stringify(g.act?.ring === undefined ? g : { ...g, act: packed(g.act) }), guestOf = r => { const g = JSON.parse(r.doc); if (g.act?.here) g.act = unpacked(g.act); return g; };
export class Store {
  constructor(sql) {
    this.wrote = 0; // rows written since last asked
    this.sql = { exec: (q, ...a) => { const c = sql.exec(q, ...a), r = c.toArray(); this.wrote += c.rowsWritten; return { toArray: () => r }; } };
    this.raw = sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS guests (id INTEGER PRIMARY KEY, key TEXT UNIQUE, here INTEGER, seen INTEGER, ip TEXT, doc TEXT);
      CREATE INDEX IF NOT EXISTS guests_here ON guests (here) WHERE here = 1;
      CREATE INDEX IF NOT EXISTS guests_ip ON guests (ip);
      CREATE TABLE IF NOT EXISTS events (n INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, type TEXT, until INTEGER, doc TEXT);
      CREATE INDEX IF NOT EXISTS events_until ON events (until);
      CREATE TABLE IF NOT EXISTS things (id TEXT PRIMARY KEY, kind TEXT, state TEXT, t INTEGER, doc TEXT);
      CREATE INDEX IF NOT EXISTS things_kind ON things (kind, state, t);
      CREATE INDEX IF NOT EXISTS things_by ON things (json_extract(doc, '$.by'), t) WHERE kind IN ('trace', 'line');
      CREATE INDEX IF NOT EXISTS things_with ON things (coalesce(json_extract(doc, '$.pair'), json_extract(doc, '$.for')), t) WHERE kind = 'trace' AND coalesce(json_extract(doc, '$.pair'), json_extract(doc, '$.for')) IS NOT NULL;
      CREATE TABLE IF NOT EXISTS due (id INTEGER PRIMARY KEY, t INTEGER, what TEXT, doc TEXT);
      CREATE INDEX IF NOT EXISTS due_t ON due (t);
      CREATE TABLE IF NOT EXISTS counts (day TEXT, what TEXT, n INTEGER, PRIMARY KEY (day, what));
      CREATE TABLE IF NOT EXISTS passes (hash TEXT PRIMARY KEY, id TEXT, t INTEGER);
      CREATE TABLE IF NOT EXISTS steps (hash TEXT PRIMARY KEY, id TEXT, t INTEGER, n INTEGER, went INTEGER);
      CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);`);
  }
  rows(q, ...args) { return this.sql.exec(q, ...args).toArray(); }

  meta(k) { const r = this.rows("SELECT v FROM meta WHERE k = ?", k)[0]; return r ? JSON.parse(r.v) : null; }
  setMeta(k, v) { this.sql.exec("INSERT INTO meta VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = ?2", k, JSON.stringify(v)); }

  // Guests are "g12" everywhere but here.
  guest(id) { const r = /^g\d+$/.test(id) && this.rows("SELECT doc FROM guests WHERE id = ?", +id.slice(1))[0]; return r ? guestOf(r) : null; }
  guestByKey(hash) { const r = this.rows("SELECT doc FROM guests WHERE key = ?", hash)[0]; return r ? guestOf(r) : null; }
  allHere() { return this.rows("SELECT doc FROM guests WHERE here = 1").map(guestOf); }
  newGuestNumber() { return (this.rows("SELECT MAX(id) AS m FROM guests")[0].m || 0) + 1; }
  addGuest(g, key, ip) { this.sql.exec("INSERT INTO guests VALUES (?, ?, ?, ?, ?, ?)", +g.id.slice(1), key, g.here ? 1 : 0, g.seen, ip, docOf(g)); }
  saveGuest(g) { this.sql.exec("UPDATE guests SET here = ?, seen = ?, doc = ? WHERE id = ?", g.here ? 1 : 0, g.seen, docOf(g), +g.id.slice(1)); }

  // Lasting keys sit with the guest; a pass, for someone who can only open links, runs out.
  keyOf(id) { return this.rows("SELECT key FROM guests WHERE id = ?", +id.slice(1))[0]?.key; }
  setKey(id, hash) { this.sql.exec("UPDATE guests SET key = ? WHERE id = ?", hash, +id.slice(1)); }
  setIp(id, ip) { this.sql.exec("UPDATE guests SET ip = ? WHERE id = ?", ip, +id.slice(1)); }
  ipOf(id) { return this.rows("SELECT ip FROM guests WHERE id = ?", +id.slice(1))[0]?.ip || null; }
  addPass(hash, id, now) { this.sql.exec("INSERT INTO passes VALUES (?, ?, ?)", hash, id, now); }
  // {n, id, t}: whose it is, when it was last used, and n, which is higher the later it was made (sqlite's own number for the row).
  pass(hash) { return this.rows("SELECT rowid AS n, id, t FROM passes WHERE hash = ?", hash)[0]; }
  usedPass(n, t) { this.sql.exec("UPDATE passes SET t = MAX(t, ?) WHERE rowid = ?", t, n); }
  lastPass(id) { return this.rows("SELECT MAX(rowid) AS n FROM passes WHERE id = ?", id)[0].n ?? 0; }
  // Those that were there when a key was given out by one of them (upto), but for that one.
  endPasses(id, upto, but) { this.sql.exec("DELETE FROM passes WHERE id = ? AND rowid <= ? AND rowid != ?", id, upto, but ?? 0); }
  dropPasses(id) { this.sql.exec("DELETE FROM passes WHERE id = ?", id); this.sql.exec("DELETE FROM steps WHERE id = ?", id); }

  // What an old link offers in place of doing anything (Lake.oldLink): good for a little while. n: of the pass it was offered to, 0 for a key. went: when somebody went on by it.
  addStep(hash, id, t, n) { this.sql.exec("INSERT INTO steps VALUES (?, ?, ?, ?, NULL) ON CONFLICT (hash) DO NOTHING", hash, id, t, n); }
  step(hash) { return this.rows("SELECT id, t, n FROM steps WHERE hash = ?", hash)[0]; }
  wentOn(hash, t) { this.sql.exec("UPDATE steps SET went = ? WHERE hash = ?", t, hash); }
  // Whether it's a later pass than this one that they keep: since they last came back by this one or an earlier, they've come back by later ones at least twice, most of a day apart. Once isn't enough: a pause of two
  // hours in the middle of a visit is gone on from by that visit's own links, and whoever has only their first link in their notes, and can open only what they're shown, could never put a name in an address.
  outdated(id, n) {
    if (!n) return false; const last = this.rows("SELECT MAX(went) AS t FROM steps WHERE id = ? AND n > 0 AND n <= ?", id, n)[0].t ?? 0, since = this.rows("SELECT MIN(went) AS a, MAX(went) AS b FROM steps WHERE id = ? AND n > ? AND went > ?", id, n, last)[0];
    return since.b - since.a >= 18 * 3_600_000;
  }

  event(t, type, until, data) { return this.rows("INSERT INTO events (t, type, until, doc) VALUES (?, ?, ?, ?) RETURNING n", t, type, until, JSON.stringify(data))[0].n; }
  events(type, now, limit = 60) {
    return this.rows("SELECT n, t, type, doc FROM events WHERE type = ? AND until > ? ORDER BY n DESC LIMIT ?", type, now, limit)
      .map(r => ({ n: r.n, t: r.t, type: r.type, ...JSON.parse(r.doc) })).reverse();
  }
  // What this guest heard and saw since event `after`: each event carries who was near enough.
  heardBy(id, after, now, limit = 60) {
    return this.rows("SELECT n, t, type, doc FROM events WHERE n > ? AND until > ? AND doc LIKE ? ORDER BY n DESC LIMIT ?", after, now, `%"${id}"%`, limit)
      .map(r => ({ n: r.n, t: r.t, type: r.type, ...JSON.parse(r.doc) })).filter(e => (e.near?.includes(id) || e.unshown?.includes(id)) && !e.putBy?.includes(id)).reverse();
  }
  // All that's been said to this one by name since event `after`, that hasn't been put by for them.
  saidTo(id, after, now) { return this.rows("SELECT n, t, doc FROM events WHERE n > ? AND type = 'say' AND until > ? AND doc LIKE ? ORDER BY n", after, now, `%"to":"${id}"%`).map(r => ({ n: r.n, t: r.t, ...JSON.parse(r.doc) })).filter(e => e.to === id && !e.putBy?.includes(id)); }
  // What's been said lately, by and to anybody, oldest first: only for telling whom words were for (foryou.js), several times in every answer, so it's kept in memory and only what's new is read.
  // (Read from here each time, it was ten milliseconds an answer on a terrace of seventy.) What's been taken back since may still be in it, so it's never shown.
  aroundNow(since) {
    const had = (this.talk ??= []), after = had.at(-1)?.n ?? (this.rows("SELECT MAX(n) AS n FROM events")[0].n || 0) - 1500;
    for (const r of this.rows("SELECT n, t, doc FROM events WHERE n > ? AND type = 'say' ORDER BY n", after)) { const { id, to, words, near = [], unshown = [] } = JSON.parse(r.doc); had.push({ n: r.n, t: r.t, id, to, words, near, hears: new Set([...near, ...unshown]) }); }
    const keep = Math.min(since, Date.now() - 10 * 60_000) /* whoever asks for less leaves the rest for whoever wants more */, gone = had.findIndex(e => e.t > keep); had.splice(0, gone < 0 ? had.length - 1 : gone); return had.filter(e => e.t > since);
  }
  // All that has been said since then by them, or that they could hear, oldest first. (Not looked for past the last fifteen hundred things that happened.)
  saidAround(id, since, now) { return this.rows("SELECT n, t, doc FROM events WHERE n > (SELECT MAX(n) - 1500 FROM events) AND type = 'say' AND t > ? AND until > ? AND doc LIKE ? ORDER BY n", since, now, `%"${id}"%`).map(r => ({ n: r.n, t: r.t, ...JSON.parse(r.doc) })).filter(e => e.id === id || e.near?.includes(id) || e.unshown?.includes(id)); }
  // Something said has been put by for this one (Lake.keepMeant), so heardBy doesn't give it them as talk as well.
  putBy(n, id) { const e = this.rows("SELECT doc FROM events WHERE n = ?", n).map(r => JSON.parse(r.doc))[0]; if (e) this.sql.exec("UPDATE events SET doc = ? WHERE n = ?", JSON.stringify({ ...e, putBy: [...(e.putBy ?? []), id] }), n); }
  // Whether two have each said something to the other, by name or with nobody else there to hear, in what hasn't faded yet.
  talked(a, b) {
    const said = this.rows("SELECT doc FROM events WHERE type = 'say' AND doc LIKE ? AND doc LIKE ? ORDER BY n DESC LIMIT 200", `%"${a}"%`, `%"${b}"%`).map(r => JSON.parse(r.doc)), to = (x, y) => said.some(e => e.id === x && (e.to || e.near?.length === 1 && e.near[0]) === y);
    return to(a, b) && to(b, a);
  }
  // Everybody of whom that's so, in one look through what's been said: for a whole hall at once, asking of each two took seconds.
  talkedWith(id) {
    const to = new Set(), from = new Set();
    for (const { a, b } of this.rows(`SELECT DISTINCT json_extract(doc, '$.id') AS a, COALESCE(json_extract(doc, '$.to'), json_extract(doc, '$.near[0]')) AS b FROM events WHERE type = 'say' AND doc LIKE ? AND (json_extract(doc, '$.to') IS NOT NULL OR json_array_length(doc, '$.near') = 1)`, `%"${id}"%`)) if (a === id) to.add(b); else if (b === id) from.add(a);
    return new Set([...to].filter(x => from.has(x)));
  }
  // Whom somebody has said something to, or been spoken to by, since then: by name, or with nobody else there to hear.
  spokeWith(id, since, now) {
    const to = e => e.to || e.gone || (e.near?.length === 1 ? e.near[0] : null);
    return new Set(this.rows("SELECT doc FROM events WHERE type = 'say' AND t > ? AND until > ? AND doc LIKE ?", since, now, `%"${id}"%`).map(r => JSON.parse(r.doc)).map(e => (e.id === id ? to(e) : to(e) === id ? e.id : null)).filter(Boolean));
  }
  lastEvent() { return this.rows("SELECT MAX(n) AS n FROM events")[0].n || 0; }
  saidBy(id, limit = 10) { return this.rows("SELECT n, t, doc FROM events WHERE type = 'say' ORDER BY n DESC LIMIT 2000").map(r => ({ n: r.n, t: r.t, ...JSON.parse(r.doc) })).filter(e => e.id === id && e.words).slice(0, limit); }
  from(ip, since) { return this.rows("SELECT id FROM guests WHERE ip = ? AND seen > ?", ip, since).map(r => "g" + r.id); }
  eventDoc(n, now) { const r = this.rows("SELECT doc FROM events WHERE n = ? AND until > ?", n, now)[0]; return r ? JSON.parse(r.doc) : null; }
  /** Whether a line of talk is still there: not taken back, nor faded. */
  stands(n, now) { return this.rows("SELECT 1 FROM events WHERE n = ? AND until > ?", n, now).length > 0; }
  dropEvent(n) { this.sql.exec("DELETE FROM events WHERE n = ?", n); }
  forgetEvents(now) { this.sql.exec("DELETE FROM events WHERE until <= ?", now); }

  thing(id, kind) { const r = this.rows("SELECT kind, doc FROM things WHERE id = ?", String(id))[0]; return r && (!kind || r.kind === kind) ? JSON.parse(r.doc) : null; }
  things(kind, state, limit = 200, newest = true) {
    return this.rows(`SELECT doc FROM things WHERE kind = ? AND state = ? ORDER BY t ${newest ? "DESC" : "ASC"} LIMIT ?`, kind, state, limit).map(r => JSON.parse(r.doc));
  }
  notesOf(id, state, since) { return this.rows("SELECT doc FROM things WHERE kind = 'note' AND state = ? AND t > ? AND doc LIKE ? ORDER BY t", state, since, `%"by":"${id}"%`).map(r => JSON.parse(r.doc)).filter(x => x.by === id); }
  lately(kind, limit) { return this.rows("SELECT doc FROM things WHERE kind = ? ORDER BY t DESC LIMIT ?", kind, limit).map(r => JSON.parse(r.doc)); }
  countThings(kind, state) { return this.rows("SELECT COUNT(*) AS n FROM things WHERE kind = ? AND state = ?", kind, state)[0].n; }
  put(kind, x) { this.sql.exec("INSERT INTO things VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (id) DO UPDATE SET state = ?3, doc = ?5", x.id, kind, x.state, x.t, JSON.stringify(x)); return x; }
  drop(id) { this.sql.exec("DELETE FROM things WHERE id = ?", id); }
  /** Whether a photograph is on any page that's kept. */
  onPage(photo) { return this.rows("SELECT doc FROM things WHERE kind = 'page' AND state = 'kept' AND doc LIKE ?", `%"${photo}"%`).some(r => { const p = JSON.parse(r.doc); return p.photo === photo || !!p.album?.includes(photo); }); }
  // Ids people can read out: a letter for the kind and four characters without look-alikes.
  newId(letter) {
    for (;;) {
      const id = letter + [...crypto.getRandomValues(new Uint8Array(4))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
      if (!this.rows("SELECT 1 FROM things WHERE id = ?", id).length) return id;
    }
  }

  /** Gives back its row, for dropDue. */
  later(t, what, data = {}) { return this.rows("INSERT INTO due (t, what, doc) VALUES (?, ?, ?) RETURNING id", Math.round(t), what, JSON.stringify(data))[0].id; }
  nextDue() { return this.rows("SELECT MIN(t) AS t FROM due")[0].t; }
  // Looked at first and dropped only together with what it caused (Lake.tick), so nothing due is lost halfway.
  peekDue(now) { const r = this.rows("SELECT id, t, what, doc FROM due WHERE t <= ? ORDER BY t, id LIMIT 1", now)[0]; return r ? { row: r.id, t: r.t, what: r.what, data: JSON.parse(r.doc) } : null; }
  dropDue(row) { this.sql.exec("DELETE FROM due WHERE id = ?", row); }
  /** When the soonest of a kind is due, or null. */
  whenDue(what) { return this.rows("SELECT MIN(t) AS t FROM due WHERE what = ?", what)[0].t; }
  dropAllDue(what) { this.sql.exec("DELETE FROM due WHERE what = ?", what); }
  hasDue(what) { return this.rows("SELECT 1 FROM due WHERE what = ? LIMIT 1", what).length > 0; }

  // Counting costly things by the day.
  counted(what, now, add = 0) {
    const day = new Date(now).toISOString().slice(0, 10);
    if (add) this.sql.exec("INSERT INTO counts VALUES (?1, ?2, ?3) ON CONFLICT (day, what) DO UPDATE SET n = n + ?3", day, what, add);
    return this.rows("SELECT n FROM counts WHERE day = ? AND what = ?", day, what)[0]?.n || 0;
  }
  // Clears away what's finished with, so the lake holds only what's live and what was kept. passes: how long a pass lasts.
  sweep(now, passes = 30 * 864e5) {
    const day = 864e5, del = (kind, states, age) => this.sql.exec(`DELETE FROM things WHERE kind = ? AND state IN (${states.map(() => "?").join(",")}) AND t < ?`, kind, ...states, now - age);
    del("offer", ["done", "declined", "lapsed", "withdrawn"], day); del("offer", ["unread"], 4 * day); del("rite", ["over"], 0); del("invite", ["open"], 8 * day); del("note", ["blocked", "last", "hurt"], 7 * day); del("note", ["seen"], 2 * day); del("note", ["reported"], 90 * day);
    del("sleeves", ["done", "left"], 2 * day);
    del("photo", ["failed", "waiting", "hidden", "held"], 2 * day);
    this.sql.exec("DELETE FROM passes WHERE t < ?", now - passes - day);
    this.sql.exec("DELETE FROM steps WHERE COALESCE(went + ?, t) < ?", passes, now - day);
    this.sql.exec("DELETE FROM counts WHERE day < ?", new Date(now - 30 * day).toISOString().slice(0, 10));
  }
}
