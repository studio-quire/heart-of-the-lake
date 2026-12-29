// The song stage on the west shore, in numbers, for whatever draws it, stands on it, looks for it or walks to it. No three here. (Claude Opus 5.6.)
// A pale round floor under an open dome of six ribs. Between each two ribs hangs a cloth if there's one: a guest's four beats, woven. A song's five guests make six cloths
// (the first makes two), and they hang in the order they were made, so that whoever made a line, their own half and the one they kept, stands at the rib between the two.
import { DOME, SONGS } from "./shore.js";

export const TAU = Math.PI * 2, RIBS = 6, STEP = TAU / RIBS;
export const STAGE = { x: DOME.x, z: DOME.z, y: SONGS.floor, r: 4.5, step: 1.32, wide: 5.76, ground: DOME.y, door: { half: 0.23, out: 6.34, y: 1.11 }, foot: 5.18, top: 6.7, eye: 0.62, out: SONGS.out };       // y: its floor; step: the ring round it, as wide as `wide` and high enough to sit on; door: one lower step at the way in, `half` radians either way; foot: how far out the ribs stand; top: how high the dome is over the floor; out: the way in
/** Whether a guests' song is all that's to be heard of music round about: it's sounding, or will in a moment or did just now, so that a tune doesn't come up between two of them. song: {from, until} or null; e: whose ears, or a dancer. */
export const sungHere = (song, now, e) => !!song && now > song.from - 1500 && now < song.until + 4000 && Math.hypot(e.x - STAGE.x, e.z - STAGE.z) < 24;
/** A point of the dome: which way round, and how far up, 0 to 1. [how far from the middle, how high over the floor] */
export const dome = k => { const a = k * Math.PI / 2; return [STAGE.eye + (STAGE.foot - STAGE.eye) * Math.max(0, Math.cos(a)) ** 0.72, STAGE.step - STAGE.y + (STAGE.top - STAGE.step + STAGE.y) * Math.sin(a) ** 0.98]; };
export const at = (a, r) => [STAGE.x + Math.cos(a) * r, STAGE.z + Math.sin(a) * r];
/** Where rib i stands; the way in is midway between the last and the first. */
export const rib = i => STAGE.out + (i + 0.5) * STEP;
/** The cloth i hangs from rib i-1 + `first` on, so that a song begins across from whoever comes in. */
export const FIRST = 2, hang = i => rib(i + FIRST);
// The instruments, along the side toward the lake: which, and how far round from straight across.
export const STANDS = [["pipa", -1.26], ["qin", -0.84], ["xiao", -0.42], ["sheng", 0], ["dizi", 0.42], ["zheng", 0.84], ["erhu", 1.26]].map(([inst, a]) => ({ inst, a: STAGE.out + Math.PI + a, r: 3.72 }));

// ---- feet ----
const BODY = 0.2, turned = (x, z) => { const a = Math.atan2(z - STAGE.z, x - STAGE.x) - STAGE.out; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); }, away = (x, z) => Math.hypot(x - STAGE.x, z - STAGE.z);
/** The height of its floor, or of the ring round that, or null. */
export const floor = (x, z) => { const q = away(x, z); return q < STAGE.r + 0.02 ? STAGE.y : q < STAGE.wide ? STAGE.step : q < STAGE.door.out && turned(x, z) < STAGE.door.half + 0.02 ? STAGE.door.y : null; };
const feet = Array.from({ length: RIBS }, (_, i) => at(rib(i), STAGE.foot)), stands = STANDS.map(s => at(s.a, s.r));
/** Not through a rib, nor an instrument on its stand. */
export function canStand(x, z) { const q = away(x, z); return q > 7 || q < 3 || !feet.some(([a, b]) => Math.hypot(x - a, z - b) < 0.36 + BODY) && !stands.some(([a, b]) => Math.hypot(x - a, z - b) < 0.22 + BODY); }

// ---- the silk ----
// In a song that's gone past its fifth guest the first one's two cloths stay, since that line comes back, and the other four are the latest: the sixth guest's hangs where the second's did, on the other side of the first's from the fifth's, which is the way it's heard.
const FOUR = 4, wrap = c => (c < 2 ? c : 2 + (c - 2) % FOUR);
/** Whose four beats each of the six cloths has, out of a song's lines as they're kept: [{line, half} | null]. One whose maker has taken it back is whoever's kept it. */
export const cloths = lines => Array.from({ length: RIBS }, (_, j) => { const half = j % 2, made = j < 2 ? j - 1 : j - 1 + FOUR * Math.max(0, Math.floor((lines.length - j) / FOUR)) /* the last whose own four beats hang there */; for (const k of j ? [made, made + 1] : [0]) if (lines[k] && !lines[k].gone) return { line: k, half }; return null; });
/** Which cloth somebody's line has in each half: the one they kept, and the one they made. */
export const clothOf = (line, half) => wrap(!line ? half : line + ((line + half) % 2));
/** The notes of one half of a line, counted from where the half begins. */
export const halfOf = (notes, half) => notes.filter(x => x[0] >= half * 48 && x[0] < half * 48 + 48).map(([a, d, p, m]) => [a - half * 48, Math.min(d, 48 + half * 48 - a), p, ...(m ? [m] : [])]);
