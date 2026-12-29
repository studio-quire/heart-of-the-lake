// Opens on the lake. ?photo=<id> draws one still and stops; ?eyes#me=KEY is a guest's own eyes (world/eyes.js); ?with=<guest id> follows someone; ?new and ?old ask for either people, along with any of these (world/folk.js); ?tool is for our own pictures.
import * as THREE from "three";
import { EPOCH, YEAR } from "/shared/clock.js";
import { gateAt } from "/shared/painting.js";
import { Place, LEVELS, frames, rockIn } from "/place/place.js";
import { fontReady } from "/place/built.js";
import { OPEN as ROUND } from "/shared/round.js";
import { floorAt } from "/place/floor.js";
import { heightAt } from "/place/land.js";
import { Live } from "/world/live.js"; import { withDance } from "/shared/dance.js";
import { Guests } from "/world/guests.js";
import { Camera, VIEWS, frameFor, clearBetween } from "/world/camera.js";
import { Steering } from "/world/steering.js";
import { meant } from "/world/pointing.js";
import { tellSleeper } from "/world/sleeper.js";
import { Painting } from "/world/painting.js";
import { Then } from "/world/then.js";
import { leaf } from "/ui/then.js";
import { el } from "/ui/dom.js";
import { cut } from "/ui/carved.js";
import { carried, putBack, goesOn, saysSo } from "/ui/faces.js";
import { people, always, folk, half, watch, begunAgain, trouble } from "/world/folk.js";
import { within, moved, heard } from "/people/sure.js";
import { far, missed } from "/world/far.js";
import { phone, kind, footing, light, died, straightBack, mark, figures } from "/world/footing.js"; import { Far } from "/world/figures.js"; Far.on = figures; import { Pace, begins, SOFT } from "/world/pace.js";

const Q = new URLSearchParams(location.search), canvas = document.getElementById("lake"), over = document.getElementById("over");
let studio = null;                                                                 // what's kept between photographs
// The files that are only wanted now, once the page has its own: the people's (index.html, tools/build.mjs). Both kinds' are named while half of computers have each, as the lake can't see a browser's coin.
function later() { const t = document.getElementById("later"); if (t) { for (const l of t.content.querySelectorAll("link[data-people]")) if (l.dataset.people !== folk) l.remove(); document.head.append(t.content); t.remove(); } }
const opens = !["photo", "sight", "eyes", "tool"].some(k => Q.has(k)); if (!opens) later();
// A graphics card that never says a paint is built isn't waited for past PAINT seconds: drawing them builds it, with a stop. (Here and not beside dressing(): what's declared below the page's opening isn't there yet for whoever's drawn while it opens.)
const PAINT = 5;
await within(fontReady(), 3); // a letter's file that never comes is no reason for there to be no lake (place/pavilion/index.js)
if (Q.has("photo")) await photograph(Q.get("photo")); else if (Q.has("sight")) await sight(); else if (Q.has("eyes")) { watch(canvas); const all = always(m => m); await all.ready; await (await import("/world/eyes.js")).openEyes(canvas, over, all.make); } else if (Q.has("tool")) await tool(); else await open();

