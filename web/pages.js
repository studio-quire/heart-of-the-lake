// The Worker's own pages (a kept page, the book, the stone, somebody's, what this is) in the reader's language: the same
// choice, words and way of doing it as the lake's page (ui/lang.js). They're written in English and read whole without this.
import { Lang } from "/ui/lang.js";
import { el, apart } from "/ui/dom.js";
import { Translated } from "/ui/translated.js";

const main = document.querySelector("main"), foot = document.querySelector(".foot nav");
// The lake's lines on a kept page have people's names in the middle of its own words: set apart first, by the names on the page.
const names = [...document.querySelectorAll("main bdi:not(.name2)")].map(b => { const n = b.nextElementSibling; return n?.className === "name2" ? `${b.textContent} ${n.textContent}` : b.textContent; }).filter(Boolean).sort((a, b) => b.length - a.length);
if (names.length) for (const p of document.querySelectorAll("p.lake")) for (const t of [...p.childNodes]) if (t.nodeType === 3) t.replaceWith(...apart(t.data, names));
new Translated(document.body, () => names);
const lang = new Lang({ root: document.body, live: { ceremonies: new Map() }, again() {} });
if (main && foot) { lang.switch.className = "tongue"; foot.append(lang.switch); }
await lang.coming;
