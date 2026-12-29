// Looking after the lake: what its one guarded page (/keeper) sees and can do. Whoever calls this has already shown the key (index.js). A plain one: heartofthelake.love's own has more in it, about people, that isn't shared. (Claude Opus 5.6)
import { clock } from "../shared/clock.js"; import { WAYS } from "../shared/people.js"; import { place } from "../shared/shore.js"; import { REACH } from "../shared/figures.js";
import * as tell from "./telling.js"; import * as lanterns from "./lanterns.js"; import * as arbour from "./arbour.js"; import * as painting from "./painting.js"; import { games } from "./games/index.js"; import * as grotto from "./grotto.js"; import * as teahouse from "./teahouse.js";
import * as trail from "./trail.js"; import * as madeup from "./madeup.js"; import * as bell from "./bell.js"; import * as songs from "./songs.js"; import * as enclosed from "./enclosed.js"; import { said } from "./small.js";

const DAY = 864e5, PRIVATE = ["key", "remember", "sure", "turn"]; // what's left out of a request that's kept: nobody reads those
const bareOf = f => (Array.isArray(f) ? f.filter(([k]) => !PRIVATE.includes(String(k).toLowerCase())) : Object.fromEntries(Object.entries(f).filter(([k]) => !PRIVATE.includes(k.toLowerCase()))));

export class Keeper {
  constructor(lake) { this.lake = lake; this.store = lake.store; }

  // ---- notes, which the page shows ----

  /** Writes one down, and lets the oldest go when there are more than `most`. Gives back its id. */
  jot(state, x, most = 300) { const S = this.store, id = S.put("note", { id: S.newId("n"), state, t: Date.now(), ...x }).id; for (const old of S.things("note", state, most + 50).slice(most)) S.drop(old.id); return id; }
  /** Words the lake kept back, so that a rule that's wrong can be noticed. Gone in a week. to: whom they were for, if it was somebody. */
  note(g, kind, text, j, to) { this.jot("blocked", { by: g?.id || null, name: g ? this.lake.nameOf(g.id) : null, kind, text, about: j.about, ...(/^g\d+$/.test(to ?? "") && { to }) }); }
  /** Somebody who seemed to mean their own life, or a friend's. fields: what they'd asked, to go ahead with if it was misread. */
  lastGoodbye(g, kind, text, j, fields) { console.error("somebody may mean their own life: /keeper has it"); return this.jot("last", { by: g.id, name: this.lake.nameOf(g.id), kind, text, whose: j.whose, lang: j.lang, ...(j.outright && { outright: true }), fields: fields ? bareOf(fields) : null }); }
  /** Somebody who has told that they're being hurt, or that somebody they know is. */
  hurt(g, kind, text, j) { console.error("somebody may be being hurt: /keeper has it"); this.jot("hurt", { by: g.id, name: this.lake.nameOf(g.id), kind, text, whose: j.hurt, lang: j.lang }); }
  /** What's told Reeve of another guest who's troubling somebody (rep.js): among the reports, one row for each talk. It's one side's word, so nothing's done by it. of: whoever it's about, if one id's named in it. */
  toldOf(talk, g, words, now) {
    const L = this.lake, S = this.store, had = S.things("note", "reported", 300).find(n => n.talk === talk), why = [words, had?.why].filter(Boolean).join(" / before that: ").slice(0, 4000), ids = [...new Set(enclosed.idsIn(why))].filter(id => /^g\d+$/.test(id) && id !== g?.id && L.anyone(id)), of = ids.length === 1 ? ids[0] : null;
    if (had) S.drop(had.id); this.jot("reported", { t: now, by: g?.id ?? null, name: g ? L.nameOf(g.id) : "somebody not ashore", of, talk, text: of ? `${L.nameOf(of)} (${of})` : "told to Reeve", why, said: of ? S.saidBy(of).map(e => e.words) : [] });
  }
  /** Something due that failed five times, to be tried again by hand. step: out of whose plan it has been taken, so as not to hold up the rest. */
  stuck(d, e, now, step) { this.jot("stuck", { t: now, what: d.what, data: { ...d.data, ...(step && { step }) }, why: String(e.message).slice(0, 200) }); }