// How a body comes to somebody who has never been: nothing of its paint is built yet, and that takes a graphics driver a while. One that can be painted plainly at first is
// (people-new), and the rest is built beside the page; when it's done they all come up through the picture together.
function dressing(make, place) {
  const warm = o => place.warm(o); let built = null, done = false;
  return Object.assign(async q => { const plainly = !done /* asked once: it may be done by the time they're made */, p = await make({ ...q, plainly }); heard.at = "painting"; moved(); if (!p.finish) await within(warm(p.object), PAINT); else if (plainly) { await within(warm(p.quick), PAINT); (built ??= frames(4).then(() => p.finish(warm)).catch(e => console.warn("people: their paint:", e?.message ?? e)).then(() => { done = true; place.dissolve(0.9); })).then(() => p.finish()); } return p; }, { soon: make.soon });
}
async function open() {
  const place = new Place(canvas, begins), live = new Live(), guests = new Guests(place, live, null), camera = new Camera(place, guests), steering = new Steering(guests, live, camera), quiet = { on: false, start() {}, toggle() {}, tell() {} }, sound = await import("/sound.js").then(m => new m.Sound(place, guests, live)).catch(e => (console.warn("sound:", e.message), quiet)), { UI } = await import("/ui/ui.js");
  guests.brisk = true; guests.phone = phone; guests.footing = footing && folk === "new" && !figures ? { ...footing, bodies: footing.bodies.map((n, i) => Math.min(n, [8, 5][i])) } /* fourteen of the new are the most a phone was ever asked to hold, so it has as many as with far figures */ : footing; place.plain = !!footing?.plain; const size = () => place.size(innerWidth, innerHeight, devicePixelRatio || 1); size(); addEventListener("resize", size); const pace = new Pace({ place, guests, live, size });
  const picture = async () => { await ui.lakeThere; const s = place.scale, d = place.q.dpr, less = place.q.detail, plain = pace.plain; /* a photograph is kept: it has every edge and leaf there is time for */ if (plain) { place.finer(true); place.q.detail = LEVELS.mid.detail; } place.scale = 1; place.q.dpr = Math.max(d, footing ? footing.photo : Math.min(3, 2560 / innerWidth)); size(); place.draw(); const b = new Promise(ok => canvas.toBlob(ok, "image/jpeg", 0.93)); place.scale = s; place.q.dpr = d; if (plain) { place.finer(false); place.q.detail = less; } size(); place.draw(); return b; };
  const { arbour } = await import("/ui/arbour.js"), ui = new UI({ root: over, live, guests, camera, steering, place, sound, picture, pace }), { Opera } = await import("/opera/opera.js").catch(e => (console.warn("opera:", e.message), {})), opera = Opera ? new Opera({ place, live, guests, camera, sound, ui }) : { tell() {}, state: () => null };
  const round = ROUND ? new (await import("/round/" + "round.js")).Round({ place, live, guests, camera, sound, ui }) : null;
  const traces = () => { if (!place.left) return; place.left.carved.hides = t => ui.quiet || !!ui.turned?.has(t.by); place.left.keep([...live.traces.values()]); place.paper([...live.traces.values()].filter(t => t.kind === "sky")); }, sail = () => { place.left?.sew(live.sail); place.left?.fly(live.flying); }, table = () => place.left?.table(live.lines);
  const vines = arbour(place, live, ui), { grotto, pressed } = await import("/ui/grotto.js"), cave = grotto(place, live, ui), tea = await import("/ui/teahouse.js"), house = tea.teahouse(place, live, ui), tunes = (await import("/ui/songs.js")).songs(place, live, ui, sound), bell = await import("/ui/bell.js"), painting = (ui.painting = new Painting(place, live, guests, ui)); let lamps = null; import("/world/lamps.js").then(m => { lamps = new m.Lamps(place, live, guests, ui); });
  bell.bells(place, live, ui, sound);
  live.addEventListener("all", () => { traces(); sail(); table(); }); live.addEventListener("trace", traces); live.addEventListener("untrace", traces); live.addEventListener("traces", traces); live.addEventListener("sail", sail); live.addEventListener("lines", table);
  watch(canvas, () => carried(ui), again => ui.show("lost", { zh: "停", title: "The picture has stopped", body: [el("p", {}, "This device can't hold it just now. You're still here, and so is everything of yours.")], foot: [el("button", { type: "button", class: "main", onclick: again }, "Draw it again")], stays: true })); const again = begunAgain(); if (again) putBack(ui, again); if (again) live.ready.then(async () => { if (again.as) await ui.back({ key: again.as }); goesOn(ui, again); if (again.faces) { await ui.lakeThere; return saysSo(ui, again); } again.quietly || ui.note(again.plainly || light ? "This device let go of the picture, so everybody is drawn more simply here now." : "This device let go of the picture for a moment. Here it is again."); });
  if (died && (light || died.fresh && folk === "old") && !again) live.ready.then(async () => { if (straightBack && live.key()) await ui.back(live.key()); ui.note("This device let go of the picture, so everybody is drawn more simply here now."); });
  guests.onStage = () => (opera.on?.people.size ?? 0) + (round?.bodies ?? 0);
  live.addEventListener("you", e => e.detail.id && far("ashore")); steering.missed = missed; live.open(); window.lake = { place, live, guests, camera, steering, ui, sound, opera, round, pace, ready: false }; rockIn.catch(() => {}).then(() => { later(); const all = always(make => dressing(make, place), () => live.as, () => !!ui.sheet); return all.ready.then(() => { guests.make = all.make; }); }).finally(guests.came);
  const w = Q.get("with"); if (w) live.ready.then(() => { const go = n => guests.all.has(w) ? camera.follow(w) : n && setTimeout(go, 400, n - 1); if (!guests.all.has(w)) live.send({ type: "with", id: w }); go(10); });
  // The place itself, in pieces, with the page answering in between. What's seen from the hall is enough to come ashore on; a year that's gone may be anywhere on the shore, so it waits for the trees as well.
  const then = new Then({ place, live, guests, camera, sound }); then.shown = leaf(ui, then); const gone = document.querySelector('meta[name="lake-then"]')?.content ?? Q.get("then");
  try { place.build(true); await place.stands; if (gone) await place.whole; place.tell(live.now(), 0); await place.prepare(); } catch (e) { console.error(e); return window.undrawn(e); }
  traces(); sail(); table(); guests.tell(live.now(), place.seconds, 0.02); ui.stands(); await ui.landed(); // whoever has pressed Step in goes ashore, or stands there trying on looks, before the first picture of all
  let came = 0, shown = 0, counted = performance.now(), fps = 0; const each = () => { const t = performance.now(); if (t - counted > 1000) { fps = Math.round(shown / (t - counted) * 1e4) / 10; shown = 0; counted = t; } return fps; };
  mark(() => ({ drawn: true, detail: place.q.detail, dpr: +(place.q.dpr * place.scale).toFixed(2), about: guests.all.size, bodies: [...guests.all.values()].filter(b => !b.body.stand).length, up: !!place.great, opera: !!opera.on, sound: sound.state === "on", ashore: live.me ? Math.round((performance.now() - (came ||= performance.now())) / 1000) : (came = 0, null), fps: each(), way: pace.way, plain: pace.plain, even: pace.even, frame: Math.round(place.frame ?? 0), busy: Math.round(place.busy ?? 0), few: guests.few ?? 0, fresh: folk === "new", half, soft: SOFT(place.card) }));
  if (gone) then.go(gone, { linked: true }).then(ok => ok || document.querySelector(".opening")?.remove());
  { const at = document.querySelector('meta[name="lake-trail"]')?.content; if (at) import("/ui/trail.js").then(m => m.arrivedBy(ui, at)); }
  controls(place, guests, camera, steering, ui, live, then, (r, before = null) => { return !then.on && (pressed(ui, r, i => place.grotto?.at(i)) ?? tea.pressed(ui, r) ?? bell.pressed(ui, r) ?? painting.pressed(r, before)); });

  let last = performance.now(), frames = 0; // how finely it's drawn, and how often: world/pace.js
  const frame = t => {
    requestAnimationFrame(frame); if (pace.skips(t, last)) return; if (frames < 600) pace.frames = ++frames; if (!place.made && frames > 12) { pace.since = 0; pace.slow = 16; } /* while the trees are being made, how quick the pictures are says nothing of the machine */ if (frames < 13) { last = t; pace.since = 0; pace.slow = 16; if (frames === 2) { canvas.style.opacity = 1; ui.drawn(); far("drawn"); } if (frames === 12) setTimeout(() => place.across(), footing && kind === "iPhone" ? 6000 : 400); /* what's across the water comes once the lake's up, on a phone too */ } const ms = t - last; if (document.hidden || place.building && frames > 3 && !place.bare /* Firefox, with a shader in the way (Place.warm): nothing's drawn, so how quickly these come says nothing of the machine either */) { last = t; return; } last = t; const dt = Math.min(0.1, ms / 1000), now = live.picture(t); shown++;
    pace.tell(ms, place.busy ?? 5);
    const a = performance.now(); place.frame = pace.slow; painting.tell(now, dt); if (then.tell(dt)) return; place.dt = dt; place.cranes.userData.told = live.floor; tellSleeper(place, live, now); place.tell(now, dt); steering.tell(now, dt); if (steering.gone > 1) far("walked"); guests.tell(now, place.seconds, dt); guests.bodies(place.camera.position); opera.tell(now, dt); round?.tell(now, dt); vines(now); cave(now); house(now); tunes(now); lamps?.tell(now, dt); camera.tell(now, dt, place.seconds); place.draw(); place.busy = (place.busy ?? 5) * 0.95 + (performance.now() - a) * 0.05; ui.tell2(now); sound.tell(live.now(), dt) /* its notes are set by the sound's own clock, less this very moment */;
  };
  requestAnimationFrame(frame); Object.assign(window.lake, { then, ready: true });
}

