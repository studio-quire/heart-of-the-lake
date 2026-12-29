// Photographs: a moment set down as it looked (who stood where, the clock, the camera) and then drawn by the page
// itself in Cloudflare's browser, opened as ?photo=<ticket>. The moment is private to that browser and gone once the
// picture is made; one that fails is tried again. It has to be a "lab" session: since 14 December 2026 Cloudflare's
// ordinary ones have no WebGL. They call lab sessions experimental, so this may stop one day without warning; then
// another machine can draw what's waiting, from the same ticket.
import * as crane from "./crane.js";
import * as rising from "./rising.js";
import puppeteer from "@cloudflare/puppeteer";
import { sky, weather, clock, YEAR } from "../shared/clock.js";
import { place, THINGS, TERRACE } from "../shared/shore.js";
import { asWords } from "../shared/words.js";
import * as tell from "./telling.js";
import { findPlace, yes } from "./small.js";
import { VIEWS, aim } from "./aim.js";
import { POSES, standing, there } from "../shared/then.js";
import { WHO } from "./rep/who.js";
import * as album from "./album.js";
import { dots } from "./teahouse.js";
import { wordless } from "./left.js"; import { headOf } from "./sight.js";

const HOW = { close: "close to", near: "at a few paces, head to foot", wide: "small, with the place all round", water: "from out over the water", above: "from above", eyes: "through your own eyes" };
const SIZE = [1280, 854];
const LANES = 3; // browsers at once, one picture each at a time
const PER_DAY = 400, FOR_RITES = 100; // about 45 s of browser each; the last of them kept for ceremonies

export class Photos {
  constructor(lake) { this.lake = lake; this.store = lake.store; this.watchers = new Map(); this.lanes = Array.from({ length: LANES }, () => ({ busy: false, browser: null, page: null })); this.line = []; /* the photographs waiting for one: {id, first, from}, and not what's in them, which is some 35 KB each */ this.served = new Map(); this.turns = 0; }

  room(t, rite) { return !this.store.meta("nophotos") && this.lake.env.BROWSER && this.store.counted("photos", t) < PER_DAY - (rite ? 0 : FOR_RITES); }

  // photo=me | their name or id | a place. view=close|near|wide|water|above, or your own: angle= degrees round from in
  // front, distance= and height= metres. eyes=yes is what they see from where they stand.
  take(g, s, t) {
    const L = this.lake, no = text => [{ ok: false, text }], arg = String(s.arg === true ? "me" : s.arg).trim().toLowerCase(), of = VIEWS[arg] && arg !== "water" ? "me" : arg;
    if (of !== arg) s.view ??= arg; // photo=wide
    if (!this.room(t)) return no("The camera has been put away for today. Everything else is as it was.");
    if (!L.allow("photo" + g.id, 60_000, 5, 0)) return no("You've had a good many taken just now. The camera needs a minute before the next one.");
    const ip = L.ipOf(g.id); if (!L.limits.take("photoday" + ip, 300_000, 200) && this.store.counted("photos", t) > (PER_DAY - FOR_RITES) / 2) return L.stops("photo" + ip), no("A great many photographs have been taken today, and a good part of them from your address, by you or by others there. So for now it's one every five minutes from there. Wait a little, and ask again; a ceremony's own photograph is taken all the same.");
    if (!L.allow("photo" + ip, 30_000, 30)) return no("A great many photographs have been taken from your address just now, by you or by others there, and the camera has to catch up. Try again in half a minute.");
    let ids = null, p = null, who = null;
    if (yes(s.eyes) || of === "eyes" || s.view === "eyes") return this.answer(g, this.set(t, { eyes: g, view: "eyes", by: g.id }), t);
    if (["us", "both", "both of us", "we"].includes(of)) ids = L.doings.us(g, t);
    else if (["me", "myself", "yes", "true"].includes(of)) ids = [g.id, ...(g.act?.with || [])];
    else if (!(p = findPlace(of))) {
      const f = L.doings.find(g, s.arg); who = f.guest;
      if (!who) return no(`${f.why} You can photograph yourself (photo=me), someone, or a place.`);
      if (!L.here.has(who.id) || who.shut.includes(g.id)) return no(`There's no photograph to be had of {${who.id}} just now. (look at=${who.id} says where they are, if they're ashore.)`);
      ids = [who.id, ...(who.act?.with || []).filter(id => !L.turned(g, id))];
    }
    const own = ["angle", "distance", "height"].some(k => Number.isFinite(parseFloat(s[k])));
    return this.answer(g, this.set(t, { ids, p, view: VIEWS[String(s.view).toLowerCase()] ? String(s.view).toLowerCase() : ids ? "near" : "wide", by: g.id, own: own && { angle: num(s.angle, 0, -360, 360), distance: num(s.distance, null, 0.8, 60), height: num(s.height, null, 0.2, 40) } }), t);
  }
  answer(g, x, t) {
    this.lake.allow("photo" + g.id, 60_000, 5); // only what's taken uses up a turn
    this.lake.saw(g, `You had a photograph taken: ${x.told} It's ${this.lake.url(`/photo/${x.id}.jpg`)}`, t);
    return [{ ok: true, photo: x.id, text: `The shutter goes. ${this.line.length > 5 ? `There's a line for the camera, so it'll be some ${tell.count(Math.ceil(this.line.length / LANES))} minutes before it comes out` : "It takes a minute or so to come out"}: ${this.lake.url(`/photo/${x.id}.jpg`)}\nIn it: ${x.told}` }];
  }
  // For a ceremony: made with the rest, and shown to nobody until the page is kept.
  // Two or more are watched through what they're doing, and taken when most is to be seen of them (web/world/portrait.js).
  ofRite(r, t) { const n = r.people.length; return this.room(t, true) ? this.set(t, { ids: r.people, view: n > 6 ? "wide" : "near", frame: "act", wait: n > 1, held: true, title: r.title }).id : null; }
  // They're all told of it as it's taken (rites.js).
  ofMeeting(g, ids, view, t) { if (!this.room(t) || !this.lake.allow("photo" + g.id, 60_000, 5)) return null; const x = this.set(t, { ids, view: VIEWS[view] ? view : "near", by: g.id }); this.store.put("photo", { ...x, knows: ids }); return x.id; }

