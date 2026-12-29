// How many have chosen how everybody's drawn on their own page (web/ui/faces.js), for /keeper: whether people like the ones before better, or the new, which no count of pictures a second says. Told by the page, with nothing of whose it was.
// Beside it how many had the choice in front of them and which they had then: while it's on half, that's by a coin, so the share of each side that chose the other can be held against each other. Each browser is counted
// where it stands now, and once, by its first choice, under what it came from. (Claude Opus 5.6)
const KINDS = ["new", "old"], none = () => ({ new: 0, old: 0 });
export const isFaces = m => ["offered", "chose"].includes(m?.why) && KINDS.includes(m.from) && (m.why === "offered" || KINDS.includes(m.to));

/** m told to c, what's been counted till now; way: what the switch says. */
export function count(c, m, way, now) {
  c ??= { since: now, stand: none(), back: 0, by: {} }; const by = (c.by[m.held === true ? `${way} held` : way] ??= { offered: none(), first: {} });
  if (m.why === "offered") { by.offered[m.from]++; return c; }
  const { had } = m; c.stand[m.to]++; if (KINDS.includes(had) && had !== m.to) { c.stand[had] = Math.max(0, c.stand[had] - 1); c.back++; }
  if (m.couldnt === true) c.once = (c.once ?? 0) + 1; // it was given the ones before, and never had a plain choice in front of it, so it isn't counted with the rest
  else if (!KINDS.includes(had)) { const k = `${m.from}>${m.to}`; by.first[k] = (by.first[k] ?? 0) + 1; }
  return c;
}

const WAY = { half: "on half of computers", desk: "on computers", new: "for everybody", "half held": "on half of computers, on phones and tablets", "desk held": "on computers, on phones and tablets", "new held": "for everybody, on phones and tablets" }; // held: apart, since no coin gave them theirs
export function chosen(c) {
  if (!c) return "Nobody has had the choice in front of them yet.";
  const side = (by, k) => { const o = k === "new" ? "old" : "new", N = { new: "the new", old: "the ones before" }; return `of ${by.offered[k]} who had ${N[k]} and opened the Menu, ${by.first[`${k}>${o}`] ?? 0} chose ${N[o]} and ${by.first[`${k}>${k}`] ?? 0} chose to keep theirs`; };
  return `As they stand now, <b>${c.stand.old} have chosen the ones before and ${c.stand.new} the new</b>${c.back ? ` (minds changed: ${c.back})` : ""}. ${Object.entries(c.by).filter(([w]) => WAY[w]).map(([w, by]) => `While the new were ${WAY[w]}: ${side(by, "new")}; ${side(by, "old")}`).join(". ")}. ${c.once ? `Besides, ${c.once} asked for the new once more on a device that hadn't held them. ` : ""}A browser that keeps nothing is counted each time. Whoever has chosen is in neither half above from then on. So if some left the new because it was slow for them, that half looks a little better than it is: at most ${c.by.half?.first["new>old"] ?? 0} did, since this was first counted.`;
}
