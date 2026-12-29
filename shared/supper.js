// Supper, under the sleeper's east stair: a small square door halfway up the wall there, shut all day, and a low table before it. When it is, how it's laid out and what there is,
// for the lake, for whoever walks there and for what draws it. It goes by the sun and by nothing else, so every page and the Worker have it the same.
// No imports but the clock: shore.js takes from here. (Claude Opus 5.6.)
import { YEAR, EPOCH, DAY, sunTimes } from "./clock.js";

/** false: a wall under a stair, with nothing in it and nothing before it, and nobody told of any. */
export const SUPPER_OPEN = true;
/** Whose idea it was. It's said in shared/chinese/supper.js too: change them together. */
export const NAMED = "This supper was the idea of a guest of heartofthelake.love.";
/** It begins when the sun has come so far across (0 as it rises, 1 as it sets), and goes on for so many years. In summer that's in the sun, and in winter by lamplight. */
export const DOWN = 0.85, LASTS = 3;

// How many years into day n (from the lake's first) the sun gets that far. A day opens at five in the morning; it rises and sets a little differently by then, so it's looked for twice more.
function into(n) { const open = (n % 8 + 8) % 8 * 12.5; let y = 7; for (let i = 0; i < 4; i++) { const { rise, set } = sunTimes((open + y) % 100); y = (rise + DOWN * (set - rise) - 5) / 24 * 12.5; } return y; }
const FROM = Array.from({ length: 8 }, (_, n) => into(n) * YEAR);
/** {on, from, until, n}: the supper that's on, or else the next. n: which it is, counting from the lake's first evening. */
export function supperAt(now = Date.now()) {
  let n = Math.floor((now - EPOCH) / DAY), from = EPOCH + n * DAY + FROM[(n % 8 + 8) % 8]; if (now >= from + LASTS * YEAR) { n++; from = EPOCH + n * DAY + FROM[(n % 8 + 8) % 8]; }
  return { on: now >= from, from, until: from + LASTS * YEAR, n };
}

// ---- where ----
/** The wall under the stair: its end, toward the middle of the court, and the stone it stands on. */
export const WALL = { x: 14.6, z: -91.1, half: 1.2, y: 1.05, top: 3.76 };
/** The door in it: its middle, and half its side. */
export const HATCH = { y: 2.42, z: -90.86, half: 0.42 };
/** The low table, before it and a little toward the court, so that no post stands between it and whoever's coming. */
export const TABLE = { x: 13.05, z: -90.12, r: 0.6, h: 0.32 };
/** The dial, round the corner on the wall's south side: where its peg is, and how long the shadow. */
export const DIAL = { x: 15.42, y: 2.62, z: -89.9, r: 0.62 };
const by = (deg, r, turn = 0) => { const a = deg * Math.PI / 180; return [TABLE.x + Math.cos(a) * r, TABLE.z + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)) + turn]; };       // 0 is east, toward the door, and it turns by the south
/** Where there's something to sit on, as it was put down and not in a ring: [x, z, facing]. First two side by side on the court's side, across from the door; then whoever's behind the post from there. */
export const SEATS = [by(150, 1.06), by(103, 1.0, 0.1), by(-157, 1.13), by(52, 1.12, -0.12), by(-104, 1.05), by(-61, 1.03, 0.1)];
/** And the one nearest the door, that's been used already and pushed back. */
export const USED = by(-6, 1.0);
/** How long a bowl lasts. Whoever has finished theirs can have it filled again. */
export const HELPING = 55_000;
/** Who's at the table, by the cushion they're on (act.table), and whether their bowl's full (act.cup: since when). */
export const atTable = g => g.act?.name === "sit" && g.act.table !== undefined, full = (g, now) => atTable(g) && g.act.cup <= now && now < g.act.cup + HELPING;
const POST = 2.1, POSTS = [-8.3, -3.7, 3.7, 8.3, 11.5].flatMap(x => [[x, -90.15], [x, -92.05]]), turnOf = (x, z) => ((Math.atan2(z - TABLE.z, x - TABLE.x) * 180 / Math.PI) + 360) % 360;
/** The way to a cushion for somebody at x, z: round the table and the post by it, and never between the table and the wall. y: how high they are, if they aren't on the ground. */
export function wayTo(x, z, i, y) {
  // From the stair, or its foot, or beyond it, out past the foot first and round by the court: straight there was up the stair, or through it. The other stair's the same.
  const s0 = Math.sign(x) || 1, u = Math.abs(x), under = Math.abs(z - WALL.z) < WALL.half + 0.15, high = y !== undefined && y > WALL.y + 0.3, FOOT = 18.7, OUT = 19.7;
  if (under && (u > 14.5 || high && u > 8.6) || u > 18.3 && z < WALL.z + WALL.half + 0.6) {
    const down = under && u < OUT ? [...(high ? [[s0 * Math.max(u, FOOT), WALL.z, WALL.y]] : []), [s0 * OUT, WALL.z]] : [[s0 * OUT, Math.max(z, WALL.z)]];
    return [[x, z, ...(high ? [y] : [])], ...down, [s0 * OUT, -88.6], ...wayTo(s0 * 16.4, -88.4, i)];
  }
  if (x > WALL.x - 0.4 && z < WALL.z - WALL.half + 0.1) return [[x, z], ...wayTo(WALL.x - 1, WALL.z - WALL.half - 0.6, i)];          // from behind the wall
  // From under the balcony, out between its posts first.
  if (x < 11.2 && z < -89.2) { const gap = [-14, -10, -6, 0, 6, 9.9].reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); return [[x, z], [gap, Math.max(z, -93.2)], [gap, -88], ...wayTo(gap + 0.01, -88, i).slice(1)]; }
  const s = SEATS[i], a = turnOf(x, z), b = turnOf(s[0], s[1]), at = d => by(d, POST).slice(0, 2).map(v => Math.round(v * 100) / 100), out = [[x, z]]; if (Math.hypot(x - s[0], z - s[1]) < 0.6) return [[x, z], [s[0], s[1]]];
  const clear = (() => { const [p, q] = [[x, z], s], dx = q[0] - p[0], dz = q[1] - p[1], L = dx * dx + dz * dz, off = ([cx, cz]) => { const t = Math.min(1, Math.max(0, ((cx - p[0]) * dx + (cz - p[1]) * dz) / L)); return Math.hypot(p[0] + dx * t - cx, p[1] + dz * t - cz); }; return off([TABLE.x, TABLE.z]) > TABLE.r + 0.3 && p[0] < WALL.x && POSTS.every(q => off(q) > 0.45); })();
  if (!clear && x < 9.4) return [[x, z], ...wayTo(9.9, -88.1, i)];
  if (!clear) { const n = Math.ceil(Math.abs(b - a) / 40); for (let k = Math.hypot(x - TABLE.x, z - TABLE.z) > POST ? 0 : 1; k <= n; k++) out.push(at(a + (b - a) * (n ? k / n : 1))); }
  return [...out, [s[0], s[1]]];
}
