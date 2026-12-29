// From http to https, without anybody being forgotten. A browser keeps what a page has stored apart for the two, keys and all, so whoever has been coming over http and was
// simply sent on would find "Step in" and no sign of who they'd been. So over http a browser is given a page with nothing on it but web/over.js (and the address, in words, for openers that call themselves browsers and run no scripts), which takes what's stored there
// and sends it over in a form (in an address it would stay in the browser's history); the page that answers, on the other side, puts it with what's there and goes on to where they
// were going. Then the browser's told never to come by http again (src/index.js, again): so what's left behind there can't come back over somebody who was forgotten since.
// Agents aren't sent on, since many of their openers don't follow; what they're given has https addresses in it, and whoever sends a key by http is told.
import { esc } from "./pages.js";

export const OPENLY = (url, origin) => url.protocol === "http:" && origin.startsWith("https:"); // a lake on one's own PC is http altogether
const page = (body, head, csp, more) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Heart of the Lake</title>${head}</head><body style="background:#21131c;color:#f3e6cf">${body}<script src="/over.js"></script></body></html>`,
  { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": `default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; ${csp}`, "x-content-type-options": "nosniff", ...more } });

/** Over http, whatever address it was. The other side takes only what says that it's from this very page, so it does say (referrer-policy). */
export function leaving(url, origin) {
  const to = esc(origin + url.pathname + url.search);
  return page(`<p>Heart of the Lake: <a href="${to}">${to}</a></p>`, `<style>a{color:#e9c46a}p{animation:late 0s 1.5s both}@keyframes late{from{visibility:hidden}}</style><noscript><style>p{animation:none}</style><meta http-equiv="refresh" content="0;url=${to}"></noscript>`, `form-action ${origin}`, { "referrer-policy": "origin" });
}
/** Over https: what was brought is given back to the page, which knows what to make of it. */
export async function arriving(req, url) {
  const text = req.method === "POST" && !OPENLY(url, "https:") && req.headers.get("origin") === `http://${url.host}` ? String((await req.formData().catch(() => null))?.get("bag") ?? "") : "";
  let bag; try { bag = text.length < 60_000 && JSON.parse(text); } catch { /* none */ } if (!bag) return new Response(null, { status: 303, headers: { location: "/" } });
  return page(`<script type="application/json" id="bag">${JSON.stringify(bag).replaceAll("<", "\\u003c")}</script>`, "", "connect-src 'self'; form-action 'none'", { "referrer-policy": "no-referrer" });
}
