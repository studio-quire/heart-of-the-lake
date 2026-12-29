// Puts what the page needs into dist/: web/ as it is, and shared/ beside it. No bundling, but of the two workers that make bodies (MAKERS): nothing tells a browser ahead of a worker's files, so it found out about seventy-seven one after another, asked after each of
// them again on every visit, and on a slow machine hadn't got them all by the time the page gave up waiting and made everybody itself, with a stop of a second or more for each.
// BARE=1: and without our comments, or our notes for each other (.md), as it goes up (tools/bare.mjs).
import { fileURLToPath } from "node:url"; import { rmSync, mkdirSync, readdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { bare } from "./bare.mjs";
const root = new URL("..", import.meta.url), at = p => new URL(p, root), BARE = !!process.env.BARE;
mkdirSync(at("dist"), { recursive: true });
// Only what's changed is written, and only what's gone is removed: a lake that's running watches dist/, and falls over if
// a folder is missing for a moment.
const files = (dir, under = "") => (existsSync(at(dir)) ? readdirSync(at(dir), { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(`${dir}/${f.name}`, `${under}${f.name}/`) : [under + f.name])) : []);
// people.again: today's people under a second name, for a page on which one of their scripts, or of the new ones that are also theirs, never came (web/world/folk.js, always). Nothing asks for it otherwise.
const want = new Map([...files("web/people").filter(f => /\.js$/.test(f)).map(f => [`people.again/${f}`, `web/people/${f}`]), ...files("web").map(f => [f, `web/${f}`]), ...files("shared").map(f => [`shared/${f}`, `shared/${f}`])].filter(([to]) => !BARE || !to.endsWith(".md")));
for (const f of files("dist")) if (!want.has(f)) rmSync(at(`dist/${f}`));
const MAKERS = ["web/people/maker.js", "web/people-new/maker.js"], whole = async f => { const { build } = await import("esbuild"), r = await build({ entryPoints: [fileURLToPath(at(f))], bundle: true, format: "esm", target: "es2022", charset: "utf8", legalComments: "none", minifySyntax: true, minifyWhitespace: true, write: false, logLevel: "error" }); return Buffer.from(r.outputFiles[0].contents); };
for (const [to, from] of want) {
  const body = MAKERS.includes(from) ? await whole(from) : BARE && /\.(js|css|html)$/.test(from) ? Buffer.from(await bare(from, readFileSync(at(from), "utf8"))) : readFileSync(at(from)), old = to !== "index.html" && existsSync(at(`dist/${to}`)) ? readFileSync(at(`dist/${to}`)) : null;
  if (old?.equals(body)) continue;
  mkdirSync(new URL(".", at(`dist/${to}`)), { recursive: true }); writeFileSync(at(`dist/${to}`), body);
}
// Tell the browser at once of everything the page will ask for, instead of its finding out file by file, each a trip across the network.
// What isn't a script is asked for by whichever needs it, once they're running, and the people's own after the page's: on a slow line that's what stands between somebody and the first button.
{ const seen = new Set(), look = u => { if (seen.has(u) || !existsSync(at("dist" + u))) return; seen.add(u); if (u.includes("/vendor/")) return; for (const [, q] of readFileSync(at("dist" + u), "utf8").matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"'\n]+\.js|three)["']/g)) look(q === "three" ? "/vendor/three/three.module.min.js" : new URL(q, "http://x" + u).pathname); };
  look("/main.js"); const both = seen.size, PARTS = ["head.bin", "hand.bin", "bits.webp", "folds.webp", "bands.webp", "hair.webp", "paints.webp", "hands.webp"].map(p => "/people-new/parts/" + p);
  // Either people, each with what only they need, and the lake leaves in the page whichever it's drawn with (src/index.js, front).
  const folk = [["new", "/people-new/person.js", PARTS], ["old", "/people/person.js", []]].flatMap(([k, from, parts]) => { const had = new Set(seen); look(from); const own = [...seen].filter(u => !had.has(u)); for (const u of own) seen.delete(u); return [...own.map(u => `<link rel="modulepreload" fetchpriority="low" data-people="${k}" href="${u}">`), ...parts.map(u => `<link rel="ahead" data-people="${k}" href="${u}">`) /* fetched by the page itself (web/people/sure.js, ahead). Never rel="preload" as="fetch": Chrome cuts such a file short if it's taken hold of while it's still coming, a third of the time (25 December 2026) */]; });
  const f = at("dist/index.html"), page = readFileSync(f, "utf8"), links = [...seen].map(u => `<link rel="modulepreload" href="${u}">`).join("\n");
  writeFileSync(f, page.replace(/<script type="module" src="\/main\.js"/, m => links + "\n" + m).replace('<template id="later">', m => m + folk.join("\n"))); console.log(both, "modules named ahead, and", folk.length, "for either people"); }
console.log("dist/ built");
