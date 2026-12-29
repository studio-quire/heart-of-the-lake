// Both ends of the way from http to https (src/over.js). A script of the old kind, and nothing newer in it than it needs: it's all there is on the page.
(async () => {
  const KEPT = ["me", "selves", "lang", "sound", "walks", "told", "been"]; // the rest is this device's and finds itself again
  const get = k => { try { return localStorage.getItem("lake." + k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem("lake." + k, v); } catch { /* a private window */ } }, read = s => { try { return JSON.parse(s); } catch { return null; } };
  if (location.protocol === "http:") {
    const bag = {}, there = `https://${location.host}`, to = location.pathname + location.search + location.hash; for (const k of KEPT) if (get(k) !== null) bag[k] = get(k);
    if (!Object.keys(bag).length) return location.replace(there + to);
    const form = document.createElement("form"), it = document.createElement("input"); Object.assign(form, { method: "post", action: `${there}/over`, hidden: true }); Object.assign(it, { name: "bag", value: JSON.stringify({ ...bag, to }) }); form.append(it); document.body.append(form); return form.submit();
  }
  const bag = read(document.getElementById("bag")?.textContent) ?? {}, KEY = /^lake(-[a-z0-9]{4}){4}$/;
  // Whoever's kept on this side stays, as they're written, and stays who the browser comes back as. What's brought is only added after them, since anybody on the way can have written it.
  const list = s => (Array.isArray(s) ? s : []), one = s => (s && KEY.test(s.key) ? { key: s.key, id: String(s.id ?? ""), name: String(s.name ?? "").slice(0, 80) } : null), once = (s, i, xs) => s?.key && xs.findIndex(x => x?.key === s.key) === i;
  const had = [read(get("me")), ...list(read(get("selves")))].filter(once), brought = [read(bag.me), ...list(read(bag.selves))].map(one).filter(once).filter(s => !had.some(h => h.key === s.key)), all = [...had, ...brought].slice(0, Math.max(12, had.length));
  if (all.length > had.length) { if (!had.length) put("me", JSON.stringify(all[0])); put("selves", JSON.stringify(all)); }
  const words = s => Array.isArray(read(s)) && read(s).every(x => typeof x === "string");
  for (const [k, fine] of Object.entries({ lang: s => /^[\w-]{2,12}$/.test(s), sound: s => /^(on|off)$/.test(s), walks: s => s === "1", told: words, been: words })) if (typeof bag[k] === "string" && get(k) === null && fine(bag[k])) put(k, bag[k]);
  // In the browser's other memory as well, and never by http again: but only once it's known that all of them are kept here.
  if (all.length === had.length + brought.length && all.every(s => `${get("selves")}${get("me")}`.includes(s.key))) await Promise.race([fetch("/api/again", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ keys: all.map(s => s.key), over: true }) }).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
  const to = new URL(String(bag.to ?? "/"), location.origin); location.replace(to.origin === location.origin ? to.href : "/");
})();