  /** A guest telling of another, or of something somebody made: with what that one has said lately, since talk fades, and what they've written to whoever reports it alone. Whether anything or anybody was found by it. */
  report(g, what, why, t) {
    const L = this.lake, id = this.reported(g, what), ref = String(id).trim().toLowerCase(), y = grotto.thing(L, id), q = y?.guesses.find(q => q.id === ref), lit = (g.gifts ?? []).find(z => z.what === "lantern" && z.id === ref);
    const x = y ? { by: (q || y).by, words: (q || y).words || "(one of the lake's own finds)" } : lit ? { by: lit.from, words: L.letters.seen(lit.letter) ?? "(nothing was written on it)" } : teahouse.mark(L, id) ?? trail.reported(L, id) ?? madeup.reported(L, id) ?? songs.naming(L, id) ?? this.store.thing(ref, "telling") ?? this.left(id);
    const wrote = x ? null : enclosed.whose(L, g, ref), o = x || wrote ? L.anyone(x?.by ?? wrote) : L.doings.find(g, id).guest;
    this.jot("reported", { by: g.id, name: L.nameOf(g.id), of: o?.id || null, text: o ? `${L.nameOf(o.id)} (${o.id})` : String(id).slice(0, 80), why: String(why || "").slice(0, 300), said: x ? [x.words] : o ? this.store.saidBy(o.id).map(e => e.words) : [], ...(o && { alone: enclosed.from(L, g, o.id, ref).map(l => l.words).filter(Boolean) }) });
    return !!(o || x);
  }
  // A line on the table, or something carved or on the water, that anybody can read.
  left(id) { id = String(id).trim().toLowerCase(); const x = this.store.thing(id, "line") ?? this.store.thing(id, "trace"); return x && x.kind !== "sky" && x.words ? x : null; }
  // Which of the ids in it is of something, or else the last that's a guest's, or else all of it as it was written, for a name.
  reported(g, what) {
    const L = this.lake, ids = enclosed.idsIn(what), is = id => grotto.thing(L, id) || (g.gifts ?? []).some(z => z.id === id) || teahouse.mark(L, id) || trail.reported(L, id) || madeup.reported(L, id) || songs.naming(L, id) || L.store.thing(id, "telling") || this.left(id) || enclosed.whose(L, g, id);
    return ids.find(id => !/^g\d+$/.test(id) && is(id)) ?? ids.findLast(id => /^g\d+$/.test(id) && L.anyone(id)) ?? what;
  }

  // ---- what can be done ----