function controls(place, guests, camera, steering, ui, live, then, thing) {
  let down = null, pinch = 0; const touches = new Map(), ray = new THREE.Raycaster(), aim = e => { ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), place.camera); return ray.ray; };
  const hidden = b => clearBetween(place.camera.position, b.pos.clone().setY(b.pos.y + 1.2)) < 0.96, person = r => { const b = then.on ? null : ui.pick(r); return b && !hidden(b) ? b : null; }, named = e => (then.on ? null : ui.named(e.clientX, e.clientY)), spot = r => camera.mode === "self" && guests.mine ? meant(r, guests.mine) : null;
  /** What's between you and whoever you dance with, under a press: what it does, or null. Asked too of a press on the words in a card that lies over it (UI, over). */
  ui.behind = (e, r = aim(e), b = person(r)) => (then.on || !ui.live.me ? null : ui.sleeves.pressed(r, b));
  const off = e => Math.hypot(e.clientX - down.x, e.clientY - down.y), slack = e => (e.pointerType === "mouse" ? 6 : 14);          // a thumb's tap wobbles
  canvas.addEventListener("pointerleave", () => { steering.hover = null; ui.over = null; });
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, e); down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, under: then.on || !ui.live.me || e.button > 0 || touches.size > 1 ? null : ui.under(e.clientX, e.clientY) }; /* whoever they dance with moves on under the finger */ if (down.under?.now) { down.under(); down.done = true; } /* a yes counts as the finger comes down; it's kept till that's lifted, or a finger's least tremble was a drag, and the camera left the two of them */ document.activeElement?.blur?.(); });
  canvas.addEventListener("pointermove", e => {
    // A button let go of where we never heard (a right press opens the browser's own menu, which keeps it): the look stuck to the mouse till the next click.
    if (e.pointerType === "mouse" && !e.buttons && touches.delete(e.pointerId)) { down = null; pinch = 0; steering.looking = false; }
    const was = touches.get(e.pointerId); if (!was) { const r = aim(e), name = named(e), b = name ?? person(r), line = name ? null : cut(ui, r, b), it = b || line || !then.on && ui.live.me && ui.under(e.clientX, e.clientY) || thing(r) || !then.on && (ui.sleeves.pressed(r) || ui.live.me && ui.air.at(e.clientX, e.clientY)); ui.over = (!line && b?.g.id) || null; if (e.pointerType === "mouse") { const p = it ? null : spot(r); steering.hover = p && !p.dry ? [p.x, p.z, 0, p.y + 0.3] : null; } canvas.style.cursor = it ? "pointer" : ""; return; } touches.set(e.pointerId, e);
    if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) camera.zoom(pinch / d); pinch = d; if (down) down.moved = 99; return; }
    if (down) down.moved = Math.max(down.moved, off(e)); if (!down || down.moved > slack(e)) { camera.drag(e.clientX - was.clientX, e.clientY - was.clientY); steering.looking = true; steering.looked = performance.now(); }
  });
  const up = e => {
    touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; if (!touches.size) steering.looking = false; if (!down || down.done || down.moved > slack(e) || performance.now() - down.t > 900 || e.type === "pointercancel" || e.button > 0) { if (down && !down.done && down.moved <= slack(e) && e.type === "pointerup" && e.button <= 0 && steering.inTow(live.guests.get(live.me), live.now())) steering.press(); /* pressed long and still, in somebody's hand: a press like another */ if (!touches.size) down = null; return; } const { under } = down, stray = ui.strays(down.x, down.y, down.t); down = null; if (stray) return; if (ui.sheet?.unworn) return; /* looks tried on and not yet worn: a stray tap, on the lake or on somebody, would lose them */
    if (under) return under(); const r = aim(e), name = named(e), b = name ?? person(r), silk = name ? null : ui.behind(e, r, b); if (silk) return silk(); /* before the talk that lies over it */ const said = then.on || name || !ui.live.me ? null : ui.air.at(e.clientX, e.clientY); if (said) return ui.answering(said); const press = (then.on ? null : ui.painting?.pressed(r, name ?? b)) ?? (name ? null : thing(r, b)); /* what's on the ledges comes before whoever's back is beside it */ if (press) return press(); const line = name || then.on ? null : cut(ui, r, b); if (b && !line) return ui.person(b); if (ui.sheet) { ui.close(); if (e.pointerType !== "mouse") return; }
    if (line) return line();
    const p = spot(r), again = steering.tapped && performance.now() - steering.tapped < 380; steering.tapped = performance.now(); if (p) steering.tap(p, { dry: p.dry, haste: again }); else missed();
  };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("contextmenu", e => e.preventDefault()); canvas.addEventListener("wheel", e => { if (e.ctrlKey && ctrl) return; /* the browser's own way of making a page larger; two fingers on a touchpad come as this too, with no key down, and are for the camera */ e.preventDefault(); camera.zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
  let ctrl = false; for (const [t, on] of [["keydown", true], ["keyup", false]]) addEventListener(t, e => { if (e.key === "Control") ctrl = on; }, true); addEventListener("blur", () => (ctrl = false));
  // Whoever goes about by Tab has the space bar for what they're on; after a press with the mouse it's for jumping still, whatever the browser puts its ring round (Escape, or a step, and it was on the button they had clicked).
  const presses = e => e.code === "Space" && !ui.handed && !!document.activeElement?.matches(":is(button, summary, a, [role=button]):focus-visible");
  // Kept from the browser: Firefox can be set to search the page as one types.
  addEventListener("keydown", e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || presses(e)) return; if (/^(Key[WASDC]|Arrow|Shift|Space)/.test(e.code)) { if (e.code === "Space" && !e.repeat) steering.jump(); if (/^(Key[WASD]|Arrow)/.test(e.code)) steering.press(e.code); else steering.keys.add(e.code); e.preventDefault(); } else if (e.code === "KeyF") { e.preventDefault(); if (!e.repeat) steering.fly(); } }); addEventListener("keyup", e => steering.keys.delete(e.code)); addEventListener("blur", () => steering.keys.clear());
}