  // A kept page's picture taken again, when everyone on it has asked: the same people in the same moment, from what the page
  // remembers, in the place as it is now. The old one stays till the new one's there, and the page says it was done.
  again(p) {
    if (!p.people.length || there(p).length < p.people.length || !this.room(Date.now(), true)) return null;
    const at = p.steps.find(s => ["vow", "hands", "lantern", "name"].includes(s.do)) || p.steps[p.steps.length >> 1], t = at.t + (at.do === "lantern" ? at.ms * 0.42 : 2500), stood = standing(p, p.people), n = p.people.length, air = rising.up(t) && rising.ABOARD.has(p.place);
    const guests = p.people.map((x, i) => {
      const [px, pz, facing] = stood[i], act = POSES[at.do];
      return { id: x.id, name: x.name, wearing: x.wearing, build: x.build, life: 1, rings: 0, away: false, born: t - x.age * YEAR, place: p.place, path: [[px, pz, at.t - 60_000]], facing, aboard: air ? {} : null, act: act && at.who.includes(x.id) ? { name: act, with: at.who.filter(y => y !== x.id), since: at.t, until: at.t + at.ms } : null };
    });
    const mid = [avg(guests.map(g => g.path[0][0])), avg(guests.map(g => g.path[0][1]))], id = this.store.newId("p");
    this.store.put("photo", { id, state: "waiting", held: true, t, by: null, in: guests.map(g => g.id), of: guests.map(g => g.id), view: "near", title: p.title, about: `${p.title}, taken again afterwards`, told: p.title, page: p.id, ticket: `${id}.${crypto.randomUUID().slice(0, 13)}`,
      scene: { now: t, camera: { from: [mid[0] - 4, 1.6, mid[1]], at: [mid[0], 1.1, mid[1]], fov: 40, ...(air && { aboard: true }) }, subjects: guests.map(g => g.id), frame: "act", wait: n > 1, size: SIZE, guests, traces: [], ceremonies: [], sail: null, flying: null, table: [] } });
    this.store.counted("photos", Date.now(), 1);
    this.store.later(Date.now(), "develop", { photo: id });
    return id;
  }

