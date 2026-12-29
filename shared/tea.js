// What stands on the slatted tray by the stove in the Far Cup, and what tea has done to it: for the lake (src/tea.js) and for what draws it (web/place/teahouse/pets.js). (Claude Opus 5.6.)
// A tea pet (茶寵) is a small thing of bare clay that's given tea whenever tea's made: it goes dark, steams, dries, and over years of that takes on a shine (包漿).
import { TRAY, HOUSE, aboard, out } from "./teahouse.js";
import { YEAR } from "./clock.js";

// Clay is a man's name too, and 陶 a surname (陶淵明) and part of other words (陶醉): so of the one, not after a word that a name comes after, and of the other only with what's made of it.
const NOT = /\b(?:from|by|to|for|with|and|dear|called|named|mr\.?|uncle|old|says|said) Clay\b|\bClay['’]s\b/g;
/** Whether something in the grotto is clay, by what its bringer wrote of it. Nothing else is asked: any clay thing is a tea pet if somebody pours tea over it. */
export const isClay = words => /\b(?:clay|terra-?cotta|earthenware|unglazed|yi-?xing|zi-?sha|tea[- ]?pets?|argile|terre cuite|arcilla|barro|lehm|aus ton)\b|紫砂|глин|陶(?:土|器|瓷|製|制|泥|俑|偶|塑|壺|壶|罐|杯|碗|盞|盏|片|像|笛|塤|\u57D9|鈴|铃|魚|鱼|蟾|蛙|龜|龟|鳥|鸟|豬|猪|貓|猫|狗|牛|馬|马|兔|虎|鹿|鼠|老鼠|做|燒|烧|的)|[紅红黑彩白灰素粗]陶|黏土|粘土|泥塑|泥人|茶[寵宠]/i.test(String(words ?? "").replace(NOT, ""));
/** What its bringer said it had already: whoever brings something that years of tea have made glossy finds it so. */
const HAD = /\b(?:gloss\w*|shin[ye]\w*|polished|burnished|patina)\b|光亮|油亮|油潤|油润|包[漿浆]/i;

export const DRIES = 5 * YEAR, STEAMS = 1.2 * YEAR;
/** How it is, for anybody to see: {t: when it last had tea (0: never here), s: its shine, 0 to 1}. tea: what's kept, {t, n, …} (src/tea.js); n goes up by one for each hand in a century, and by a little for more from the same. */
export const teaOf = (tea, words) => { const had = HAD.test(String(words ?? "")) ? 0.3 : 0; return { t: tea?.t ?? 0, s: Math.round((had + (1 - had) * (1 - Math.exp(-(tea?.n ?? 0) / 14))) * 100) / 100 }; };
export const wetNow = (tea, now) => !!tea?.t && now - tea.t < DRIES;
export const SHINES = [0.1, 0.3, 0.55, 0.8], stage = s => SHINES.filter(x => s >= x).length;

/** What's said of each stage of it. */
export const SHINE = ["The clay's quite dull, as it came from the kiln.", "There's the beginning of a shine, where the tea runs off it.", "It has a soft shine, as a thing has that's often in somebody's hand.", "It shines all over, softly.", "It's as glossy as a chestnut just out of its husk."];

export const LIVE = 2, SIZE = 0.62;                                              // so many can live there; and one place is always for whatever's been brought in somebody's hand
const AT = [0, 0.18, -0.18];
export const spotOn = i => { const [x, z] = out(TRAY.x + AT[i], TRAY.z); return [x, HOUSE.y + TRAY.y, z]; };
/** What's on it now: [{id, look, tea, bearer, place}]. Those that live there; and whatever clay somebody in the house has with them from the grotto, which they needn't put down: it's there while they are, and with them again when they go.
 *  stove: what lives there, as the lake tells it; where: a guest's spot on the ground, [x, z], or null if they're in the air. */
export function onTray(stove, guests, now, where) {
  const lives = (stove ?? []).filter(x => !(x.out && x.out.until > now)).slice(0, LIVE).map((x, i) => ({ id: x.id, look: x.look, tea: x.tea, bearer: null, place: i + 1 })), free = [0, 1, 2].filter(i => !lives.some(x => x.place === i));
  const came = []; for (const g of guests) { const c = g.carries; if (!c?.tea || !(c.until > now) || g.place !== "teahouse") continue; const p = where(g); if (p && aboard(p[0], p[1])) came.push({ id: c.id, look: c.look, tea: c.tea, bearer: g.id }); }
  return lives.concat(came.sort((p, q) => (p.id < q.id ? -1 : 1)).slice(0, free.length).map((x, i) => ({ ...x, place: free[i] })));
}

/** A cookie from the plate, in their hands so long (act.bite: since when). */
export const BITES = 16_000;
/** On the low table: the plate of walnut cookies (桃酥); and on the shelf, the tin of jasmine tea. */
export const PLATE = { x: 1.07, z: -0.035 }, TIN = { x: -2.52, y: 1.635, z: -0.93 };