// One still, drawn as few times as possible: the server's browser has no graphics card. The page may be kept and asked for
// another, by window.photograph(id): the place is already built, so it costs only its own frame.
async function photograph(id) {
  document.body.classList.add("photo"); canvas.style.cssText = ""; window.photoReady = false; window.photoFailed = window.photoHow = undefined; window.photograph = photograph; const t = performance.now();
  try {
    const r = await fetch(`/api/photo/${encodeURIComponent(id)}/scene`); if (!r.ok) throw new Error(`no such photograph (${r.status})`); if (studio) { const { place, guests } = studio; studio.leave?.(); for (const g of [...guests.all.keys()]) guests.lose(g); guests.carried?.clear(); for (const k of [...place.left.items.keys()]) place.left.drop(k); }
    studio = await still(await r.json(), LEVELS[Q.get("level")] ? Q.get("level") : "still", studio?.place); window.photoSeen = studio.seen ?? null; window.photoTook = Math.round(performance.now() - t); window.photoReady = true;
  } catch (e) { window.photoFailed = String(e?.message ?? e); }
}
export async function still(s, level, place) {
  // Through somebody's own eyes: the same view as they're given when they look about, drawn as finely as a photograph.
  if (s.me && s.guests.some(g => g.id === s.me)) { const { Sight } = await import("/world/sight.js"), own = place ?? new Place(canvas, level); await own.refine(true); own.scale = +(Q.get("scale") ?? 1.5); const through = new Sight(canvas, await people(), { place: own }); const { near } = own.camera; await through.guests.far.soon(); const { seen } = await through.see({ ...s, keep: true }); own.camera.near = near; own.renderer.getContext().finish(); return { place: own, guests: through.guests, seen, leave: () => through.leave() }; }
  const C = s.camera, eyes = C.eyes ?? null; if (eyes || s.subjects) s = { ...s, guests: s.guests.filter(g => g.id !== eyes && !(s.subjects && g.away && !s.subjects.includes(g.id))) };                 // whoever's looking isn't in the picture, nor in somebody's portrait anyone who's only left their body standing there
  const live = Object.assign(new EventTarget(), { guests: new Map(s.guests.map(g => [g.id, withDance(g)])), ceremonies: new Map((s.ceremonies ?? []).map(c => [c.id, c])), traces: new Map(), stove: s.stove ?? [], now: () => s.now }), [w, h] = s.size ?? [1280, 854], make = await people();
  if (s.guests.some(g => g.carries)) await (await import("/world/carried.js")).readyToCarry();
  place ??= new Place(canvas, level); await place.refine(true); place.scale = +(Q.get("scale") ?? 1.5); place.size(w, h, 1);              // drawn larger and brought down, for clean edges
  place.cranes.userData.told = s.floor; tellSleeper(place, { guests: live.guests, gate: s.gate }, s.now); place.begin((s.now / 1000) % 5000, s.now); place.tell(s.now, 0, s.as); if (place.lifting) { await place.lifting; place.great?.tell(place.hallNow, s.now, 0.01); } place.look(C.aboard ? "hall" : "lake"); const guests = new Guests(place, live, null); guests.exact = guests.still = true; await guests.far.soon(); guests.tell(s.now, place.seconds, 1); place.craneIn_(s.now);
  const cam = place.camera, near = [...guests.all.values()];
  // The camera we were given says what to look at and from how far; we find where to stand so that nothing's in the way.
  // Heights are above what's underfoot, or above C.y for someone upstairs or in the air. Through someone's own eyes, nothing moves.
  const at = new THREE.Vector3(...C.at), from = new THREE.Vector3(...C.from), d = Math.max(0.3, Math.hypot(from.x - at.x, from.z - at.z)), under = (x, z) => C.y ?? Math.max(floorAt(x, z), -0.2), least = (x, z, up) => floorAt(x, z, C.y === undefined ? undefined : C.y + 0.5) + (C.y > 3 && C.y < 6 ? Math.max(up, 1.75) : up); at.y += under(at.x, at.z);
  let best = { c: 0, f: from }; if (eyes) from.y += under(from.x, from.z); else {
    from.y = Math.max(from.y + under(at.x, at.z), least(from.x, from.z, 0.6)); best = null;
    const { clearBetween } = await import("/world/camera.js"), a0 = Math.atan2(from.x - at.x, from.z - at.z); for (const t of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3.14]) for (const k of [1, 0.8, 0.62]) { const f = new THREE.Vector3(at.x + Math.sin(a0 + t) * d * k, 0, at.z + Math.cos(a0 + t) * d * k); f.y = Math.max(from.y, least(f.x, f.z, 0.9)); const free = clearBetween(at, f), c = -(1 - free) * 8 - Math.abs(t) * 0.5 - (1 - k) * 1.2; if (!best || c > best.c) best = { c, f }; }
  }
  // Whoever it's of first, then the nearest, then (once it's known where from) whoever else is in view and still a far-off figure. A picture in which nobody could be given a body isn't
  // kept: it's thrown away with the reason, and the lake takes it again in a fresh page.
  let bad = null, made = 0; const own = new Set(s.subjects ?? s.of), whole = async list => { for (const b of list) { if (!b.body.stand) continue; try { const p = await make({ build: b.g.build, wearing: b.g.wearing, age: guests.age(b.g, s.now), name: b.g.id + b.g.name }); if (typeof p.update === "function") { guests.swap(b, p); made++; } } catch (e) { bad = e.message; console.warn("body:", bad); } } }, from2 = f => (p, q) => own.has(q.g.id) - own.has(p.g.id) || p.pos.distanceTo(f) - q.pos.distanceTo(f);
  const its = b => own.has(b.g.id), out = eyes ? [] : (await import("/world/portrait.js")).inGrotto(near.filter(its), near.filter(b => !its(b)), { at })?.hide ?? [];
  if (make) await whole(near.filter(b => !out.includes(b)).sort(from2(best.f)).slice(0, 12).filter(b => own.has(b.g.id) || b.pos.distanceTo(best.f) < 45));
  if (near.length && (!make || bad) && !near.some(b => !b.body.stand && (!own.size || own.has(b.g.id)))) throw new Error(`nobody could be drawn: ${make ? bad : trouble}`);
  // On the round boat, the singers with them. The place is kept from one photograph to the next, and they with it.
  const ring = ROUND && make && s.guests.some(g => g.act?.round && (s.subjects ?? []).includes(g.id)); if (ring || place.singers) try { const r = (place.singers ??= new (await import("/round/" + "round.js")).Round({ place, live, guests, camera: {} })); r.guests = guests; guests.round = r; await r.still(ring ? s.now : 0, make); } catch (e) { console.warn("round boat:", e.message); }
  for (let i = 60; i >= 0; i--) guests.tell(s.now - i * 1000 / 30, place.seconds - i / 30, 1 / 30);                          // the two seconds before it, so cloth, hair and pose have settled
  // What hangs, lies and floats there, before the camera's chosen, or it looks through the last photograph's vines and lanterns, or through none.
  place.vines(s.tellings ?? [], true); place.finds(s.found ?? [], s.grotto); place.marks(s.marks ?? []); place.knots(s.bell); place.song(s.song ?? null); if (s.sail !== undefined) place.left.sew(s.sail); if (s.flying !== undefined) place.left.fly(s.flying); if (s.table) place.left.table(s.table); place.left.keep(s.traces ?? []); await place.left.carved.lettered(); place.left.tell(s.now, place.seconds); await place.paper((s.traces ?? []).filter(t => t.kind === "sky")); await place.flowering(s.flowers ?? null);
  // Of people, a photographer finds the place (world/portrait.js); in a ceremony, the moment too: what they're doing is watched
  // through, and it's taken when most is seen. subjects says whose picture it is, frame how much of them. With `of` instead, where to take them from was asked for, and that's kept to as nearly as they can be seen (world/vantage.js).
  const mine = (s.subjects ?? s.of ?? []).map(id => guests.all.get(id)).filter(Boolean); let fov = s.camera.fov, P = null, hidden = [];
  if (!mine.length && !eyes) { const { inGrotto } = await import("/world/portrait.js"); P = inGrotto([], near, { at }); if (P) { best = { f: P.from }; at.copy(P.at); fov = P.fov; hidden = P.hide; } }
  if (mine.length && mine.length < 13 && !eyes && s.subjects) {
    const { portrait, facing } = await import("/world/portrait.js"), { compose, looked } = await import("/world/vantage.js"), rest = near.filter(b => !mine.includes(b)), aspect = w / h, act = mine[0].g.act;
    if (s.wait && mine.length < 7 && act?.until && act.on !== "crane") {
      let seen = null; try { seen = looked(place, mine, rest, 12); } catch { /* compose says so, below */ } const look = () => portrait(mine, rest, { sun: place.state.sun, lamps: place.lampList, aspect, how: s.frame, seen }); /* not `past`: with it every moment's as good as any, and the first would be taken; compose has the sleeper in it after */ P = look();
      const whole = guests.all; guests.all = new Map(mine.map(b => [b.g.id, b]));
      for (let t = act.since + 200, k = 0; t < act.until - 300; t += 1000 / 30, k++) { guests.tell(t, place.seconds + (t - s.now) / 1000, 1 / 30); if (k > 30 && k % 12 === 0) { const Q = look(); if (Q.s > P.s + 0.02 || P.t === undefined && Q.s >= P.s) P = Object.assign(Q, { t }); } }
      guests.all = whole; const t0 = P.t ?? s.now; for (let i = 75; i >= 0; i--) guests.tell(t0 - i * 1000 / 30, place.seconds - i / 30, 1 / 30);
    }
    try { P = { ...compose(place, mine, rest, { how: s.frame, aspect }), t: P?.t }; } catch (e) { console.warn("drawn: from where it was guessed:", e.message); P = { ...portrait(mine, rest, { sun: place.state.sun, lamps: place.lampList, aspect, how: s.frame, past: facing(place) }), t: P?.t }; } // if it can't look, it goes by the list, as it did
    best = { f: P.from }; at.copy(P.at); fov = P.fov; hidden = P.hide ?? [];
    // Up on its back, it's from before its wing, with the mountains behind them; over the mist, which place.tell hears of here (Place.clouded).
    const tame = place.cranes.userData.tame; if (act?.on === "crane" && tame?.rides) {
      const f = tame.way, z = tame.held.size, high = tame.y + 0.8 * z, off = [2.4, 1.55].map(v => v * z * (w < h ? 1.35 : 1)), F = new THREE.Vector3(tame.x + Math.sin(f) * off[0] - Math.cos(f) * off[1], 0, tame.z + Math.cos(f) * off[0] + Math.sin(f) * off[1]); F.y = Math.max(high + 0.45, least(F.x, F.z, 0.9)); best = { f: F }; at.set(tame.x, high + 0.25, tame.z); fov = 44; hidden = [];
      place.borne = { y: F.y, gap: 0 }; place.tell(s.now, 0, s.as); place.borne = null; place.craneIn_(s.now);
    } else if (act?.ring !== undefined && (tame?.away ? act.at === tame.away : !act.at) && s.frame !== "close" && tame?.how === "dances" && (tame.among ? mine.every(b => b.g.act?.ring !== undefined) : mine.length === 1 && tame.with === mine[0].g.id)) {
      const { moment, duet } = await import("/world/duet.js"), t = P.t = moment(s.now, act, s.floor, place.craneIn, mine.length > 2); for (let i = 75; i >= 0; i--) guests.tell(t - i * 1000 / 30, place.seconds - i / 30, 1 / 30); place.cranes.userData.tell({ ...place.state, now: t }, place.seconds + 5, place.folk?.(), undefined, place.craneIn);
      const D = duet(mine.map(b => b.pos), place.cranes.userData.tame, rest.map(b => b.pos), place.state.sun, w / h); best = { f: D.from }; at.copy(D.at); fov = D.fov;
    }
  }
  if (mine.length && !eyes && !s.subjects) { const { asked } = await import("/world/vantage.js"); try { P = asked(place, C, mine, near.filter(b => !mine.includes(b)), { view: s.view, aspect: w / h }); best = { f: P.from }; at.copy(P.at); fov = P.fov; } catch (e) { console.warn("drawn: from where it was asked, whatever's in the way:", e.message); } }
  if (P?.seen) window.photoHow = { faces: P.seen.faces.map(x => Math.round(x * 100)), before: Math.round(P.seen.before * 100), fov: Math.round(fov), off: Math.round(P.from.distanceTo(at) * 10) / 10 }; // for our own tools
  cam.position.copy(best.f); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(at);
  if (make) { cam.updateMatrixWorld(); const seen = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), before = made; await whole(near.filter(b => b.body.stand && !hidden.includes(b) && seen.intersectsSphere(new THREE.Sphere(b.pos.clone().setY(b.pos.y + 0.9), 1))).sort(from2(cam.position)).filter(b => b.pos.distanceTo(cam.position) < 30).slice(0, 8)); if (made > before) { const t0 = P?.t ?? s.now; for (let i = 60; i >= 0; i--) guests.tell(t0 - i * 1000 / 30, place.seconds - i / 30, 1 / 30); } }
  for (const b of hidden) b.body.object.visible = false; guests.far.tell(cam.position, true); guests.underfoot(); guests.carried?.tell(s.now, place.seconds); // after the last guests.tell, which shows them again; and what's carried goes by how far off the camera is, which till now stood where the last photograph was taken
  await guests.carried?.drawn;
  place.near = cam.position.distanceTo(at) * 0.8; if (mine.length) lamp(place, cam); place.draw(true, (r, c) => { for (const b of guests.all.values()) b.body.nearing?.(r, c); }); /* as near as they are from here: the small drawings above were from elsewhere */ place.renderer.getContext().finish();
  // And who and what is in it, for whoever can't see it.
  { const plain = mine.filter(b => b.body.stand).length; if (plain) console.warn(`drawn: ${plain} of the ${mine.length} it's of as far-off figures, ${near.length} about, ${made} made`); }
  let seen; try { const { inPicture, depthsOf } = await import("/world/sight.js"); seen = inPicture({ place, now: s.now, depths: depthsOf(place) }, cam.position, null, near.filter(b => !hidden.includes(b)), s); } catch (e) { console.warn("seen:", e.message); }
  return { place, guests, seen };
}