  set(t, { ids, p, view, by, eyes, held, own, title, frame = view, wait }) {
    // What they keep of what they see is what they've just seen, not whoever has walked off since.
    const L = this.lake, last = eyes && L.eyes.last.get(eyes.id), kept = last && Date.now() - last.t < 60_000 && !own && last; if (kept) t = kept.scene.now;
    const here = [...L.here.values()].filter(g => !g.leaving), inIt = (ids || []).map(id => L.here.get(id)).filter(Boolean);
    let camera;
    if (eyes) {
      const e = L.at(eyes, t), f = e.facing + headOf(L, eyes, t).yaw;
      camera = { from: [e.x + Math.sin(f) * 0.15, 1.55, e.z + Math.cos(f) * 0.15], at: [e.x + Math.sin(f) * 8, 1.35, e.z + Math.cos(f) * 8], fov: 62, eyes: eyes.id };
    } else camera = aim({ at: inIt.map(g => L.at(g, t)), p, where: p?.id ?? L.here.get(ids?.[0])?.place, view, own });
    if (rising.aloft(eyes || inIt[0] || { aboard: p && rising.ABOARD.has(p.id) && {} }, t)) camera.aboard = true;
    for (const k of ["from", "at"]) camera[k] = camera[k].map(n => Math.round(n * 100) / 100);
    const c = clock(t), rest = `, ${HOW[view]}, ${sky(t).light}, ${weather(t).word}, ${tell.season(c)}, year ${c.of}.`, seen = kept && !kept.theirs ? kept.seen.map(s => L.here.get(s.id)).filter(Boolean) : here.filter(g => inIt.includes(g) || g.id !== camera.eyes && rising.aloft(g, t) === !!camera.aboard && inView(L.at(g, t), camera, inIt.map(x => L.at(x, t)))), more = seen.filter(g => !inIt.includes(g)),
      // What each of them is doing, for whoever can't see it: "in the air, holding the great lotus's ribbon".
      doing = (g, f, again) => { const d = tell.seen({ ...g, away: false, farTo: g.act?.name === "hang" ? 0 : g.farTo }, null, t, f).doing; return d === "standing" ? "" : g.act?.ring === undefined || !crane.company(L, t).includes(g.id) ? d : d === "dancing" ? "dancing with the tame crane" : again ? d : `${d}, and the tame crane with them`; }, out = ["fly", "swim", "row"].includes(inIt[0]?.act?.name) && L.walking(inIt[0], t),
      what = f => `${ids ? tell.list(inIt.map((g, i) => { const d = doing(g, f, i > 0); return `${f(g.id)}${d ? `, ${d},` : ""} in “${asWords(g.wearing)}”`; })) : eyes ? "what's in front of you" : p.name}${ids && inIt.length ? inIt[0]?.act?.on === "crane" ? "" : out && !camera.aboard ? ", out over the lake" : `, at ${place(inIt[0].place).name}${camera.aboard ? ", up in the air" : ""}` : camera.aboard ? ", up in the air" : ""}`,
      // Who else is in it isn't known till it's drawn (the photographer finds a place to stand), unless it's of what they've just seen.
      sure = !!kept && !kept.theirs, others = sure ? more.map(g => g.id) : [], full = (sure ? seen : inIt).concat(sure ? [] : more).map(g => [g.id, `{${g.id}}${inIt.includes(g) ? "" : ", behind or to one side"}: ${doing(g, i => `{${i}}`) || "standing"}. ${tell.cap(g.build.hair === "bald" ? "bald" : `${g.build.hairColour} hair, ${g.build.hair}`)}; ${tell.dressed(g.build)}. ${tell.cap(tell.clothes(g.wearing))}.`]).slice(0, 12);
    const id = this.store.newId("p"), x = this.store.put("photo", {
      id, state: "waiting", held: !!held, t, by: by || null, in: seen.map(g => g.id), of: inIt.map(g => g.id), view,
      title: title || (ids ? tell.list(inIt.map(g => L.nameOf(g.id))) : p?.name || "What somebody saw"), about: what(i => L.nameOf(i)) + among(others, i => L.nameOf(i)) + rest, told: what(i => `{${i}}`) + among(others, i => `{${i}}`) + rest,
      ...(!sure && { head: { about: what(i => L.nameOf(i)), told: what(i => `{${i}}`), rest, of: inIt.map(g => g.id), full } }),
      full: full.filter(([id]) => sure || inIt.some(g => g.id === id)).map(([, text]) => text).slice(0, 6).join("\n"), light: tell.lightNow(t),
      ticket: `${id}.${crypto.randomUUID().slice(0, 13)}`, scene: kept ? { ...kept.scene, traces: kept.scene.traces.map(wordless) /* it's to be public, and is kept when they've been taken back */, marks: dots(kept.scene.marks), camera, size: SIZE } : this.moment(t, here, camera, eyes ? { me: eyes.id, gaze: headOf(L, eyes, t) } : !inIt.length ? {} : !own && ["close", "near", "wide"].includes(view) ? { subjects: inIt.map(g => g.id), frame, wait: !!wait } : { of: inIt.map(g => g.id), view: own ? "asked" : view }),
    });
    this.store.counted("photos", t, 1);
    this.store.later(Math.max(t, Date.now()), "develop", { photo: id });
    return x;
  }
  // Only what's to be drawn: bodies, clothes, where things are. No one's words but what they wear.
  moment(t, here, camera, whose) {
    const L = this.lake, s = L.scenery(t);
    return { now: t, camera, ...whose, size: SIZE, guests: here.map(g => { const { about, kind, from, ...x } = L.shown(g); return x; }), traces: s.traces.map(wordless), ceremonies: [],
      sail: s.sail, flying: s.flying, gate: s.gate, flowers: s.flowers, floor: s.floor, tellings: s.tellings.map(({ id, vine, wearing }) => ({ id, vine, wearing })), found: s.found.map(({ id, ledge, look, n, out }) => ({ id, ledge, look, n, out: !!out })), stove: (s.stove ?? []).map(({ id, look, tea, out }) => ({ id, look, tea, out: out && { until: out.until } })), grotto: { kept: s.grotto.kept, founder: s.grotto.founder }, marks: dots(s.marks), bell: s.bell, table: s.table.map(x => ({ id: x.id, t: x.t, answers: x.answers.map(() => ({})) })) };
  }

