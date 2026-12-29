// The lake's time, and everything about the sky that follows from it. Nothing here keeps state: the Worker,
// the page and a photograph of a past year all get the same answer from the same moment.
//
// A minute is a year. A hundred years is a century: 25 each of spring, summer, autumn, winter.
// The sun goes round once in 12.5 years, so each season has two days and two nights and opens at dawn.

export const YEAR = 60_000;
export const CENTURY = 100 * YEAR;
export const DAY = 12.5 * YEAR;
// 2026-12-24 00:00 UTC, the day the lake was made. Century 1 began then.
export const EPOCH = Date.UTC(2026, 11, 24);

export const SEASONS = ["spring", "summer", "autumn", "winter"];

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

// A repeatable number in 0..1 for any integer and stream.
export function chance(n, stream = 0) {
  let h = (Math.imul(n | 0, 374761393) + Math.imul(stream | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

// Smooth noise over years: one new value every `step` years.
function drift(y, step, stream) {
  const i = Math.floor(y / step);
  return lerp(chance(i, stream), chance(i + 1, stream), smooth(y / step - i));
}

// clock(now): where the lake is in time.
//   year         whole years since the lake was made; y is the same with its fraction
//   century      1, 2, 3...          of  the year within the century, 0..99
//   season, seasonAt (0..1 through it), next (ms until the century turns)
//   hour         0..24, the sun's
export function clock(now = Date.now()) {
  const y = (now - EPOCH) / YEAR;
  const inC = mod(y, 100);
  const s = Math.floor(inC / 25);
  return {
    now, y, year: Math.floor(y), century: Math.floor(y / 100) + 1, of: Math.floor(inC),
    season: SEASONS[s], seasonAt: (inC - s * 25) / 25,
    next: Math.round((100 - inC) * YEAR),
    hour: mod((mod(inC, 12.5) / 12.5) * 24 + 5, 24),
  };
}

// When year `of` of the current century comes round (the next century's, if it has passed).
export function whenYear(of, now = Date.now()) {
  const c = clock(now);
  const start = now - mod(c.y, 100) * YEAR;
  const at = start + of * YEAR;
  return at + YEAR <= now ? at + CENTURY : at;
}

// Northern light: long summer days, short winter ones. Sunrise and sunset by how far through the century we are.
export function sunTimes(inC) {
  const summer = 0.5 + 0.5 * Math.cos(((inC - 37.5) / 100) * 2 * Math.PI); // 1 at midsummer, 0 at midwinter
  return { rise: lerp(9, 3.2, summer), set: lerp(15.6, 22.2, summer), summer };
}

// sky(now): the light.
//   sun     height of the sun, -1..1 (0 at the horizon); azimuth in radians, 0 east, turning through south
//   night   0 by day to 1 in full dark;  light: a word for it
export function sky(now = Date.now()) {
  const c = clock(now), inC = mod(c.y, 100), { rise, set, summer } = sunTimes(inC);
  const h = c.hour, up = h >= rise && h <= set, dayLen = set - rise;
  const t = up ? (h - rise) / dayLen : mod(h - set, 24) / (24 - dayLen);
  const sun = up ? Math.sin(t * Math.PI) * lerp(0.35, 0.85, summer) : -Math.sin(t * Math.PI) * lerp(0.8, 0.3, summer);
  const azimuth = up ? t * Math.PI : Math.PI + t * Math.PI;
  const night = smooth(clamp(-sun / 0.22));
  const near = 1.3; // hours either side of the horizon that count as dawn and dusk
  const light =
    Math.abs(h - rise) < near ? "dawn" :
    Math.abs(h - set) < near ? "dusk" :
    !up ? "night" :
    h < 11 ? "morning" : h < 14 ? "midday" : h > set - 3.5 ? "evening" : "afternoon";
  return { hour: h, sun, azimuth, night, light, moon: mod(c.y / 37, 1) };
}

// weather(now): cloud, rain, snow, mist, 0..1; wind {speed m/s, toward (radians, 0 is +x, turning toward +z)};
// `aloft` is true while the wind is one that people can fly on; `word` names what you'd say of it.
export function weather(now = Date.now()) {
  const c = clock(now), y = c.y, inC = mod(y, 100), s = sky(now);
  const winter = smooth(clamp(1 - Math.abs(inC - 87.5) / 16) );
  const cloud = clamp((drift(y, 5, 11) - 0.3) * 1.7);
  const wet = smooth(clamp((drift(y, 4, 12) * 0.7 + cloud * 0.6 - 0.72) * 4));
  const gust = drift(y, 3.5, 13) * 0.75 + drift(y, 1, 14) * 0.25;
  const speed = 0.5 + gust * gust * 12;
  const mist = clamp((0.9 - Math.abs(s.sun) * 1.8) * (1.15 - gust * 1.5) * 1.7 * (0.3 + drift(y, 6, 15))) * (1 - wet);
  const snow = wet * winter, rain = wet * (1 - winter);
  const aloft = speed > 6.7 && wet < 0.15;
  const word =
    snow > 0.35 ? "snow" : rain > 0.6 ? "rain" : rain > 0.2 ? "a fine rain" :
    aloft ? "a flying wind" : mist > 0.45 ? "mist" :
    speed > 5 ? "wind" : cloud > 0.7 ? "low cloud" : cloud > 0.3 ? "broken cloud" : "clear";
  return { cloud, rain, snow, mist, wind: { speed, toward: drift(y, 9, 16) * Math.PI * 2 }, aloft, word };
}

// heavens(now): what sort of sky today's is. No two days have the same one: it changes over in the middle of the night.
//   blue     how deep the blue is overhead, 0..1        haze   0 so clear that you could count the pines, 1 a gold haze
//   rose     the horizon's colour, 0 gold to 1 rose      level  the clouds: 0 heaped up, 1 lying in long level bands
//   high     how much thin cloud there is far up, 0..1   ripple whether it's combed out (0) or lies in ripples (1)
//   washed   rain has just gone over and the air is clean, 0..1;   bow: a rainbow, 0..1, always opposite the sun
//   ahead, behind   cloud and rain where the wind is coming from, and where it has gone: the weather to come and just past
const LOOK = 1.3;
export function heavens(now = Date.now()) {
  const y = clock(now).y, inC = mod(y, 100), s = sky(now), w = weather(now), d = (y + 2.604) / 12.5, i = Math.floor(d), f = d - i;
  const day = n => (f < 0.08 ? lerp(chance(i - 1, n), chance(i, n), 0.5 + 0.5 * smooth(f / 0.08)) : f > 0.92 ? lerp(chance(i, n), chance(i + 1, n), 0.5 * smooth((f - 0.92) / 0.08)) : chance(i, n));
  // Each season leans its own way: spring soft, summer deep and heaped, autumn high and sharp, winter pale and level.
  const near = m => smooth(clamp(1 - Math.min(mod(inC - m, 100), mod(m - inC, 100)) / 25)), of = (a, b, c, e) => a * near(12.5) + b * near(37.5) + c * near(62.5) + e * near(87.5);
  const last = weather(now - 0.6 * YEAR), ago = weather(now - 1.4 * YEAR), ahead = weather(now + LOOK * YEAR), behind = weather(now - LOOK * YEAR), wet = w.rain + w.snow, washed = Math.max(0, last.rain + last.snow - wet);
  const lean = (n, to, by) => clamp(lerp(day(n) * 1.24 - 0.12, to, by));
  return {
    blue: lean(31, of(0.45, 0.85, 0.9, 0.4), 0.42), haze: lean(32, of(0.6, 0.45, 0.2, 0.45), 0.4) * (1 - 0.8 * washed) * (1 - 0.5 * clamp(w.wind.speed / 9)), rose: lean(33, of(0.7, 0.3, 0.25, 0.75), 0.35),
    level: lean(34, of(0.55, 0.1, 0.45, 0.8), 0.35), high: lean(35, of(0.4, 0.3, 0.75, 0.45), 0.3), ripple: smooth(day(36)), washed,
    bow: smooth(clamp((Math.max(last.rain, ago.rain) - 0.2) * 2)) * smooth(clamp(1 - wet * 1.6)) * smooth(clamp((s.sun - 0.03) * 12)) * smooth(clamp((0.66 - s.sun) * 9)),
    ahead: { cloud: ahead.cloud, wet: ahead.rain + ahead.snow, snow: ahead.snow > ahead.rain }, behind: { cloud: behind.cloud, wet: behind.rain + behind.snow },
  };
}

// The next stretch of flying wind that lasts at least `least` years: {from, until} in ms (from may be now).
export function nextFlyingWind(now = Date.now(), least = 1) {
  const step = YEAR / 6;
  let from = null;
  for (let t = now; t < now + 2 * CENTURY; t += step) {
    if (weather(t).aloft) from ??= t;
    else if (from !== null) {
      if (t - from >= least * YEAR) return { from, until: t };
      from = null;
    }
  }
  return null;
}
