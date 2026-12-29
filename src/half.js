// The new people on half of computers, by a coin each browser tosses once and keeps, and the ones before on the other half (shared/people.js, "half"): how each half fares at the same hours, side by side on
// /keeper. An hour with one kind beside an hour with the other says little, since who comes changes by the hour. A page is counted by its coin and not by whom it came to draw, so that those who had to be
// given today's people after all still speak against the new. Each browser counts once a day, or one that's opened over and over would look like many and the "give or take" be too small. Pages with no graphics card at all, and those with no picture
// yet, are told apart: they're slow whoever's drawn. A computer that can't keep up is drawn more plainly, or held at thirty, rather than let go slow (web/world/pace.js), so how many are is said too: the pictures a second alone would hide what the new ones cost. (Claude Opus 5.6)
const MOST = 600, n = (v, most) => Math.min(most, Math.max(0, Math.round((+v || 0) * 10) / 10));

/** Puts what a page says of itself (Lake.ended, Lake.plainly) into w.halves. False if it's in neither half. */
export function halve(w, m) {
  if (!["new", "old"].includes(m.half) || !["stayed", "still", "died", "lost", "late"].includes(m.why)) return false;
  if (m.had === true || m.nth > 1) return false; // counted today already (web/world/footing.js)
  const of = ((w.halves ??= {})[m.half + (m.soft === true ? " soft" : "")] ??= { stayed: [], still: [], died: 0, lost: 0, late: 0, other: 0, bare: 0 });
  if (m.why !== "stayed" && m.why !== "still") of[m.why]++;
  else if (m.drawn !== true) { if (m.why === "stayed") of.bare++; }
  else { of[m.why] = [...of[m.why], [n(m.fps, 999), n(m.busy, 999), n(m.bodies, 99), +(m.plain === true), +(m.even === true)]].slice(-MOST); if (m.why === "stayed" && (m.fresh === true) !== (m.half === "new")) of.other++; }
  return true;
}

const middle = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; }, share = (xs, f) => xs.filter(f).length / Math.max(1, xs.length);
const poor = ([fps]) => fps < 15, good = ([fps]) => fps >= 28; // held at an even thirty (web/world/pace.js), a page says anything from 29.6 to 30.3
// Whole bodies come in two heaps: 26 and more on a page with time to spare, 5 to 12 on one that's held back. A page or two would send the middle page from one heap to the other, so the share that has most of them is said instead. With few people about, no page of either half has.
const most = ([, , whole]) => whole >= 20;
/** How much more of the one there is than of the other, in points of a hundred, and give or take what (19 times in 20). */
export function apart(a, b, f) { const p = share(a, f), q = share(b, f), r = (p * a.length + q * b.length) / Math.max(1, a.length + b.length); return { by: Math.round(100 * (p - q)), or: Math.round(196 * Math.sqrt(r * (1 - r) * (1 / Math.max(1, a.length) + 1 / Math.max(1, b.length)))) }; }

/** How many pages a side it takes for a real difference of ten points to show past the give or take four times in five. Two of each are counted in, or a share of none or all would seem to need no pages. */
export function enough(a, b, f) { const r = (a.filter(f).length + b.filter(f).length + 2) / (a.length + b.length + 4); return Math.ceil(2 * r * (1 - r) * ((1.96 + 0.84) / 0.1) ** 2 / 10) * 10; }

/** Both halves, for /keeper. */
export function sides({ halves: h } = {}) {
  if (!h) return ""; const pc = x => `${Math.round(100 * x)}%`, none = { stayed: [], still: [], died: 0, lost: 0, late: 0, other: 0, bare: 0 }, A = h.new ?? none, B = h.old ?? none;
  const run = xs => `${xs.length}${xs.length ? `: ${pc(share(xs, poor))} under fifteen pictures a second, ${pc(share(xs, good))} at thirty or more, the middle one at ${Math.round(middle(xs.map(x => x[0])))}; ${pc(share(xs, x => x[3]))} drawn more plainly and ${pc(share(xs, x => x[4]))} held at thirty, to keep up; ${Math.round(middle(xs.map(x => x[1])))} ms of the page's own work to a picture; ${pc(share(xs, most))} with twenty people or more drawn whole` : ""}`;
  const one = (says, c) => `<b>${says}</b>: still looking after half a minute ${run(c.stayed)}. After two minutes ${run(c.still)}. ${c.died} shut, ${c.lost} lost${c.late ? `, ${c.late} with nobody whole in time` : ""}${c.bare ? `, ${c.bare} with no picture yet after half a minute` : ""}${c.other ? `, and ${c.other} had the other people after all` : ""}`;
  const tells = (when, a, b, f, what) => { if (a.length < 10 || b.length < 10) return `${when}, too few to say`; const { by, or } = apart(a, b, f); return `${when}, ${by < 0 ? `${-by} points fewer` : `${by} points more`} of the new ${what}, give or take ${or}${Math.abs(by) <= or ? ": it can't be told from chance" : ""}`; };
  const both = (f, what) => `${tells("after half a minute", A.stayed, B.stayed, f, what)}; ${tells("after two", A.still, B.still, f, what)}`;
  const soft = ["new", "old"].map(k => h[k + " soft"]?.stayed.length ?? 0);
  return ` <b>Half of computers each, by a coin.</b> ${one("The new", A)}. ${one("As before", B)}. <b>So</b> ${both(poor, "under fifteen")}. Of whole people, ${both(most, "with twenty or more")}; <b>it takes some ${enough(A.stayed, B.stayed, most)} pages a side to tell ten points there from chance</b>, and there are ${A.stayed.length} and ${B.stayed.length}.${soft.some(Boolean) ? ` Not counted there: ${soft[0]} with the new and ${soft[1]} as before that have no graphics card.` : ""}`;
}