// The lake's own eyes for guests who have none here: it opens ?sight once, and gives window.sight(scene) a moment at a time.
async function sight() {
  document.body.classList.add("photo"); canvas.style.cssText = ""; const make = await people(), n = +(sessionStorage.again ?? 0); if (!make && n < 2) { sessionStorage.again = n + 1; return location.reload(); } // or everybody would be a far-off figure for as long as these eyes are kept
  const { Sight } = await import("/world/sight.js"), eyes = new Sight(canvas, make, { level: LEVELS[Q.get("level")] ? Q.get("level") : undefined }); await eyes.ready();
  window.sight = async s => { const { jpg, ...r } = await eyes.see(s); return { ...r, jpg: jpg && btoa(Array.from(new Uint8Array(await jpg.arrayBuffer()), c => String.fromCharCode(c)).join("")) }; }; window.sightReady = true;
}

// The photographer's own lamp, for people only: soft, from beside the camera, and more of it the less the sky gives.
function lamp(place, cam) {
  const l = (place.flash ??= new THREE.DirectionalLight()), S = place.state, dim = Math.min(1, Math.max(0, 1 - S.key * 3.2)); place.scene.add(l, l.target); l.color.setRGB(1, 0.86, 0.68); l.intensity = 0.35 + 1.25 * dim;
  const back = new THREE.Vector3(0, 0, 1).applyQuaternion(cam.quaternion), side = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion); l.target.position.set(0, 0, 0); l.position.copy(back).addScaledVector(side, 0.55).add(new THREE.Vector3(0, 0.45, 0));
}

