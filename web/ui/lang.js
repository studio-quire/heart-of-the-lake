// Which language the page is read in: what was last chosen here, or what the browser asks for. English needs nothing but
// this; another language is a folder of its own (shared/chinese/), fetched only then, that said.js puts in place of the page's own
// English. A new one: its folder, a line in FROM and NAMES here, its font in web/fonts/, and its beginning in `wanted`.
import { el, tongue } from "./dom.js";

// In templates so that build.mjs doesn't tell every page to fetch them ahead.
const FROM = { zh: () => import(`/shared/chinese/index.js`) };
const KEY = "lake.lang", NAMES = { en: "English", "zh-Hant": "繁體", "zh-Hans": "简体" };
const HANT = /hant|-(tw|hk|mo)\b/i, HANS = /hans|-(cn|sg|my)\b/i;
/** What was last chosen here by hand, or null. */
export const chosen = () => { try { const l = localStorage.getItem(KEY); return NAMES[l] ? l : null; } catch { return null; } };
// Which Chinese: by any region named among the browser's languages, else by the clock's.
export function script() {
  for (const l of navigator.languages ?? []) if (/^zh/i.test(l)) { if (HANT.test(l)) return "zh-Hant"; if (HANS.test(l)) return "zh-Hans"; }
  return /Hong_Kong|Taipei|Macau/.test(Intl.DateTimeFormat().resolvedOptions().timeZone ?? "") ? "zh-Hant" : "zh-Hans";
}
// The first of the browser's languages that we have.
const wanted = () => { const l = (navigator.languages ?? [navigator.language]).find(l => /^(zh|en)\b/i.test(l)); return l && /^zh/i.test(l) ? script() : "en"; };

export class Lang {
  constructor(ui) {
    this.ui = ui; this.now = "en"; this.pages = {}; this.page = null; this.switch = el("button", { type: "button", class: "btn tongue", translate: "no", onclick: () => this.use(this.now === "en" ? script() : "en", true) });
    this.show(); const l = chosen() ?? wanted(); this.coming = l === "en" ? null : this.use(l);
  }
  // Before stepping in, the other language is beside the sound button; after, all three are at the foot of the menu.
  show() { const to = this.now === "en" ? "中文" : "English"; this.switch.textContent = to; this.switch.lang = this.now === "en" ? "zh-Hant" : "en"; }
  row() { return el("div", { class: "row tongues", role: "group", "aria-label": "Language", translate: "no" }, Object.entries(NAMES).map(([l, name]) => el("button", { type: "button", class: "btn", lang: l, "aria-pressed": String(l === this.now), onclick: () => this.use(l, true) }, name))); }
  async use(l, chosen) {
    if (chosen) try { localStorage.setItem(KEY, l); } catch { /* private window */ }
    if (l === this.now) return; const was = this.now; this.now = l;
    const of = l.split("-")[0]; if (FROM[of]) try { if (!this.pages[of]) { const [{ default: language }, { Page }] = await Promise.all([FROM[of](), import(`/ui/said.js`)]); this.pages[of] ??= new Page(this.ui, language); } } catch (e) { console.warn("language:", e.message); this.now = was; return; }
    if (this.now !== l) return;                                                       // chosen again while it was coming
    const next = this.pages[of] ?? null; if (this.page && this.page !== next) this.page.set(null); this.page = next ?? this.page;
    document.documentElement.lang = l; next?.set(l); if (!next) this.page = null; this.show(); tongue.changed?.(l); this.ui.tongues?.again(); this.ui.again("menu");
  }
}
