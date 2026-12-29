// When somebody's steps are to be seen. A step says where they were, and when by their own page's idea of the lake's time. Others' pages show them a moment after
// that, along what they've been told, and when nothing more has come they take them to be going on as they were for a while (trod, web/world/guests.js).
// `off` is what the lake adds to the times of their steps before it tells anybody, and there are two reasons to:
//  - Their page has the time wrong. It's slow till it has heard from the lake, as it's opened or its line's begun again, and fast for good if the device's clock is put on.
//  - Their line stood still, and then all of it came at once. The times are right, but by them others would see them leap to where they are. So they're seen to come after:
//    from about where others had them, by the way they really went, half as quickly again, till they've caught up.
// What tells the one from the other: a line can hold a step back, but never bring it early. (Claude Opus 5.6.)
const SEEN = 150;                    // ms before now that others are being shown when they hear it: BEHIND (guests.js) less the while the lake gathers what it tells (settle, lake.js)
const SURE = 600, ON = 900, EASED = 0.35, BACK = 1200, NEXT = 340; // how others' pages carry them on, as in guests.js; NEXT: how far on a step tells of (send, steering.js)
const QUICKER = 1.5;                 // times as quick as they went, while they catch up
const STEADY = 300;                  // ms: how much later than others are shown them the steps of a line that's always slow may come, and still be seen evenly
const MOST = 2500;                   // ms: the furthest behind they're still followed from. Further, and they're simply where they are
const TURNED = 750;                  // ms at a run that come to less than those 3 m
const PUT = 600;                     // ms: a clock that has gained this on ours between two steps has been put on

/** How much of their way others have seen, d ms after the last step they heard of. */
const carried = d => { const far = SURE + (ON - SURE) * EASED; return d < SURE ? d : d < ON ? SURE + (d - SURE) * EASED : Math.max(NEXT, far - (d - ON) / BACK * (far - NEXT)); };

/** And from how far on they're followed then: from there, unless they may have turned meanwhile, right after that step, and be so far from it by now that a body would be put there at once (3 m: travel, web/people/moves/mover.js). */
const from = d => Math.max(0, Math.min(carried(d), TURNED - carried(d)));

/** was: what this gave for the last of their steps that was told, if any. path: as their page sent it. off: ms to add to its times. afresh: they're to be seen there at once, not by the way there. */
export function dated(was, path, now) {
  const t = path[0][2], late = now - t, still = path.length !== 2, seen = now - SEEN, o = { t, now, still, ends: path.at(-1)[2], fast: Math.min(0, late) };
  if (!was) return { ...o, off: Math.max(o.fast, seen - t) };
  const gained = t - was.t - (now - was.now), put = gained > PUT || t < was.t ? gained : 0, off = was.off - put, last = was.t + put;
  if (!put) o.fast = Math.min(o.fast, was.fast + (now - was.now) / 20);
  if (was.still && was.ends + was.off <= seen) return { ...o, off: Math.max(o.fast, seen - t) };       // they've stood since, and others have seen them stop
  const alone = was.still ? 0 : seen - last - off, evenly = now - was.now > 100;                       // how long others have had nothing to go by; not one of many at once
  o.off = Math.max(o.fast, off - (t - last) * (1 - 1 / QUICKER), evenly ? Math.min(off, late - STEADY) : -Infinity, alone > SURE ? Math.min(late, seen - last - from(alone)) : -Infinity);
  return t + o.off > now + MOST ? { ...o, off: o.fast, afresh: true } : o;
}
/** What others are told of a step. path: it, with its times put right; way: where they've been, each step's first spot, the last three seconds of it; waits: whether one of theirs is still waiting to be told.
 *  Whoever's behind, or whose steps came all at once, is told of with the way there, since pages keep only the first spot of each thing they hear, and only the last of what comes together.
 *  Six spots at most, those that say most of how they went: more, on their own page, is an arrival at the sleeper's (camera.js). */
export function wayTo(way, path, now, waits) {
  if (!waits && path[0][2] <= now) return path; const all = [...way.slice(Math.max(0, way.findLastIndex(q => q[2] <= now - SEEN))), ...path];
  const off = i => { const [a, b, c] = [all[i - 1], all[i], all[i + 1]], k = (b[2] - a[2]) / (c[2] - a[2] || 1); return Math.hypot(a[0] + (c[0] - a[0]) * k - b[0], a[1] + (c[1] - a[1]) * k - b[1]); };
  if (all.length === 2 && path.length === 1) { const [a, b] = all; all.splice(1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, ...(a.length > 3 && b.length > 3 ? [(a[3] + b[3]) / 2] : [])]); } // two is where they are and where they'd go on to
  while (all.length > 6) { let least = 1; for (let i = 2; i < all.length - 1; i++) if (off(i) < off(least)) least = i; all.splice(least, 1); }
  return all;
}