  // Due work, so a picture survives the lake being put to sleep or restarted. The drawing itself takes longer than a
  // turn of the lake may, so it goes on beside it; if it never finishes, this comes round again.
  develop({ photo, tries = 0 }) {
    const x = this.store.thing(photo, "photo");
    if (!x || x.state !== "waiting") return;
    if (this.line.some(y => y.id === photo)) return this.store.later(Date.now() + 150_000, "develop", { photo, tries }); // its turn hasn't come yet, and that's no try
    if (tries >= 4) { this.store.put("photo", { ...x, state: "failed" }); return this.finish(x, false); }
    this.store.later(Date.now() + 150_000 * (tries + 1), "develop", { photo, tries: tries + 1 });
    const ip = x.by && this.lake.ipOf(x.by); this.line.push({ id: photo, first: !!(x.held || x.page), from: this.lake.limits.netOf(ip) ?? ip ?? x.by }); this.next();
  }
  // Whose turn it is: a ceremony's comes first, and is never behind anybody's; then whichever address was served longest ago, so that somebody who asks for a great many waits for them and nobody else does.
  next() {
    const lane = this.lanes.find(l => !l.busy); if (!lane || !this.line.length) return;
    const when = y => this.served.get(y.from) ?? 0, turn = this.line.find(y => y.first) ?? this.line.reduce((p, q) => (when(q) < when(p) ? q : p)), { id: photo, from } = turn;
    this.line.splice(this.line.indexOf(turn), 1); this.served.delete(from); this.served.set(from, ++this.turns); if (this.served.size > 500) this.served.delete(this.served.keys().next().value);
    lane.busy = true; const done = this.shoot(photo, lane).catch(e => { console.log("photograph:", photo, e.message); if (/^nobody could be drawn/.test(e.message)) return this.shoot(photo, lane); /* at once, in a browser begun again */ }).catch(e => console.log("photograph, again:", photo, e.message)).finally(() => { lane.busy = false; this.next(); });
    this.lake.ctx.waitUntil(done); this.next();
  }
  async shoot(id, lane) {
    const { env } = this.lake, going = () => { const x = this.store.thing(id, "photo"); return x?.state === "waiting" ? x : null; }, x = going(), t0 = Date.now();
    if (!x || this.store.meta("nophotos") || !env.BROWSER) return;
    let jpg, seen, stir;
    try {
      // The page stays open for the next one: building the lake is most of the work.
      if (lane.as !== this.lake.drawnAs()) { lane.browser?.close().catch(() => {}); lane.browser = lane.page = null; } // a switch has been pressed
      if (!lane.browser?.connected || !lane.page || lane.page.isClosed()) {
        lane.folk = this.lake.people(); lane.as = this.lake.drawnAs();
        lane.browser = await puppeteer.launch(env.BROWSER, { lab: true, keep_alive: 60_000 });
        lane.page = await lane.browser.newPage();
        await lane.page.setViewport({ width: SIZE[0], height: SIZE[1] });
        lane.page.on("pageerror", e => console.log("photo page:", String(e.message).slice(0, 300))); lane.page.on("console", m => { const w = m.text(); if (/^(body|people|drawn):/.test(w)) console.log("photo page:", w.slice(0, 300)); });
        await lane.page.goto(`${env.ORIGIN}/?photo=${x.ticket}&${lane.as}`, { waitUntil: "domcontentloaded", timeout: 30_000 });
      } else await lane.page.evaluate(t => { window.photograph(t); }, x.ticket);
      // A browser is shut a minute (keep_alive) after the last command to a page of its own, and the wait below is one command however long it takes. A picture that took more than the minute would lose its
      // browser and come two or three minutes late, from the next try. So the page is asked something as it goes: one that's too busy to answer
      // is kept too, and a command to the browser instead, like version(), doesn't count.
      const { page } = lane; stir = setInterval(() => page.evaluate("1").catch(() => {}), 20_000);
      await lane.page.waitForFunction("window.photoReady || window.photoFailed", { timeout: 90_000, polling: 150 });
      const why = await lane.page.evaluate("window.photoFailed"); if (why) throw new Error(why);
      seen = await lane.page.evaluate("window.photoSeen").catch(() => null);
      jpg = await lane.page.screenshot({ type: "jpeg", quality: 86 });
    } catch (e) {
      if (e.cause?.message) e.message += `: ${e.cause.message}`; // "Waiting failed" alone doesn't say that the browser had gone
      lane.browser?.close().catch(() => {}); lane.browser = lane.page = null; this.store.counted("photosfailed", t0, 1);
      const y = going(); if (y) this.store.put("photo", { ...y, why: `${String(e.message).slice(0, 200)} (after ${Math.round((Date.now() - t0) / 1000)} s)` });
      throw e;
    } finally { clearInterval(stir); }
    if (!going()) return; // taken away while it was being drawn
    await env.PICTURES.put(`${id}.jpg`, jpg, { httpMetadata: { contentType: "image/jpeg" } });
    const y = going(); if (!y) return this.store.thing(id, "photo")?.state === "ready" ? undefined /* the other lane had it too, and its picture is this file */ : env.PICTURES.delete(`${id}.jpg`);
    const { scene, ticket, why, head, ...done } = y;
    if (Array.isArray(seen)) done.seen = seen.map(s => (s.id === WHO.id ? { ...s, id: undefined, what: `${WHO.name}, the lake's own` } : s)).filter(s => s.id || s.what).slice(0, 14).map(({ id, what, x, m, faces, part }) => ({ id, what, x, m, faces, part }));
    // Now it's known who else is in it, and it's said of nobody who isn't.
    if (head && Array.isArray(seen)) {
      const there = seen.map(s => s.id).filter(id => id && id !== WHO.id && this.lake.anyone(id)), others = there.filter(id => !head.of.includes(id));
      Object.assign(done, { in: [...head.of, ...others], about: head.about + among(others, i => this.lake.nameOf(i)) + head.rest, told: head.told + among(others, i => `{${i}}`) + head.rest, full: head.full.filter(([id]) => head.of.includes(id) || others.includes(id)).map(([, text]) => text).slice(0, 6).join("\n") });
    }
    this.store.put("photo", { ...done, folk: lane.folk, state: "ready", took: Date.now() - t0 });
    this.finish(done, true);
    await this.lake.settle();
  }
  finish(x, came) {
    const L = this.lake, g = x.by && L.anyone(x.by);
    if (came) album.keep(L, x);
    if (g && !(came && x.knows?.includes(g.id))) L.news(g, came ? `Your photograph has come out: ${L.url(`/photo/${x.id}.jpg`)}${x.seen?.length && !g.eyes ? ` ${inOrder(x)}` : ""}` : "Your photograph never came out. The lake is sorry; it was a good one.", { wake: true, ...(came && { photo: x.id }) });
    if (came) album.tellOf(L, x);
    const p = x.page && came && this.store.thing(x.page, "page");
    if (p && (p.state !== "kept" || there(p).length < p.people.length)) return this.forget(x.id); // taken down, or somebody's gone from it, while it was drawn
    if (p) {
      const old = p.photo; p.photo = x.id; p.again = Date.now(); this.store.put("page", p); this.publish(x.id); if (old) this.forget(old);
      for (const y of p.people) { const z = L.anyone(y.id); if (z) L.news(z, `The photograph on your page has been taken again, from the same moment: ${L.url(`/kept/${p.id}`)}`, { became: true, wake: true }); }
    }
    if (!x.held) L.emit("photo", { id: x.id, state: came ? "ready" : "failed" });
    for (const go of this.watchers.get(x.id) || []) go();
    this.watchers.delete(x.id);
  }
  publish(id) { const x = id && this.store.thing(id, "photo"); if (x?.held) { x.held = false; this.store.put("photo", x); this.lake.emit("photo", { id, state: x.state }); } }