// For pictures and measurements from a script: lake.shot(...)
async function tool() {
  canvas.style.cssText = ""; over.replaceChildren();
  const place = new Place(canvas, Q.get("level") ?? "high"); if (place.level !== "low") await place.refine(true); else await place.across(); const W = ["love", "i", "you", "rain", "true", "glad", "quiet", "poppy", "now", "with", "many", "great", "first", "kind", "summer", "again", "thousand", "small", "bright", "warm"], five = n => Array.from({ length: 5 }, (_, i) => W[(n * 7 + i * 3 + (n >> 2)) % W.length]), sq = n => Array.from({ length: n }, (_, i) => ({ c: i % 6, r: (i / 6) | 0, words: five(i + n) }));
  place.left.sew({ cols: 6, rows: 5, squares: sq(17) }); place.left.fly({ cols: 6, rows: 5, squares: sq(30) }); place.left.table([{}, {}, { answers: [1] }, {}]);
  const make = Q.has("bodies") ? await people() : null, live = Object.assign(new EventTarget(), { guests: new Map(), ceremonies: new Map(), traces: new Map(), now: () => place.now ?? 0 }), guests = new Guests(place, live, make); guests.exact = true; await guests.far.ready;
  window.lake = { place, guests, live, VIEWS, still, ready: true, five,
    async shot({ flowers, hush = 0, floor, year = 40, aloft, cam, view, fov, w = 1280, h = 720, as = {}, seconds = 100, people: who, frame, traces, gate, sky }) {
      const now = EPOCH + year * YEAR; live.guests.clear(); (who ?? []).forEach((p, i) => live.guests.set("g" + (i + 1), { id: "g" + (i + 1), name: "G" + i, wearing: p.wearing ?? five(i * 3 + 1), build: p.build ?? {}, born: now - (p.age ?? 30) * YEAR, place: p.place ?? "landing", path: p.way ? p.way.map(([x, z, s]) => [x, z, now + s * 1000]) : [[p.at[0], p.at[1], now - 1, ...p.at.slice(3)]], facing: p.at[2] ?? 0, act: p.act ? { name: p.act, ...p.more, with: p.with ?? [], since: now - (p.since ?? 9) * 1000, until: now + (p.until ?? 20) * 1000 } : null })); guests.sync(); for (const id of [...guests.all.keys()]) if (!live.guests.has(id)) guests.lose(id);
      for (const id of [...place.left.items.keys()]) place.left.drop(id); for (const x of traces ?? [["t33", 2e5], ["t47", 6e5], ["t59", 3e4]].map(([id, d]) => ({ id, kind: "lantern", x: -28, z: 0, t: now - d })).concat([{ id: "t1", kind: "carving", x: 11.2, z: 50, t: now }, { id: "t2", kind: "flowers", x: 10.8, z: 1.6, t: now }])) place.left.put(x); await place.left.carved.lettered();
      await place.paper(sky ?? []); place.size(w, h, 1); const c = place.camera; place.cranes.userData.told = floor && { ...floor, since: now + (floor.since ?? -90) * 1000 }; place.hush = hush; await place.flowering(null); await place.flowering(flowers ? { from: gateAt(now).from, list: flowers.map(([y, ...words], i) => ({ id: "w" + i, t: gateAt(now).from - (y <= 0 ? -y * 1000 : 99 - y) * 60_000 * (y <= 0 ? 0 : 1), words })) } : null); tellSleeper(place, { guests: live.guests, gate: gate && { lamps: gate, t: now - 2e4, until: now + 2e4 } }, now); place.begin(seconds, now); place.tell(now, 0, as); if (place.lifting) { await place.lifting; place.great?.tell(place.hallNow, now, 0.01); } place.finish.material.uniforms.hold.value = 0; for (const b of guests.all.values()) { b.g.aboard = who[+b.g.id.slice(1) - 1].below ? null : {}; } place.look(aloft ? "hall" : "lake"); guests.tell(now, seconds, 1); while (guests.bodies(c.position)) await guests.making; for (let i = 60; i >= 0 && who; i--) guests.tell(now - i * 1000 / 30, seconds - i / 30, 1 / 30);
      const v = view ? VIEWS.find(x => x.id === view) : null, F = frame ? frameFor([...guests.all.values()].slice(0, frame.of ?? 99).map(b => b.pos), { fov: 40, sun: place.state.sun, facing: guests.all.values().next().value?.heading, ...frame }) : null, from = F ? F.from : new THREE.Vector3(...(v ? v.from : cam.slice(0, 3))), at = F ? F.at : new THREE.Vector3(...(v ? v.at : cam.slice(3))); c.fov = fov ?? v?.fov ?? 42; c.position.copy(from); c.updateProjectionMatrix(); c.position.copy(from); c.lookAt(at); place.near = Math.min(13, from.distanceTo(at) * 0.8); place.draw(true); return place.renderer.info.render;
    } };
}
