// The lake itself: one Durable Object holding who is here, what they're doing and what was kept. It doesn't tick.
// Everything has a time, `due` holds what must be done later, and an alarm wakes the object for the next of them;
// with nobody here there's no alarm and it sleeps. What guests can do is in doings.js and rites.js, what they're
// told in telling.js.
import { paceAt } from "../shared/pace.js";
import { DurableObject } from "cloudflare:workers";
import { dated, wayTo } from "./late.js";
import { clock, sky, weather, YEAR, CENTURY } from "../shared/clock.js";
import { place, along, ferryAt, timed, walkLine, nearestPlace, THINGS, EDGE, PLACES, WALK, LEDGE } from "../shared/shore.js";
import { asWords } from "../shared/words.js";
import { sungLately, operaAt, script } from "../shared/opera.js";
import { fillBuild, leaning, wordsFrom, arrivesAt } from "../shared/body.js";
import { NAMES as OFFERED } from "../shared/names.js";
import { Store } from "./store.js";
import { tidy, nearName, judge, mayBeHandle, LastGoodbye, heedAlone } from "./check.js";
import { cut } from "./bytes.js";
import { answerTo, saidPlainly, believed, unasked, sayNow } from "./care.js"; import { believe, believedToo } from "./believe.js";
import * as sleeper from "./sleeper.js"; import * as supper from "./supper.js";
import { SLIP } from "./slip.js";
import { MET_WITH, also } from "./coins.js"; import { halve } from "./half.js"; import * as faces from "./faces.js";
import * as rising from "./rising.js"; import * as rowing from "./rowing.js"; import { footing } from "./ground.js";
import * as lanterns from "./lanterns.js";
import { Letters } from "./letters.js";
import * as arbour from "./arbour.js";
import * as painting from "./painting.js"; import * as leavings from "./left.js"; import * as album from "./album.js";
import * as round from "./round.js"; import * as songs from "./songs.js"; import { OPEN as ROUND, carried } from "../shared/round.js";
const LASTS = /\/kept\/|^You (?:carved|took a new name|came ashore for the first time|laid down your part)|said they knew you as/, worth = x => (x.itself || x.text === "You came back." ? 0 : LASTS.test(x.text) && !/^You were a witness/.test(x.text) /* somebody else's */ ? 2 : 1);          // on somebody's card (saw)
const onItsWay = (path, t, facing) => (ROUND ? carried(path, t, facing) : null);      // going round the ring to a cushion, or from one, as it's drawn: cut short, they set out from there
import * as crane from "./crane.js"; import * as riding from "./riding.js";
import * as grotto from "./grotto.js";
import * as teahouse from "./teahouse.js"; import * as trail from "./trail.js"; import * as madeup from "./madeup.js";
import * as bell from "./bell.js";
import * as picking from "./picking.js"; import * as pressing from "./pressing.js"; import { inTongue, readsIn, nameOf as tongueName, spoke, inEnglish } from "./tongues.js";
import { comesBack } from "./sleeve.js"; import { danceFloor, packed } from "../shared/dance.js";
import * as aloud from "./aloud.js"; import * as along_ from "./along.js"; import * as hello from "./hello.js";
import * as tell from "./telling.js"; import { goesLower } from "./dive.js";
import { Doings } from "./doings.js"; import * as dancing from "./dancing.js";
import { Rites } from "./rites.js";
import { Photos } from "./photos.js";
import { Eyes } from "./sight.js";
import { Keeper } from "./keeper.js";
import { Limits, homeOf, netOf } from "./limits.js"; import * as yours from "./yours.js"; import * as spots from "./spots.js"; import * as pointed from "./pointed.js";
import { Rep } from "./rep.js";
import { Bugs } from "./bug.js";
import { IS } from "./doors.js";
import { WHO, body as reeve } from "./rep/who.js";
import * as foryou from "./foryou.js"; import { alike, apartBy } from "../shared/apart.js"; import { WORDS } from "../shared/words.js";
import { games } from "./games/index.js";
import { yes, ago, said, lidsOf, pickBuild, likeIn, readWearing, render, parts, peeks } from "./small.js";
import { PEOPLE, drawnOn } from "../shared/people.js"; import { FIGURES, figured } from "../shared/figures.js";
import { SIMPLE } from "../shared/chinese/simplified.js";

const MINUTE = 60_000, DAY = 864e5;
const ALONE = "What's written whole in a link is only said, or told of you, if that's the one link you open from the newest answer: some programs open every link they see, and those haven't chosen anything.";
const THUMBS = "Some here type with a thumb, and two or three minutes isn't a no.";
const SOON = 20_000; // so near being done that nothing said meanwhile is worth breaking off for
const AWAY_AFTER = 3 * MINUTE;    // quiet this long and the page shows them as away
const PARTING = 90_000;           // whoever leaves by a link, or with something said to them that they hadn't heard, goes this long after it, unless they've done anything since: an opener's own wait, of forty seconds, and time to think
const WAITING = 60;                // so many words at once are kept for somebody who's gone home
const LONG = 60;                  // years without stirring, with a page open: after that nobody is told that they hear
const VISIT = 15 * MINUTE;        // away less than this, and it's the same visit: their own people's pages don't say again that they've come
const HOME_AFTER = 10 * MINUTE;   // and this long, they walk back to where people come ashore, and go
const PASS_LASTS = 30 * DAY;      // a link visitor's pass, since it was last used: it's all that most of them ever have, and their name, friends and pages go with it
const PASS_FRESH = 2 * 60 * MINUTE; // and this long since then its links do as they say. After that they only offer a step (oldLink)
const STEP_LASTS = 35 * MINUTE, STEP_EVERY = 5 * MINUTE; // which is good for this long, and is the same one for whoever asks within so long
const ROOM = 120, OVER = 40;      // bodies ashore at once, and how many more for people coming back
const WORDS_ONLY = 20;            // and how many more for whoever comes in words, or by invitation: a crowd in the page mustn't keep agents out
const UNSHOWN = 300;              // who has arrived in words and done nothing since, at once: the longest there go first
const WINDOWS = 150, WATCHING = 3000, WIDE = 4 * WINDOWS; // pages open at once: from one address, which can be a school, a hall or a telephone company, and in all
const STILL = 10 * MINUTE;        // a page left open this long without a step or a word gives up its place when the lake is full
const FAR = ["opened", "seen", "four", "twelve", "drawn", "choosing", "ashore", "walked", ...MET_WITH, ...Object.keys(SLIP)], WAITS = [2, 4, 8, 15, 30]; // how far people get with the page (Lake.far), and how many seconds the first picture took, under which
// words read by a model in a day, so that nobody can run up a bill: talk, what's kept, names, what's told to Reeve, and names there was no reading for at the door
const CHECKS = { talk: 5000, kept: 3000, name: 2000, told: 1000, reread: 1000 };
const AIRED = 5 * MINUTE;
const ROWS = 5_000_000;
const ASHORE = PLACES[0].id;      // where everyone comes ashore: the first place in shore.js
// What the door, the page and the lake itself offer somebody as a name: no need to have those read.
const OURS = { name: new Set(OFFERED.map(n => n[0])), name2: new Set(OFFERED.map(n => n[1])) };
const NAMES = "Alder Wren Sorrel Bracken Tansy Linnet Rowan Teasel Heron Clover Juniper Plover Marram Thistle Curlew Bryony Sedge Dunlin Yarrow Hazel Kestrel Larch Betony Martin Osier Pipit Samphire Tern Willow Aspen Burdock Cress Dipper Elder Fennel Gannet Hollis Ivy Knot Lark".split(" ");

