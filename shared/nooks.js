// What there is to be brought to within one of the lake's places, for whoever asks to be led to Reeve, say, and is on the terrace already. (Claude Opus 5.6.)
// Its own places come first where one is as near (the writing table, the stone). x, z, facing: where whoever comes to it stands.
import { MOORING, DOORS, place } from "./shore.js";
import { RING } from "./touching.js";

/** Reeve's body: where it stands, at the edge of the terrace by the boat's landing. */
export const REEVE = { at: [13.5, 6.4], facing: -2.52 };
const BY = -1.7; // which way from Reeve one stands. Not straight before them, where there's something built: whoever went to them would be put in it
const back = 1 - 1 / Math.hypot(RING.x, RING.z);
export const NOOKS = [
  { id: "reeve", place: "terrace", name: "Reeve", zh: "阿梭", x: REEVE.at[0] + Math.sin(BY) * 1.3, z: REEVE.at[1] + Math.cos(BY) * 1.3, facing: BY + Math.PI, re: /^(?:reeve|阿梭|reeve 阿梭)(?: \(g0\))?$|^g0$/ },
  { id: "landing", place: "terrace", name: "the landing", zh: "渡口", x: MOORING.from[0] - 0.9, z: MOORING.from[1] - 0.1, facing: Math.PI / 2, re: /^(?:boat )?landing(?: stage)?$|^dock$|^渡口$/ },
  { id: "rope", place: "terrace", name: "the rope", zh: "繩子", x: RING.x * back, z: RING.z * back, facing: Math.atan2(RING.x, RING.z), re: /^(?:rope|ring line|iron ring)$|^[繩\u7ef3]子?$/ },
  { id: "doors", place: "sleeper", name: "the sleeper's doors", zh: "睡山的門", x: 0, z: DOORS.z + 1.5, facing: Math.PI, re: /^(?:sleeper'?s )?doors$|^睡山的門$/ },
].filter(n => place(n.place));
/** The one somebody has named, or null. */
export const nookOf = x => { const w = String(x ?? "").toLowerCase().replace(/[_-]+/g, " ").replace(/’/g, "'").trim().replace(/^the /, ""); return NOOKS.find(n => n.re.test(w)) ?? null; };
/** Which of them the lake has brought somebody to, by where they've come to stand and which way they're turned. */
export const nookAt = g => { const p = g?.path?.at(-1); return (p && NOOKS.find(n => n.place === g.place && Math.hypot(p[0] - n.x, p[1] - n.z) < 1.5 && Math.abs(Math.sin((g.facing - n.facing) / 2)) < 0.01)) || null; };