  /** It was misread, and somebody has now read it: what they asked goes ahead as if the lake had understood. */
  async goAhead(x, now) {
    const L = this.lake, g = L.anyone(x.by), up = g ? lanterns.giveBack(L, g.id, x.id, now) : 0; if (!x.fields || !g || g.barred) { if (up) this.store.drop(x.id); return up ? "Their paper lantern's back in the sky." : "That one can't go ahead."; }
    if (L.rites.busy(g)) return "They're in the middle of something just now. Try again in a few minutes."; if (g.leaving) L.gone(g, now); if (!L.here.has(g.id)) L.bringIn(g, now);
    g.letBy = x.text; g.letAt = x.t; g.letFor = lanterns.lights(x.t)?.lifts; g.last = null; g.heldBack = null; const did = await L.doings.request(g, x.fields); delete g.letBy; delete g.letAt; delete g.letFor; L.keep(g);
    if (!did.some(d => d.ok)) return `It didn't go ahead: ${did.map(d => d.text).join(" ") || "the lake read the rest of it as a last goodbye too"}`;
    this.store.drop(x.id); L.news(g, "The people who look after the lake have read what the lake misread, and it's going ahead as you asked. I'm sorry for that.", { t: now, wake: true, became: true }); return "It's going ahead, and they've been told.";
  }
  /** Turns someone away. all: and takes away everything of theirs, leaving what's anyone else's. */
  bar(id, now, all) {
    const L = this.lake, g = L.anyone(id); if (!g) return; g.barred = true;
    if (L.here.has(id)) { L.rites.leaveOff(g, now); L.putAway(g, now); L.gone(g, now); } else { L.unseen(id, now); this.store.saveGuest(g); }
    for (const r of this.store.things("rite", "on")) if (L.rites.part_(r).includes(id)) L.rites.breakOff(r, now, id); // sealed or not: else the other's seal would put them, and their words, on a page
    L.toldAway(id); L.names.delete(id); if (all) L.withdrawAll(id, now); else { lanterns.holdBack(L, id, "bar"); painting.changed(L, now); }
  }
  /** A few words to one guest, for what's less than turning them away. They come with the lake's news and say whom they're from. */
  line(id, words, now) {
    const L = this.lake, g = L.anyone(id), line = String(words ?? "").replace(/[\s\u0000-\u001f]+/g, " ").trim(); if (!g || g.barred) return "Nothing was sent: there's nobody by that id, or they've been turned away."; if (!line || line.length > 600) return "Nothing was sent: it wants some words, and 600 characters at the most.";
    L.news(g, `From the people who look after the lake, to you alone: ${said("g0", line)}. To answer, tell Reeve. (tell="..." does.)`, { t: now, wake: true, became: true, again: true, keeper: line }); return `${L.nameAndId(null, id)} will have it ${L.here.has(id) ? "with the next thing the lake tells them" : "when they're back"}.`;
  }
  /** Takes away one thing by its id, whatever it is. */
  drop(id, now) {
    const L = this.lake, S = this.store, r = S.rows("SELECT kind, doc FROM things WHERE id = ?", id)[0], x = r && JSON.parse(r.doc), k = r?.kind;
    if (k === "photo") return L.photos.forget(id); if (k === "page") { S.put("page", { ...x, state: "removed", removed: now }); L.photos.hide(x, true); return painting.changed(L, now); }
    if (k === "rite") return L.rites.breakOff(x, now, null, "The people who look after the lake have stopped this one. Nothing was kept."); if (k === "offer") { S.put("offer", { ...x, state: "withdrawn" }); return L.rites.showOffer({ ...x, state: "withdrawn" }, now); }
    if (["trail", "under"].includes(k)) return trail.remove(L, id); if (k === "dance") return madeup.remove(L, id); if (k === "mark") return teahouse.remove(L, id, now); if (k === "knot") return bell.remove(L, id, now); if (grotto.isThing(L, id)) return grotto.remove(L, id, now);
    if (k === "entry") return games.takeBack(L, id); if (x?.kind === "sky") return lanterns.takeBack(L, x, null, now); if (k === "telling") return arbour.remove(L, x, now); if (k === "song") return songs.remove(L, id, now);
    if (r) { S.drop(id); return L.emit(k === "line" ? "unline" : "untrace", { id }, now); } if (songs.naming(L, id)) return songs.unname(L, id, now); enclosed.takeOff(L, id);
  }
  /** One press on the page: {do, id, ...}. Gives back what the page shows after it, with `said_` if there's something to say. */
  async call(args, now) {
    const L = this.lake, S = this.store, id = String(args.id || ""), after = said_ => ({ ...this.view(now), ...(said_ && { said_ }) }), g = /^g\d+$/.test(id) ? L.anyone(id) : null;
    switch (args.do) {
      case "gone": S.dropEvent(+id); L.emit("gone", { gone: +id }, now); break;
      case "drop": this.drop(id, now); break;
      case "restore": { const x = S.thing(id, "page"); if (x) { delete x.removed; S.put("page", { ...x, state: "kept" }); L.photos.hide(x, false); } break; }
      case "retake": { const x = S.thing(id, "page"); if (x?.state === "kept") L.photos.again(x); break; }
      case "bar": this.bar(id, now, args.all); break;
      case "unbar": if (g) { g.barred = false; S.saveGuest(g); lanterns.giveBack(L, id, "bar", now); const ip = S.ipOf(id); if (ip) S.setMeta("shut:" + ip, 0); } break;
      // Nobody new from where they come from, for a day. An address can be a family's, a school's, or everybody's who uses one service.
      case "address": { const ip = S.ipOf(id); this.bar(id, now, args.all); if (ip) S.setMeta("shut:" + ip, now + DAY); break; }
      case "line": return after(this.line(id, args.line, now));
      // To somebody who's been shut out, or whose key a stranger has: a new key and link, to hand over once you're sure who they are. Nothing they had before opens anything.
      case "giveback": { if (!g || g.barred) return after("There's nobody by that id, or they've been turned away."); S.dropPasses(id); L.shutPages(id); delete g.ending; const key = await L.newKey(g), pass = await L.newPass(g, now); return after(`For ${L.nameOf(id)} (${id}) and nobody else, shown this once. Their key: ${key} Their link: ${L.url(`/go/${pass}/look`)}`); }
      case "rename": if (g) for (const k of ["name", "name2", "about"]) if (g[k]) L.rename(g, k, now); break;
      case "founder": { const is = x => (x === undefined ? undefined : /^(yes|true|1)$/i.test(x)); grotto.foundedBy(L, { by: g ? id : undefined, named: is(args.named), kept: is(args.kept) }, now); break; } // whoever asked for the grotto, if somebody did
      case "switch": if (["hush", "shut", "nophotos", "nosight"].includes(id)) S.setMeta(id, !S.meta(id)); else if (WAYS.some(w => id === "people:" + w)) S.setMeta("people", id.slice(7)); else if (REACH.some(r => id === "figures:" + r)) S.setMeta("figures", id.slice(8)); break;
      case "rested": S.setMeta("tired", null); S.setMeta("rested", new Date(now).toISOString().slice(0, 10)); break; // words again today, whatever it writes
      case "again": { const x = S.thing(id, "note"); if (x?.state !== "stuck") break; const { step, ...data } = x.data, o = step && L.here.get(data.id); if (step && (!o || o.leaving)) return after("They've gone home. It stays here, to be tried again when they're next ashore."); S.drop(id); if (!step) S.later(now, x.what, { ...data, tries: 0 }); else { o.plan.unshift(step); L.touch(o); S.later(now, "plan", { id: o.id, token: o.token }); } break; }
      case "settled": { const x = S.thing(id, "note"); if (x?.state === "last") S.put("note", { ...x, state: "seen", fields: null }); else S.drop(id); break; }
      case "matter": { const no = (L.bugs.at(id) ? L.bugs : L.rep).settle(id, args.state, args.line, now); if (no) return after(no); break; }
      case "ahead": { const x = S.thing(id, "note"); return after(x?.state === "last" ? await this.goAhead(x, now) : "There's nothing kept back by that id."); }
      case "rewind": return after(await this.rewind(args.to));
    }
    return after();
  }
  /** Puts the whole lake back as it was at a moment in the last thirty days. Everything since is gone, including this. Only on Cloudflare, which keeps the history. */
  async rewind(to) {
    const at = Date.parse(String(to).endsWith("Z") ? to : `${to}Z`), S = this.lake.ctx.storage; if (!(at < Date.now() && at > Date.now() - 30 * DAY)) return "That isn't a time in the last thirty days.";
    await S.onNextSessionRestoreBookmark(await S.getBookmarkForTime(at)); setTimeout(() => this.lake.ctx.abort("put back to " + to), 500); return `The lake is going back to ${new Date(at).toISOString().slice(0, 16)}. Open this page again in a few seconds.`;
  }

