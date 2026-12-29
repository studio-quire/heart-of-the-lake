// Puts your own address and mail wherever the lake says its own: node tools/ours.mjs lake.example.org keeper@example.org [https://my-lake.me.workers.dev]
// The third is for a lake with no domain of its own yet. Run it again to change them: what they were is kept in lake.json.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { join } from "node:path";
const root = fileURLToPath(new URL("..", import.meta.url)), [at, mail, origin = `https://${at}`] = process.argv.slice(2), file = root + "lake.json", was = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { at: "your-lake.example", mail: "you@your-lake.example", origin: "https://your-lake.example" };
if (!/^[\w.-]+\.\w+$/.test(at ?? "") || !/^\S+@\S+\.\w+$/.test(mail ?? "")) { console.error("node tools/ours.mjs ADDRESS MAIL [ORIGIN], as in: node tools/ours.mjs lake.example.org keeper@example.org"); process.exit(1); }
const walk = d => readdirSync(join(root, d), { withFileTypes: true }).flatMap(f => (f.name === "vendor" ? [] : f.isDirectory() ? walk(join(d, f.name)) : /\.(?:js|json|html|css)$/.test(f.name) ? [join(d, f.name)] : [])), esc = s => s.replaceAll(".", "\\.");
const now = { at, mail, origin }; let n = 0;
for (const f of [...["src", "shared", "web"].flatMap(walk), "wrangler.jsonc"]) {
  // Each by a mark that's in no file, since one of the old ones may be a part of another, or of a new one. Inside patterns they're written with their dots escaped.
  const s = readFileSync(join(root, f), "utf8"); let t = s; for (const k of ["origin", "mail", "at"]) t = t.replaceAll(was[k], `\u0001${k}\u0001`).replaceAll(esc(was[k]), `\u0002${k}\u0002`);
  t = t.replace(/\u0001(\w+)\u0001/g, (_, k) => now[k]).replace(/\u0002(\w+)\u0002/g, (_, k) => esc(now[k])); if (t !== s) { writeFileSync(join(root, f), t); n++; }
}
writeFileSync(file, JSON.stringify(now, null, 1) + "\n"); console.log(`${n} files changed. The lake is at ${origin}, and people write to ${mail}.`);