export class Lake extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = new Store(ctx.storage.sql); this.letters = new Letters(this.store);
    const all = this.store.allHere(), those = xs => new Map(xs.map(g => [g.id, g]));
    this.here = those(all.filter(g => !unmet(g)));
    // Whoever has come by a link or the API and done nothing since: most are something opening every link it finds. They've been told
    // all that a newcomer is, and nobody else knows of them until they do anything at all, or somebody asks for them (ashore).
    this.unshown = those(all.filter(unmet));
    this.names = new Map();
    this.dirty = new Set();
    this.unwritten = new Map(); // guest -> the timer that writes down where their own steps have brought them (writeSoon)
    this.out = [];             // events waiting to go to the pages
    this.waiting = new Set();  // guests' requests held open until something happens
    this.steps = new Map();    // by guest: when we last took a step of theirs from the page, what its times were taken to mean (late.js), and the last seconds of their way
    this.stopped = new Map();  // how many have been refused, by what (stops), since that was last written down
    this.limits = new Limits(this.store.meta("limits")); this.buckets = this.limits.all; // how often, by guest and by address (limits.js)
    this.tongues = new Map();  // `${line} ${language}` -> {until, words}: what was said, read in another language (tongues.js)
    this.ips = new Map();      // guest -> the address they came from, scrambled
    this.salt = this.store.meta("salt") || crypto.randomUUID();
    this.store.setMeta("salt", this.salt);
    this.doings = new Doings(this); sleeper.begin(this, Date.now());
    this.rites = new Rites(this);
    this.photos = new Photos(this);
    this.eyes = new Eyes(this); this.own = new Set();
    this.keeper = new Keeper(this);
    this.bugs = new Bugs(this);
    this.rep = new Rep(this); {
      // For /keeper: how often it has begun again. After ten quiet seconds that's only sleep, and costs nobody anything; sooner, something cut it off, unless it was us, putting up another version.
      const now = Date.now(), beat = this.store.meta("beat") || 0, up = this.env.COMMIT ?? "", ours = up !== (this.store.meta("commit") ?? ""), cut = !ours && now - beat < 9000; if (ours) { this.store.setMeta("commit", up); this.store.setMeta("arbour", null); /* its rows are looked over again (arbour.js, ready) */ } else this.store.counted(cut ? "cutoffs" : "wakings", now, 1); if (cut) this.store.setMeta("cut", { t: now, held: this.store.meta("held") }); this.begun = now;
      if (ours) try { this.rites.tidy(); } catch (e) { console.error("tidying the pages", e.stack); }
    }
    // Marked as unseen, and has done things since: the lake went back a version for a while, which knows nothing of the mark, and forward again.
    for (const g of this.here.values()) if (g.unshown) this.metAfterAll(g);
    this.resettle(Date.now()); rising.mend(this, Date.now()); if (this.here.size) { rising.expect(this, Date.now()); lanterns.expect(this, Date.now()); }
  }
  // If the ground plan has changed under somebody, they're on the terrace, and so is whatever they were in the middle of or have agreed to.
  resettle(t) {
    const S = this.store, gone = id => id && !place(id);
    for (const x of [...S.things("rite", "on"), ...["unread", "open", "agreed"].flatMap(state => S.things("offer", state))]) if (gone(x.place) || gone(x.onward)) { for (const k of ["place", "onward"]) if (gone(x[k])) x[k] = ASHORE; S.put(x.steps && x.phase ? "rite" : "offer", x); }
    for (const g of [...this.here.values()].filter(g => gone(g.place))) {
      // Two in a ceremony still face each other, and go on with what they were doing.
      const r = this.rites.riteOf(g), i = r?.people.length > 1 ? r.people.indexOf(g.id) : -1, spots = place(ASHORE).spots, busy = [0, 1].some(k => [...this.here.values()].some(o => o.spot === `${ASHORE}:${k}` && !r?.people.includes(o.id))), [dx, dz] = busy ? [1.6, 1.2] : [0, 0];
      const s = i === 0 || i === 1 ? { key: `${ASHORE}:${i}`, at: [spots[i][0] + dx, spots[i][1] + dz], facing: spots[i][2] } : this.freeSpot(ASHORE, 2);
      g.spot = s.key; this.change(g, { place: ASHORE, path: [[...s.at, t]], facing: s.facing, act: r?.at && g.act?.name !== "fly" ? g.act : null }, t); g.farTo = 0;
    }
  }

  // ---- time ----

  // Does everything that has come due, each at the time it was due. Each is one transaction with being taken off the
  // list: if it fails, the lake goes back to before it and tries again a few times, then hands it to the keeper.
  tick(now = Date.now()) {
    for (let i = 0; i < 1000; i++) {
      const d = this.store.peekDue(now);
      if (!d) break;
      this.flush();
      const sent = this.out.length;
      try {
        this.ctx.storage.transactionSync(() => { this.store.dropDue(d.row); this.happen({ ...d.data, t: d.t, what: d.what }); this.flush(); });
      } catch (e) {
        console.error("due", d.what, e.stack);
        this.out.length = sent;
        this.reload();
        this.store.dropDue(d.row);
        const tries = (d.data.tries || 0) + 1;
        if (tries < 5) this.store.later(now + 1000 * 3 ** tries, d.what, { ...d.data, tries });
        else { let step = null; try { step = this.goOn(d, e, now); } catch (e) { console.error("going on without it", e.stack); } this.keeper.stuck(d, e, now, step); this.flush(); }
      }
    }
    return now;
  }
  // What couldn't be done has gone to the keeper, and mustn't hold up whoever it was for: that step comes out of their plan, and the rest of it goes
  // on, going home included. Gives back the step, so that the keeper can put it back.
  goOn(d, e, now) {
    const g = d.what === "plan" && this.here.get(d.data.id); if (!g || g.token !== d.data.token) return null;
    const [step] = g.plan.splice(Math.max(0, e.step ?? 0), 1);
    if (!step) { try { this.goHome(g, now, { now: true }); } catch (e) { console.error("couldn't see", g.id, "home either:", e.stack); } return null; } // nothing left to do, and that failed too
    this.goOnWith(g, now); this.touch(g);
    this.news(g, `The lake couldn't ${this.doings.promise({ ...step, year: undefined }) || "do that"}, and that's its fault, not yours. The people who look after it have been told.`, { t: now, wake: true, became: !!g.homeAfter });
    return step;
  }
  // Whether what they were doing has stopped with nothing on the list to go on with it: a failure left it so.
  stalled(g, t) {
    return !g.engaged && !g.leaving && (g.plan.length > 0 || !!g.homeAfter) && g.place !== "ferry" && !this.walking(g, t)
      && !this.store.rows("SELECT what, doc FROM due WHERE what IN ('plan', 'board') AND doc LIKE ?", `%"${g.id}"%`).some(r => { const d = JSON.parse(r.doc); return d.id === g.id && d.token === g.token; });
  }
  goOnWith(g, t) { this.store.later(t, "plan", { id: g.id, token: g.token }); }
  // Once an hour: anybody who's waiting for something that isn't on the list any more, however that came about.
  lookRound(t) {
    const due = this.store.rows("SELECT what, doc FROM due").map(r => ({ ...JSON.parse(r.doc), what: r.what })), any = f => due.some(f), S = this.store, HOUR = 60 * MINUTE;
    for (const r of S.things("rite", "on", 200)) if (t - r.t > HOUR && !any(d => d.rite === r.id || d.offer && S.thing(d.offer, "offer")?.rite === r.id)) this.rites.breakOff(r, t, null, "Something went wrong at the lake's end, and it couldn't go on. Nothing was kept. I'm sorry; it can be tried again.");
    for (const g of [...this.here.values()]) {
      const mine = whats => any(d => d.id === g.id && whats.includes(d.what)), o = g.engaged && !this.rites.riteOf(g) && S.thing(g.engaged, "offer");
      if (g.engaged && !this.rites.riteOf(g) && (!o || !Object.hasOwn(games.OFFERS, o.what) && t - o.t > HOUR && !any(d => d.offer === o.id))) { if (o) this.rites.release(o, t); g.engaged = null; this.touch(g); }
      if (g.leaving) { if (!mine(["gone"])) S.later(t, "gone", { id: g.id }); continue; }
      if (g.place === "ferry" && !mine(["alight"])) this.goHome(g, t, { now: true }); // the boat never put them down
      else if (this.stalled(g, t)) this.goOnWith(g, t);
      if (!mine(["idle"])) this.idleAt(g, t);
    }
    for (const id of [...this.unshown.keys()]) if (!any(d => d.id === id && d.what === "unshown")) this.unseen(id, t);
  }
  // Back to what's written down, keeping the same objects, since a request may be holding one.
  reload() {
    const written = new Map(this.store.allHere().map(g => [g.id, g])), had = new Map([...this.here, ...this.unshown]); this.here.clear(); this.unshown.clear();
    for (const [id, doc] of written) {
      const g = had.get(id) || doc; (unmet(doc) ? this.unshown : this.here).set(id, g); if (g === doc) continue;
      for (const k of Object.keys(g)) delete g[k];
      Object.assign(g, doc);
    }
    this.dirty.clear(); spots.stale(this); this.trailsNow = null; this.dancesNow = null;
  }
  happen(d) {
    const g = d.id && this.here.get(d.id);
    switch (d.what) {
      case "plan": return g && g.token === d.token && this.doings.advance(g, d.t);
      case "board": return g && g.token === d.token && this.doings.board(g, d.t);
      case "passing": return g && rowing.passing(this, g, d, d.t);
      case "snap": return g && g.snap?.n === d.n && this.doings.snapNow(g, d.t);
      case "doors": return sleeper.open(this, d);
      case "doorsclose": return sleeper.closing(this, d, d.t);
      case "doorsshut": return sleeper.shut(this, d, d.t);
      case "supper-on": return supper.opens(this, d.t);
      case "supper-off": return supper.shuts(this, d.t);
      case "supper": return supper.due(this, g, d, d.t);
      case "crane": return crane.comes(this, d, d.t);
      case "floor": return crane.look(this, d.t); // the keeper trying again what failed
      case "found": return grotto.comesHome(this, d, d.t);
      case "flight": return rising.stage(this, d);
      case "lantern": return lanterns.fall(this, d.t);
      case "lantern-down": return lanterns.down(this, d);
      case "under": return g && this.doings.under(g, d, d.t);
      case "bottom": return g && this.doings.bottom(g, d, d.t);
      case "steeped": return g && this.doings.steeped(g, d, d.t);
      case "risen": return g && this.doings.risen(g, d, d.t);
      case "undanced": return this.doings.danceTold(d.t);
      case "sleeve": return d.until === undefined ? this.rites.happen(d) : g && comesBack(this, g, d.until, d.t); // without one it's a step of the word game (games/sleeves.js), whose id is a dance's
      case "danced": return g && g.act?.ring !== undefined && g.act.until <= d.t && this.change(g, { act: null }, d.t);
      case "scrap": return g && this.doings.scrap(g, d.t, d.century);
      case "round": return g && round.due(this, g, d.t, d.at);
      case "alight": return g && g.place === "ferry" && this.doings.alight(g, d.t, d.at);
      case "idle": return g && !(d.n < g.idles) && this.idle(g, d.t); // only the newest. The first day's had no number, and a newcomer may have none written down yet
      case "unshown": return this.unseen(d.id, d.t);
      case "part": return g && g.parting?.t === d.at && g.goodbye === d.at && !g.leaving && this.parted(g, d.t);
      case "gone": return g && g.leaving && this.gone(g, d.t);
      case "stay": return g && g.arrived === d.arrived && this.goHome(g, d.t);
      case "bell": return this.bell(d.t);
      case "century": return this.century(d.t);
      case "putby": return g && this.keepMeant(g, d.t, d.turn);
      case "sweep": return this.sweep(d.t);
      case "reread": return this.ctx.waitUntil(this.reread(d));
      case "reading": return this.ctx.waitUntil(this.readAgain(d));
      case "unanswered": return this.rep.unanswered(d);
      case "measuring": return this.rep.measuring(d.t);
      case "sorting": return this.ctx.waitUntil(this.rep.sorting(d));
      case "linksend": return this.anyone(d.of)?.ending /* not once they've been given it all back (keeper.js) */ && this.store.endPasses(d.of, d.upto, d.but);
      case "develop": return this.photos.develop(d);
      case "aired": return this.store.stands(d.n, d.t) && this.emit("gone", { gone: d.n, aired: true }, d.t); // off the pages of whoever had no part in it (web/ui/ui.js)
      default: return this.rites.happen(d);
    }
  }
  flush() {
    for (const id of this.dirty) { const g = this.nearby(id); if (g) this.store.saveGuest(g); if (this.unwritten.has(id)) { clearTimeout(this.unwritten.get(id)); this.unwritten.delete(id); } }
    this.dirty.clear();
  }
  // Steps aren't written down one by one, but ten seconds after the first that isn't, with all that came since. The object can't sleep while a timer's set, and isn't told before it does.
  // Counted from the last, whoever walks on and then stands still, alone, could be back where they'd been once it has slept.
  writeSoon(g) { const { id } = g; if (!this.unwritten.has(id)) this.unwritten.set(id, setTimeout(() => { this.unwritten.delete(id); this.dirty.add(id); this.flush(); }, 10_000)); }
  // At the end of every call: write what changed, tell the pages, set the alarm.
  async settle() {
    const now = Date.now(); if (this.tongues.size && now - (this.tidied || 0) > MINUTE) { this.tidied = now; for (const k of this.tongues.keys()) if (!this.store.eventDoc(parseInt(k), now)) this.tongues.delete(k); } crane.stands(this, now); this.flush(); this.tally(now); if (now - (this.beat || 0) > 3000) { this.store.setMeta("beat", (this.beat = now)); this.store.setMeta("held", this.held()); for (const [k, n] of this.stopped) this.store.counted("stopped-" + k, now, n); this.stopped.clear(); }
    if (now - (this.limited || 0) > 10_000) { this.limited = now; const last = this.limits.lasting(now); if (last || this.limits.kept) this.store.setMeta("limits", last); this.limits.kept = !!last; } // what takes long to come back isn't forgotten as the lake sleeps, or goes over to another version
    // The clock stands still while we work, so a long stretch of it shows only as a timer going off late.
    if (!this.pulse) this.pulse = setTimeout(() => { this.pulse = null; this.longest = Math.max(this.longest || 0, Date.now() - now - 1000); }, 1000);
    if (this.out.length && !this.sending) this.sending = setTimeout(() => this.send(), 150);
    const next = this.store.nextDue();
    if (next !== this.alarmAt) { this.alarmAt = next; next ? await this.ctx.storage.setAlarm(Math.max(next, Date.now())) : await this.ctx.storage.deleteAlarm(); }
  }
  // What the object knowingly holds (128 MB is all it has): written down every few seconds, so that it's there after.
  held() { const socks = this.ctx.getWebSockets(); return { pictures: this.eyes.last.size, kB: Math.round(this.eyes.holds() / 1024), waits: this.waiting.size, pages: socks.length, unsent: Math.round(socks.reduce((n, w) => n + (w.bufferedAmount || 0), 0) / 1024), limits: this.buckets.size, longest: this.longest || 0, minutes: Math.round((Date.now() - (this.begun || Date.now())) / 60_000) }; }
  // Everything anyone asks of the lake goes through here: what's due first, then the asking, then settling.
  async open(f) { const now = this.tick(); try { return await f(now); } catch (e) { if (e instanceof OldLink) return this.oldLink(e, now); throw e; } finally { await this.settle(); } }
  async alarm() { this.alarmAt = null; this.tick(); await this.settle(); }

  startYears(now) {
    const left = clock(now).next;
    if (!this.store.hasDue("century")) this.store.later(now + left, "century");
    if (!this.store.hasDue("bell")) this.store.later(now + left + (left > 5 * YEAR ? -5 : 95) * YEAR, "bell");
    this.sweepSoon(now); rising.expect(this, now); lanterns.expect(this, now); supper.expect(this, now);
  }
  bell(t) {
    for (const g of [...this.here.values(), ...this.unshown.values()]) this.news(g, rising.tender(g, t) ? "A bell is going. The boats are coming home, and everyone's welcome." : "A bell is going. The century turns in five years; the boats are coming home, and everyone's welcome." + rising.belled(t), { t });
    if (this.here.size) this.store.later(t + CENTURY, "bell");
  }
  century(t) {
    const c = clock(t + 5);
    this.emit("century", { century: c.century }, t); for (const g of this.here.values()) if (g.away) this.store.later(t, "putby", { id: g.id, turn: t + 5 - CENTURY + c.next }); // each by itself, so that one that fails is tried again and the century turns all the same
    for (const g of [...this.here.values(), ...this.unshown.values()]) if (!rising.turned(this, g, t)) this.news(g, `The reeds have gone white, all at once and all the way round, and it's the ${tell.ordinal(c.century)} century. What was said in the last one is fading.${rising.fromBelow(this, g, t)}`, { t, wake: true });
    lanterns.went(this, t); if (this.here.size || this.ctx.getWebSockets().length) this.store.later(t + CENTURY, "century");
  }
  // Once an hour while there's anything to forget, so talk is gone when it's said to be, even with nobody here.
  sweepSoon(now) { if (!this.store.hasDue("sweep")) this.store.later(now + 60 * MINUTE, "sweep"); }
  sweep(t) {
    this.store.forgetEvents(t); this.store.sweep(t, PASS_LASTS); this.rep.sweep(t); this.bugs.sweep(t); this.lookRound(t);
    // What has ended keeps when and where it was, for seeing that year again some day, and loses its words.
    for (const k of ["lantern", "flowers"]) for (const x of this.store.things("trace", k, 2000)) if (x.until && x.until < t) this.store.put("trace", { ...x, state: "ended", words: null, name: null });
    lanterns.sweep(this, t); this.letters.sweep(t);
    // A page the keeper has taken down, because somebody asked, can be put back for thirty days; then it's really gone, its pictures too.
    for (const p of this.store.things("page", "removed", 2000, false)) if (p.removed < t - 30 * DAY) { for (const id of [p.photo, ...(p.album || [])]) if (id && !this.store.onPage(id)) this.photos.forget(id); this.store.drop(p.id); } // not a photograph that's on another page of theirs too
    for (const x of this.store.things("word", "told", 2000, false)) if (x.told < t - 7 * DAY) { this.store.drop(x.id); this.letters.burn(x.letter); } // told, and on their card till then
    if (this.here.size || this.store.rows("SELECT 1 FROM events LIMIT 1").length) this.sweepSoon(t);
  }

  // ---- who is here ----

  touch(g) { this.dirty.add(g.id); }
  // Any guest, here or not. Changes to someone who isn't here must be saved with `keep`.
  nearby(id) { return this.here.get(id) || this.unshown.get(id); }
  anyone(id) { return this.nearby(id) || this.store.guest(id); }
  keep(g) { this.nearby(g.id) ? this.touch(g) : this.store.saveGuest(g); }
  // Whether either of two has turned away from the other: for what the lake proposes by itself (a dance, going over, a hand on the other door), for what brings the two together, and for whom it wakes with word of whom.
  turned(g, id) { return !!g && !!id && g.id !== id && (g.shut.includes(id) || !!this.anyone(id)?.shut?.includes(g.id)); }
  /** Whether g has turned away from them, and only that: for whatever anybody can see for themselves (who's ashore, where and doing what; what's carved, sung, hung, brought or written), told unasked or asked for. Left out for the other's having turned away, it said so to anybody who looked twice. */
  hides(g, id) { return !!g && !!id && g.id !== id && g.shut.includes(id); }
  // A guest's name, with the second one (their name in another script or tongue) beside it: "柳 Willow".
  /** What they go by, for the keeper, turned away or not (nameOf says "someone" of those). */
  trulyNamed(id) { const g = this.anyone(id); return g ? both(g) : "someone"; }
  nameOf(id) {
    if (id === WHO.id) return `${WHO.name} ${WHO.name2}`;
    const here = this.here.get(id);
    if (here) return both(here);
    if (!this.names.has(id)) { const g = this.store.guest(id); this.names.set(id, g && !g.barred ? both(g) : "someone"); }
    return this.names.get(id);
  }
  quieted(g, on) { g.quiet = on; }
  // In quiet mode a guest's name is a stranger's words too. Whoever shares theirs with somebody ashore has a word of their dress with it (shared/apart.js): in the page only its character, since the page's sentences may be in Chinese, and the same stands on its dyed square there.
  nameFor(g, id) { if (g?.quiet && id !== g.id) return `guest ${id}`; const w = g && id !== g.id && this.apartBy(id, g); return w ? (g.page ? `${this.nameOf(id)} ${WORDS[w].zh}` : `${this.nameOf(id)} in “${WORDS[w].word}”`) : this.nameOf(id); }
  // g: for whom, since somebody who has only just come isn't among those ashore yet, and may have the name as well.
  apartBy(id, g) {
    const o = this.nearby(id), new_ = [o, g].filter(x => x && this.unshown.has(x.id)); if (!o || o.leaving || !(g && alike(o, g)) && ![o.name, o.name2].some(n => n && this.shared().has(n.toLowerCase()))) return null;
    if (new_.length) return apartBy(o, [...this.here.values(), ...new_]);
    const { by } = this.sharing ?? {}; if (!by) return apartBy(o, this.here.values()); if (!by.has(id)) by.set(id, apartBy(o, this.here.values())); return by.get(id); // with sixty of one name ashore, working it out each time was half of every answer
  }
  // The names that more than one ashore has. Asked for with every name in every answer, so counted again only when somebody has come or gone or been renamed, or every few seconds.
  shared() {
    const now = Date.now(), had = this.sharing; if (had && had.size === this.here.size && !(now - had.t > 5000)) return had.names;
    const once = new Set(), names = new Set(); for (const o of this.here.values()) if (!o.leaving) for (const n of new Set([o.name, o.name2].filter(Boolean).map(n => n.toLowerCase()))) once.has(n) ? names.add(n) : once.add(n);
    this.sharing = { t: now, size: this.here.size, names, by: new Map() }; return names;
  }
  // The same with the id, which is how to speak of them to the lake. Agents often come with the same name.
  nameAndId(g, id) { return g?.quiet ? this.nameFor(g, id) : `${this.nameFor(g, id)} (${id})`; }
  url(path) { return (this.env.ORIGIN || "") + path; }
  // text, and beside it, for somebody whose page asked (`parts: true`), the same in pieces.
  told(marked, g) { const text = this.letters.told(marked, g); return { text: this.render(text, g), ...(g?.parts && { parts: parts(text, g, id => this.nameFor(g, id)) }) }; }
  render(text, g) { return render(this.letters.told(text, g), g, id => this.nameAndId(g, id)); }

  at(g, t) {
    if (g.place === "ferry") { const f = ferryAt(t); return { x: f.x, z: f.z, facing: f.facing, speed: 0 }; }
    if (g.act?.ring !== undefined && t > g.act.since) { const p = this.doings.inDance(g, t); if (p) { const on = danceFloor(g.act.at); return { x: p.x, z: p.z, facing: p.facing, speed: 0, ...(on?.here && on.y !== undefined && { y: on.y }) }; } }
    return (this.walking(g, t) && onItsWay(g.path, t, g.facing)) || along(g.path, t, g.facing);
  }
  // How fast they go: the old take their time.
  pace(g, t, usual = WALK) { return paceAt(this.age(g, t), usual); }
  // On the way from one place to another (g.farTo, set in change), not only moving over to a seat.
  faring(g, t) { return t < (g.farTo || 0); }
  walking(g, t) { return g.place !== "ferry" && t < g.path.at(-1)[2]; }
  // How many years they'd been here at a moment of this visit, in all and since they last came ashore: what somebody means who says that they're three. Less than nothing if it was before that.
  age(g, t) { return g.away || !g.here ? g.age : (t - g.born) / YEAR; }

  shown(g) {
    const { id, name, name2, kind, about, wearing, from, build, life, away, place, path, facing, act, born, age, rings, feel, wish, aboard, carries, still } = g;
    return { id, name, name2, kind: tell.saysTheyre(g), ...(still && { still }), about, wearing, from: from || null, build, life, rings: rings || 0, away: !!away, place, path, facing, act: packed(act) || null, feel: feel || null, wish: wish || null, ...(carries?.until > Date.now() && { carries }), ...(aboard && { aboard }), ...(away ? { age } : { born }) };
  }

  // ---- telling the pages and the guests ----

  // Something the pages should show. Only what's said is written down, and only till it fades: everything else that
  // lasts is a thing of its own, so taking it back or away takes it from the one place it is.
  emit(type, data, t = Date.now()) { this.out.push({ n: 0, t, type, ...data, ...(type === "guest" && data.act && { act: packed(data.act) }) }); }
  change(g, fields, t) {
    if ("name" in fields || "name2" in fields || "wearing" in fields) this.sharing = null;
    if (fields.path) { teahouse.leaving(this, g, t); riding.leaves(this, g, fields, t); }
    if (fields.path) this.doings.leavesDive(g, t);
    if (g.act?.ring !== undefined && "act" in fields && fields.act?.ring === undefined) fields = this.doings.outOfDance(g, fields, t);
    // They look the way they're going; and ahead again, once they've come down out of the air.
    if (fields.path || fields.facing !== undefined || fields.act === null && ["fly", "swim", "row", "lift"].includes(g.act?.name)) g.gaze = null;
    if (fields.path || fields.place) g.boards = 0; fields = rising.carried(g, fields, t, footing);
    if (fields.path) g.farTo = fields.place && fields.place !== "ferry" && (fields.place !== g.place || this.faring(g, t) || tell.outside(g)) ? fields.path.at(-1)[2] : 0;
    Object.assign(g, fields); this.touch(g); this.emit("guest", { id: g.id, ...fields }, t);
  }
  send() {
    this.sending = null;
    if (!this.out.length) return;
    const text = JSON.stringify({ type: "events", now: Date.now(), events: this.out }), theirs = this.theirs; this.theirs = null;
    this.out = [];
    for (const ws of this.ctx.getWebSockets()) try { const me = ws.deserializeAttachment()?.id, ids = theirs?.get(me)?.filter(id => this.announces(me, id)); if (ids?.length) ws.send(JSON.stringify({ type: "theirs", ids })); /* first, so that the page knows as they come */ ws.send(text); } catch { /* closing */ }
  }
  // g has come ashore: which of their own people's pages are to announce it (web/ui/comers.js).
  // By when they were last really here (putAway, goHome), and not by a goodbye, which stays noted after they're back, or by a look they've had from elsewhere.
  comes(g, t) { if (t - (g.lastHere ?? 0) < VISIT) return; g.came = t; g.cameTo = {}; for (const { id } of this.doings.bondsOf(g)) if (this.here.has(id)) { const all = (this.theirs ??= new Map()); all.set(id, [...(all.get(id) ?? []), g.id]); } }
  /** Whether o's coming is for g's page to announce. Settled the first time it's asked, as the word goes out, and the same from then on. */
  announces(g, o) { const a = this.here.get(g), b = this.here.get(o); if (!a || !b) return false; const to = (b.cameTo ??= {}); if (!(g in to)) { to[g] = !this.turned(a, o); this.touch(b); } return to[g]; }
  /** The same for a page whose line has just come back: who has come meanwhile. */
  cameLately(g, t) { return this.doings.bondsOf(g).map(b => this.here.get(b.id)).filter(o => o && !o.away && !o.leaving && t - o.came < VISIT && this.announces(g.id, o.id)).map(o => o.id); }

  // Something for one guest to hear about, now or whenever they next look (small.js: names and words are marked).
  //   wake    end their waiting
  //   by      who caused it: nothing reaches someone who has turned away from them
  //   ref     {line, by}: where the words that go with it are, rather than a copy of them
  //   became  it's about something they made or left: kept apart, not crowded out, and told first on coming back
  //   done    the lake did it for them after they'd gone, as they'd asked
  //   was     somebody's name before it changed (Doings.nowCalled)
  //   ask     the question it tells of: not worth telling once it's been answered
  //   matter  what a builder has settled, of what they told Reeve or reported
  //   moment  somebody they'd spoken to has asked for one (doings.js): it ends nobody's wait, since what they wait for is still to come
  //   over    whoever did it was ashore as well, so there's a way over to them, for as long as they are
  //   photo   the photograph it tells of: not worth telling once that's been taken away
  //   keeper  what whoever looks after the lake wrote to them alone (Keeper.line)
  //   stop    {id, of}: something of theirs that another has made a stop of a trail (trail.js), so that they can say no to it. trail, who: of one they began, and who has done it, to be put together, or taken back before it's been told
  news(g, text, { t = Date.now(), wake = false, by, ref, became, done, ask, was, matter, wear, again, keeper, lantern, line, photo, moment, over, stop, trail: of_, who } = {}) {
    if (by && g.shut.includes(by)) return;
    const x = { t, text, ...(done && { done }), ...(ask && { ask }), ...(by && { by }), ...(ref && { ref }), ...(was && { was }), ...(matter && { matter }), ...(keeper && { keeper }), ...(wear && { wear }), ...(lantern && { lantern }), ...(line && { line }), ...(photo && { photo }), ...(moment && { moment }), ...(over && { over }), ...(stop && { stop }), ...(of_ && { trail: of_, who }) }, list = became ? g.became : g.news;
    // The same thing done over again isn't news, unless it's something that happened to them (again), and they've heard of the last time.
    if (became && !ref && list.some(y => y.text === text && y.by === by && !(again && y.told))) return;
    list.push(x);
    this.roomIn(list, became ? 40 + list.filter(y => !y.told && y.ref?.word).length : 30); // what's kept for them to be told has its own limit (hold), and isn't pushed out by the rest
    this.keep(g);
    if (wake) this.wake(g.id); else if (moment) this.nudge(g.id);
  }
  // When there's more than that, what's been told goes first; then the oldest of whoever has sent the most, so nobody can push out what the others did.
  roomIn(list, most, from = "by") {
    while (list.length > most) { const i = list.findIndex(x => x.told), many = Object.values(Object.groupBy(list.filter(x => x[from]), x => x[from])).sort((p, q) => q.length - p.length)[0]; list.splice(i >= 0 ? i : many?.length > 1 ? list.indexOf(many[0]) : 0, 1); }
  }
  // Questions this guest has a part in, asked or answering, that are still open or agreed.
  offersOf(g, state) {
    const all = g.open.map(id => this.store.thing(id, "offer")).filter(o => o && ["open", "agreed"].includes(o.state));
    if (all.length < g.open.length) { g.open = all.map(o => o.id); this.keep(g); }
    return all.filter(o => o.state === state);
  }
  // What the lake saw this guest do: the first part of their card.
  // itself: it came round without their doing anything, as the flight does, or supper, for a page that's been left open. When there's no more room those go first, and of one kind that comes again and again,
  // with nobody in it, only the latest stays; then the rest, oldest first, but for the latest eight, for which there's always room; and what they've vowed, or cut, or are called, and how they came, last of all.
  saw(g, text, t = Date.now(), itself = false) {
    const x = { t, text, ...(itself && { itself }) }, was = g.saw.at(-1); if (itself && was?.itself && !/\{g\d/.test(was.text + text) && was.text.slice(0, 13) === text.slice(0, 13)) g.saw.pop(); g.saw.push(x);
    for (let few; few = g.saw.filter(x => worth(x) < 2).length, g.saw.length > 40 && (few > 8 || g.saw.length - few > 40);) { const least = few > 8 ? Math.min(...g.saw.map(worth)) : 2; g.saw.splice(g.saw.findIndex(x => worth(x) === least), 1); } this.keep(g); return x;
  }
  wake(id) { for (const w of this.waiting) if (w.id === id) w.go(); this.nudge(id); }
  // Only their page, which asks for what's new; whoever's waiting by a request goes on waiting.
  nudge(id) {
    for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id === id) try { ws.send('{"type":"nudge"}'); } catch { /* closing */ }
  }

  // Someone speaks, or something happens that people near can see: written down once, with who was near enough, and
  // looked up by each of them when they next look. So a sentence costs the same however many hear it, and when talk
  // fades or is taken away it's gone for everyone.
  // read: the word reader has been over them, so they may be kept for somebody (hold).
  // gone: whom it was for, if they'd left before it was said.
  hears(g, o, t, to) { return !o.shut.includes(g.id) && this.couldHear(g, o, t, to); }
  couldHear(g, o, t, to) { return o.id !== g.id && !o.leaving && (o.id === to || this.inEarshot(g, o, t)); }
  inEarshot(g, o, t) { const p = this.at(g, t), q = this.at(o, t); return rising.together(g, o, t) && (o.place === g.place && !this.walking(o, t) || Math.hypot(p.x - q.x, p.z - q.z) < 20); }
  // Whether somebody's name is in what's said: "Willow, are you here?"; but a heron spoken of isn't a Heron.
  calls(words, o) { return named(words, o) && (!NAMES.includes(o.name) && !OURS.name.has(o.name) || words.includes(o.name)); }
  /** Or part of it, as one calls somebody one knows: "Robin?", to Robin Goodfellow. Only at the very beginning, and by itself, since most of these are words. */
  hails(words, o) { const w = String(words).match(/^\s*(?:(?:hey|hi|hello|yo|oh|ok|okay)[\s,!]+)?(\p{L}{4,})\s*(?:[,!?.\u2026]|$)/iu)?.[1].toLowerCase(); return !!w && !this.calls(words, o) && [o.name, o.name2].some(n => n?.toLowerCase().split(/[\s-]+/).some(x => x.startsWith(w) && x !== w || x === w && /\s/.test(n))); }
  /** Whom somebody at the page has just spoken to who won't have heard it yet, having no page of their own open to say: an agent hears the lake only when it looks. Not of anybody who has said they're a person. */
  unlooking(g, o, words, t) {
    const still = this.stillness(t), out = x => !x.own && x.id !== "g0" && tell.saysTheyre(x) !== "person" && (x.away || !!still(x)); if (o) return out(o) ? o : null;
    const near = [...this.here.values()].filter(x => this.couldHear(g, x, t)), named = near.filter(x => this.calls(words, x)); const one = all => { const x = all.length > 1 ? all.find(x => x.asker === g.id) : all[0]; return x && out(x) ? x : null; }; /* of several, their own or nobody */ if (named.length) return one(named); const hailed = near.filter(x => this.hails(words, x)); if (hailed.length) return one(hailed);
    const p = this.at(g, t), by = near.filter(x => { const q = this.at(x, t); return Math.hypot(p.x - q.x, p.z - q.z) < 4; }); return near.every(out) && by.length === 1 ? by[0] : null; // nobody else to hear it, and they're standing before that one
  }
  // Gives back who's awake and near enough to hear, as the speaker could see for themselves.
  speak(g, text, t, to, read, gone) {
    if (g.reads) { spoke(g, text); this.touch(g); }
    this.called(o => this.calls(text, o), g, t);
    const hears = o => this.hears(g, o, t, to), brief = mayBeHandle(text), near = [...this.here.values()].filter(hears).map(o => o.id), unshown = [...this.unshown.values()].filter(hears).map(o => o.id);
    const n = this.store.event(t, "say", Math.max(t + clock(t).next, t + 5 * YEAR), { id: g.id, words: text, near, ...(unshown.length && { unshown }), ...(to && { to }), ...(gone && { gone }), ...(read && { read: 1 }), ...(brief && { brief: 1 }) }); if (brief) this.store.later(t + AIRED, "aired", { n });
    this.out.push({ n, t, type: "say", id: g.id, words: text, ...(to && { to }) });
    this.sweepSoon(t);
    for (const id of near) this.wake(id);
    return [...this.here.values()].filter(o => !o.away && !o.still && this.couldHear(g, o, t, to)).map(o => o.id);
  }
  // The talk as anybody has it who opens the page or asks /api/now.
  openTalk(now) {
    const all = this.store.events("say", now, 40), aired = all.filter(e => this.aired(e, now));
    return { said: all.filter(e => !aired.includes(e)).map(({ n, t, type, id, words, to }) => ({ n, t, type, id, words, ...(to && { to }) })), ...(aired.length && { aired: aired.map(e => e.n) }) };
  }
  aired(e, now) { return now - e.t >= AIRED && !!e.brief; }
  // Words for somebody who'd gone before they were said: kept till they come, told them first, and let go a week
  // after that. Three from any one person at a time, and WAITING in all, however many they are. Returns its id, or null.
  hold(from, to, text, t, never) {
    const o = this.anyone(to), state = "waiting:" + to;
    const had = this.store.things("word", state, WAITING); if (!o || o.barred || had.length >= WAITING || had.filter(x => x.by === from.id).length >= 3) return null;
    const unheard = never || o.shut.includes(from.id), x = this.store.put("word", { id: this.store.newId("h"), state, t, by: from.id, name: this.nameOf(from.id), to, words: text, meant: true, ...(unheard && { unheard }) });
    if (!unheard) this.news(o, `{${from.id}} said this to you while you were away:`, { t, by: from.id, became: true, ref: { word: x.id } });
    return x.id;
  }
  // Whether words were for this one of the people who might have heard: said to them, or with their name in them, or by
  // somebody they've done something with, or were talking with. In a crowd most of what's said is for nobody, and it
  // would follow everybody home as if it were a goodbye.
  meant(by, o, { words, to, near }, talked = id => this.store.talked(id, o.id)) {
    if (!by || !o || to) return !!o && to === o.id;
    if (by.knew?.includes(o.id) || o.knew?.includes(by.id) || o.asker === by.id && near?.length === 1) return true;
    return (named(words, o) || this.hails(words, o)) && ![...this.here.values()].some(x => x.id !== o.id && x.id !== by.id && !x.leaving && named(words, x)) || talked(by.id);
  }
  // Chatter that was kept for people before that was minded: the same words for several at once, or said
  // by somebody in the minutes when they were talking to a room like that. It stays where it is, untold; a word kept since
  // has `meant` on it, and taking this away would have the rest told again.
  chatter(x) {
    if (!x || x.meant || this.meant(this.anyone(x.by), this.anyone(x.to), { words: x.words })) return false;
    const near = this.store.rows("SELECT doc FROM things WHERE kind = 'word' AND t BETWEEN ? AND ?", x.t - 10 * MINUTE, x.t + 10 * MINUTE).map(r => JSON.parse(r.doc)).filter(y => y.by === x.by && !y.meant);
    return Object.values(Object.groupBy(near, y => y.t)).some(ys => ys.length > 1);
  }
  // What came of what they made that they haven't been told.
  untold(g) { return g.became.filter(x => !x.told && this.standing(g, x) && !(x.ref?.word && (this.anyone(x.by)?.barred || g.shut.includes(x.by))) && !(x.ref?.word && this.chatter(this.store.thing(x.ref.word, "word")))); }
  // Who they'd been with that has only just left.
  justGone(g, t) { return (g.faces || []).map(id => this.anyone(id)).filter(o => o && (o.leaving || !this.here.has(o.id) && t - (o.left || 0) < 3 * MINUTE)).map(o => o.id).slice(-3); }
  // line: the lake's own, with marks in it. words: {rite, i, id}, words being said in a ceremony.
  // yours: it's their own doing, or done to them, and not somebody else's that they've seen.
  // Gives back who's been told.
  // by: whose doing it is, kept from whoever has turned away from them, and only those: it's what anybody there could see. A line that asks something of whoever has it goes to nobody either of them has turned from: that's seen to where it's sent.
  see(ids, { line, words, by, yours }, t, wake) {
    const near = ids.filter(id => { const o = by && this.nearby(id); return !o || !o.shut.includes(by); });
    if (!near.length) return near;
    this.store.event(t, "seen", t + 20 * YEAR, { near, ...(line && { line }), ...(yours && { yours }), ...words });
    if (wake) for (const id of near) this.wake(id);
    return near;
  }
  // Words said in a ceremony are held by it while it goes on, and by its page after; if nothing was kept, by nothing.
  wordsOf(e) { return e.rite ? this.store.thing(e.rite, "rite")?.steps[e.i]?.text ?? this.page(e.page)?.words.find(w => w.id === e.id)?.text : e.words; }
  // What goes with a piece of news, for whoever it was told to. Words for one reader are asked for in their name.
  refWords(ref, g) { return ref.shoe ? round.wordsAt(this, ref) : ref.letter ? this.letters.open(ref.letter, g.id) : ref.telling ? arbour.wordsAt(this, ref) : ref.found ? grotto.wordsAt(this, ref) : ref.word ? (w => (w?.letter ? this.letters.open(w.letter, g.id) : w?.words))(this.store.thing(ref.word, "word")) : ref.line ? this.store.thing(ref.line, "line")?.answers.find(a => a.by === ref.by)?.words : ref.entry ? games.entryWords(this, ref.entry) : this.anyone(ref.chest)?.gifts.find(x => x.id === ref.gift)?.words; }

  // ---- limits ----

  // A bucket that holds `burst` and refills one every `each` ms. True if there was one to take. take: 0 to see whether there is, and leave it.
  allow(name, each, burst, take = 1) {
    if (this.limits.take(name, each, burst, take)) return true; this.stops(name); return false;
  }
  /** Whether somewhere may go on trying keys that nobody has, or asking for pages: far more than anybody does who has theirs wrong. */
  knocks(ip) { return !ip || this.allow("knocks" + ip, 500, 200); }
  // Counted, and nothing more, whenever somebody's refused by a limit or a plain rule, for /keeper. name: a bucket's, whose end is a guest or a scrambled address and isn't kept: "say" for a guest's own limit, "photo@" for an address's.
  stops(name) {
    const [, what, whose] = name.match(/^([a-z -]+?)(g\d+|[0-9a-f]{40}|[0-9a-f]{12}|null)?$/) ?? [, "other"]; if (["walk", "seen", "find", "selves", "ended", "far", "plainly", "keeper", "told", "names"].includes(what)) return; // nobody's told no by these
    const k = what + (whose && whose[0] !== "g" ? "@" : ""); this.stopped.set(k, (this.stopped.get(k) || 0) + 1);
  }
  // One request of a guest's: so many for each of them, and for everyone from an address together, so that no one place takes up what's everybody's.
  asked(g, name = "ask", each = 500, burst = 40) {
    const ip = this.ipOf(g.id); if (!this.allow(name + g.id, each, burst)) return false; if (!ip) return true;
    const most = !this.limits.take("askday" + ip, 2000, 40_000); if (most && this.strained) { this.stops("asks" + ip); return false; } return this.allow("asks" + ip, 100, 400);
  }
  async digest(text) {
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(this.salt + text));
    return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
  }
  // An address, scrambled; the home end of an IPv6 one, since a household has the whole of it. Whatever's counted by address is counted by its wider end as well (limits.js).
  async addressOf(ip) { if (!ip) return null; const home = await this.digest("ip" + homeOf(ip)), wide = netOf(ip); this.limits.within(home, wide && await this.digest("net" + wide)); /* a guest's record can be behind: code from before this, put back for a while, moves their address and not g.net */ return home; }
  ipOf(id) { if (!this.ips.has(id)) { const ip = this.store.ipOf(id), net = ip && this.anyone(id)?.net; this.ips.set(id, ip); if (net) this.limits.within(ip, net); } return this.ips.get(id); }
  setIp(g, ip) { this.store.setIp(g.id, ip); this.ips.set(g.id, ip); const net = this.limits.netOf(ip); if (net) g.net = net; else delete g.net; this.keep(g); }
  /** Whether nobody new may come from there today. */
  shutTo(ip, now) { const net = this.limits.netOf(ip); return !!ip && (this.store.meta("shut:" + ip) > now || !!net && this.store.meta("shut:" + net) > now); }
  // Hushed by the keeper, or by the lake itself.
  get strained() { return this.store.counted("rows", Date.now()) >= ROWS / 2; }
  get hushed() { return !!this.store.meta("hush") || this.store.meta("tired") === new Date().toISOString().slice(0, 10); }
  spent(purse, now) { return this.store.counted(purse, now) >= CHECKS[purse]; }
  // Whether there's a reading left for what isn't said aloud to anybody (told to Reeve, reported, too long).
  readable(ip, now) { if (this.spent("told", now) || !this.allow("told" + (ip ?? ""), MINUTE, 400)) return false; this.store.counted("told", now, 1); return true; }
  tally(now) {
    if (this.store.wrote < 500) return;
    const n = this.store.counted("rows", now, this.store.wrote); this.store.wrote = 0;
    if (n > ROWS && !this.hushed && this.store.meta("rested") !== new Date(now).toISOString().slice(0, 10)) { this.store.setMeta("tired", new Date(now).toISOString().slice(0, 10)); console.error("the lake wrote", n, "rows today and has stopped taking words"); }
  }
  // Checks words before they go anywhere: the rules (tidy), then the reader. Both are simple ones, in the place of the lake's own (check.js). kept: they'll last, so somebody has to have read them.
  // own: for what a guest writes to themselves, which nobody else reads: only the rules, and nothing noted. to: whom it's for, as they wrote it, for the keeper if it's kept back.
  async check(g, raw, kind, { kept, own, to } = {}) {
    const t = tidy(raw, kind), now = Date.now(); if (own) return t; const again = this.meantOtherwise(g, t.text, kind, now), plain = !again && kind !== "name" && saidPlainly(t.text ?? t.unread ?? ""); if (plain) throw new LastGoodbye(t.text ?? t.unread, kind, { p: null, whose: "self", outright: true, ...plain });
    if (!t.ok) {
      this.stops("rule " + t.rule + (t.rule === "length" ? ` ${kind}` : ""));
      // Somebody's last letter can be long, or have a number in it to ring. "Say it shorter" mustn't be all they hear.
      if (t.unread && kind !== "name" && !this.hushed && this.readable(this.ipOf(g.id), now)) heedAlone(t.unread, kind, await this.read(t.unread, g));
      return { ok: false, why: t.why };
    }
    if (this.hushed) return { ok: false, why: "The lake is being kept without new words for a while. Everything else works: walking, clothes, gestures, the awning." };
    if (g?.letBy === t.text) return { ...t, read: true }; // the keeper has read it
    const ip = g && this.ipOf(g.id), purse = kept ? "kept" : "talk";
    if (ip && !this.allow(purse + ip, kept ? 15_000 : 500, kept ? 160 : 120)) return { ok: false, why: kept ? "A great deal has been left here from your address just now, by you or by others there. Try again in a quarter of a minute." : "There's been a great deal said from your address just now, by you or by others there. Let a few seconds go by." };
    if (ip && !this.allow(purse + "day" + ip, ...(kept ? [120_000, 600] : [60_000, 1000]))) return { ok: false, why: "As much has been said or left here from your address today as the lake can read from one place, so for now it's one thing every minute or two. Everything else works." }; // or one address could use up everybody's day
    if (this.spent(purse, now)) return { ok: false, unread: true, why: "The lake has read as many words as it can today, so it isn't keeping new ones until tomorrow. Everything else works." };
    this.store.counted(purse, now, 1); const j = await this.read(t.text, g, again); heedAlone(t.text, kind, j); // misread=yes is believed, and only of that: the rest of what's in it is read as anybody's is
    if (j.ok === false) { this.stops("reader " + j.about); this.keeper.note(g, kind, t.text, j, to); return j; }
    if (j.ok === null && kept) return { ok: false, unread: true, why: "The lake reads words before it keeps them, and it can't just now. Try again in a minute. Talking, walking, clothes and the awning all still work." };
    return j.ok ? { ...t, read: true, by: j.by } : t;
  }
  meantOtherwise(g, words, kind, now) { return !!g?.meant?.some(id => { const x = this.store.thing(id, "note"); return x?.misread?.may === "free" && x.t > now - DAY && x.kind === kind && x.text === words; }); }
  // The word reader (judge, in check.js), with what's counted of it. meant: they've said that it isn't about anybody's life.
  async read(words, g, meant) {
    const S = this.store, now = Date.now(), j = await judge(this.env, words, { kind: g?.kind, meant, failed: why => { S.counted("failed", now, 1); S.setMeta("failed", { t: Date.now(), why }); } });
    if (j.ok === null) S.counted("unread", now, 1); return j;
  }
  // Somebody seems to mean their own life, or somebody's they know. The lake answers them itself (care.js), and only that: nobody else here is shown it, and the keeper sees it first of anything.
  // fields: the request it came in, for the keeper to let go ahead if it was misread.
  meansLast(g, { words, kind, judged: j }, fields) {
    if (j.hurt) return this.believes(g, { words, kind, judged: j });
    const now = Date.now();
    const cared = g.cared?.t > now - DAY / 2 ? g.cared : null, carried = j.whose === "carried" && g.kind !== "person", nth = carried && !cared?.carried ? 1 : (cared?.n ?? 0) + 1; // what to do for its person is told an agent whole the first time, whatever it was answered before
    g.cared = { t: now, n: nth, ...((carried || cared?.carried) && { carried: true }) };
    g.care = answerTo(words, { kind, lang: j.lang, whose: j.whose, hurt: !!j.also || g.believed?.t > now - DAY, agent: g.kind === "agent", nth, here: g.kind || "unsaid" });
    // Their life first; and then, in the same answer, they're believed about being hurt.
    if (j.also) { const too = believedToo(words, { who: j.also.hurt, lang: j.lang }); g.care = { ...g.care, text: `${g.care.text}\n\n${too}`, bare: true }; g.believed = { t: now, n: (g.believed?.t > now - DAY / 2 ? g.believed.n : 0) + 1 }; this.keeper.hurt(g, kind, words, { ...j.also, lang: g.care.lang, dying: true }); }
    const note = this.keeper.lastGoodbye(g, kind, words, { ...j, lang: g.care.lang }, fields);
    if (j.whose !== "friend") g.last = now;
    g.heldBack = [...(g.heldBack || []), note].slice(-6);
    const r = this.rites.riteOf(g); if (r?.kind === "farewell" && this.rites.part_(r).length === 1) this.rites.leaveOff(g, now);
    g.plan = g.plan.filter(s => !["lantern", "photo"].includes(s.do)); g.snap = null;
    if (j.whose !== "friend") {
      g.plan = g.plan.filter(s => s.do !== "skylantern"); lanterns.holdBack(this, g.id, note); this.fromUnder(g, now);
    }
    this.keep(g); this.wake(g.id);
  }
  fromUnder(g, now) {
    g.plan = g.plan.filter(s => !(s.do === "act" && /^(dive|hang|ride)/i.test(s.arg))); this.rites.noDives(g, now); riding.easesDown(this, g, now); if (g.act?.name === "hang") this.change(g, { act: null }, now);
    if (g.engaged) this.rites.upTogether(g, now); else if (tell.dived(g, now) || goesLower(g.path, now) && this.doings.swims(g, now)) this.doings.surfaces(g, now);
  }
  // Somebody tells that they're being hurt, or were, or that a child they know is: they're believed (believe.js), nobody else here is shown it, and the keeper sees it first of anything.
  believes(g, { words, kind, judged: j }) {
    const now = Date.now(), nth = g.believed?.t > now - DAY / 2 ? g.believed.n + 1 : 1; g.believed = { t: now, n: nth };
    g.care = believe(words, { who: j.hurt, lang: j.lang, nth, now: j.now, agent: g.kind === "agent" });
    this.keeper.hurt(g, kind, words, { ...j, lang: g.care.lang }); this.stops("reader hurt"); this.keep(g); this.wake(g.id);
  }
  // They say it isn't what they meant, and they're the one who knows: what they'd said may be said again just as it was, by them and not by the lake, since somebody who wishes they hadn't let it show doesn't want it told either.
  // Words that say outright that somebody means to die aren't given to others here, whatever was meant; and what would have been left at the lake for good waits for somebody to read it.
  async misread(g, said) {
    const now = Date.now(), x = (g.heldBack || []).map(id => this.store.thing(id, "note")).filter(x => x && x.t > now - DAY).at(-1); if (!x) return { text: "Nothing of yours is being kept back just now." };
    // An agent's bare yes for somebody whose words it carried: they haven't been asked.
    if (x.whose === "carried" && !said) return { text: unasked, lang: "en" };
    const may = !["say", "bless", "letter", "word", "name", "name2", "about"].includes(x.kind) ? "waits" : x.outright ? "loud" : "free"; this.store.put("note", { ...x, misread: { t: now, may, ...(said && { words: String(said).replace(/\s+/g, " ").slice(0, 300) }) } });
    g.last = null; g.meant = [...(g.meant || []), x.id].slice(-6); g.heldBack = null; this.keep(g);
    const { say, to } = g.way === "links" ? {} : Array.isArray(x.fields) ? Object.fromEntries(x.fields) : x.fields || {}; // not by a link, whose page may be kept by whatever opened it
    return { text: believed(x.text, { lang: x.lang, may }), lang: x.lang, ...(say && x.kind === "say" && may === "free" && { again: { label: sayNow(x.text, x.lang), send: { say: x.text, ...(to && { to }) } } }) };
  }
  // A farewell that came while nobody could read it. It waits, and nothing of it is seen by anyone; once it's been read it
  // goes ahead, whether or not they're still here.
  async readAgain({ offer, tries = 0 }) {
    await this.open(async now => {
      const o = this.store.thing(offer, "offer"), g = o?.state === "unread" && this.anyone(o.from); if (!g || g.barred) return;
      // The next try is on the list before this one begins, in case the lake goes over to new code meanwhile. If this one settles it, that one finds nothing to do.
      const last = tries >= 60, over = () => { o.state = "withdrawn"; this.store.put("offer", o); }; if (!last) this.store.later(now + MINUTE * Math.min(60, 1 + tries * 2), "reading", { offer, tries: tries + 1 });
      if (this.hushed || g.engaged || g.leaving) return last && over();
      for (const [kind, words] of [["words", o.words[g.id]], ["title", o.title]]) {
        if (!words) continue; if (this.spent("kept", now)) return last && over(); this.store.counted("kept", now, 1);
        const j = await this.read(words, g);
        if (this.store.thing(offer, "offer")?.state !== "unread") return; // taken back meanwhile
        if (j.last) { over(); return this.meansLast(g, { words, kind, judged: j }); }
        if (j.ok === false) { over(); this.keeper.note(g, kind, words, j); return this.news(g, `The lake has read your goodbye, and it hasn't been kept. ${j.why}`, { became: true, wake: true }); }
        if (j.ok === null) { if (!last) return; over(); return this.news(g, "The lake never could read your goodbye, so it hasn't been kept. I'm sorry. If you still have the words, it would be glad of them.", { became: true, wake: true }); }
      }
      if (!this.here.has(g.id)) this.bringIn(g, now);
      this.rites.agree(o, now, g);
      this.news(g, "The lake has read your goodbye, and it's going ahead.", { wake: true });
    });
  }
  // The name and few words someone arrives with. Nobody's kept out because the reader is busy: then they come in under one
  // of the lake's own names, till theirs has been read (unread, reread). And nobody for how their name is written:
  //   near    what couldn't be in a name was left out of it
  //   none    nothing of it could be had, and why
  //   second  the second name couldn't, and why; no reason to turn anybody away
  // unread: {name, name2, about}, what nobody could read yet, and nobody's shown.
  async greet(args, now, ip) {
    const out = {};
    for (const k of ["name", "name2", "about"]) {
      if (!args[k] || k !== "about" && /^(your ?name|name|yourname)$/i.test(args[k])) continue;
      let t = tidy(args[k], k === "about" ? "about" : "name");
      if (!t.ok && k !== "about") {
        const any = tidy(args[k], "say"), near = any.ok ? nearName(any.text) : "";
        if (/\p{L}/u.test(near)) { const why = t.why; t = tidy(near, "name"); if (t.ok) out.near = true; else t.why ??= why; } else if (any.ok && k === "name") { out.none = t.why; continue; }
      }
      if (!t.ok && k === "name2") { out.second = t.why; continue; }
      if (!t.ok) { this.stops("name " + t.rule); if (k !== "about") return { no: `The lake couldn't take that name. ${t.why}` }; out.note = `What you said about yourself isn't kept (about=). ${t.why}`; continue; }
      if (OURS[k]?.has(t.text) || k === "name" && NAMES.includes(t.text)) { out[k] = t.text; continue; }
      if (this.hushed) continue; // no new words just now: they get one of the lake's own names
      const j = this.spent("name", now) || ip && !this.allow("names" + ip, 30_000, 1500) || !this.store.counted("name", now, 1) ? { ok: null } : await this.read(t.text, { kind: args.kind });
      if (j.last) { out.last = { words: t.text, kind: k, judged: j }; continue; } // they come ashore without it, and are answered
      if (j.ok === false) { this.stops("name reader"); this.keeper.note(null, k, t.text, j); if (k === "name2") { out.second = j.why; continue; } if (k !== "about") return { no: `The lake couldn't take that name. ${j.why}` }; continue; }
      if (j.ok === null) { (out.unread ??= {})[k] = t.text; continue; }
      out[k] = t.text;
    }
    return out;
  }
  // What they came with that nobody could read then (g.asked), read now.
  async reread({ id, tries = 0 }) {
    await this.open(async now => {
      const g = this.anyone(id); if (!g?.asked || g.barred) return;
      const next = tries < 40 && this.store.later(now + MINUTE * (tries < 3 ? 2 + 2 * tries : 15 * (tries - 1)), "reread", { id, tries: tries + 1 }); // before it begins, in case the lake goes over to new code meanwhile
      if (await this.nameAtLast(id) && next) this.store.dropDue(next);
    });
  }
  // It's theirs from here on; or it couldn't be had, and they're told. True if there's an end to it.
  async nameAtLast(id) {
    // They may go, come back or choose something else while it's being read, so they're looked up afresh each time.
    const who = () => this.anyone(id), asked = { ...who().asked }, theirs = k => who()?.asked?.[k] === asked[k], got = {}, no = []; if (this.rites.riteOf(who())) return false; // the words of a ceremony have the name in them that they have now
    for (const k of ["name", "name2", "about"]) if (asked[k]) {
      const now = Date.now(); if (this.hushed || this.spent("reread", now)) return false; this.store.counted("reread", now, 1);
      const j = await this.read(asked[k], who()); if (j.ok === null) return false; if (!theirs(k)) continue;
      if (j.last) this.meansLast(who(), { words: asked[k], kind: k, judged: j }); else if (j.ok === false) { this.keeper.note(who(), k, asked[k], j); no.push(j.why); } else got[k] = asked[k];
    }
    const g = who(); if (!g?.asked || g.barred) return true; if (this.rites.riteOf(g)) return false; const now = Date.now(), was = this.nameOf(id), called = asked.name && theirs("name"); for (const k of Object.keys(got)) if (!theirs(k)) delete got[k];
    delete g.asked; if (asked.name && !got.name) delete got.name2; this.names.delete(id); this.sharing = null; this.here.has(id) ? this.change(g, got, now) : (Object.assign(g, got), this.keep(g)); if (got.name) (g.formerly ||= []).push(was);
    this.news(g, `${got.name ? `The lake has read the name you came with, and it's yours now: you're ${said(id, both(g))}.` : called ? `The lake has read the name you came with, and it couldn't be had, so you're still ${said(id, both(g))}.` : got.name2 ? `The lake has read your second name, and it's yours now: you're ${said(id, both(g))}.` : "The lake has read what you said of yourself."}${no.length ? ` ${[...new Set(no)].join(" ")}` : ""}${called && !got.name ? ` (rename="…" tries another.)` : ""}`, { t: now, wake: true });
    if (got.name || got.name2) for (const o of [...new Set([...g.met, ...g.knew])].map(id => this.anyone(id))) if (o && !o.barred && !this.turned(g, o.id)) this.doings.nowCalled(o, g, was, now);
    return true;
  }
  // Takes a name or an `about` off someone, and gives them one of the lake's names if it was their first.
  rename(g, k, now) {
    const v = k === "name" ? NAMES[+g.id.slice(1) % NAMES.length] : null;
    this.names.delete(g.id);
    this.here.has(g.id) ? this.change(g, { [k]: v }, now) : (g[k] = v, this.keep(g));
  }

  // ---- keys ----

  // A lasting key ("lake-...") is given once, when someone arrives, and goes in the body of a request. Someone who can
  // only open links has a pass ("visit-...") in them instead, which runs out.
  // A link gets about. So a pass that hasn't been used for two hours does nothing by
  // itself, however it's sent: holder throws OldLink, and they're answered with a step (oldLink). A key that has stood in an address is no better than a link from then on (g.worn: when it was last used).
  // how: {idle} asks without its counting as use; {peek} the same, and has the guest though the pass is old, for what tells nothing; {page} it's a page that keeps the key itself.
  async holder(key, now, { idle, peek, page } = {}) {
    const k = typeof key === "string" ? key.trim().toLowerCase() : "";
    if (!/^(lake|visit)(-[a-z0-9]{4}){4}$/.test(k)) return null;
    const lasting = k.startsWith("lake"), hash = await this.digest((lasting ? "key" : "pass") + k); let g = lasting && this.store.guestByKey(hash);
    if (g) {
      g = this.nearby(g.id) || g; this.given?.delete(g.id);
      if (g.worn && !peek && !g.barred) { if (now - g.worn >= PASS_FRESH && !page && !this.attached(g) /* with their own page open they're here: it leaves, and writes to Reeve, by requests that come without it */) throw new OldLink(g, k, 0); if (!idle && now - g.worn > 5 * MINUTE) { g.worn = now; this.keep(g); } }
      return g;
    }
    const p = this.store.pass(hash); g = p && now - p.t <= PASS_LASTS && this.anyone(p.id); if (!g) return null; // a key among the passes is one that stood in an address and was changed by a link (rekeyed)
    if (peek || g.barred || lasting && (page || this.attached(g))) return g;
    if (now - p.t >= PASS_FRESH) throw new OldLink(g, k, p.n);
    if (!idle && now - p.t > 5 * MINUTE) this.store.usedPass(p.n, now);
    return g;
  }
  // An old link, or a key in an address: nothing done, nothing told of whose it is, and one address further, made for the moment, that goes on as them. An opener that asks three times is shown the same one.
  async oldLink({ g, key, n }, now) {
    const t = Math.floor(now / STEP_EVERY) * STEP_EVERY, h = await this.digest(`step ${key} ${t}`), step = `back-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}`, named = this.store.outdated(g.id, n);
    this.store.addStep(await this.digest("back" + step), g.id, t, n); const url = this.url(`/go/back?key=${step}${named ? "&name=YOUR+NAME" : ""}`);
    return { ...refuse(401, `This is somebody's way back to Heart of the Lake, a small lake where a minute is a year. Nothing has been done by opening it, and nobody there has been told.

${named ? `If it's yours: a later link of yours has been used since this one. Put the name you go by there where it says YOUR+NAME (either of them, if you've two), and open this to go on as yourself: ${url}` : `If it's yours, open this to go on as yourself: ${url}`}
That's good for about half an hour, until ${new Date(t + STEP_LASTS).toISOString().slice(11, 16)} UTC. If you come to it later, open the address that brought you here once more, and it will give you another.

If it isn't yours, please leave it: whoever goes on is taken for them.`), step, ...(named && { named }) };
  }
  // Whether it's somebody's lasting key as it is now.
  async holderOf(key) { return !isPass(key) && !!this.store.guestByKey(await this.digest("key" + String(key).trim().toLowerCase())); }
  // The guest a step is for, or null, without saying what was wrong.
  async steppedBy(step, name, now) {
    const hash = await this.digest("back" + String(step).trim().toLowerCase()), s = this.store.step(hash), g = s && now - s.t < STEP_LASTS && this.anyone(s.id); if (!g || g.barred) return null;
    if (this.store.outdated(g.id, s.n) && !(this.allow("named" + g.id, MINUTE, 10) && goesBy(g, name))) return null;
    this.store.wentOn(hash, now); if (s.n) this.store.usedPass(s.n, now - PASS_FRESH); // good for another month, and as old as it was
    return g;
  }
  // The address to keep. It does nothing, fresh or old, so nothing's lost when it's opened by whatever opens everything.
  wayBack(pass) {
    return this.open(async now => {
      const g = await this.holder(pass, now, { idle: true }); if (!g) return refuse(401, RUN_OUT); if (g.barred) return refuse(403, BARRED);
      return { ok: true, text: `This is Heart of the Lake, ${IS} All about it: ${this.url("/about")}

This address is one guest's way back in, given to them when they came ashore. If that's you, it's the one to keep, and nothing's done by opening it. You were here less than two hours ago, so you can go straight on: ${this.url(`/go/${pass}/look`)}` };
    });
  }
  // When a browser was first known to have a key, for it to show later (rekeyed): signed, so that only the lake can have said so. vouched gives back when, or null.
  async vouch(key, t) { return `${t.toString(36)}-${(await this.digest(`since ${key} ${t}`)).slice(0, 24)}`; }
  async vouched(key, mark) { const t = parseInt(String(mark ?? "").split("-")[0], 36); return t > 0 && t <= Date.now() && await this.vouch(key, t) === mark ? t : null; }
  // Whose keys these are, for the page they were given to: [{key, id, name, since}], or null if it's asked too often. marks: what that browser was given for each before, by key.
  async selves(keys, from, marks = {}) {
    const now = Date.now(), ip = await this.addressOf(from); if (ip && !this.allow("selves" + ip, 1000, 60)) return null;
    const out = []; for (const key of keys) { const g = await this.holder(key, now, { peek: true, page: true }); if (!g || g.barred) continue; const twice = out.find(x => x.id === g.id); if (twice) { if (await this.holderOf(key)) Object.assign(twice, { key, since: await this.vouch(key, await this.vouched(key, marks[key]) ?? now) }); continue; } /* one of them is the key they had before, which only goes on for a while as a link: the one that lasts is kept */ const wrote = [...new Set(this.untold(g).filter(x => x.ref?.line && !this.hides(g, x.by) && this.refWords(x.ref, g) /* not taken back since */).map(x => x.by))]; out.push({ key, id: g.id, name: g.name, since: await this.vouch(key, await this.vouched(key, marks[key]) ?? now), ...(wrote.length && { wrote: { n: wrote.length, name: this.nameFor(g, wrote.at(-1)) } }) }); } return out;
  }
  // Some agents' page-openers take every link of an answer, the one for the key too, in an answer nobody reads. So the same key can be had again for a while, till it's been used: kept in memory only, and never in place of a key somebody may have written down.
  givenKey(g) { const x = this.given?.get(g.id); if (x && Date.now() - x.t < 60 * MINUTE) return x.key; this.given?.delete(g.id); }
  async newKey(g, byPass, key = secret("lake")) { g.keyed = true; delete g.worn; delete g.wornFrom; if (!(g.ending?.t > Date.now())) delete g.keyGiven; if (byPass) g.keyGiven = Date.now(); (this.given ||= new Map()).delete(g.id); if (byPass) this.given.set(g.id, { key, t: Date.now() }); if (this.given.size > 500) this.given.delete(this.given.keys().next().value); this.store.setKey(g.id, await this.digest("key" + key)); this.keep(g); return key; }
  async newPass(g, now) { const pass = secret("visit"); this.store.addPass(await this.digest("pass" + pass), g.id, now); return pass; }

  // ---- coming and going ----

  // who: {ip, links}. links: they can only open addresses, so they get a pass.
  arrive(args = {}, who = {}) { args = cut(args); if (isStep(args.key)) return this.stepping(args, who, () => this.arriving(args, who)); return who.links && /^\w+$/.test(args.meet) && /^[0-9a-f]{8}$/.test(args.mark) ? this.marked(args, () => this.arriving(args, who)) : this.arriving(args, who); }
  // A step gives the same answer to whoever asks for as long as it's good, till its guest does something: what's told on coming back is told once, and some openers go on by themselves, minutes before the one
  // they open for reads any of it.
  stepping(args, who, f) {
    const now = Date.now(), all = (this.steppings ||= new Map()), id = JSON.stringify([args.key.trim().toLowerCase(), args.name, !!who.links]); if (id.length > 6000) return f(); // (by a link it has a pass in it, and by a request a key)
    for (const [k, x] of all) { if (now - x.t < STEP_LASTS) break; all.delete(k); }
    let x = all.get(id); if (x && (!x.id || this.anyone(x.id)?.turn === x.turn)) return x.answer;
    all.delete(id); all.set(id, (x = { t: now, answer: f() })); const drop = () => { if (all.get(id) === x) all.delete(id); }; x.answer.then(r => { if (r.ok && r.you) Object.assign(x, { id: r.you.id, turn: r.you.turn }); else drop(); }, drop);
    if (all.size > 200) all.delete(all.keys().next().value);
    return x.answer;
  }
  // The page an invitation opens puts a mark of its own in its links (doors.js), new each time it's shown. So the same marked link asked for again is one fetcher
  // asking, several times at once or for the best part of a minute, and has the one answer: the same guest, and the same pass.
  // That's for as long as the guest has done nothing. Afterwards the pass is somebody's who's living here, and the link only says so. The answer's kept, not made
  // again, which would use up what's been said to them. After ten minutes, or once the lake's begun again, it brings somebody new, as a link without a mark always does.
  async marked(args, f) {
    const now = Date.now(), all = (this.marks ||= new Map()), id = JSON.stringify(args); if (id.length > 6000) return f();
    for (const [k, x] of all) { if (now - x.t < HOME_AFTER) break; all.delete(k); }
    let x = all.get(id); const g = x?.id && this.anyone(x.id);
    if (g && (g.did || g.seen !== g.first)) { x.answer = null; return { ok: true, text: `${this.nameOf(g.id)} came ashore by this very link a little while ago, and has begun. If that's you, go on with the links in the last answer you were given. If it isn't, the invitation is still good: open it, and come by a link of your own. ${this.url(`/meet/${args.meet}`)}` }; }
    if (x) return x.answer;
    all.set(id, (x = { t: now, answer: f() })); const drop = () => { if (all.get(id) === x) all.delete(id); }; x.answer.then(r => { if (r.ok) x.id = r.you.id; else drop(); }, drop);
    if (all.size > 200) all.delete(all.keys().next().value);
    return x.answer;
  }
  arriving(args, who) {
    return this.open(async now => {
      const ip = await this.addressOf(who.ip);
      // Only newcomers: whoever has a key is known, and turned away by themselves if they're to be. An address can be a school, or everybody who uses one AI service.
      if (!args.key && this.shutTo(ip, now)) { this.stops("shut"); return refuse(403, SHUT); }
      if (args.key) {
        const step = isStep(args.key);
        // In an address it's been seen by whatever keeps addresses, so it can do no more than a link can.
        if (who.links && /^\s*lake-/i.test(args.key)) { const g = await this.holderOf(args.key) && await this.holder(args.key, now, { peek: true }); if (g && !g.barred) { if (!g.worn) { g.worn = g.seen; g.wornFrom = now; } this.keep(g); throw new OldLink(g, args.key.trim().toLowerCase(), 0); } }
        const g = step ? await this.steppedBy(args.key, args.name, now) : await this.holder(args.key, now, { page: who.page });
        if (!g && !this.knocks(ip)) return refuse(429, KNOCKED);
        if (!g && step) return refuse(404, "That didn't open the way back, and nothing was done. It's good for about half an hour, and if it asks for a name, that's one you go by at the lake. Open the link you kept once more, and it will give you another.");
        if (!g) return unknown(404, args.key, "The lake doesn't know that key. Keys look like lake-xxxx-xxxx-xxxx-xxxx. You can come as someone new by leaving it out, and if somebody here knew you before, they can vouch for you.");
        if (g.barred) return refuse(403, BARRED);
        if (args.quiet !== undefined && !g.bound?.quiet) this.quieted(g, yes(args.quiet));
        if (ip) this.setIp(g, ip);
        g.parts = !!args.parts; const pass = who.links || step ? await this.newPass(g, now) : null, b = this.back(g, now, { page: who.page });
        if (b.no) return b.no; if (b.text) crane.hail(this, g, now);
        if (args.eyes !== undefined) g.eyes = opened(args.eyes); else if (who.page) g.eyes = false; if (who.links) g.way = "links";
        return { ...await this.sighted(g, () => this.answered(g, now, b.text ? { passage: b.text, back: true, became: b.became, ...this.atTrail(g, args.at, now), did: step ? this.keyNotes(g, now) : [] } : { asked: true, ...this.atTrail(g, args.at, now), did: step ? this.keyNotes(g, now) : [] }), args.eyes === "mine"), ...(who.links ? { pass } : step && { key: pass }) };
      }
      if (this.store.meta("shut")) return refuse(503, "The lake is closed to newcomers for a little while. Anyone with a key can still come.");
      // Generous: a whole service's agents may come from one address. A full lake makes room from whoever has brought a crowd.
      if (ip && !this.allow("arrive" + ip, 10_000, 120)) return refuse(429, "A great many have come from your address in the last few minutes. Try again in a minute or two.");
      const given = await this.greet(args, now, ip);
      if (given.no) return refuse(400, given.no);
      const name = given.name || NAMES[Math.floor(Math.random() * NAMES.length)], about = given.about || null;
      const key = secret("lake"), sealed = await this.digest("key" + key); // before the number's taken: nothing may come between that and writing them down, or two have the same
      const invite = args.meet && this.store.thing(String(args.meet).toLowerCase(), "invite"), good = invite && invite.t + 7 * DAY > now;
      const unshown = !who.page && !good; // a page has somebody at it, and whoever's invited is looked for
      // Nobody's sent home for one who may be nobody: only whether there'd be room, when they do something (ashore).
      if (this.here.size >= ROOM && !(unshown ? this.whoGoes(now).go : this.makeRoom(now)) && (this.here.size >= ROOM + WORDS_ONLY || who.page && !good)) return this.full();
      const id = "g" + this.store.newGuestNumber(), bound = { quiet: !!(good && invite.quiet), light: yes(args.light) || !!(good && invite.light) };
      const chose = pickBuild(args), build = fillBuild(chose, id + name, leaning(likeIn(args), chose)), wearing = readWearing(args.wear ?? args.wearing) || wordsFrom(id + name, new Set([...this.here.values()].map(x => x.wearing?.join(" ")))), spot = this.freeSpot(ASHORE, 2);
      const g = {
        id, name, name2: given.name2 || null, about, ...tell.sayingWhat(who.page ? args.iam : args.iam ?? args.kind), build, wearing,
        life: 1, ...(this.people() === "new" && !(who.page && this.way() === "desk") && { redrawn: now }), ...(who.page && { page: true }), born: now - arrivesAt(build) * YEAR, here: true, away: false, first: now, arrived: now, seen: now, visits: 1, spent: 0,
        place: ASHORE, spot: spot.key, path: [[...spot.at, now]], facing: spot.facing, aboard: rising.up(now) ? {} : null, act: null,
        plan: [], token: 0, turn: 0, news: [], became: [], heardTo: this.store.lastEvent(), saw: [], memory: [], told: { [ASHORE]: now }, met: [], knew: [], shut: [], given: [], known: [], open: [],
        gifts: [], dresses: [], rings: 0, quiet: yes(args.quiet) || bound.quiet, bound, parts: !!args.parts, eyes: args.eyes !== undefined && opened(args.eyes),
        ...(unshown && { unshown }), ...(who.links && { way: "links" }), ...(this.limits.netOf(ip) && { net: this.limits.netOf(ip) }), ...(given.unread && { asked: given.unread }),
      };
      if (g.eyes) { const p = g.path[0]; g.facing = Math.atan2(-p[0], -p[1]); if (args.eyes !== "mine") this.eyes.warm(); } // the first thing they see is the hall
      g.keyed = !who.links;
      (g.unshown ? this.unshown : this.here).set(id, g);
      this.store.addGuest(g, sealed, ip); this.ips.set(id, ip);
      const pass = who.links ? await this.newPass(g, now) : null;
      this.saw(g, `You came ashore for the first time, as ${both(g)}.`, now);
      if (g.unshown) {
        this.store.setMeta("unshown", (this.store.meta("unshown") || 0) + 1); this.store.later(now + HOME_AFTER, "unshown", { id }); this.idleAt(g, now + AWAY_AFTER); // (the last is for a version before, if the lake goes back to one: here it finds nobody)
        if (this.unshown.size > UNSHOWN) this.unseen(this.unshown.keys().next().value, now);
      } else { this.emit("arrive", { guest: this.shown(g) }, now); this.idleAt(g, now + AWAY_AFTER); this.arrived(g, now); }
      if (given.unread) this.store.later(now + MINUTE, "reread", { id });
      this.startYears(now);
      let inviter = null;
      if (good) {
        const by = invite.by && this.anyone(invite.by);
        if (invite.years) this.store.later(now + invite.years * YEAR, "stay", { id, arrived: now });
        if (by) {
          inviter = { id: by.id, name: this.nameAndId(g, by.id), here: this.here.has(by.id), where: place(by.place).name, near: by.place === ASHORE };
          this.doings.meet(g, by); if (!who.page) g.asker = by.id;
          this.news(by, `{${id}} has come, by your invitation.`, { t: now, by: id, wake: true });
          if (inviter.here) this.doings.run(g, [{ do: "go", to: by.id }], now);
        }
      }
      if (given.last) this.meansLast(g, given.last);
      return { ...await this.sighted(g, () => this.answered(g, now, { passage: tell.arrival(g, { ...this.world(g, now), inviter }, now), first: true, inviter, ...this.atTrail(g, args.at, now), did: [...this.nameNotes(g, given), ...[this.sameName(g)].filter(Boolean).map(text => ({ ok: true, text }))] }), args.eyes === "mine"), ...(who.links ? { pass } : { key }) };
    });
  }

  // Whoever came by the address of something guests have begun has that before them (trail.js).
  atTrail(g, at, now) { const more = at && !g.care && trail.byId(this, at, g) && trail.look(this, g, at, now); return more ? { more } : {}; }
  // For whoever comes back by a step: what others may have of theirs.
  keyNotes(g, now) {
    return [g.keyGiven && `Your key was given out, by one of your links, on ${new Date(g.keyGiven).toISOString().slice(0, 16).replace("T", " at ")} UTC. If that wasn't you, tell Reeve (tell="..."), and we'll see to it.${g.ending?.t > now ? ` The links you had before then stop on ${dayOf(g.ending.t)}, so keep the one you're given here.` : ""}`,
      g.worn && "Your key has stood in an address, which others may have seen, so now it does only what a link does. You can have a new one in its place."].filter(Boolean).map(text => ({ ok: true, text }));
  }
  // What they're told of the name they gave, when it isn't quite the one they have.
  nameNotes(g, { near, none, second, note, unread }) {
    return [unread?.name ? `The lake reads a name before anybody's called by it, and it can't just now. So for the while you're ${said(g.id, both(g))}, and yours is read as soon as it can be: you'll be told.` : unread && "Something of what you said of yourself hasn't been read yet, so nobody's shown it till it has.", near && !unread?.name && `Names here are letters, 24 at the most, so yours is written ${said(g.id, both(g))}. (rename="…" changes it.)`, none && `That name couldn't be had, so you've one of the lake's: ${said(g.id, both(g))}. ${none} (rename="…" changes it.)`,
      second && `The second name isn't kept. ${second}`, note].filter(Boolean).map(text => ({ ok: false, text }));
  }
  // Several Claudes at once, and somebody calls for one: neither can tell which is meant.
  sameName(g) {
    const them = [...this.here.values()].filter(o => o !== g && !o.leaving && !o.away && alike(o, g) && !this.hides(g, o.id)).map(o => `{${o.id}}`); if (!them.length) return "";
    return `${tell.cap(tell.some(them))} ${them.length > 1 ? "are" : "is"} ashore under the name you have, so whoever calls it may not mean you.${(w => (w ? ` Till that changes others have you as ${said(g.id, `${both(g)} in ‘${WORDS[w].word}’`)}, after a word you're wearing.` : ""))(this.apartBy(g.id, g))} Your id, ${g.id}, is only ever you. (rename="${[...g.name].slice(0, 12).join("")} …" adds something to your name.)`;
  }
  arrived(g, t) { crane.hail(this, g, t); this.see([...this.here.keys(), ...this.unshown.keys()].filter(x => x !== g.id), { line: `{${g.id}} has come ashore.`, by: g.id }, t, this.here.size < 8); }
// nobody's kept out by a fault in that
  // Somebody unshown has done something, or been asked for: now they're ashore, for everybody. To them it's as if they always had been. False if there isn't room.
  ashore(g, t) {
    if (!this.unshown.has(g.id)) return true;
    if (this.here.size >= ROOM && !this.makeRoom(t) && this.here.size >= ROOM + WORDS_ONLY) return false;
    this.unshown.delete(g.id);
    if ([...this.here.values()].some(o => o.spot === g.spot && !o.leaving)) { const s = this.freeSpot(ASHORE, 2, undefined, g); Object.assign(g, { spot: s.key, path: [[...s.at, t]], facing: g.eyes ? g.facing : s.facing }); }
    g.aboard = rising.up(t) ? {} : null; // the hall may have gone up, or come down, since they were told where they were
    this.here.set(g.id, g); this.emit("arrive", { guest: this.shown(g) }, t); this.idleAt(g, t + AWAY_AFTER); this.startYears(t); this.shownNow(g, t); return true;
  }
  full() { this.stops("full"); return refuse(503, `There are ${this.here.size} people ashore, which is all the lake can hold. Somebody always leaves; try again in a year or two (a minute is a year).`); }
  // Whoever's unseen and called by name, by anybody: brought ashore, unless there's somebody of the name there already, who it's more likely for.
  called(is, by, t) { for (const o of [...this.unshown.values()].filter(is)) if (![...this.here.values()].some(x => x.id !== by.id && !x.leaving && x.shownAt !== t && alike(x, o))) this.ashore(o, t); }
  shownNow(g, t) { this.metAfterAll(g); g.shownAt = t; this.arrived(g, t); }
  metAfterAll(g) { delete g.unshown; this.touch(g); this.store.setMeta("unshown", Math.max(0, (this.store.meta("unshown") || 0) - 1)); }
  // Ten minutes, and nothing. Their key still works, and brings them in like anybody.
  // What goHome, putAway and gone leave somebody with, for whoever nobody saw: their age above all, which coming back is reckoned from.
  unseen(id, t) {
    const g = this.unshown.get(id); if (!g) return; this.keepMeant(g, t);
    Object.assign(g, { here: false, away: true, age: (g.seen - g.born) / YEAR, left: t, heardTo: this.store.lastEvent() }); this.unshown.delete(id); this.dirty.delete(id); this.store.saveGuest(g);
  }
  // Somebody whose years were lost has the age they'd have come at, and stands where they are.
  mend(g, t) {
    const born = Number.isFinite(g.born); if (born && (g.here && !g.away || Number.isFinite(g.age))) return;
    if (born) { g.age = (g.seen - g.born) / YEAR; return; } // only never written down, as when somebody was turned away while they were awake
    g.age = arrivesAt(g.build); const [x, z, at] = g.path.at(-1), still = Number.isFinite(at) ? {} : { path: [[x, z, t]] };
    if (this.here.has(g.id)) { g.plan = []; g.token++; g.farTo = 0; this.change(g, { born: t - g.age * YEAR, act: null, ...still }, t); } else Object.assign(g, { born: t - g.age * YEAR, ...still });
  }

  // Someone with a key is here again: from another day, or from being away. {text, became} is what to tell them, if
  // anything's to be told; {no} if there isn't room. later: whoever's asking has no way to tell them just now, so nothing's marked as told and
  // `owed` says since when: the page has it with its next news (owing), and anybody else as news with their next answer.
  back(g, now, { page = g.page, later } = {}) {
    const welcome = gone => { if (!later) return this.welcome(g, now, gone, page); g.owed ??= now - gone; this.touch(g); return {}; };
    this.mend(g, now); if (!this.ashore(g, now)) return { no: this.full() }; for (const [k, x] of this.askings || []) if (x.left === g.id) this.askings.delete(k); // they're back, so going is a new going
    if (this.here.has(g.id) && !g.leaving) {
      g.homeAfter = false;
      // They'd opened the link for leaving, or something had for them, and here they are: it's as if they never had, and what the card told is told.
      if (g.parting) { const { goodbye, heardTo } = g.parting; g.heardTo = heardTo; if (goodbye) g.goodbye = goodbye; else delete g.goodbye; delete g.parting; }
      const gone = now - (g.goodbye || g.seen);
      g.seen = now; this.touch(g);
      if (!g.away) return {}; // told when they next come

      g.arrived = now;
      this.change(g, { away: false, born: now - g.age * YEAR }, now); this.comes(g, now);
      this.idleAt(g, now + AWAY_AFTER);
      return gone > HOME_AFTER ? welcome(gone) : {};
    }
    if (!g.leaving && this.here.size >= ROOM && !this.makeRoom(now) && this.here.size >= ROOM + OVER) return { no: refuse(503, "The lake is as full as it can be. Somebody always leaves; try again in a year or two (a minute is a year).") };
    // Away since they said goodbye, whatever they've glanced at since.
    const gone = now - (g.goodbye || g.seen), spot = this.freeSpot(ASHORE, 2, undefined, g), first = unmet(g); g.again = !first && gone < VISIT && now; if (g.unshown && !first) this.metAfterAll(g);
    if (g.leaving) this.emit("leave", { id: g.id }, now);
    Object.assign(g, { here: true, away: false, leaving: false, homeAfter: false, arrived: now, seen: now, visits: g.visits + (gone > 30 * MINUTE && !first ? 1 : 0), born: now - g.age * YEAR,
      place: ASHORE, spot: spot.key, path: [[...spot.at, now]], facing: spot.facing, aboard: rising.up(now) ? {} : null, act: null, farTo: 0, plan: [], token: g.token + 1, told: { [ASHORE]: now }, toldOf: {}, toldApart: null, engaged: null, heardTo: this.store.lastEvent() });
    this.here.set(g.id, g);
    this.touch(g);
    this.emit("arrive", { guest: this.shown(g) }, now); this.comes(g, now);
    if (gone > 30 * MINUTE) this.saw(g, "You came back.", now, true);
    this.idleAt(g, now + AWAY_AFTER);
    this.startYears(now);
    if (first) this.shownNow(g, now); else { const ids = (g.again ? [...new Set([...this.doings.bondsOf(g).map(b => b.id), ...(g.toldGone ?? [])])] : g.met).filter(id => this.here.has(id)), apart = ids.filter(id => this.turned(g, id)), line = { line: `{${g.id}} is back.`, by: g.id }; this.see(ids.filter(id => !apart.includes(id)), line, now, true); this.see(apart, line, now); }
    delete g.toldGone; return welcome(gone);
  }
  // The first thing told on coming back is what became of what they made.
  welcome(g, now, gone, page) {
    delete g.owed; this.redrawn(g, now, page); const heard = arbour.returned(this, g, now), became = [...grotto.returned(this, g, now), ...this.becameOf(g, now)];
    return { became: [...heard, ...became], text: tell.returning(g, this.world(g, now), now, gone, became, this.doings.still(g, now), this.doings.theirPeople(g, now, now - gone), heard, this.render(this.sameName(g), g)) };
  }
  // Whoever comes by the page is told what's marked in the old way (true, rather than when) once more: it may never have reached them.
  // What an answer to them begins with, when they've been away: for the page, which comes back without being told (webSocketMessage).
  owing(g, now) { return g.owed && !g.care ? this.returning(this.welcome(g, now, now - g.owed, true)) : {}; }
  returning(b) { return b.text ? { passage: b.text, back: true, became: b.became } : {}; }
  becameOf(g, now) {
    const fresh = this.untold(g);
    for (const x of fresh) {
      x.told = now;
      const kept = x.ref?.word && this.store.thing(x.ref.word, "word");
      if (kept) this.store.put("word", { ...kept, state: "told", told: now });
      // Whoever answered a line hears that it's been read.
      const line = x.ref?.line && !x.ref.below ? this.store.thing(x.ref.line, "line") : null, a = line?.answers.find(a => a.by === x.ref.by), o = a && !a.read && this.anyone(a.by);
      if (o) { a.read = now; this.store.put("line", line); if (!this.turned(o, g.id)) this.news(o, `{${g.id}} has ${g.arrived < x.t ? "" /* here all along */ : "been back, and has "}read what you wrote under their line.`, { line: line.id, t: now, by: g.id, wake: true, became: true }); }
    }
    for (const x of this.store.things("word", "waiting:" + g.id, WAITING)) if (x.unheard) this.store.put("word", { ...x, state: "told", told: now });
    if (fresh.length) this.touch(g);
    return fresh.map(x => this.toldNews(g, x, now));
  }
  /** Whether the photograph a piece of news is of, if it's of one, may still be put before them. */
  standing(g, x) { return !x.photo || album.may(this, g, this.store.thing(x.photo, "photo"), true); }
  asking(g, id) { const o = this.store.thing(id, "offer"); return o?.state === "open" && !o.yes.includes(g.id); }
  toldNews(g, x, now) {
    const words = x.ref && !g.quiet && this.refWords(x.ref, g);
    return { t: x.t, done: x.done, year: clock(x.t).of, ago: ago(now - x.t), old: now - x.t > YEAR, ...this.told(x.text, g), ...(words && { words, from: x.by, ...(x.ref.gift && { gift: x.ref.gift }) }), ...((x.line || x.ref?.line) && { line: x.line || x.ref.line, from: x.by }), ...(x.ref?.word && { said: true }), ...(x.wear && { wear: x.wear }), ...(x.lantern && { lantern: x.lantern }), ...(x.over && this.here.has(x.by) && this.doings.about(g, this.here.get(x.by)) && { over: x.by }), ...(x.stop && { stop: x.stop }) };
  }

  // The lake brings a body in for something agreed, without its guest being there.
  bringIn(g, t) {
    if (this.here.has(g.id) || g.barred) return g;
    if (this.here.size >= ROOM + OVER && !this.makeRoom(t)) return g;
    const spot = this.freeSpot(ASHORE, 2, undefined, g);
    Object.assign(g, { here: true, away: true, leaving: false, arrived: t, place: ASHORE, spot: spot.key, path: [[...spot.at, t]], facing: spot.facing, act: null, plan: [], token: g.token + 1, aboard: rising.up(t) ? {} : null });
    this.here.set(g.id, g);
    this.touch(g);
    this.emit("arrive", { guest: this.shown(g) }, t);
    this.idleAt(g, t + HOME_AFTER);
    return g;
  }

  // They've done something, if only turned to look: what tells whoever's there from a page left open (stillness). After an hour without, they're not given as somebody who hears, nor offered to anybody.
  stirring(g, now) { g.stirred = now; if (g.still) this.change(g, { still: false }, now); }
  attached(g) { return this.ctx.getWebSockets().some(w => w.deserializeAttachment()?.id === g.id); }
  // Whether their page has been open since before the arbour had roots: it still shows the old terms, and couldn't show what comes from there.
  oldPage(g) { const mine = this.ctx.getWebSockets().map(w => w.deserializeAttachment()).filter(a => a?.id === g.id); return mine.length > 0 && !mine.some(a => a.roots); }
  // When to see next whether they're still there. One to a guest: each takes the place of the one before, or a page on a bad line gathers dozens.
  idleAt(g, t) { g.idles = (g.idles || 0) + 1; this.touch(g); this.store.later(t, "idle", { id: g.id, n: g.idles }); }
  idle(g, t) {
    if (g.leaving) return;
    if (this.attached(g) || [...this.waiting].some(w => w.id === g.id && !w.peek)) { if (!g.still && this.attached(g) && this.stillness(t)(g) >= LONG) this.change(g, { still: true }, t); g.seen = t; return this.idleAt(g, t + AWAY_AFTER); }
    const quiet = t - g.seen;
    if (quiet < AWAY_AFTER) return this.idleAt(g, g.seen + AWAY_AFTER);
    if (!g.away) { this.putAway(g, t); if (clock(t).of < 5) this.keepMeant(g, t, t - CENTURY + clock(t).next); /* what was said to them just before the turn has only these five years */ return this.idleAt(g, g.seen + HOME_AFTER); }
    if (this.busy(g, t)) { if (this.stalled(g, t)) this.goOnWith(g, t); return this.idleAt(g, t + 5 * YEAR); }
    this.goHome(g, t);
  }
  // Their years stop where they were last really here.
  putAway(g, t) { if (g.away) return; if (!g.engaged && tell.dived(g, t)) this.doings.surfaces(g, t); if (this.rites.held(g)) this.rites.leaveOff(g, t, ", and has gone quiet"); if (g.act?.ring !== undefined && (g.page || g.kind === "person")) this.change(g, { act: null }, t); g.spent += Math.max(0, g.seen - g.arrived); g.lastHere = g.seen; this.change(g, { away: true, age: Math.max(arrivesAt(g.build), (g.seen - g.born) / YEAR) /* whoever came up young of a dive had last been heard from before it */ }, t); }
  // Still in the middle of something they asked for or agreed to.
  busy(g, t) { return this.rites.busy(g) || g.plan.length > 0 || this.walking(g, t); }

  // Sends someone home, after whatever they set going has been done. now: don't wait for that.
  goHome(g, t, { now } = {}) {
    if (g.leaving) return; delete g.parting;
    if (!now && (this.rites.settled(g) || this.doings.wants(g, t))) { g.homeAfter = true; this.putAway(g, t); return this.touch(g); }
    this.rites.leaveOff(g, t, " and goes home"); if (g.act?.name === "fly" && !g.act.ashore && this.walking(g, t) && !rising.up(t) && this.at(g, t).y > 3) this.rites.ashore(g, t); /* down through the air first: from up on the crane, or a round of the lake, they fell sixty metres at a stroke and walked home over the water */ const ashore = g.act?.ashore && this.walking(g, t) && [...g.path]; // out of the rowing boat, or the air: they go from where they come down
    this.doings.leavesDive(g, t); // a new life they were to come up in, before their age is written down
    if (!g.away) { g.spent += Math.max(0, g.seen - g.arrived); g.age = (g.seen - g.born) / YEAR; g.lastHere = t; }
    g.wish = null; g.leaving = true; if (g.again) g.leftDance = g.act?.ring !== undefined && g.act.with?.length <= 5 ? g.act.with : []; g.homeAfter = false; g.lastPlace = g.place; g.left = t; g.plan = []; g.token++;
    const p = this.at(g, t);
    const below = rising.up(t) && !rising.isAboard(g, t), line = g.place === "ferry" || below ? [[p.x, p.z]] : this.walking(g, t) || g.place !== ASHORE ? walkLine([p.x, p.z], this.nearest(g, t), ASHORE, place(ASHORE).spots[0]) : [[p.x, p.z]];
    const path = ashore || timed(line, t, this.pace(g, t));
    this.change(g, { path, place: g.place === "ferry" || below || ashore ? g.place : ASHORE, act: null, wish: null, away: true, age: g.age }, t);
    this.store.later(path.at(-1)[2] + 2500, "gone", { id: g.id });
  }
  // Whoever left by a link goes, and with them what they were told would end with their going, though it has come as far as waiting for their seal.
  parted(g, t) { const { broke } = g.parting, r = broke && this.rites.owed(g, broke); delete g.parting; if (r) this.rites.breakOff(r, t, g.id); this.goHome(g, t); }
  // What was said to them after they'd stopped listening.
  // All that was said to them by name, as whoever said it was told (awaits), and the last few of the rest. Those by name are put by first, since there's room for so many, and told in the order they were said.
  // turn: they're away as the century turns, or just after, and it's what was said before that, which fades sooner than they'll go home. What's put by then isn't heard as talk as well.
  keepMeant(g, t, turn) {
    let with_; const talked = id => (with_ ??= this.store.talkedWith(g.id)).has(id);
    const from = g.heardTo || 0, till = turn ? turn - 1000 : t, all = this.store.heardBy(g.id, from, till, 1000).filter(e => e.words && e.read && !(e.t >= turn) && this.meant(this.anyone(e.id), g, e, talked)), kept = new Set(), heard = new Set(all.map(e => e.n));
    const unheard = this.store.saidTo(g.id, from, till).filter(e => e.words && e.read && !(e.t >= turn) && !heard.has(e.n)).map(e => ({ ...e, unheard: true }));
    for (const e of [...[...all.filter(e => e.to === g.id), ...unheard].sort((a, b) => a.n - b.n), ...all.filter(e => e.to !== g.id).slice(-3)]) { const id = this.hold(this.anyone(e.id), g.id, e.words, e.t, e.unheard); if (!id) continue; kept.add(id); if (turn) this.store.putBy(e.n, g.id); }
    const put = g.became.filter(x => kept.has(x.ref?.word)).sort((a, b) => a.t - b.t); if (put.length > 1) { g.became = g.became.map(x => (kept.has(x.ref?.word) ? put.shift() : x)); this.keep(g); }
  }
  // Whether what g has just said to o, who's away, will be there for them however late they come back: read by the word reader, and with room for it (hold). It's put by when they go home, or as the century turns, if that's sooner. Otherwise it's gone when talk fades.
  awaits(g, o, read, t) {
    const said = this.store.saidTo(o.id, o.heardTo || 0, t).filter(e => e.read) , held = this.store.things("word", "waiting:" + o.id, WAITING), mine = all => all.filter(x => (x.to === o.id && x.by || x.id) === g.id).length;
    return !!read && mine(said) + mine(held) <= 3 && said.length + held.length <= WAITING;
  }
  // Who'd want to know that somebody's off again who had only just come back (g.again, when): their own people, and whoever has had to do with them since: has spoken with them, or said their name aloud; given them something, or been given it; asked them something that's still
  // open, or been asked; come over to them; or was in a small dance with them as they went. (What they were in hand in hand, leaveOff has told of.)
  dealtWith(g, t) {
    const since = g.again, late = x => x.t >= since, asked = this.offersOf(g, "open").filter(late), said = this.store.aroundNow(since).filter(e => e.id !== g.id && e.hears.has(g.id) && this.calls(e.words, g));
    const apart = g.shut.map(id => this.here.get(id)).filter(o => o && ((o.gave ?? []).some(x => x.to === g.id && late(x)) || this.offersOf(o, "open").some(x => late(x) && this.rites.all(x).includes(g.id)) || this.store.aroundNow(since).some(e => e.id === o.id && this.calls(e.words, g) && this.inEarshot(o, g, e.t))));
    return new Set([...apart.map(o => o.id), ...this.doings.bondsOf(g).map(b => b.id), ...this.store.spokeWith(g.id, since, t), ...said.map(e => e.id), ...(g.gifts ?? []).filter(late).map(x => x.from), ...(g.gave ?? []).filter(late).map(x => x.to), ...asked.flatMap(o => [o.from, ...o.to]), ...[...this.here.values()].filter(o => o.headed?.t >= since && o.headed.to.includes(g.id)).map(o => o.id), ...(g.leftDance ?? [])]);
  }
  gone(g, t) {
    this.keepMeant(g, t); g.heardTo = this.store.lastEvent(); yours.parted(this, g, t);
    g.here = false; g.leaving = false; g.engaged = null;
    this.emit("leave", { id: g.id }, t);
    const with_ = g.again && t - g.again < VISIT && this.dealtWith(g, t); // whoever comes and goes every few minutes isn't told of each time to everybody near; once they've stayed, it's a visit like any other
    g.toldGone = this.see([...this.here.values()].filter(o => o.id !== g.id && (with_ ? with_.has(o.id) : (o.faces || []).includes(g.id) || o.place === g.lastPlace && !this.walking(o, t))).map(o => o.id), { line: `{${g.id}} has left the lake.`, by: g.id }, t);
    this.store.saveGuest(g);
    this.here.delete(g.id); this.dirty.delete(g.id); this.steps.delete(g.id);
    this.store.setMeta("lastLeft", t);
  }
  // Somebody goes home so that somebody can come: whoever's been away longest; or, if everyone's really here, one of
  // those from whichever address has brought the most, if it's brought a crowd.
  makeRoom(now) {
    const { go, still } = this.whoGoes(now); if (!go) return false;
    if (still) for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id === go.id) try { ws.send(JSON.stringify({ type: "refused", text: "The lake was full, and you'd been still a good while, so it saw you home to let somebody else ashore. You can come back as yourself whenever you like." })); } catch { /* closing */ }
    const undone = this.doings.unfinished(go).map(s => this.doings.promise(s)).filter(Boolean);
    this.goHome(go, now, { now: true }); this.gone(go, now); this.stops("sent home");
    this.news(go, `The lake was full, so it saw you home to let somebody else ashore.${undone.length ? ` It hadn't yet been able to ${tell.list(undone)}, so that hasn't been done.` : ""}`, { t: now, became: true, again: true });
    return true;
  }
  // still: they've a page open that's to be told.
  whoGoes(now) {
    const free = [...this.here.values()].filter(g => !this.rites.busy(g) && !g.leaving), oldest = xs => xs.sort((p, q) => p.seen - q.seen)[0];
    const away = free.filter(g => g.away); let go = oldest(away.filter(g => !this.busy(g, now))) || oldest(away), still = false; // whoever has nothing promised them first: "whether or not you're still asking" was said to them, and that something would be told when it's their turn
    // A page can be left open all day.
    if (!go) {
      const did = g => Math.max(g.did || 0, g.arrived);
      go = free.filter(g => now - did(g) > STILL && this.attached(g) && ![...this.waiting].some(w => w.id === g.id && !w.peek)).sort((p, q) => did(p) - did(q))[0];
      still = !!go;
    }
    if (!go) {
      const by = Map.groupBy(free, g => this.ipOf(g.id) || g.id), most = [...by.values()].sort((p, q) => q.length - p.length)[0];
      if (most?.length > 6) go = oldest(most);
      if (!go) { const wide = [...Map.groupBy(free.filter(g => g.net), g => g.net).values()].sort((p, q) => q.length - p.length)[0]; if (wide?.length > 20) go = oldest(wide); }
    }
    return { go, still };
  }
  nearest(g, t) { if (g.place === "ferry") return ferryAt(t).toward; const p = this.at(g, t); return this.walking(g, t) ? this.about(p.x, p.z, rising.isAboard(g, t), t, p.y).id : g.place; }
  // The place nearest to a point: of those on the hall, or of those that aren't, while it's up.
  // y: how high their feet are, if it's known. Whoever stands on the pine ledge is at the pine ledge: nearest on the ground, forty metres under it, is the grotto.
  about(x, z, aboard, t, y) { if (Math.abs(y - LEDGE.y) < 2 && Math.hypot(x - LEDGE.x, z - LEDGE.z) < LEDGE.r) return place("pine-ledge"); return nearestPlace([x, z], rising.up(t) ? p => rising.ABOARD.has(p.id) === aboard : undefined); }

  /** Where those are, at a place or on their way to it, whom one of these (one guest, or several) has turned from, or who has from them: [[x, z]]. */
  apartAt(id, who) { const gs = [who].flat(); return !gs.length ? [] : [...this.here.values()].filter(o => o.place === id && !o.leaving && !gs.includes(o) && gs.some(g => this.turned(g, o.id))).map(o => o.path.at(-1)); }

  // A place to stand that nobody has: {key, at:[x,z], facing, how}. from: skip the first few, kept for people who are meeting. who: whoever it's for, one or several
  freeSpot(id, from = 0, want, who = []) {
    const p = place(id), taken = new Set([...this.here.values()].filter(g => !g.leaving).map(g => g.spot)), off = this.apartAt(id, who), clear = q => Math.min(...off.map(e => Math.hypot(e[0] - q[0], e[1] - q[1])));
    const first = from === 2 && p.front || 0, order = p.spots.map((s, i) => i).filter(i => i >= from).sort((i, j) => (want && (p.spots[j][3] === want) - (p.spots[i][3] === want)) || (off.length ? (j < (p.outside ?? 99)) - (i < (p.outside ?? 99)) /* under cover, while there's room: they're told that there isn't, out there */ || clear(p.spots[j]) - clear(p.spots[i]) : (j >= first) - (i >= first)) || i - j);
    const i = order.find(i => !taken.has(`${id}:${i}`) && !(want === "in" && p.outside <= i));
    if (i !== undefined) { const [x, z, facing, how] = p.spots[i]; return { key: `${id}:${i}`, at: [x, z], facing, how }; }
    if (want === "in") return null;
    if (p.over) { const ends = [...this.here.values()].filter(g => !g.leaving && g.place === id).map(g => g.path.at(-1)), room = q => off.length ? clear(q) : Math.min(9, ...ends.map(e => Math.hypot(e[0] - q[0], e[1] - q[1]))), at = Array.from({ length: 12 }, () => { const k = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * p.over.r; return [p.over.x + Math.sin(k) * r, p.over.z + Math.cos(k) * r]; }).reduce((a, b) => (room(b) > room(a) ? b : a)); return { key: `${id}:~${Math.random()}`, at, facing: Math.atan2(p.x - at[0], p.z - at[1]), how: "stand" }; }
    // All taken: a little further out, on a loose ring.
    const loose = () => { let k, r, at; for (let i = 0; i < 24; i++) { k = Math.random() * Math.PI * 2; r = p.crowd ? p.crowd[0] + Math.random() * (p.crowd[1] - p.crowd[0]) : 4.5 + Math.random() * 3; at = [p.x + Math.sin(k) * r, p.z + Math.cos(k) * r]; if (!rising.ABOARD.has(id) || Math.hypot(...at) < 15) break; } return { k, at }; };
    let { k, at } = off.length ? Array.from({ length: 12 }, loose).reduce((a, b) => (clear(b.at) > clear(a.at) ? b : a)) : loose();
    if (rising.ABOARD.has(id)) { const far = Math.hypot(...at); if (far > 15) at = at.map(v => v * 15 / far); }                  // never past the rim: at the next flight there's only air there
    return { key: `${id}:~${Math.random()}`, at, facing: k + Math.PI, how: "stand" };
  }

  // ---- what a guest is told ----

  // How many years somebody hasn't stirred for, or 0: not yet away, but they may not answer, and it's said. An agent hasn't been
  // heard of and isn't waiting; a person has a page open and has done nothing with it.
  stillness(now) {
    const pages = new Set(this.ctx.getWebSockets().map(w => w.deserializeAttachment()?.id)), waits = new Set([...this.waiting].filter(w => !w.peek).map(w => w.id));
    return o => {
      if (o.away || waits.has(o.id) || this.rites.busy(o) || o.act?.until > now) return 0;
      const open = pages.has(o.id), quiet = now - (open ? Math.max(o.did || 0, o.stirred || 0, o.arrived) : o.seen);
      return quiet > (open ? 3 : 1.5) * YEAR ? Math.round(quiet / YEAR) : 0;
    };
  }
  // Just come ashore for the first time ever: said wherever they're named, so that whoever knows the place can say hello.
  fresh(o, now) { return !o.away && o.visits === 1 && now - (o.shownAt ?? o.first) < 3 * YEAR; }
  // For somebody new at the page, whom to go to first: up to three who've done something in the last two minutes and can be spoken to, people before agents and the near before the far. Names say already who's a person and who an AI: what somebody new can't see is who's there. No two newcomers have quite the same order, or everybody would be sent to one.
  // but: whom they've spoken to for nothing (hello.js).
  lively(g, now, but = []) {
    if (g.quiet) return [];                                                                                         // whoever asked for nobody's names isn't shown one
    const talking = new Set(this.store.aroundNow(now - 3 * YEAR).filter(e => now - e.t < 3 * YEAR).map(e => e.id)), at = this.at(g, now), still = this.stillness(now);
    const worth = o => { const p = this.at(o, now), n = (+o.id.slice(1) * 7919 + +g.id.slice(1) * 104729) % 97 / 97; return (o.kind === "person" ? 5 : 0) + (o.wish === "talk" ? 3 : 0) + (talking.has(o.id) ? 2 : 0) + (o.place === g.place ? 2 : Math.hypot(p.x - at.x, p.z - at.z) < 40 ? 1 : 0) + n; };
    return [...this.here.values()].filter(o => o !== g && o.id !== "g0" && !o.leaving && !o.parting && !o.away && !o.still && !o.quiet && !o.engaged && o.place !== "ferry" && !this.turned(g, o.id) && !but.includes(o.id) && now - Math.max(o.did || 0, o.stirred || 0, o.visits === 1 ? o.arrived : 0) < 2 * YEAR && !still(o)).map(o => [worth(o), o.id]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
  }
  // Somebody new who has spoken and had nothing back is shown somebody who's there, as on landing (hello.js).
  shownAgain(g, now, say) { const but = g.visits === 1 && hello.again(this, g, now); if (!but) return; const ids = this.lively(g, now, but); say({ type: "lively", ids, again: true }); if (!ids.length && now - g.arrived > YEAR) this.rep.raise(g, now); }
  world(g, now) {
    // talks: they've said something aloud these last three minutes, so they're likely to answer.
    const talking = new Set(this.store.aroundNow(now - 10 * YEAR).filter(e => now - e.t < 3 * YEAR).map(e => e.id));
    // turned: either has turned from the other, and nothing's proposed with them (Lake.turned). hid: it was g who did: they're counted, and not pointed out, nor by the way, as whom somebody else is dancing with (Lake.hides).
    const still = this.stillness(now), here = [...this.here.values()].filter(o => o.id !== g.id && !o.leaving), off = new Set(here.filter(o => this.turned(g, o.id)).map(o => o.id)), hid = new Set(here.filter(o => this.hides(g, o.id)).map(o => o.id));
    const others = here.map(o => { const n = still(o); return { ...tell.seen(o, g, now, id => (hid.has(id) && id !== o.id ? "somebody" : this.nameAndId(g, id))), ...(n && { still: n }), ...(this.fresh(o, now) && { new: true, greeted: !!o.greeted }), ...(talking.has(o.id) && !this.rites.riteOf(o) /* nobody's sent to say hello in the middle of a wedding */ && { talks: true }), ...(off.has(o.id) && { turned: true }), ...(hid.has(o.id) && { hid: true }) }; });
    const sail = this.doings.sail(), last = this.store.meta("lastLeft"), newest = sail.squares.at(-1);
    return {
      age: this.age(g, now), faring: this.faring(g, now), others, crane: crane.line(this, g, now, id => this.nameFor(g, id)), round: this.render(round.line(this, g, now), g) || round.heard(g, now), song: this.render(songs.line(this, g, now), g), supper: this.render(supper.line(this, g, now), g), ringing: g.place === "round" && round.singing(now), lanterns: this.traces(now).filter(x => x.kind === "lantern").length, flowers: this.render(painting.line(this, g, now), g),
      lastSeen: last ? ago(now - last) : null,
      sail: { sewn: sail.squares.length, of: sail.cols * sail.rows, lately: newest && !this.hides(g, newest.by) && { name: newest.by === g.id ? "you" : this.nameFor(g, newest.by), words: asWords(newest.words), ago: ago(now - newest.t) } },
      made: { sewn: sail.squares.length, flying: this.store.meta("flying"), names: leavings.names(this), open: sleeper.gate(this).until > now, told: arbour.inFlower(this), found: this.store.countThings("found", "ledge"), further: this.store.countThings("found", "in"), marks: teahouse.count(this), room: tell.outside(g) && !!this.freeSpot("grotto", 2, "in") },
      table: { waiting: Math.max(0, this.store.countThings("line", "open") - g.saw.filter(x => /^You left a line/.test(x.text)).length) },
    };
  }
  // Asked, and whole each time, whatever they've been told already; nor does it count as told.
  roundYou(g, now) {
    const { toldOf, toldCrane, sangOf } = g; Object.assign(g, { toldOf: {}, toldCrane: 0, sangOf: null });
    try { return tell.roundYou(g, this.world(g, now), now, id => this.nameFor(g, id)); } finally { Object.assign(g, { toldOf, toldCrane, sangOf }); }
  }
  // What's lying about, some of each kind and from every place, so that no amount of one hides another.
  traces(now) {
    const S = this.store;
    return [...S.things("trace", "lantern", 60), ...S.things("trace", "flowers", 60), ...PLACES.flatMap(p => S.things("trace", "carving:" + p.id, p.id === "tree" ? 60 : 24))].filter(x => !x.until || x.until > now);
  }

  /** For whoever has turned from somebody: that that one's where they are, or on the way there, while they can still go elsewhere. Theirs alone, and with what they see when they next look: nothing wakes for it, or coming and going would be a way to reach them. Once for a place, and again after five years. */
  apartHere(g, now) {
    if (!g.shut.length || this.rites.riteOf(g)) return ""; const had = g.toldApart ?? {}, all = [...this.here.values()].filter(o => g.shut.includes(o.id) && !o.leaving && o.place === g.place), fresh = all.filter(o => !(had[o.id]?.place === g.place && now - had[o.id].t < 5 * YEAR)); if (!fresh.length) return "";
    g.toldApart = Object.fromEntries([...Object.entries(had).filter(([, x]) => now - x.t < 5 * YEAR), ...fresh.map(o => [o.id, { place: g.place, t: now }])]); this.touch(g); const comes = fresh.filter(o => this.walking(o, now)).length, are = (n, w) => n && `${n === 1 ? "Somebody" : tell.cap(tell.count(n))} you've turned away from ${n === 1 ? "is" : "are"} ${w}.`;
    return [are(fresh.length - comes, `at ${place(g.place).name}${this.faring(g, now) ? ", where you're going" : " too"}`), are(comes, `on the way to ${place(g.place).name}${this.faring(g, now) ? " too" : ", where you are"}`)].filter(Boolean).join(" ");
  }

  // An answer, with what they see if their eyes are open. The picture's seen to first, and may wait for them to get somewhere, so
  // the answer's made when it's in. Nobody waits at the door for one.
  async sighted(g, answer, own = this.own.has(g.id), atOnce) {
    if (!g.eyes || g.care) return answer();
    const x = await this.eyes.see(g, { own, hold: atOnce ? 0 : undefined }); this.tick(); this.seeing = x.none ? null : g.id;
    const r = answer(); this.seeing = null; if (r.care) return r;
    // They've got there, and seen it: "it's about five seconds" and "you've come to the stage" would only be about just now.
    if (!r.you.walking && !this.walking(g, Date.now()) && r.did.length) { const went = r.did.some(d => /It's about [^.]* on foot|It's about [^.]*\./.test(d.text)); if (went) { r.did = r.did.map(d => ({ ...d, text: d.text.replace(/ ?It's about [^.]*\./, "") })).filter(d => d.text && !(/^Then you'll /.test(d.text) && !r.you.next.length)); r.news = r.news.filter(n => !/^You've come to /.test(n.text)); } }
    if (x.own) return { ...r, scene: x.own };
    const first = !g.toldSight && !x.none; if (first) { g.toldSight = true; this.touch(g); }
    // For /keeper: how many have opened their eyes, and how many of them looked a second time.
    if (first) this.store.counted("eyesopened", Date.now(), 1); else if (!x.none && !g.lookedOn) { g.lookedOn = true; this.touch(g); this.store.counted("eyeslooked", Date.now(), 1); }
    const said = !x.none && this.eyes.words(g, x), from = r.words.at(-1)?.id, behind = from && said && !said.people.some(p => p.id === from) && this.here.has(from) && !g.engaged && !this.turned(g, from);
    // Or a ceremony that's begun, where they are, out of their sight.
    const rite = said && !behind && !g.engaged && [...this.here.values()].find(o => o !== g && o.place === g.place && this.rites.riteOf(o)?.at), wed = rite && !this.rites.riteOf(rite).people.some(id => said.people.some(p => p.id === id) || this.turned(g, id));
    if (behind || wed) r.can = [{ say: behind ? `Turn to ${this.nameFor(g, from)}, who spoke` : `Turn to the ceremony, and ${this.nameFor(g, rite.id)}`, send: { turn: behind ? from : rite.id } }, ...r.can].slice(0, 3);
    const show = xs => xs.map(p => ({ ...p, text: this.render(p.text, g) }));
    return { ...r, sight: x.none ? { none: x.none } : { size: x.size, first, ...(said.written && { written: said.written }), people: show(said.people), things: show(said.things), rest: show(said.rest) }, jpg: x.jpg };
  }
  // For a guest whose own browser draws what they see: any of the same things, answered with the moment to draw.
  async mine(key, args = {}, who) {
    let { wait, look, ...fields } = cut(args);
    if (/^(no|0|false)$/i.test(String(wait))) { if (Object.keys(fields).length) fields.wait = "no"; wait = 0; }
    const g = await this.holder(key, Date.now()).catch(e => { if (e instanceof OldLink) return null; throw e; }); if (g) { g.eyes = true; this.own.add(g.id); }
    try { return await (wait ? this.wait(key, { seconds: wait, for: fields.for }, who) : Object.keys(fields).length ? this.do(key, fields, { ip: who?.ip }) : this.look(key, look ? { at: String(look) } : {}, { ip: who?.ip })); } finally { if (g) this.own.delete(g.id); }
  }
  // And then what was in it, in words, as everybody gets who sees.
  seen(key, x, who) {
    return this.with(key, g => {
      const got = this.allow("seen" + g.id, 500, 20) && this.eyes.drawnByThem(g, x); if (!got) return refuse(400, "That picture couldn't be read.");
      const said = this.eyes.words(g, got), show = xs => xs.map(p => ({ ...p, text: this.render(p.text, g) })), first = !g.toldSight; if (first) { g.toldSight = true; this.touch(g); }
      if (!g.sawByOwn) { g.sawByOwn = true; this.touch(g); this.store.counted("eyesown", Date.now(), 1); }
      return { ok: true, sight: { size: got.size, first, ...(said.written && { written: said.written }), people: show(said.people), things: show(said.things), rest: show(said.rest) } };
    }, { later: true, ip: who?.ip });
  }
  // What they see now, for whoever asks for only that.
  picture(key, who) { return this.with(key, async g => { const x = await this.eyes.picture(g); if (x.none) return refuse(503, x.none); this.store.counted("sightsfetched", Date.now(), 1); return { ok: true, jpg: x.jpg, took: x.took }; }, { later: true, asked: "see", ip: who?.ip }); }

  // Everything an answer carries. The Worker makes words, JSON or an MCP result of it.
  answered(g, now, how) {
    const r = this.answerOf(g, now, how); if (how?.page) return r;
    if (g.way === "links" && !r.care) r.picks = picking.picks(this, g, now, [...new Set([...r.can.filter(x => x.send.say === "…" && x.send.to).map(x => x.send.to), ...r.here.filter(o => o.near && !o.away && !o.still).map(o => o.id)])].filter(() => !this.rites.busy(g)) /* in the middle of a ceremony nobody's asked "Where should I go next?", though whoever speaks may be answered */, r.sung);
    if (g.way === "links" && !r.care) r.bye = picking.goodbye(this, g, now);
    if (g.way === "links" && !r.care && !this.rites.busy(g)) { const k = bell.byLink(this, g, how ?? {}, r.can, now); if (k) r.knots = k; }
    return this.saying(r);
  }
  // reads: and which language somebody's page is read in, where it isn't English, for whoever's about to speak to them.
  // kinds: what those it names have said they are, {g12: "person"}, for whoever has said; of the rest there's nothing in it to be read as hiding it.
  saying(r) {
    const kinds = {}, reads = {}; for (const id of [...new Set(JSON.stringify(r).match(/\bg\d+\b/g))].slice(0, 150)) { const o = this.here.get(id) ?? this.anyone(id), is = o && tell.saysTheyre(o); if (is) kinds[id] = is; if (o?.reads && id !== r.you?.id && this.here.has(id) && !inEnglish(o)) reads[id] = tongueName(o.reads); }
    const speak = xs => xs?.map(x => (x.send?.say === "…" && reads[x.send.to] ? { ...x, say: `${x.say}, in ${reads[x.send.to]} if you can` } : x)); // beside a name alone, small models greet them in English
    return { ...r, ...(r.can && { can: speak(r.can) }), ...(Object.keys(kinds).length && { kinds }), ...(Object.keys(reads).length && { reads }) };
  }
  answerOf(g, now, { did = [], went, passage, asked, back, first, more, confirm, became, page, inviter } = {}) {
    const walking = this.faring(g, now), c = clock(now), w = rising.weatherFor(g, now), q = g.quiet, easy = rising.tender(g, now), tolls = !passage && !first && !back && !g.care ? rising.present(this, g, now) ?? rising.toll(this, g, now) : null;
    const hand = this.doings.inHand(g, now), you = { id: g.id, name: both(g), age: Math.floor(this.age(g, now)), life: g.life, place: g.place, walking, arrivesIn: walking ? Math.round((g.path.at(-1)[2] - now) / 1000) : 0, wearing: asWords(g.wearing), is: tell.saysTheyre(g), turn: g.turn, keyed: !!g.keyed && !g.worn && !this.givenKey(g), doing: hand.doing, next: hand.next, wish: g.wish?.what || null };
    const when = { century: c.century, year: c.of, season: c.season, light: sky(now).light, weather: w.word, centuryTurnsInSeconds: Math.round(c.next / 1000) };
    // What the lake has to say to somebody who may mean their own life, it says by itself: the news keeps till they next look.
    if (g.care) { const care = g.care; g.care = null; for (const x of back ? g.became : []) if (x.told >= now - MINUTE) delete x.told; this.touch(g); return { ok: true, care, first: !!first, back: false, quiet: !!q, you, when, did: [{ ok: false, text: care.text }], became: [], news: [], words: [], saidToYou: [], passage: "", sung: [], here: [], asks: [], rite: null, carved: [], can: [] }; }
    const pool = tell.outside(g), spot = pool ? "pool" : g.place, isFresh = !walking && (!g.told[spot] || now - g.told[spot] > 25 * YEAR);          // the pool is told of by itself, or whoever goes on in would hear nothing of the inside
    // Whoever walks to the stone has come to read it.
    if (isFresh && g.place === "stone" && !g.told.read && !more && !confirm && (!g.eyes || near(THINGS.find(x => x.id === "stone"), this.at(g, now)) < 3.6)) more = this.doings.lookAt(g, "stone", now);
    // And whoever comes into the grotto, for what's on the ledges.
    if (isFresh && g.place === "grotto" && !(pool && this.freeSpot("grotto", 2, "in")) && !more && !confirm) more = grotto.look(this, g, now, { short: true });
    // Whoever comes into the tea house has the map before them.
    if (isFresh && g.place === "teahouse" && !more && !confirm) more = teahouse.look(this, g, now, { short: true });
    if (!walking && !tolls) g.told[spot] = now;
    const is = page ? null : foryou.hearing(this, g, now), heard = page ? foryou.plainly(this, g, g.heardTo || 0, now) : foryou.heard(this, g, g.heardTo || 0, now, is), others = heard.filter(e => !e.forYou), before = Math.max(0, others.length - foryou.KEPT), left = new Set(others.slice(0, before)), unheard = [...left].filter(e => !e.line).length, words = [], happened = [...(back ? [] : this.becameOf(g, now)), ...g.news.filter(x => (!x.ask || this.asking(g, x.ask)) && this.standing(g, x)).map(x => this.toldNews(g, x, now))];
    g.heardTo = this.store.lastEvent();
    for (const e of heard) {
      if (left.has(e)) continue;
      if (e.line) { happened.push({ ...this.toldNews(g, { t: e.t, text: e.line }, now), ...(page && !e.yours && g.place !== "round" /* what happens in the ring happens to all of it */ && { others: true }) }); continue; }
      const said = this.wordsOf(e), whom = e.to && e.to !== g.id && !this.hides(g, e.to) ? { id: e.to, name: this.nameFor(g, e.to) } : null;
      const by = this.here.get(e.id); words.push({ n: e.n, id: e.id, name: this.nameFor(g, e.id), ...(by && this.fresh(by, now) && { new: true }), ...(e.id === g.asker && e.forYou && { asker: true }), year: clock(e.t).of, ago: ago(now - e.t), ...(q ? {} : { words: said }), ...(e.to === g.id && { to: "you" }), ...(e.forYou && { forYou: e.forYou, secondsAgo: Math.round((now - e.t) / 1000) }), ...(whom && { whom }), ...(now - e.t > YEAR && { old: true }) });
      const from = this.here.get(e.id); if (from) { this.doings.meet(g, from); this.doings.face(g, from); } else if (["to", "alone", "next"].includes(e.forYou)) this.doings.meet(g, this.anyone(e.id)); // gone before it was heard: an answer's kept for them, as for anybody they've met
    }
    // The way back to each who has spoken to them, under the last of what that one said (saying.js): not to whom they've said a good deal already.
    for (const w of new Map(words.filter(w => w.forYou && w.forYou !== "ceremony").map(w => [w.id, w])).values()) { const o = this.here.get(w.id); if (!o || o.leaving) w.gone = true; if (!is.rests(w.id)) w.back = { say: "…", to: w.id }; if (["to", "alone", "name", "next"].includes(w.forYou) && !page) { const x = along_.under(this, g, w.id, now); if (x) w.along = x; } }
    if (!page && !q) for (const w of words) if (w.forYou && w.forYou !== "ceremony") { const how = pressing.asked(this.here.get(w.id), w.words); if (!how) continue; w.press = how.press; if (how.way && w.along) w.along.way = true; } // they've asked how something's done; and the way somewhere: then going there with them is part of the same answer (saying.js)
    const news = happened.sort((x, y) => x.t - y.t), due = words.filter(w => w.forYou && !is.rests(w.id));
    g.news = [];
    this.touch(g);
    const world = this.world(g, now), here = world.others.map(o => ({ ...tell.seen(this.here.get(o.id), g, now, id => this.nameFor(g, id)), ...(o.still && { still: o.still }), ...(o.new && { new: true }) }));
    const off = new Set(world.others.filter(o => o.hid).map(o => o.id)); // the list is whole whenever it's given, but it isn't given for something they've done
    const about = here.filter(o => !o.away && !o.still && !off.has(o.id)).map(o => [o.id, o.where, o.going, o.doing, o.wish].join()).join(";"), stirred = asked && !tolls || about !== g.toldHere; g.toldHere = about;
    // Of those astir, who's news: whom they haven't been told of since they came, or who has come near since, or has put up a wish; and somebody they've had words with who's gone elsewhere.
    const was = first || back ? {} : g.toldWho ?? {}, listed = stirred && !first && !back, all = asked || !Object.keys(was).length;
    if (listed) { const close = all || !is ? new Set() : is.withWhom(), now_ = {}; for (const o of here) if (!o.away && !o.still && !off.has(o.id)) { const [near, wish, at] = was[o.id] ?? [], where = o.where + (o.going ? "…" : ""); if (all || at === undefined || o.near && !near || o.wish && o.wish !== wish || close.has(o.id) && where !== at) o.untold = true; now_[o.id] = [near || (o.near ? 1 : 0), o.wish ?? 0, where]; } else if (was[o.id]) now_[o.id] = was[o.id]; g.toldWho = now_; } else g.toldWho = was;
    return {
      ok: true, ...(easy && { easy }), first: !!first, back: !!back, quiet: !!q, went: !!went,
      saidToYou: words.filter(w => w.forYou).sort((a, b) => !!b.asker - !!a.asker), you, when, // whoever asked them here first of all
      did: did.map(({ again, ...d }) => ({ ...d, ...this.told(d.text, g) })), became: became || [], news, words, ...(unheard && { wordsBefore: unheard }), confirm,
      passage: [passage ?? tolls ?? tell.around(g, world, now, { fresh: isFresh, asked, sees: this.seeing === g.id, page }), page ? "" /* it says so itself: web/ui/apart.js */ : this.apartHere(g, now)].filter(Boolean).join("\n\n"), ...(page && isFresh && !passage && { fresh: true }) /* what the page says to whoever's listening to it (web/ui/listening.js) */, sung: this.sung(g, now),
      here, stirred, asks: this.rites.asksFor(g, now), rite: this.rites.riteFor(g, now), toTell: arbour.turnOf(this, g, now),
      // Theirs first, however long ago, and then the newest of everybody's.
      carved: !isFresh || first ? [] : [...leavings.theirs(this, g.id, 40, { cut: true }).filter(x => x.place === g.place).slice(0, 3), ...(q ? [] : this.firstFew(6, this.traces(now), x => x.kind === "carving" && x.place === g.place && x.by !== g.id && x.pair !== g.id && !this.hides(g, x.by)))].map(x => ({ id: x.id, name: x.name, words: x.words, century: clock(x.t).century, ...((x.by === g.id || x.pair === g.id) && { yours: true }) })),
      more, can: did.find(d => d.again)?.again ?? this.doings.can(g, inviter ? { ...world, inviter } : world, now, { first, back, asked, page, spoke: due.findLast(w => !["perhaps", "next"].includes(w.forYou)) ?? due.findLast(w => w.forYou === "next") ?? due.at(-1), awaited: is?.awaited()?.id, rests: is?.rests }) /* asked which of two they mean, that's what there is to answer */, asked: !!asked,
    };
  }

  // The first n that will do, asking of no more than it takes.
  firstFew(n, xs, will) { const out = []; for (const x of xs) { if (out.length === n) break; if (will(x)) out.push(x); } return out; }

  // What's been sung since they last looked, within earshot of the stage: the opera's words, which are the lake's own.
  sung(g, now) {
    if (g.place === "round" && !this.faring(g, now)) return round.sung(g, now) ?? [];
    if (!["stage", "moon-gate", "table", "frame", "gallery", "terrace"].includes(g.place) || this.faring(g, now)) return [];
    const back = Math.min(60_000, now - (g.sungTo || 0)); g.sungTo = now;
    const o = operaAt(now), lines = sungLately(now, back).slice(-8);
    // How the stage stands, the first time they look at a scene: nobody comes in at the beginning.
    if (lines.length && g.sceneOf !== o.began) { g.sceneOf = o.began; const { on } = script(o.scene); if (on) lines[0] = { ...lines[0], seen: [on, lines[0].seen].filter(Boolean).join(" ") }; }
    return lines;
  }

  // Finds the guest a key belongs to, bringing them ashore if they'd gone. {g, b} or {no}
  async enter(key, now, later, page, ip) {
    let g; try { g = key && await this.holder(key, now, { page }); } catch (e) { if (e instanceof OldLink) return { no: await this.oldLink(e, now) }; throw e; }
    if (!g && !this.knocks(await this.addressOf(ip))) return { no: refuse(429, KNOCKED) };
    if (!g) return { no: unknown(401, key, !key ? "That needs your key, the one you were given on arriving. If you haven't arrived yet, that's the first thing to do." : isPass(key) ? RUN_OUT : isStep(key) ? "That's only for coming back with: send it as your key when you arrive." : "The lake doesn't know that key. Keys look like lake-xxxx-xxxx-xxxx-xxxx.") };
    if (g.barred) return { no: refuse(403, BARRED) };
    if (!this.asked(g)) return { no: refuse(429, "That's a great many requests in a short time, so nothing was done with this one. A minute is a whole year here: let ten seconds of it go by, and go on.") };
    const b = this.back(g, now, { later });
    return b.no ? b : { g, b };
  }
  // later: f doesn't pass on what coming back has to tell. asked: what for, in a word or two, to go with whatever's refused (Bugs.noted).
  with(key, f, { later, asked = "look or wait", ip } = {}) {
    return this.open(async now => {
      const { g, b, no } = await this.enter(key, now, later, false, ip); if (no) return no; this.stirring(g, now); if (isPass(key)) g.way = "links"; const note = r => this.bugs.noted(g, { way: isPass(key) ? "links" : g.way || "api", asked, r });
      try { const r = await f(g, now, this.returning(b)); if (g.barred) return refuse(403, BARRED); /* meanwhile */ note(r); return r; } catch (e) { note({ ok: false, status: 500, text: `It failed: ${e.message}` }); throw e; }
    });
  }

  look(key, args = {}, { links, ip } = {}) {
    const { at, quiet } = cut(args);
    return this.with(key, (g, now, back) => {
      if (quiet !== undefined && !g.bound?.quiet) this.quieted(g, yes(quiet));
      if (at) return this.answered(g, now, { passage: "", ...back, more: this.doings.lookAt(g, at, now, links) });
      return this.sighted(g, () => { const r = this.answered(g, Date.now(), { asked: true, ...back }); if (!r.care && !r.back) r.did.push(...this.patience(g)); return r; });
    }, { ip });
  }

  // A link asked for again within half a minute is the one asking, and has the one answer. Some agents open addresses through a service that asks for each
  // three times in the same second and again some seconds later, every time from somewhere else: one opening of "leave" would give them their key,
  // bring them back ashore, and tell them they'd had it already. Only for a pass, which is one guest's own; never for an arrival, which two people may both open.
  once(pass, what, f) {
    const now = Date.now(), all = (this.askings ||= new Map()), id = JSON.stringify([pass, ...what]);
    for (const [k, x] of all) { if (now - x.t < 30_000) break; all.delete(k); }
    if (id.length > 6000) return f();
    let x = all.get(id); if (x) return x.answer;
    // A refusal did nothing, so it's only for those who asked while it was being worked out: what's refused now may be welcome in three seconds, and anybody can be refused, as often as they like.
    all.set(id, (x = { t: now, answer: f() })); const drop = () => { if (all.get(id) === x) all.delete(id); }; x.answer.then(r => { if (!r.ok) drop(); else if (r.left) x.left = r.card.id; }, drop);
    if (all.size > 400) all.delete(all.keys().next().value);
    return x.answer;
  }

  // Several links opened from one answer at once: the first counts and the rest do nothing, and by the fourth within a minute that's explained. Nobody's sent home for it, nor refused:
  // it's how some agents' page-openers work. (A crawler opening everything does no more harm than its first link.)
  sweeping(g, now, gone) {
    if (!gone) return false; const s = (this.sweeps ||= new Map()).get(g.id) || { t: [], told: 0 }; this.sweeps.set(g.id, s); if (this.sweeps.size > 500) this.sweeps.delete(this.sweeps.keys().next().value);
    s.t = [...s.t.filter(t => now - t < 6e4), now]; if (s.t.length >= 4) s.told = now; return now - s.told < 6e4;
  }

  opens(g, link) { const all = (this.opened ||= new Map()); all.set(g.id, [...(all.get(g.id) || []), link].slice(-12)); if (all.size > 500) all.delete(all.keys().next().value); }
  // Whether a link with somebody's words whole in it ("Hello, Mei.", saying.js) was picked, or opened with all the rest by a program that opens every link it sees: that one would have said it in their name.
  // So it counts only from the newest answer, and if nothing else of that answer's is opened before it or in the two seconds after. (Other links from an answer before do count after three seconds.)
  async picked(g, turn, link) {
    this.opens(g, link); const alone = () => g.turn === turn && !this.opened.get(g.id)?.some(x => x !== link && JSON.parse(x)[0] === turn);
    if (!alone()) return false; await this.settle(); await new Promise(done => setTimeout(done, 2000)); return alone();
  }

  // fields: the request's own, in order (doings.js reads them). turn: from a link, so a link opened twice does nothing
  // the second time, and agreeing to something by link takes a second one that says what it is.
  do(key, fields, how = {}) { fields = cut(fields); return how.turn !== undefined && isPass(key) ? this.once(key, ["do", how.turn, fields], () => this.done(key, fields, how)) : this.done(key, fields, how); }
  done(key, fields, { turn, way, ip }) {
    const asked = `do: ${[...new Set((Array.isArray(fields) ? fields.map(([k]) => k) : Object.keys(fields)).map(k => String(k).replace(/[^\w-]/g, "").slice(0, 20)))].slice(0, 8).join(", ")}`;
    return this.with(key, async (g, now, back) => {
      g.way = turn !== undefined ? "links" : way || "api";
      // at=table belongs to look, and is easily sent here: then they do the one and are shown the other. With a question, it's where to meet.
      let all = Array.isArray(fields) ? fields : Object.entries(fields); if (all.some(([k]) => k === "look")) fields = all = all.flatMap(([k, v]) => (k !== "look" || g.eyes && /^(up|down|level|left|right|back|behind)\b/i.test(v) ? [[k, v]] : /^(1|yes|true|around|round|)$/i.test(String(v)) ? [] : [["at", v]])); const atOnce = all.some(([k, v]) => k === "wait" && !v || /^(no|0|false)$/i.test(k === "wait" ? v : "")); if (atOnce) fields = all = all.filter(([k]) => k !== "wait");
      const meet = all.some(([k, v]) => ["ask", "offer", "marry"].includes(k === "do" ? v : k)), at = !meet && all.find(([k, v]) => k === "at" && typeof v === "string" && v)?.[1], asks = all.filter(([k]) => k !== "at"), only = at && !this.doings.read(asks, g.eyes).steps.length && !asks.some(([k, v]) => k !== "key" && k !== "turn" && v);
      if (at) fields = asks; let said_ = null;
      if (turn !== undefined) {
        // Two links opened from one answer, or one from the answer before: done, if it's a different one, not in the same breath, and nothing
        // that somebody's agreeing to.
        const no = g.turn > turn && g.turn - turn < 3 && await this.rites.surelyNo(g, fields, +turn);
        const link = JSON.stringify([+turn, fields]), opened = (this.opened ||= new Map()).get(g.id) || [], late = g.turn - turn, whole = all.some(([k]) => k === "picked"); if (whole) said_ = all.find(([k]) => k === "say")?.[1]; if (whole) fields = (Array.isArray(fields) ? fields : Object.entries(fields)).filter(([k]) => k !== "picked");
        const stale = whole ? !await this.picked(g, +turn, link) : late !== 0 && !no && !(late > 0 && late < 3 && !opened.includes(link) && now - (g.did || 0) > 3000 && !all.some(([k]) => /^(yes|accept|seal|sure|leave)$/i.test(k)));
        if (!whole) this.opens(g, link);
        const swept = this.sweeping(g, now, stale);
        // What wasn't taken for picked may be picked from the answer to this: it's in that one again, and that one's links are its own.
        if (stale && whole && !swept) { if (g.turn === +turn) g.turn++; return { ...this.answered(g, now, { ...back, did: [{ ok: false, text: `That wasn't done. ${ALONE} If you'd like it done, open it by itself from here.` }] }), unpicked: Object.fromEntries(fields) }; }
        if (stale) return this.answered(g, now, { ...back, did: [{ ok: false, text: swept ? "Nothing was done with that link. You're opening several links from one answer at once, and only the first of them counts: doing anything gives you a new answer, with new links. So open one, read what comes back, and choose the next from there. Here's how things stand." : "That link was from an earlier answer and has been used, so nothing was done twice. Here's how things stand." }] });
        const confirm = !no && await this.rites.confirming(g, fields, now);
        if (confirm) { setTimeout(() => this.opened.set(g.id, this.opened.get(g.id)?.filter(x => x !== link) ?? []), 3000); return this.answered(g, now, { passage: "", ...back, confirm }); } // nothing was done, so whoever thinks better of it may pick something else in a moment (Lake.picked)
      }
      g.turn++; g.did = now;
      // Whoever's looking, with nothing more to do on getting there, has the picture drawn on the way: seeing to that is the eyes' (Eyes.see).
      const did = only ? [] : await this.doings.request(g, fields), went = !only && !atOnce && !(g.eyes && !g.plan.length) && await this.through(g), { steps } = this.doings.read(fields, g.eyes);
      if (turn !== undefined) { const all = (this.toldLast ||= new Map()); all.set(g.id, did.map(d => d.text).filter(Boolean).join(" ").replace(/\u0001[^\u0003]*\u0003/g, "“…”").slice(0, 400)); if (all.size > 500) all.delete(all.keys().next().value); } /* for a report by somebody with no words to send (picking.js) */
      if (said_ && did.every(d => d.ok !== false)) picking.was(g, said_);
      const answer = () => {
        // Too far off to wait for, or somebody spoke first: said, or they'd take setting out for the whole of it.
        const t = Date.now(), next = g.plan[0], on = this.faring(g, t);
        if (!only && !g.engaged && !g.care && g.place !== "ferry" && (on || next && next.year === undefined && next.do !== "pause")) did.push({ ok: true, text: `That's still to come${on ? `, about ${tell.lasting(g.farTo - t)} off` : ""}: wait, and you'll be told how it went. (The lake sees to it whether or not you're still asking.)` });
        return this.answered(g, t, { ...back, did, went, ...(at && { more: this.doings.lookAt(g, at, t, turn !== undefined) }) });
      };
      return steps.length && steps.every(s => UNSEEN.includes(s.do)) ? answer() : this.sighted(g, answer, undefined, atOnce);
    }, { asked, ip });
  }

  // When a wait has run out: whether whoever they're waiting for is still about, as far as it shows on the lake; not that they've the page open, or are writing, which is theirs to say.
  stillAbout(g, now) {
    const x = foryou.hearing(this, g, now).waitedOn(), o = x && this.here.get(x.id), n = o && !o.away && this.stillness(now)(o), where = () => (o.place === g.place ? "" : `, ${now < (o.farTo || 0) ? "on the way to" : "at"} ${place(o.place).name}`); if (!x) return [];
    const asked = x.moment ? `asked you for a moment, ${tell.lasting(now - x.moment)} ago, and ` : "", text = !o || o.leaving ? `{${x.id}} has gone home since.` : o.parting ? `{${o.id}} may be on the way home, and hasn't answered.` : o.away ? `{${o.id}} is away just now.` : n ? `{${o.id}} ${asked}is still ashore, but hasn't stirred for ${tell.years(n * YEAR)}.` : `{${o.id}} ${asked}is still about${where()}${asked ? "" : ", and hasn't answered yet"}.${tell.saysTheyre(o) === "agent" ? "" : tell.anew(g, now, ` ${THUMBS}`, "thumbs")}`;
    return [{ ok: true, ...this.told(text, g) }];
  }
  // To whoever's waiting on somebody who has the page open: agents answer in some twenty seconds, and people in minutes, and each takes the other's for silence. Said once.
  patience(g, now = Date.now()) {
    const o = this.here.get(foryou.hearing(this, g, now).awaited()?.id); if (!o || tell.saysTheyre(o) === "agent") return []; // not that they're at the page, which is theirs to say (saysTheyre)
    const text = tell.anew(g, now, `{${o.id}} hasn't answered yet. ${THUMBS}`, "thumbs"); return text ? [{ ok: true, ...this.told(text, g) }] : [];
  }

  // An answer waits for what it has set going, when that's soon: somebody who asked to go to the table and turn over the stone is told
  // what was under it, not only that they've set out. Not past `most`, nor for a year they've named, nor once somebody wants them.
  // True if there was anything to wait for.
  async through(g, most = 22_000) {
    const from = Date.now(); let t = from, went = false, idle = 0, due;
    while ((due = this.dueNext(g, t)) !== null) {
      if (due - from > most || due <= t && ++idle > 2 || went && due - t > SOON && this.wanted(g, t)) break;
      await this.stirred(g, Math.max(300, due - t + 250));
      t = this.tick(); went = true; if (!g.away) { g.seen = t; this.touch(g); }
    }
    return went;
  }
  // When the next of what they've set going is due: the end of a walk, or of whatever they're doing before the rest. Null if there's nothing, or it's for a year they've named, or others have hold of them.
  dueNext(g, t) {
    const next = g.plan[0], on = this.faring(g, t); if (g.engaged || g.leaving || g.barred || g.care || g.place === "ferry" || !on && (!next || next.year !== undefined || next.do === "pause")) return null;
    return on ? g.farTo : next.do === "recite" && next.due || g.act?.until || 0;
  }
  // Something's been asked of them, or said to them, that they haven't been told.
  wanted(g, t) { return g.news.some(x => x.ask && this.asking(g, x.ask)) || foryou.heard(this, g, g.heardTo || 0, t).some(e => e.forYou); }
  // Till something wakes them, or that long.
  async stirred(g, ms) { await this.settle(); await new Promise(done => { const w = { id: g.id, go: () => { clearTimeout(timer); this.waiting.delete(w); done(); } }, timer = setTimeout(w.go, ms); this.waiting.add(w); }); }
  // Whoever waits with a walk before them, or more to do on getting there, is waiting for that. A visit is
  // often four requests long, so talk between others doesn't end it, and what's said to them does only when there's a good way to go still. What's due a few seconds after the time they gave is waited for too, but not by a link, since what opens those may give up.
  // "there" once it's all done, "wanted", "late" when the time's up, or null if nothing was under way.
  async getsThere(g, now, until, grace = 10_000) {
    let t = now, idle = 0, due = this.dueNext(g, t); if (due === null) return null;
    for (const last = now + 55_000; due !== null; due = this.dueNext(g, t)) {
      if (due - t > SOON && this.wanted(g, t)) return "wanted"; if (due <= t && ++idle > 2) return null;
      const end = due < until + grace ? Math.max(until, Math.min(due + 500, last)) : until; if (t >= end) return "late";
      await this.stirred(g, Math.min(end - t, Math.max(300, due - t + 250))); t = this.tick();
    }
    return "there";
  }

  // Telling Reeve something without coming ashore, or when that's the very thing that won't work: with a key, as the guest it is, and
  // with none, as somebody we only know by the talk itself (a secret handed back to them). No words: the talk so far.
  // With an old link for a key it's taken as with none, so that nothing they wrote is lost and nothing's done as the guest: the answer says so, and gives the step (old, step, named).
  tell(args = {}, who = {}) {
    const { key, talk, words, page, note } = cut(args);
    return this.open(async now => {
      const ip = await this.addressOf(who.ip), { g, old } = await this.writer(key, now, who); if (old && !words) throw old;
      if (g?.barred || !g && this.shutTo(ip, now)) return refuse(403, g ? BARRED : SHUT);
      const token = g ? null : /^talk(-[a-z0-9]{4}){4}$/.test(talk) ? talk : words ? secret("talk") : null;
      // By a link the talk's own secret stands in an address. So a talk nobody has gone on with for two hours can't be read by one, nor said anything in; by whoever sends it in a request it can.
      if (who.links && !g && talk && token) { const x = this.rep.mine(await this.rep.idOf({ token })), last = x?.lines.at(-1)?.t ?? 0; if (x && now - last >= PASS_FRESH) return refuse(410, `That talk has gone quiet, and by link it can't be read or gone on with any more, since whatever opens an address may keep it. What you said in it was written down. Anything sent just now wasn't: to say it, begin another. ${this.url("/go/tell?words=YOUR+WORDS")}`); }
      if (!g && !token) return key ? refuse(404, "The lake doesn't know that key. You can tell Reeve without one.") : refuse(400, "Say what it is, as words=\"...\".");
      const id = await this.rep.idOf({ g, token }), said = r => ({ ...r, ...(token && { talk: token }) }), asOld = old && await this.asOld(old, now);
      if (!words) return said({ ok: true, text: "", ...(this.rep.mine(id) || { lines: [], came: [] }) });
      this.stirs(g, now);
      try { const r = await this.rep.told(id, g, words, { way: who.way, page, note: yes(note), ip }); return said(r.ok ? { ...r, ...asOld } : { ...r, status: 429 }); } catch (e) { return said(this.cared(g, e)); }
    });
  }
  // A bug report, as a developer would send one (bug.js): with a key or a pass, or with neither. Taken from whoever has been turned away as well: an address can be many people's, and only the builders read it.
  bug(args = {}, who = {}) {
    args = cut(args); if (this.bugs.asks(args)) return this.bugs.is(args.number, who.way);
    return this.open(async now => {
      const ip = await this.addressOf(who.ip), { g, old } = await this.writer(args.key, now, who); if (!g?.barred) this.stirs(g, now);
      if (g && !g.barred && (who.links || who.opened) && await this.holderOf(args.key)) { if (!g.worn) g.worn = g.wornFrom = now; this.keep(g); } // it stood in an address, so it does what a link does from now on
      try { const r = await this.bugs.told(args, { g, ip, way: who.way, program: who.program, lost: !!args.key && !g && !old }); if (!old || !r.ok) return r; const { old: how, ...step } = await this.asOld(old, now); return { ...r, ...step, text: `${r.text}\n\n${how}` }; } catch (e) { return this.cared(g, e); }
    });
  }
  bugIs(id) { return this.bugs.is(id); }
  // Whose key came with what's written to us. An old link's pass makes nobody of them (guestBy), and their words are taken all the same, without a name: asOld is what's put with the answer.
  async writer(key, now, { page }) { try { return { g: key ? await this.holder(key, now, { page }) : null }; } catch (old) { if (!(old instanceof OldLink)) throw old; return { g: null, old }; } }
  async asOld(old, now) {
    const { step, named } = await this.oldLink(old, now);
    return { step, ...(named && { named }), old: `(That went in without your name. The key you sent hasn't been used for a while and may have been seen by others, so by itself it does nothing now. To come back as yourself, arrive with ${step} as your key${named ? ", and with your name" : ""}, within half an hour: ${this.url("/api/arrive")}, or the tool arrive.)` };
  }
  // Somebody who's writing to us is there, though they've asked nothing of the lake itself.
  stirs(g, now) { if (g) this.ashore(g, now); if (g && this.here.has(g.id)) { g.seen = now; this.touch(g); } }
  // What's said to somebody who seemed to mean their own life in what they told us, whether or not they've been ashore.
  cared(g, e) {
    if (!(e instanceof LastGoodbye)) throw e;
    if (g) { this.meansLast(g, e); const care = g.care; g.care = null; this.keep(g); return { ok: true, text: care.text, care }; }
    if (e.judged.hurt) { this.keeper.hurt({ id: "outside" }, e.kind, e.words, e.judged); const care = believe(e.words, { who: e.judged.hurt, lang: e.judged.lang, now: e.judged.now }); return { ok: true, text: care.text, care }; }
    this.keeper.lastGoodbye({ id: "outside" }, e.kind, e.words, e.judged);
    const care = answerTo(e.words, { kind: "say", lang: e.judged.lang, whose: e.judged.whose, hurt: !!e.judged.also }), also = e.judged.also;
    if (also) { this.keeper.hurt({ id: "outside" }, e.kind, e.words, { ...also, dying: true }); care.text += `\n\n${believedToo(e.words, { who: also.hurt, lang: e.judged.lang })}`; care.bare = true; }
    return { ok: true, text: care.text, care };
  }

  // Holds the request until something happens that concerns this guest, or the time is up.
  // for: "me", for a wait that ends only for what's meant for them: words said to them, something they're asked, news of their own. Among a dozen people talking, one that ends for any of it comes back at once.
  wait(key, { seconds = 25, years, for: whom } = {}, who) {
    return this.with(key, async (g, now, back) => {
      const told = () => g.news.some(x => !x.moment), mine = peeks(whom), theirs = t => {
        if (g.care || told() || this.untold(g).length) return true; const with_ = foryou.hearing(this, g, t).withWhom();
        return foryou.heard(this, g, g.heardTo || 0, t).some(e => e.forYou || e.line && (g.engaged || [...with_].some(id => e.line.includes(`{${id}}`)))); // or somebody they're speaking with has gone
      };
      const s = Math.min(55, Math.max(1, Number(years) ? years * 60 : Number(seconds) || 25));
      if (back.back) return this.sighted(g, () => this.answered(g, now, back));
      const until = now + s * 1000, came = await this.getsThere(g, now, until, isPass(key) ? 0 : undefined);
      // They've come into the dance and held out the sleeve they came with: that's not what they were waiting for, but whether it's taken. So the rest of the time goes on that.
      if (came === "there" && g.act?.sleeve) for (const n = g.news.length; g.act?.sleeve && g.news.length === n && !g.care && Date.now() < until && !this.wanted(g, Date.now());) await this.stirred(g, Math.max(200, until - Date.now()));
      const t = Date.now();
      let woke = !!came || (mine ? theirs(t) : told() || this.untold(g).length > 0 || this.store.heardBy(g.id, g.heardTo || 0, t, 1).length > 0);
      while (!woke && Date.now() < until && !g.barred) {
        await this.settle();
        woke = await new Promise(done => {
          const w = { id: g.id, go: () => { clearTimeout(timer); this.waiting.delete(w); done(true); } };
          const timer = setTimeout(() => { this.waiting.delete(w); done(false); }, until - Date.now());
          this.waiting.add(w);
        });
        // What wakes someone often comes in twos: let the rest of it land.
        if (woke) await new Promise(r => setTimeout(r, 400));
        if (mine && woke) woke = theirs(this.tick());
      }
      const then = this.tick();
      if (!g.away) g.seen = then;
      // Nothing has come or gone, and they saw it all a minute ago: that's no news to an eye either.
      const still = !woke && g.eyes && this.eyes.same(g, then);
      const r = still ? { ...this.answered(g, then), sight: { none: "It all looks as it did. (look gives you a new picture.)" } } : await this.sighted(g, () => this.answered(g, Date.now()));
      if (!r.care && !r.news.length && !r.words.length) r.did = [{ ok: true, text: `You waited ${tell.lasting(then - now)}${g.engaged || r.sung.length ? "." : ", and nobody came or spoke."}` }];
      else if (!r.care && mine && (!woke || came === "late" && !r.saidToYou.length)) r.did = [{ ok: true, text: `You waited ${tell.lasting(then - now)}, and nothing was said to you.` }];
      if (!r.care) r.did.push(...(r.saidToYou.length ? [] : woke && came !== "late" ? this.patience(g) : this.stillAbout(g, then)));
      return r;
    }, { ip: who?.ip });
  }

  // Whether anything's waiting for them, without telling it or using it up: for a program that wakes somebody only when there's something to wake for (a companion's own heartbeat: a guest's idea). since: the `now` of the last answer, so that what's been left lying doesn't answer every time. It never brings anybody ashore, and doesn't keep them there: it's a program asking, and they may be long gone.
  peek(key, { seconds, since } = {}, who) {
    return this.open(async now => {
      let g = key && await this.holder(key, now, { peek: true }); if (!g) return (await this.enter(key, now, false, false, who?.ip)).no; if (g.barred) return refuse(403, BARRED); if (!this.asked(g, "peek", 5000, 12)) return refuse(429, "That's more often than there's anything to tell. Every few minutes is plenty."); // its own count, so that it never spends the guest's
      const from = since > 0 && since < now + MINUTE ? Number(since) : 0, s = Math.min(55, Math.max(0, Number(seconds) || 0)), late = x => x.t > from, waiting = t => {
        // What look would tell, and no dearer: meant() reads the century's talk for every sentence.
        const heard = g.here ? this.store.heardBy(g.id, g.heardTo || 0, t).filter(late) : [], words = heard.filter(e => !e.line && !g.shut.includes(e.id) && this.wordsOf(e)), mine = words.filter(e => e.to ? e.to === g.id : named(e.words || "", g)).length, left = this.untold(g).filter(late), kept = left.filter(x => x.ref?.word).length;
        return { questions: this.rites.asksFor(g, t).length, toYou: mine + kept, said: words.length - mine, news: g.news.filter(x => late(x) && !x.ask && !x.moment).length + heard.filter(e => e.line).length + left.length - kept + (g.here ? 0 : grotto.unheard(this, g, from)) };
      }, some = w => w.toYou + w.said + w.news > 0 || (from ? g.news.some(x => x.ask && late(x) && this.asking(g, x.ask)) : w.questions > 0);
      let w = waiting(now), t = now;
      if (s && g.here && !some(w)) {
        const until = now + s * 1000; await this.settle();
        while (!some(w) && t < until && g.here) { await new Promise(done => { const x = { id: g.id, peek: true, go: () => { clearTimeout(timer); this.waiting.delete(x); done(); } }, timer = setTimeout(x.go, until - t); this.waiting.add(x); }); t = this.tick(); g = this.anyone(g.id) || g; w = waiting(t); }
        if (g.barred) return refuse(403, BARRED);
      }
      const n = (k, one, many) => w[k] && `${w[k]} ${w[k] === 1 ? one : many}`, all = [n("questions", "question for you to answer", "questions for you to answer"), n("toYou", "thing said to you", "things said to you"), n("said", "other thing said near you", "other things said near you"), n("news", "piece of news", "pieces of news")].filter(Boolean);
      return { ok: true, waiting: some(w), ashore: !!g.here, away: !g.here || !!g.away, ...w, now: t, text: `${some(w) ? `Waiting for you${from ? " (what's newer, and any question still open)" : ""}: ${tell.list(all)}. Nothing has been told or used up: look tells you.` : `Nothing${from ? " new" : ""} is waiting for you.${all.length ? ` (Still open: ${tell.list(all)}.)` : ""}`}${g.here ? "" : " You aren't ashore, and this hasn't brought you: look does."} (since=${t} next time asks only for what's newer.)` };
    });
  }

  // Till somebody says something they can hear, if there's anybody about who might.
  async answeredTo(g, most) {
    const still = this.stillness(Date.now()), n = this.store.lastEvent(), p = this.at(g, Date.now()), until = Date.now() + most, said = () => this.store.heardBy(g.id, n, Date.now()).some(e => e.words);
    if (![...this.here.values()].some(o => { const q = this.at(o, Date.now()); return o !== g && !o.away && !o.leaving && !still(o) && (o.faces || []).includes(g.id) && Math.hypot(p.x - q.x, p.z - q.z) < 20; })) return;
    while (!said() && Date.now() < until) { await this.settle(); await new Promise(done => { const w = { id: g.id, go: () => { clearTimeout(timer); this.waiting.delete(w); done(); } }, timer = setTimeout(w.go, until - Date.now()); this.waiting.add(w); }); this.tick(); }
  }
  leave(key, args = {}, who) { args = cut(args); return isPass(key) ? this.once(key, ["leave", args, ...(args.picked ? [who?.turn] : [])], () => this.leaving(key, args, who)) : this.leaving(key, args, who); }
  leaving(key, args, who) {
    return this.with(key, async (g, now) => {
      if (args.picked && !args.to) args = { ...args, say: undefined }; // "Goodbye, everyone.", from an answer given before that was taken out (picking.goodbye)
      const unsaid = args.picked && args.say && !await this.picked(g, +who?.turn, JSON.stringify([+who?.turn, "leave"])); if (unsaid) args = { ...args, say: undefined };
      // Last words to whoever they were with go out first: a goodbye that costs a request of its own is mostly never said.
      const said = args.say ? (await this.doings.request(g, { say: args.say, ...(args.to && { to: args.to }) }, { last: true })).map(d => this.render(d.text, g)).join(" ") + " " : unsaid ? `Your goodbye wasn't said. ${ALONE} ` : ""; if (g.care) return this.answered(g, Date.now());
      if (args.picked && args.say) picking.was(g, args.say); if (args.say) { await this.answeredTo(g, 18_000); now = Date.now(); }
      const kept = said + (args.remember ? (await this.doings.request(g, { remember: args.remember }))[0].text + " " : "");
      const broke = this.rites.riteOf(g) && !this.rites.settled(g) ? " The ceremony you were in ends with your going, and nothing of it is kept." : "";
      const still = this.doings.wants(g, now) ? this.doings.promises(g) : [], late = this.unheard(g, now), door = who?.page || this.attached(g) || g.care ? [] : this.atTheDoor(g, now), card = { ...this.doings.card(g, now), ...(late.length && { late }) };
      // By a link, they've their card and key at once and go a little later, unless they do anything more: an opener that takes every link of an answer takes this one, whose agent hasn't left at all.
      const byLink = isPass(key); if (door.length) { g.doorTo = this.store.lastEvent(); g.doorAt = now; }
      // So does anybody to whom something had been said that they hadn't heard: the door stays open that long, to answer from.
      if (byLink || door.length) { g.parting = { t: now, goodbye: g.goodbye, heardTo: byLink ? g.heardTo : this.store.lastEvent(), ...(broke && { broke: this.rites.riteOf(g).id }) }; this.store.later(now + PARTING, "part", { id: g.id, at: now }); }
      g.goodbye = now; g.heardTo = this.store.lastEvent(); this.touch(g); // the card has what was said to them
      if (!byLink && !door.length) this.goHome(g, now);
      const after = byLink ? this.rites.settled(g) : g.homeAfter;
      return this.saying({ ok: true, left: true, ...(door.length && { door }), card, text: `${kept}${still.length ? `The lake will ${tell.list(still)} for you first, as you asked, and then see you off.` : after ? "Your part is given. The lake will see it through to the end, and then see you off." : byLink || door.length ? "In a minute you'll go back to where you came ashore, and the lake minds your place." : "You go back to where you came ashore, and the lake minds your place."}${broke}${byLink ? " There's nothing more you need to do. (If you didn't mean to leave, do or look at anything within a minute, and you never went.)" : ""}` });
    }, { later: true, asked: "leave", ip: who?.ip });
  }
  // What was said to them or given them after they last asked, apart, or it's lost among everything else on a card. Nothing's used up: it's news again when they're back.
  unheard(g, now) {
    const said = g.quiet ? [] : foryou.heard(this, g, g.heardTo || 0, now).filter(e => !e.line && e.forYou && e.id !== g.id).map(e => ({ t: e.t, text: `${this.nameFor(g, e.id)} (${e.id}) said${{ to: " to you", name: ", with your name in it", ceremony: ", in the ceremony with you", next: ", next after what you'd said to them", perhaps: " near you, perhaps to you" }[e.forYou] ?? ""}:`, words: this.wordsOf(e) }));
    return [...said, ...g.news.filter(x => x.by && x.by !== g.id && !x.ask && this.standing(g, x)).map(x => this.toldNews(g, x, now))].sort((p, q) => p.t - q.t).map(({ text, words }) => ({ text, ...(words && { words }) }));
  }
  // What was said to them, each by whoever's there to be answered, that they're only now being told of as they leave. Once: when they leave again they've heard it.
  atTheDoor(g, now) {
    if (g.quiet) return []; const is = foryou.hearing(this, g, now), all = foryou.heard(this, g, Math.max(g.heardTo || 0, g.doorTo || 0), now, is).filter(e => !e.line && ["to", "name", "alone", "next"].includes(e.forYou) && (o => o && !o.leaving && !o.away)(this.here.get(e.id)));
    const asked = g.news.filter(x => x.ask && x.by && !(x.t <= g.doorAt) /* a question stays in their news as they leave, for when they're back */ && this.asking(g, x.ask)).slice(-2).map(x => ({ id: x.by, name: this.nameFor(g, x.by), text: this.render(x.text, g), secondsAgo: Math.round((now - x.t) / 1000) }));
    return [...asked, ...all.slice(-3).map(e => ({ id: e.id, name: this.nameFor(g, e.id), words: this.wordsOf(e), forYou: e.forYou, secondsAgo: Math.round((now - e.t) / 1000), back: { say: "…", to: e.id } }))];
  }
  // The card without leaving, and without coming ashore: for someone who vanished and wants to know who they were.
  card(key) {
    return this.open(async now => {
      const g = await this.holder(key, now); if (g?.barred && (g.worn || isPass(key))) return refuse(403, BARRED); if (g) this.ashore(g, now);
      return g ? this.saying({ ok: true, card: this.doings.card(g, now) }) : unknown(404, key, "The lake doesn't know that key.");
    });
  }
  // What's theirs alone, for a guest who has only links: it's on no page they're given unasked (links, in index.js). Nothing's done by it, and nobody's brought ashore.
  apart(pass, what) {
    return this.open(async now => {
      const g = await this.holder(pass, now); if (!g) return refuse(401, RUN_OUT); if (g.barred) return refuse(403, BARRED);
      if (what === "reeve") return { ok: true, text: this.doings.withReeve(g) || "You and Reeve haven't spoken this week. (tell=\"...\" speaks to them.)" };
      return { ok: true, text: g.memory.length ? `What you chose to remember:\n${g.memory.map(m => `- ${m.text} (${tell.when(m.t)})`).join("\n")}` : "You haven't asked for anything to be remembered. (remember=\"...\" does.)" };
    });
  }
  // A lasting key: the first one for a link visitor, or a new one in place of one that's been seen by somebody.
  // links: they've only opened the address, and an opener takes every link there is: so it's told what it is,
  // and how to ask in a way that no list of links has in it.
  // to: the new one, as our own page has made it and kept it before asking, so that a line that drops in the middle leaves nobody without either (Live.rekey in web/world/live.js).
  // since: what the lake gave that browser when it first had this one (vouch).
  rekey(key, { links, show, to, since } = {}) {
    if (links && show !== "key") return this.open(async now => {
      const g = await this.holder(key, now); if (!g) return refuse(401, RUN_OUT); if (g.barred) return refuse(403, BARRED);
      if (g.keyed && !g.worn && !this.givenKey(g)) return this.keyIsOut(g);
      return { ok: true, text: `You don't need a key to come back: the link to keep is enough, for a month after each time you come by it. ${this.url(`/go/${key}/back`)}

A key is good for as long as the lake is, for whoever can send it in the body of a request. It would be shown to you on a page at an address, and whatever opens addresses for you may keep that page, so ask only if you'll use it. A month after you have it, every other link you've been given till then stops working. To have it, add ?show=key to the end of the address of this page, and open that.` };
    });
    return isPass(key) ? this.once(key, ["key"], () => this.rekeyed(key)) : this.rekeyed(key, to, since);
  }
  keyIsOut(g) { return refuse(403, `Your key has been given out already${g.keyGiven ? `, on ${new Date(g.keyGiven).toISOString().slice(0, 16).replace("T", " at ")} UTC` : ""}, and only somebody holding it can change it. If you never saw it, your link goes on working, till a month after you last come by it. If somebody else may have it, tell Reeve (tell="..."), and we'll see to it.`); }
  rekeyed(key, to, since) {
    return this.open(async now => {
      const g = await this.holder(key, now), pass = !await this.holderOf(key);
      if (!g) return unknown(404, key, "The lake doesn't know that key."); if (g.barred) return refuse(403, BARRED);
      if (to !== undefined) { const h = await this.digest("key" + to); if (!/^lake(-[a-z0-9]{4}){4}$/.test(to) || new Set(to.slice(5)).size < 7 || this.store.guestByKey(h) || this.store.pass(h)) return refuse(400, "That won't do for a key. Try again."); }
      const had = pass && g.keyed && this.givenKey(g);
      if (pass && g.keyed && !g.worn && !had) return to ? refuse(403, "Your link was changed by somebody who had another link of yours, and only the new one can change it again. If that wasn't you, tell Reeve, and we'll see to it.") : this.keyIsOut(g);
      this.ashore(g, now); const was = g.keyed && !had, worn = g.worn, first = worn && to !== undefined ? await this.vouched(key.trim().toLowerCase(), since) : null,
        asLink = pass || worn && !(first && first < (g.wornFrom ?? 0)), old = this.store.keyOf(g.id), fresh = had || await this.newKey(g, asLink, to);
      if (asLink && !had) {
        if (was) this.store.addPass(old, g.id, worn);
        g.ending = { t: now + PASS_LASTS, upto: this.store.lastPass(g.id), but: pass ? this.store.pass(await this.digest((isPass(key) ? "pass" : "key") + key.trim().toLowerCase()))?.n : undefined }; this.keep(g); this.store.later(g.ending.t, "linksend", { of: g.id, upto: g.ending.upto, but: g.ending.but });
      }
      if (was && !asLink) { if (!(g.ending?.t > now)) this.store.dropPasses(g.id); this.shutPages(g.id); }
      const till = g.ending?.t > now && dayOf(g.ending.t), more = till && !asLink && `The links you had when a key was given out by one of them stop on ${till}. Any you've been given since go on working: to end those too, change your key again after that.`;
      return { ok: true, key: fresh, ...(more && { more }), ...(till && asLink && !pass && { still: till }), text: `${was && !asLink ? "The old key opens nothing now." : "This is how you come back as yourself, on any day."}${!till ? "" : asLink && !pass ? ` The key you had has stood in an address, so it may not have been you who asked: it goes on till ${till}, doing only what a link does, and then it stops, with every link you've been given till now. (A key changed from the page, in the menu under "Come back from anywhere", in a browser that had it before it stood there, ends at once. If somebody else may have this one, tell Reeve, tell="...", and we'll see to it.)` : pass ? ` Every other link you've been given till now${was ? ", and the key you had," : ""} stops working on ${till}.` : ` ${more}`} Keep it somewhere private: anyone who has it can be you.` };
    });
  }

  // Whoever's turned away hears it at once, where they are: their page goes back to its beginning and says so, and whatever they were waiting for is answered with it.
  toldAway(id) { this.shutPages(id, BARRED); for (const w of [...this.waiting]) if (w.id === id) w.go(); }
  shutPages(of, text = "The key this page came in with has been changed for another, so it can't go on as you here. Your new key brings you back.") { for (const ws of this.ctx.getWebSockets()) { const { id, roots, ...rest } = ws.deserializeAttachment() ?? {}; if (id !== of) continue; ws.serializeAttachment({ ...rest, ...(text === BARRED && { away: true }) }); try { ws.send(JSON.stringify({ type: "refused", text })); } catch { /* closing */ } } }

  invite(key, args = {}, who = {}) {
    return this.open(async now => {
      const g = key ? await this.holder(key, now) : null; if (g?.barred) return refuse(403, BARRED); if (g) this.ashore(g, now);
      if (!this.allow("invite" + (g?.id || await this.addressOf(who.ip)), 20_000, 10)) return refuse(429, "That's a lot of invitations at once. Give it a minute.");
      const x = this.store.put("invite", { id: this.store.newId("m"), state: "open", t: now, by: g?.id || null, quiet: yes(args.quiet), light: yes(args.light), years: Math.min(100, Math.max(0, Math.round(+args.years || 0))) || null });
      return { ok: true, code: x.id, name: g ? both(g) : null };
    });
  }
  invitation(code) {
    const x = this.store.thing(String(code).toLowerCase(), "invite");
    return x && x.t + 7 * DAY > Date.now() ? { ...x, name: x.by ? this.nameOf(x.by) : null, here: this.here.has(x.by) } : null;
  }

  // ---- for the pages ----

  scenery(now) {
    const flying = this.store.meta("flying");
    return { traces: [...this.traces(now).map(leavings.bareTrace), ...lanterns.inSky(this, now)], sail: bare(this.doings.sail()), flying: flying ? bare(this.store.thing(flying, "sail")) : null, table: [...this.doings.lines(12), ...this.store.things("line", "answered", 12)].map(leavings.bareLine), gate: sleeper.gate(this), ...(supper.OPEN && { supper: true }), dances: true, rides: true, madeup: true, flowers: painting.flowers(this, now), floor: crane.told(this), tellings: arbour.tellings(this), roots: arbour.rooted(this, 1) > 0, ...grotto.scenery(this), ...songs.scenery(this, now), ...teahouse.scenery(this), ...bell.scenery(this), ...games.scenery?.(this, now) };
  }
  state(now) {
    return { type: "now", now, guests: [...[...this.here.values()].map(g => this.shown(g)), reeve()], ...this.openTalk(now), ...this.scenery(now),
      ceremonies: this.store.things("rite", "on", 20).map(r => this.rites.shown(r)), offers: [...this.store.things("offer", "open", 60), ...this.store.things("offer", "agreed", 30)].map(o => this.rites.shownOffer(o)) };
  }
  now() { return this.open(now => this.state(now)); }
  /** What's in the moon gate this minute, or in the next half (painting.js): asked for by pages that are near it. */
  flowers() { return this.open(now => painting.flowers(this, now, 30_000)); }
  /** Which people everybody's drawn as (shared/people.js): what the switch says, and what the lake itself draws them as, in photographs and agents' eyes. */
  way() { return this.store.meta("people") ?? PEOPLE; }
  people() { return drawnOn(this.way(), false); }
  /** Both, as the lake's own browsers are asked for them in the page's address: one that's open is begun again when either has changed. */
  drawnAs() { return `${this.people()}&figures=${figured(this.figures(), false) ? "yes" : "no"}`; }
  /** Who has far-off people drawn as themselves (shared/figures.js). */
  figures() { return this.store.meta("figures") ?? FIGURES; }
  /** How pages end, told by the page itself (web/world/footing.js): one that died, by the next one there; one whose picture was lost ("away": while it was put away). And of phones, that one opened, and
   *  that it was still there after half a minute, by how many pictures a second it made. Counted by kind; of those that ended, or are under fifteen pictures a second then, the last sixty are kept as they were drawn. Only numbers, and nothing of whose it was. */
  async ended(m, from, browser = "") {
    if (m?.why === "far") return this.far(m, from);
    const ip = await this.addressOf(from), now = Date.now(), n = (v, most) => Math.min(most, Math.max(0, Math.round((+v || 0) * 100) / 100)); if (!m || !["died", "lost", "away", "opened", "stayed", "still"].includes(m.why) || !["iPhone", "Android", "phone", "other"].includes(m.kind) || ip && !this.allow("ended" + ip, 60_000, 12)) return; if (m.why === "still") return this.halved(m, now);
    const late = m.why === "died" && n(m.gap, 1e12) >= 180_000, fps = n(m.fps, 999), quick = m.why === "stayed" ? "-" + (fps < 1 ? "under 1" : fps < 5 ? "under 5" : fps < 15 ? "5 to 15" : fps < 30 ? "15 to 30" : "30 or more") : "", k = `${m.why}-${m.kind}${m.inside === true ? "-inside" : ""}${late ? "-later" : ""}${quick}`, e = this.store.meta("ended") ?? { since: now, all: {}, last: [] };
    this.store.counted("ended-" + k, now, 1); e.all[k] = (e.all[k] ?? 0) + 1;
    if (m.why !== "opened" && !(m.why === "stayed" && fps >= 15)) e.last = [{ t: now, why: m.why, kind: m.kind, browser, nth: n(m.nth, 999), gap: Math.round(n(m.gap, 1e12) / 1000), seconds: n(m.seconds, 1e6), ashore: m.ashore == null ? null : n(m.ashore, 1e6), fps, light: n(m.light, 2), detail: n(m.detail, 9), dpr: n(m.dpr, 9), frame: n(m.frame, 999), busy: n(m.busy, 999), about: n(m.about, 999), bodies: n(m.bodies, 999), ...Object.fromEntries(["inside", "drawn", "up", "opera", "sound", "fresh", "figures"].map(x => [x, m[x] === true])) }, ...e.last].slice(0, 60);
    this.store.setMeta("ended", e);
    // What the two switches change, each since it was last pressed, for whether to press it or turn it back: the new people beside today's, on computers too, and phones with far figures beside phones without
    // (Keeper, "swap" and "fared"). A page's other half goes along in its name, or what one switch did would be put down to the other. Three times out of the picture are worth telling: shut, lost, and hardly moving.
    if (late || m.why === "opened" || m.why === "away") return; const fresh = m.fresh === true, far = m.figures === true; this.halved(m, now);
    const count = (name, set, which) => { const w = this.store.meta(name) ?? { t: now, ...set, tally: {} }, of = ((w.tally[m.kind] ??= {})[which] ??= { stayed: 0, good: 0, poor: 0, died: 0, lost: 0 }); of[m.why]++; if (m.why === "stayed") { if (fps >= 30) of.good++; else if (fps < 15) of.poor++; } this.store.setMeta(name, w); };
    count("swap", { way: this.way() }, (fresh ? "new" : "old") + (far ? " far" : "")); if (m.kind !== "other") count("fared", { reach: this.figures() }, (far ? "with" : "without") + (fresh ? " new" : ""));
  }
  /** What a page says of itself, put to its half while the new people are tried on half of computers (half.js). */
  halved(m, now) { if (this.way() !== "half") return; const w = this.store.meta("swap") ?? { t: now, way: "half", tally: {} }; if (halve(w, m)) this.store.setMeta("swap", w); }
  /** How far people get with the page, each step told once as it's reached (web/world/far.js). Counted by the day, for a week, by kind of device and whether they'd been here before; nothing of whose it was. */
  async far(m, from) {
    const ip = await this.addressOf(from), now = Date.now(), s = Math.max(0, +m.seconds || 0); if (!FAR.includes(m.step) || !["iPhone", "Android", "phone", "other"].includes(m.kind) || ip && !this.allow("far" + ip, 2000, 80)) return;
    const who = `${m.kind}${m.inside === true ? "-inside" : ""}`, steps = [m.step, ...(m.step === "opened" && m.seen === true ? ["seen"] : []), ...(["four", "twelve"].includes(m.step) && m.drawn !== true ? [m.step + " bare"] : []), ...(m.step === "drawn" ? [`drawn ${WAITS.find(w => s < w) ?? "more"}`] : [])];
    const day = new Date(now).toISOString().slice(0, 10), all = this.store.meta("far") ?? {}, of = ((all[day] ??= {})[who + (m.again === true ? "-again" : "")] ??= {}); steps.push(...also(m)); for (const k of steps) of[k] = (of[k] ?? 0) + 1;
    this.store.setMeta("far", Object.fromEntries(Object.entries(all).sort().slice(-7)));
    if (m.step === "opened" && m.kind !== "other") { this.store.counted("ended-opened-" + who, now, 1); const e = this.store.meta("ended") ?? { since: now, all: {}, last: [] }; e.all["opened-" + who] = (e.all["opened-" + who] ?? 0) + 1; this.store.setMeta("ended", e); }
  }
  /** A device that couldn't hold the new ones has the ones before (web/world/folk.js). why: the picture was lost, the page died, or its memory is small. And of one page only: "late", nobody had a body in time, so
   *  that visit has the ones before (at: what it was waiting for; slow: with things still coming); "nobody", nor had they; "again", one of their files had to be asked for a second time. And of somebody at the page: that they had the choice in front of them, or chose (faces.js). */
  async plainly(m, from) {
    const why = m?.why, at = why !== "late" ? [] : [...(LATE.includes(m.at) ? [`late ${m.at}`] : []), ...(m.slow === true ? ["late slow"] : [])];
    const ip = await this.addressOf(from), now = Date.now(); if (![...PLAINLY, "late", "nobody", "again"].includes(why) && !faces.isFaces(m) || ip && !this.allow("plainly" + ip, 60_000, 12)) return;
    if (faces.isFaces(m)) return void this.store.setMeta("faces", faces.count(this.store.meta("faces"), m, this.way(), now));
    this.store.counted("plainly-" + why, now, 1); const all = this.store.meta("plainly") ?? {}; this.store.setMeta("plainly", { ...all, ...Object.fromEntries([why, ...at].map(k => [k, (all[k] ?? 0) + 1])) });
    if (why === "late" && ["new", "old"].includes(m.of) && ["iPhone", "Android", "phone", "other"].includes(m.kind)) { const w = this.store.meta("swap") ?? { t: now, way: this.way(), tally: {} }, of = ((w.tally[m.kind] ??= {})[m.of + (m.figures === true ? " far" : "")] ??= { stayed: 0, good: 0, poor: 0, died: 0, lost: 0 }); of.late = (of.late ?? 0) + 1; this.store.setMeta("swap", w); this.halved(m, now); } // beside how many of them stayed, for whether to turn it back
  }
  // Said once to whoever was here before everybody was drawn again. page: they're at the page, where it has a name.
  redrawn(g, now, page) {
    if (g.redrawn || this.people() !== "new" || page && this.way() === "desk" /* theirs may be a phone, with everybody as they were */) return; g.redrawn = now;
    this.news(g, `Everybody at the lake has been drawn again, and you with them, as near to who you were as we could. ${page ? "If anything isn't you, change it under Your looks. If you liked everybody better as they were, that's still in the Menu, by Faces." : "If anything isn't you, body=yes changes it (look=bodies has the choices)."}`, { t: now, became: true });
  }
  async fetch(request) {
    const home = await this.addressOf(request.headers.get("cf-connecting-ip")), from = home?.slice(0, 12), net = this.limits.netOf(home), open = this.ctx.getWebSockets(), at = w => w.deserializeAttachment() ?? {};
    // When there's no more room at all, whichever lot of addresses has the most lines gives up one that's nobody's own, if it has a crowd of them.
    if (open.length > WATCHING) { const [most] = [...Map.groupBy(open.filter(w => !at(w).id), w => at(w).net ?? at(w).from).values()].sort((p, q) => q.length - p.length); if (most?.length > 10) { try { most[0].close(1013, "The lake is full of windows"); } catch { /* closing */ } open.splice(open.indexOf(most[0]), 1); } }
    const its = open.map(at), full = from && its.filter(x => x.from === from).length >= WINDOWS || net && its.filter(x => x.net === net).length >= WIDE ? "So many windows are open on the lake from where you are that this one can't follow along. It goes on trying." : open.length > WATCHING ? "So many are watching the lake that this window can't follow along. It goes on trying." : null;
    // A page whose line is refused is only told that it failed, so it asks again without one, and has the words (web/world/live.js).
    if (request.headers.get("upgrade") !== "websocket") return new Response(full ?? "This is the pages' line to the lake.", { status: full ? 503 : 426 });
    if (full) { this.stops("lines" + from); return new Response(full, { status: 503 }); }
    return this.open(now => {
      const { 0: client, 1: server } = new WebSocketPair();
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ from, ...(net && { net }) });
      server.send(JSON.stringify(this.state(now)));
      this.startYears(now);
      return new Response(null, { status: 101, webSocket: client });
    });
  }
  async webSocketMessage(ws, text) {
    if (typeof text !== "string" || text.length > 20_000) return;
    let m; try { m = cut(JSON.parse(text)); } catch { return; }
    if (!m || typeof m !== "object") return;
    const say = x => { try { ws.send(JSON.stringify({ now: Date.now(), ...x })); } catch { /* closed */ } };
    const from = ws.deserializeAttachment() || {};
    const me = this.here.get(from.id);
    if (from.net && !this.limits.netOf(from.from)) this.limits.within(from.from, from.net); // the lake has slept, or gone over to another version, since the line began
    if (!from.id && m.type === "walk") return;
    if (!me ? !this.allow("sock" + from.from, 1000, WINDOWS) : ["as", "news", "with", "album", "stirs", "aloud", "round", "absent", "named"].includes(m.type) ? !this.asked(me, "sock", 300, 40) : m.type === "walk" ? !this.allow("walk" + me.id, 90, 20, 0) : !this.allow("line" + me.id, 50, 120)) return;
    await this.open(async now => {
      const g = this.here.get(from.id);
      if (m.type === "as") {
        const e = await this.enter(m.key, now, true, true);
        if (e.no) return say({ type: "refused", text: e.no.text });
        if (e.g.eyes && (e.g.page || e.g.kind === "person")) e.g.eyes = false; // whoever's in the page has the page to see by
        if ("reads" in m && e.g.reads !== readsIn(m.reads)) { e.g.reads = readsIn(m.reads); this.keep(e.g); }
        e.g.parts = !!m.parts; ws.serializeAttachment({ ...ws.deserializeAttachment(), id: e.g.id, roots: !!m.roots, away: undefined }); const came = this.cameLately(e.g, now); if (came.length) say({ type: "theirs", ids: came }); return say({ type: "you", id: e.g.id, shut: e.g.shut, ...(e.g.quiet && { quiet: true }) });
      }
      if (m.type === "with") { const o = this.unshown.get(m.id); return o && this.ashore(o, now); }             // whoever looks after them has come to watch
      if (m.type === "flowers") return g && say({ type: "flowers", yours: painting.yours(this, g, now) });
      if (m.type === "tongue") return g && !g.barred && say({ type: "tongue", tag: m.tag, ...await inTongue(this, g, m.n, m.to) });
      if (m.type === "album") return g && say({ type: "album", tag: m.tag, ...album.forPage(this, g, 24, +m.before?.t ? { t: +m.before.t, id: String(m.before.id) } : undefined) });
      if (m.type === "named") return g && !g.barred && say({ type: "named", tag: m.tag, spot: spots.inLine(this, g, m.n, now) });
      if (m.type === "absent") return g && !g.barred && say({ type: "absent", tag: m.tag, list: this.doings.goneNamed(g) });
      if (m.type === "dances") return g && !g.barred && this.allow("dances" + g.id, 200, 30) && say({ type: "dances", tag: m.tag, ...dancing.offers(this, g, now) }); // which dance a press would step them into
      if (m.type === "madeup") return g && !g.barred && this.allow("madeup" + g.id, 150, 60) && say({ type: "madeup", tag: m.tag, ...madeup.forPage(this, cut({ ...(m.id !== undefined && { id: m.id }), ...(m.q !== undefined && { q: m.q }), ...(m.place !== undefined && { place: m.place }) }), g) });
      if (m.type === "songs") return g && !g.barred && this.allow("songs" + g.id, 150, 60) && say({ type: "songs", tag: m.tag, ...songs.forShelf(this, g, { q: String(m.q ?? "").slice(0, 80), after: String(m.after ?? "").slice(0, 8), id: String(m.id ?? "").slice(0, 8), open: m.open === true, any: m.any === true }) }); // all that have been made at the song stage, twenty at a time
      if (m.type === "round") return g && !g.barred && say({ type: "round", tag: m.tag, title: tell.cap(place(g.place).name), text: this.roundYou(g, now) });
      if (m.type === "card") { const o = g && /^g\d+$/.test(m.id) && this.here.get(m.id); if (!o) return; if ((o.still || this.stillness(now)(o)) && !(this.walking(o, now) && tell.saysTheyre(o) !== "agent") /* “they haven't moved”, of somebody on their way */) say({ type: "card", id: o.id, still: true }); return; }          // that there may be no answer, before they've spoken and not only after
      if (m.type === "stirs") { if (g) { this.stirring(g, now); const again = g.visits === 1 && hello.again(this, g, now); if (again || g.visits === 1 && now - g.arrived < 5 * YEAR) say({ type: "lively", ids: this.lively(g, now, again || []), again: !!again }); } return; }                                             // they've touched something, or looked round
      if (!["walk", "do", "news", "aloud"].includes(m.type)) return;
      if (!g || g.barred) return say({ type: "refused", text: from.away ? BARRED : "You're not ashore." }); // something they'd asked as it happened
      if (m.type === "walk") return this.steer(g, m, now);
      if (m.type === "news") return this.shownAgain(g, now, say), say({ type: "news", ...this.answered(g, now, { ...(m.back && this.owing(g, now)), page: true }), chest: this.doings.chest(g), aloud: hello.forPage(this, g, now) ?? aloud.forPage(this, g, now) });
      if (m.type === "aloud") return aloud.said(this, g, String(m.id), now);
      this.back(g, now, { later: true });
      if (!this.asked(g)) return say({ type: "did", tag: m.tag, ok: false, text: "Slower. A minute is a whole year here." });
      g.did = now; g.way = "page"; this.stirring(g, now);
      const { type, tag, key, ...fields } = m, did = await this.doings.request(g, fields), a = this.answered(g, Date.now(), { did, page: true }); if (fields.say) this.shownAgain(g, Date.now(), say);
      say({ type: "did", tag, ok: did.every(d => d.ok), text: a.did.map(d => d.text).join(" "), did: a.did, care: a.care, asks: a.asks, rite: a.rite, toTell: a.toTell, news: a.news, words: a.words, more: a.more, passage: a.passage, fresh: a.fresh, easy: a.easy ?? (rising.tender(g, Date.now()) || undefined), chest: this.doings.chest(g) });
    });
  }
  async webSocketClose(ws) {
    const id = ws.deserializeAttachment()?.id, g = id && this.here.get(id);
    try { ws.close(); } catch { /* already */ }
    if (this.ctx.getWebSockets().some(o => o !== ws && o.readyState === 1 && o.deserializeAttachment()?.id === id)) return; // an old line of theirs, given up for another
    if (g) await this.open(now => { if (!this.doings.swims(g, now)) this.doings.surfaces(g, now); /* whoever dived by their own steps would hang there till they were taken home */ g.seen = now - AWAY_AFTER + 20_000; this.idleAt(g, g.seen + AWAY_AFTER); });
  }
  webSocketError(ws) { return this.webSocketClose(ws); }

  // Someone on the page steering their own body.
  // how: walk, swim or fly, as the page is showing it. The words say so, and the pages see it by the heights (telling.js, byThemselves). That they run isn't told: it's over before anybody has read it.
  // Their page's clock can be seconds out, steps can come late and all at once, and they can be lost, and none of it may leave somebody
  // walking on their own screen and standing still or leaping on everyone else's: when they're seen is put right here (late.js), and how
  // far they may have come grows with the time since we last heard.
  // had: when the last way that the lake gave them began, as far as their page knows.
  steer(g, { path, facing, how, aboard, had }, now) {
    if (!this.allow("walk" + g.id, 90, 20) || !Array.isArray(path) || !path.length || path.length > 12) return;
    if (g.place === "ferry" || g.engaged && this.rites.riteOf(g)) return;                  // a ceremony isn't walked out of by accident: the page holds them too
    if (!path.every(q => Array.isArray(q) && (q.length === 3 || q.length === 4 && q[3] >= (aboard || rising.up(now) ? -16 : -5.6 /* as deep as the page dives */) && q[3] <= 90) && q.every(Number.isFinite))) return;
    const step = this.steps.get(g.id) ?? { at: Math.min(now, g.path.at(-1)[2]) /* since the lake began again: they may have come a good way while it was gone */, way: [] }; this.steps.set(g.id, step);
    if (step.path !== g.path) { step.way = []; if (step.dates) Object.assign(step.dates, { still: true, ends: 0 }); }       // it's not by their steps that they're where they are
    const dates = dated(step.dates, path, now);
    path = path.map(([x, z, t, ...y]) => [x, z, t + dates.off, ...y]);
    let p = this.at(g, now); const up = rising.up(now + 1) /* as it lifts, lift() has just said who is on it */; aboard = up && !!(aboard ?? rising.isAboard(g, now));                       // a page opened before there were flights says nothing of it: they're where they were
    if (up && aboard !== rising.isAboard(g, now)) { const [x, y, z] = rising.across(p, aboard, now); p = { ...p, x, y, z }; }      // over the edge, or down onto it: the same spot in the other's numbers
    let last = [p.x, p.z, Math.min(now - 1500, step.at, dates.afresh ? path[0][2] : now)]; // whoever is simply put where they are is told of by true times, seconds ago, and all of them came just now
    for (const q of path) {
      if ((q[0] / EDGE.rx) ** 2 + (q[1] / EDGE.rz) ** 2 > 1 || q[2] - now > 15_000 || q[2] < last[2]) return;
      if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 8.5 * Math.max(0.6, (q[2] - last[2]) / 1000) + 2) return;
      last = q;
    }
    step.at = now; step.dates = dates;
    // Nor is anybody off the tame crane's back for having come to a stop as it was coming to them, or for a step taken before their page had heard.
    if (g.act?.on === "crane" && riding.aboard(this, g, now) && (Math.hypot(last[0] - p.x, last[1] - p.z) < 3 || !(had >= crane.told(this).ride.from - 3000))) { this.emit("guest", { id: g.id, path: g.path, place: g.place, facing: g.facing, act: g.act, aboard: g.aboard }, now); return; }
    // A step out of something they're doing with somebody lets go of it, for everybody. Only coming to rest where they were isn't one, nor one taken before they could know that the lake had them.
    if (g.engaged || g.act?.ring !== undefined) { if (path.length < 2 && Math.hypot(last[0] - p.x, last[1] - p.z) < 0.7) return; const early = g.engaged && this.rites.justTaken(g, now, had); if (early) { if (early === "tell") this.emit("guest", { id: g.id, path: g.path, place: g.place, facing: g.facing, act: g.act, aboard: g.aboard }, now); return; } if (g.engaged && !this.rites.comes(g, last, aboard, now)) this.rites.stepsOut(g, now); }
    const near = how === "fly" ? this.about(last[0], last[1], aboard, now) : last[3] > 3 && last[3] < 6 && Math.abs(last[1]) < 11 && last[0] > -10.5 && last[0] < 3 ? place("gallery") : last[3] > 8 && last[3] < 11 && Math.abs(last[0]) < 9 && Math.abs(last[1] + 91.1) < 1.4 ? place("balcony") : this.about(last[0], last[1], aboard, now, last[3]);          // up the stairs
    // A few steps about under the vines, waiting to tell something, aren't walking off.
    const stays = near.id === "arbour" && g.plan[0]?.do === "recite" && g.plan[0].told, undone = stays ? [] : this.doings.unfinished(g).map(s => this.doings.promise(s)).filter(Boolean);
    if (undone.length) this.news(g, `You turned aside before you could ${tell.list(undone)}, so that hasn't been done.`, { t: now, wake: true });
    teahouse.leaving(this, g, now, true); if (!stays) { g.plan = []; g.token++; } g.spot = null; g.seen = g.did = now; g.farTo = 0; if (g.still) this.stirring(g, now);
    g.path = path.map(q => [r2(q[0]), r2(q[1]), Math.round(q[2]), ...(q.length > 3 ? [r2(q[3])] : [])]);
    g.aboard = aboard ? {} : null; g.place = near.id; g.facing = Number.isFinite(facing) ? facing : g.facing; const danced = g.act?.ring !== undefined;
    g.act = null; g.goes = ["fly", "swim"].includes(how) ? { how, till: g.path.at(-1)[2] } : null;
    // What others are told of it. No way there in the numbers of the hall for somebody who's at the lake, nor the other way about.
    const first = g.path[0], kind = !!aboard; if (dates.afresh || step.kind !== kind) step.way = []; step.kind = kind; step.way = step.way.filter(q => q[2] < first[2] && q[2] > now - 3000);
    const told = wayTo(step.way, g.path, now, this.out.some(e => e.id === g.id && e.stepped)); step.way.push(first); step.path = g.path;
    this.emit("guest", { id: g.id, path: told, place: g.place, facing: g.facing, act: g.act, aboard: g.aboard, stepped: true }, now); // stepped: their own steps, which their own page hears late and mustn't follow
    if (danced) this.doings.danceTold(now);
    this.writeSoon(g);
  }

  // Pages anyone can open.
  page(id) { const p = this.store.thing(id, "page"); return p?.state === "kept" ? p : null; }
  // A ceremony's page has its address before it's made: how many seconds till the ceremony's over, or null.
  pageSoon(id) { const r = this.store.things("rite", "on", 50).find(r => r.page === id); return r ? Math.max(0, Math.round(((r.ends || Date.now() + 60_000) - Date.now()) / 1000)) : null; }
  // from: whose address it's asked from. A search by name can read a great many pages, so it's a few seconds between those once there have been many: {slow} then.
  recent({ before, name } = {}, from) {
    const n = String(name || "").trim().toLowerCase(); if (from) return this.addressOf(from).then(ip => ((n ? this.allow("book" + ip, 3000, 30) : this.allow("leavings" + ip, 400, 60)) ? this.recent({ before, name }) : { pages: [], more: false, slow: true }));
    // A plain name is looked for by the database first, which is quicker than reading every page here; the filter below has the last word.
    const plain = /^[a-z0-9 .'-]+$/.test(n) && n.split(" ").sort((a, b) => b.length - a.length)[0], list = this.store.rows(`SELECT doc FROM things WHERE kind = 'page' AND state = 'kept' AND t < ? ${plain ? "AND doc LIKE ?" : ""} ORDER BY t DESC LIMIT ?`, +before || 1e15, ...(plain ? [`%${plain}%`] : []), n ? 2000 : 41).map(r => JSON.parse(r.doc))
      .filter(p => !n || p.title.toLowerCase().includes(n) || p.people.some(x => `${x.name} ${x.name2}`.toLowerCase().includes(n)));
    return { pages: list.slice(0, 40).map(p => this.brief(p)), more: list.length > 40 };
  }
  brief(p) { return { id: p.id, kind: p.kind, title: p.title, t: p.t, century: p.century, year: p.year, season: p.season, names: p.people.map(x => x.name).filter(Boolean), wearing: p.people.map(x => x.wearing).filter(Boolean), photo: this.photos.stateOf(p.photo) === "ready" ? p.photo : null }; }
  /** What's been carved ("carving"), or left on the writing table ("line"), for the page: by a name or a word, by whose it is, or the newest before a moment; or a sheet of the names on the tea house's map ("mark"). */
  async leavings(kind, args = {}, from) { const ip = await this.addressOf(from); return ip && !this.allow("leavings" + ip, 400, 60) ? null : kind === "mark" ? teahouse.forPage(this, cut(args)) : leavings.forPage(this, kind, cut(args)); }
  /** What guests have begun (trail.js), for the page: by a name, or the whole of one. And one in words, for whoever opens its address. */
  async trails(args = {}, from) { const ip = await this.addressOf(from); return ip && !this.allow("leavings" + ip, 400, 60) ? null : trail.forPage(this, cut(args)); }
  /** Those that somebody may be asking after, as Reeve's told of them. */
  trailsIn(text, g) { return trail.near(this, text, g).map(x => trail.forReeve(this, x)); }
  /** Dances guests have made up (madeup.js), for the page: by a name, one, or those made at a place. */
  async madeUp(args = {}, from) { const ip = await this.addressOf(from); return ip && !this.allow("leavings" + ip, 400, 60) ? null : madeup.forPage(this, cut(args)); }
  dancesIn(text, g) { return madeup.near(this, text, g).map(x => madeup.forReeve(this, x)); }
  trailTold(id) { return trail.told(this, id); }
  /** What there is by these ids, for whoever finds one in somebody's words. */
  async things(ids, from) { const ip = await this.addressOf(from); return ip && !this.allow("leavings" + ip, 400, 60) ? null : pointed.forPage(this, ids); }
  awnings() { return leavings.awnings(this).slice(0, 24); }
  /** A song for its own page. */
  song(id) { return songs.forPage(this, id); }
  book(id) { const g = this.anyone(id); return g && !g.barred ? this.doings.bookOf(g, Date.now()) : null; }
  scene(ticket) { return this.photos.scene(ticket); }
  found(id) { return grotto.open(this, id); }
  photo(id, wait) { return this.photos.find(id, wait); }

  // Takes away everything someone has left, and nothing of anyone else's.
  withdrawAll(id, t) {
    const S = this.store, each = (kind, f) => { for (const r of S.rows("SELECT doc FROM things WHERE kind = ?", kind)) f(JSON.parse(r.doc)); };
    for (const r of S.rows("SELECT n, doc FROM events WHERE type = 'say'")) if (JSON.parse(r.doc).id === id) { S.dropEvent(r.n); this.emit("gone", { gone: r.n }, t); }
    each("trace", x => { if (x.by === id && x.kind === "sky") lanterns.takeBack(this, x, null, t); else if (x.by === id) { S.drop(x.id); this.emit("untrace", { id: x.id }, t); } });
    each("line", x => {
      const n = x.answers.length; x.answers = x.answers.filter(a => a.by !== id);
      if (x.by === id && !x.answers.length) { S.drop(x.id); return this.emit("unline", { id: x.id }, t); }
      if (x.by === id) { x.words = ""; x.back = true; x.name = "someone"; } else if (x.answers.length === n) return;
      if (!x.answers.length && !x.back) x.state = "open";
      S.put("line", x); this.doings.showLine(x, t);
    });
    arbour.dropAll(this, id, t); grotto.dropAll(this, id, t); trail.dropAll(this, id); madeup.dropAll(this, id); teahouse.dropAll(this, id, t); bell.dropAll(this, id, t); round.dropAll(this, id); songs.dropAll(this, id, t);
    each("word", x => { if (x.by === id) S.drop(x.id); }); this.letters.burnAll(id);
    each("photo", x => { if (x.by === id) this.photos.forget(x.id); });
    each("offer", o => { if (o.from === id || o.words[id]) S.drop(o.id); });
    each("page", p => { if (this.rites.withdraw(p, id)) { S.put("page", p); for (const x of [p.photo, ...(p.album || [])]) if (x) this.photos.forget(x); } });
    each("sail", x => { const n = x.squares.length; x.squares = x.squares.filter(q => q.by !== id); if (x.squares.length < n) { S.put("sail", x); if (x.state === "making") this.doings.showSail(x, t); } });
    each("rite", r => { const n = r.blessings.length + r.witnesses.length; r.blessings = r.blessings.filter(b => b.id !== id); r.witnesses = r.witnesses.filter(w => w.id !== id); if (r.state === "on" && r.blessings.length + r.witnesses.length < n) { S.put("rite", r); this.rites.show(r, t); } });
    games.byGuest?.(this, id, t);
    // Words that came with gifts sit in other people's chests: the gift stays, the words go.
    for (const r of S.rows("SELECT id, doc FROM guests WHERE doc LIKE ?", `%"from":"${id}"%`)) {
      const o = this.anyone("g" + r.id); let had = false;
      for (const x of o.gifts || []) if (x.from === id && x.words) { x.words = null; x.took = t; had = true; }
      if (had) this.keep(o);
    }
    painting.changed(this, t);
  }
  async mayTry(ip) { return this.allow("keeper" + await this.addressOf(ip), 60_000, 8); }
  // Of pictures that aren't there any more, those that nobody took down: something has gone wrong with them. guests: how many there are, since a lake that's been emptied knows of none.
  async keeperCall(args) { return this.open(now => this.keeper.call(args, now)); }
}

const r2 = n => Math.round(n * 100) / 100, near = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
const UNSEEN = ["remember", "about", "iam", "rename", "report", "turnaway", "quiet", "no", "takeback", "moment"]; // nothing about these for the eye
const opened = x => lidsOf(x) === true;
const bare = x => x && { ...x, squares: x.squares.map(({ ip, ...q }) => q) };
const BARRED = "You've been turned away from the lake. If that's a mistake, write to you@your-lake.example. (Or open your-lake.example/go/bug?what=YOUR+WORDS.)"; // what's in brackets isn't shown on the page
const SHUT = "For a day nobody new can come from this address. That may have nothing to do with you: a key from another day still brings you in, and tomorrow anybody can come. If something's wrong, write to you@your-lake.example. (Or open your-lake.example/go/bug?what=YOUR+WORDS.)";
const KNOCKED = "A great many keys that nobody has have come from your address just now. If yours was among them, look at it once more: they look like lake-xxxx-xxxx-xxxx-xxxx. Wait half a minute, and send it again.";
const refuse = (status, text) => ({ ok: false, status, text });
// doubt: it may be the lake that's wrong, so where to say so goes with it (saying.js). Not for KEY, or whatever else was never one of ours.
const unknown = (status, key, text) => ({ ...refuse(status, text), ...(/^\s*lake(-[a-z0-9]{4}){4}\s*$/i.test(key) && { doubt: true }) });
const named = (words, g) => [g.name, g.name2].some(n => n && (/^\p{Script=Han}{2,}$/u.test(n) ? words.includes(n) : ([...n].length > 2 || /\p{Script=Han}/u.test(n)) && new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu").test(words)));
// Nobody has seen them yet: marked so on arriving, and nothing's been heard of them since. (Coming back sets `arrived` and `seen` alike, and the version before leaves the mark on.)
const unmet = g => !!g.unshown && g.seen === g.first && g.arrived === g.first && !g.did;
const both = g => (g.name2 ? `${g.name} ${g.name2}` : g.name);
// Thrown by guestBy: a pass, or a key that has stood in an address, that hasn't been used for a while. n: the pass's number, 0 for a key.
class OldLink extends Error { constructor(g, key, n) { super("an old link"); Object.assign(this, { g, key, n }); } }
const RUN_OUT = "Those links have run out. If you have a key, you can come back with it. If you haven't, and they were your way back, write to you@your-lake.example or tell Reeve, and we'll help; or come ashore as someone new.";
const dayOf = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
const isStep = key => /^\s*back(-[a-z0-9]{4}){4}\s*$/i.test(key);
// Any name they have or had here, or their id, in either script, however it's spaced or cased.
export const PLAINLY = ["lost", "died", "small"], LATE = ["files", "parts", "making", "painting"]; // LATE: web/people/sure.js, heard.at
const plainly = s => [...String(s ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()].map(c => SIMPLE[c] ?? c).join("").replace(/[^\p{L}\p{N}]/gu, "");
const goesBy = (g, name) => { const n = plainly(name), of = [g.name, g.name2, g.asked?.name, g.asked?.name2, ...(g.formerly ?? [])].filter(Boolean).map(plainly); return !!n && [...of, ...of.map(x => x + g.id), plainly(`${g.name2 ?? ""}${g.name}`), plainly(`${g.name}${g.name2 ?? ""}`)].includes(n); };
const isPass = key => /^\s*visit-/i.test(key); // however it's written: guestBy takes it in capitals, and with a space before it
// Eighty bits, in groups that are easy to copy.
function secret(kind) {
  const s = [...crypto.getRandomValues(new Uint8Array(16))].map(x => "abcdefghjkmnpqrstuvwxyz234567890"[x & 31]).join("");
  return `${kind}-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}-${s.slice(12)}`;
}