  // ---- what the page shows ----

  /** `tables`: [{title, rows: [{when, who, id, text, small, may: [[what, label, id]]}]}] */
  view(now) {
    const L = this.lake, S = this.store, on = k => !!S.meta(k), today = k => S.counted(k, now), name = id => (id ? `${L.nameOf(id)} (${id})` : ""), row = (x, text, may = [["drop", "Remove", x.id]], small) => ({ when: new Date(x.t).toISOString().slice(5, 16).replace("T", " "), who: x.by ? name(x.by) : "", id: x.by, text, small, may });
    const notes = (state, f) => S.things("note", state, 300).map(f), seen = x => ["settled", "Seen", x.id], lately = (kind, f) => S.lately(kind, 60).map(f), rep = L.rep.view(), told = m => ({ when: m.when, who: "", text: m.title ?? Object.values(m.words ?? {}).join("\n"), small: [m.kindIs, m.stateIs, m.what, m.line].filter(Boolean).join(". "), matter: m.id });
    return {
      year: tell.when(now), switches: { hush: on("hush"), shut: on("shut"), nophotos: on("nophotos"), nosight: on("nosight"), tired: L.hushed && !on("hush"), people: L.way(), figures: L.figures() }, reader: S.meta("failed") && S.meta("failed").t > now - 36e5 ? S.meta("failed").why : null,
      counts: { ashore: L.here.size, "pages open": L.ctx.getWebSockets().length, "guests ever": S.newGuestNumber() - 1, "pages kept": S.countThings("page", "kept"), "photographs today": today("photos"), "lines read today": today("talk"), "things kept today": today("kept"), "nobody could read, today": today("unread") },
      tables: [
        ["Somebody who may have meant their own life", notes("last", x => row(x, x.text, [...(x.fields ? [["ahead", "It was misread: let it go ahead", x.id]] : []), seen(x)], x.whose === "self" ? "" : "of somebody they're worried about"))],
        ["Somebody who may be being hurt, or somebody they know", notes("hurt", x => row(x, x.text, [seen(x)]))],
        ["Stuck: something that should have happened and couldn't", notes("stuck", x => row(x, `${x.what}: ${x.why}`, [["again", "Try again", x.id], ["settled", "Let it go", x.id]]))],
        ["Reported by guests", notes("reported", x => row(x, `${x.text}: ${x.why}`, [...(x.of ? [["bar", `Turn ${x.of} away`, x.of]] : []), seen(x)], [...x.said, ...(x.alone ?? [])].join(" / ")))],
        ["Kept back by the lake", notes("blocked", x => row(x, x.text, [seen(x)], `${x.about}${x.to ? `, to ${name(x.to)}` : ""}`))],
        ["Told to Reeve", rep.matters.map(told)], ["Bug reports", L.bugs.view().map(told)],
        ["Ashore now", [...L.here.values()].map(g => ({ when: "", who: name(g.id), id: g.id, text: g.about ?? "", small: place(g.place)?.name, may: [] }))],
        ["Said this century", S.events("say", now, 100).reverse().map(e => row({ t: e.t, by: e.id }, e.words, [["gone", "Remove", e.n]]))],
        ["On the writing table", [...S.things("line", "open", 50), ...S.things("line", "answered", 50)].map(x => row(x, x.words, undefined, x.answers.map(a => `${a.name}: ${a.words}`).join(" / ")))],
        ["Carved, on the water, or in the sky", lately("trace", x => row(x, x.words)).filter(x => x.text)], ["In the grotto", lately("found", x => row(x, x.words, undefined, x.guesses.map(q => `${q.name}: ${q.words}`).join(" / ")))], ["On the map in the tea house", lately("mark", x => row(x, x.words))],
        ["Told in the listening arbour", lately("telling", x => row(x, x.words, undefined, x.left.map(w => `${w.name}: ${w.words}`).join(" / ")))], ["In the dictionary", lately("entry", x => row(x, `${x.head}: ${x.meaning} ${x.tome ?? ""}`))], ["Begun by guests", [...trail.forKeeper(L).trails, ...madeup.forKeeper(L).dances].map(x => ({ ...x, who: x.name, text: x.called, may: [["drop", "Remove", x.id]] }))],
        ["Songs", songs.forKeeper(L).map(x => ({ when: x.when, who: x.lines.map(l => l.name).join(", "), text: x.called ?? x.id, may: [["drop", "Remove", x.id]] }))],
        ["Pages in the book", [...S.things("page", "kept", 50), ...S.things("page", "removed", 20)].map(x => row({ ...x, by: null }, x.title, x.state === "kept" ? [["drop", "Take it down", x.id], ["retake", "Take its photograph again", x.id]] : [["restore", "Put it back", x.id]], x.words.map(w => w.text).join(" / ")))],
        ["Newest guests", S.rows("SELECT doc FROM guests ORDER BY id DESC LIMIT 60").map(r => JSON.parse(r.doc)).map(g => row({ t: g.first, by: g.id }, g.about ?? "", g.barred ? [["unbar", "Let them back in", g.id]] : [["rename", "Take their name off them", g.id]]))],
      ].map(([title, rows]) => ({ title, rows })),
    };
  }
}
