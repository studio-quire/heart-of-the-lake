// What's tried on half of all browsers at the same hours, by a coin each browser tosses once and keeps (web/world/far.js), to see which way is the easier to use: what each half met with, counted beside the
// other (Lake.far). How long anybody stays isn't counted: keeping people isn't what this place is for, and somebody who looks for a minute and goes away glad has had a whole visit.
// One that's settled goes from here, from COINS there, and from wherever the page asks for it. (Claude Opus 5.6)
export const COINS = {
  met: { is: ["whom you'll be, as one card", "as a form"], counts: { choosing: "pressed Step in", entered: "were ready to go", shut: "shut it", ashore: "came ashore", altered: "changed how they look or what they're called soon after" } },
  calm: { is: ["less over the first moments ashore", "as it was"], counts: { ashore: "came ashore", walked: "took a step", spoke: "said something", missed: "pressed something that came to nothing", "missed thrice": "did three times" } },
};
/** Told by the page beside those far.js had: what whoever comes ashore meets with; and "gone", as the page is put away or left, which one that dies never says. */
export const MET_WITH = ["entered", "shut", "altered", "spoke", "missed", "missed thrice", "gone"];
/** Those with a time to them, and the seconds they're told under: from the card's opening till they pressed Step in on it; from coming ashore to a first step, and to a first word. */
export const TIMES = [5, 15, 30, 60], TIMED = ["entered", "walked", "spoke"];
/** The keys a step is counted under besides its own. */
export function also(m) {
  const s = Math.max(0, +m.seconds || 0), keys = TIMED.includes(m.step) && m.seconds !== undefined ? [m.step, `${m.step} ${TIMES.find(t => s < t) ?? "more"}`] : [m.step];
  return [...keys.slice(1), ...(Array.isArray(m.coins) ? Object.entries(COINS).filter(([, c]) => m.step in c.counts).flatMap(([c]) => keys.map(k => `${k} ${m.coins.includes(c) ? "with" : "without"} ${c}`)) : [])];
}

const N = (o, k) => o[k] ?? 0;
/** A day's counts, of whoever was new here, by half, a line to each. */
export function halves(day) {
  const sums = {}; for (const [k, o] of Object.entries(day)) if (!k.includes("-again")) { const of = (sums[k.startsWith("other") ? "computers" : "phones"] ??= {}); for (const [s, n] of Object.entries(o)) of[s] = (of[s] ?? 0) + n; }
  const line = (c, who, o, i) => {
    const half = `${i ? "without" : "with"} ${c}`, { is, counts } = COINS[c]; if (!Object.keys(counts).some(s => N(o, `${s} ${half}`))) return null;
    return `${who}, ${is[i]}: ${Object.entries(counts).map(([s, says]) => `${N(o, `${s} ${half}`)} ${says}${TIMED.includes(s) ? ` (${[...TIMES, "more"].map(t => `${t === "more" ? "longer" : `under ${t} s`} ${N(o, `${s} ${t} ${half}`)}`).join(", ")})` : ""}`).join(", ")}`;
  };
  return Object.keys(COINS).flatMap(c => Object.entries(sums).flatMap(([who, o]) => [0, 1].map(i => line(c, who, o, i)))).filter(Boolean);
}