  // A page's photographs go out of sight when the keeper takes it down, and come back with it.
  hide(page, held) { for (const id of [page.photo, ...(page.album || [])]) { const x = id && this.store.thing(id, "photo"); if (x && x.state !== "hidden") this.store.put("photo", { ...x, held }); } }
  // What's in one, for somebody who can't see it.
  told(id, g) {
    const x = this.store.thing(id, "photo"); if (!x || x.state === "hidden" || x.held) return null;
    return `${x.told}${x.seen?.length ? ` ${inOrder(x)}` : ""}${x.light ? ` ${x.light}` : ""}${x.full ? `\n\n${x.full}` : ""}\n\n${{ ready: `The picture: ${this.lake.url(`/photo/${id}.jpg`)}`, waiting: "It's still coming out.", failed: "It never came out." }[x.state] || ""}`.trim();
  }
  stateOf(id) { const x = id && this.store.thing(id, "photo"); return !x || x.held || !["waiting", "ready"].includes(x.state) ? null : x.state; }
  // What anyone may know of it, waiting a while for one that's still coming out.
  async find(id, wait = 40_000) {
    let x = this.store.thing(id, "photo");
    if (x?.state === "waiting" && !x.held && wait) {
      await new Promise(done => { const t = setTimeout(done, wait); this.watchers.set(id, [...(this.watchers.get(id) || []), () => { clearTimeout(t); done(); }]); });
      x = this.store.thing(id, "photo");
    }
    if (!x || x.held || x.state === "hidden") return null;
    return { id, state: x.state, title: x.title, about: x.about, t: x.t, ...(x.folk && { folk: x.folk }) };
  }
  scene(ticket) { const x = this.store.thing(String(ticket).split(".")[0], "photo"); return x?.ticket && x.ticket === ticket && x.state === "waiting" ? x.scene : null; }
  // Gone for good: the picture, the moment, and any drawing of it under way.
  forget(id) { const x = this.store.thing(id, "photo"); if (!x) return; this.store.put("photo", { id, state: "hidden", t: x.t }); this.lake.ctx.waitUntil(this.lake.env.PICTURES?.delete(`${id}.jpg`) || Promise.resolve()); this.lake.emit("photo", { id, state: "gone" }); }
}
const among = (ids, f) => (ids.length ? `, with ${ids.length > 6 ? `${tell.count(ids.length)} others` : tell.list(ids.map(f))}` : "");
// Who and what is in a photograph, left to right, as the page that drew it saw them:
// "As it came out: {g4} on the left, with their back to it; you in the middle, side on. Also in it: the moon gate, on the right."
function inOrder({ seen }) {
  const W = SIZE[0], where = x => (x < W * 0.36 ? "on the left" : x > W * 0.64 ? "on the right" : "in the middle"), row = (xs, say) => xs.sort((a, b) => a.x - b.x).map(say).join("; "), how = { you: "facing the camera", away: "with their back to it", aside: "side on" };
  const people = row(seen.filter(s => s.id), s => `{${s.id}} ${where(s.x)}, ${s.part ? "half hidden" : how[s.faces]}`), rest = row(seen.filter(s => !s.id).slice(0, 5), s => `${s.what}, ${where(s.x)}`);
  return [people && `As it came out: ${people}.`, rest && `${people ? "Also in it" : "To be seen in it"}: ${rest}.`].filter(Boolean).join(" ");
}
const avg = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const num = (x, none, lo, hi) => { const n = parseFloat(x); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : none; };
// Whether somebody is likely to be in the picture: in front of the camera and inside what it sees, or, since it may move
// a little to find a clear view, right beside whoever it's of.
function inView(a, c, of) {
  if (of.some(o => Math.hypot(a.x - o.x, a.z - o.z) < 2.2)) return true;
  const to = Math.atan2(c.at[0] - c.from[0], c.at[2] - c.from[2]), him = Math.atan2(a.x - c.from[0], a.z - c.from[2]), off = Math.abs(((him - to + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  return off < (c.fov * 0.75 + 4) * Math.PI / 180 && Math.hypot(a.x - c.from[0], a.z - c.from[2]) < 26;
}
