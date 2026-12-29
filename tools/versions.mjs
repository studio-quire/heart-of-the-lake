// Every script of the page at an address that has its own contents in it (/people/sure~839f99d3.js), and the page's import map saying which that is, so that a page has all its scripts from one version. It could have them from two, in more ways than one:
//   - left open over an update, it asks for some only later (what's sung, a panel, the people): those came from the new version, beside what it had from the old;
//   - a tab a phone brings back is made of what the browser has kept, old as it is (however we ask it to ask first), and whatever it hasn't kept comes new: "Importing binding name 'AWAKE' is not found".
// Nothing in web/ knows of it: a script is imported by its plain name, wherever, and the map does the rest. A worker has no map, so it's named by `import.meta.resolve`, which has. The plain names stay as well, for the pages that have no map (kept.js, pages.js) and for tools.
// Scripts only: pictures, sounds and what bodies and rocks are made of (.bin) keep their plain names, so a change to one of those that its reader has to know of still wants a new name.
// Only what's put up is made so: a lake on one's own machine is changed after it's built. (Claude Opus 5.6)
import { createHash } from "node:crypto"; import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"; import { join, resolve } from "node:path"; import { spawn, spawnSync } from "node:child_process";
const scripts = (dir, under = "") => (existsSync(join(dir, under)) ? readdirSync(join(dir, under), { withFileTypes: true }).flatMap(f => (f.isDirectory() ? scripts(dir, `${under}${f.name}/`) : f.name.endsWith(".js") && !f.name.includes("~") ? [under + f.name] : [])) : []);
/** What a commit has of what its page is made from: the build goes along with it. */
export const partsOf = (root, c) => ["web", "shared", "tools/build.mjs", "tools/bare.mjs"].filter(p => !spawnSync("git", ["-C", root, "cat-file", "-e", `${c}:${p}`], { stdio: "ignore" }).status);
const named = (path, body) => path.replace(/\.js$/, `~${createHash("sha256").update(body).digest("hex").slice(0, 8)}.js`), plain = u => u.replace(/~[0-9a-f]{8}(\.js)$/, "$1"), KEEP = 8;

/** dist: a built one, changed in place. root: where git is. sha: which commit it is. before: the commits that pages still open, or opened in the next minutes, may be of, the likeliest first; their scripts are put beside, where they're others.
 *  page: false leaves the page asking by the plain names, as a version from before all this does, and only puts scripts beside it (up.mjs, the first time). Gives {scripts, kept, lost: those that couldn't be made again, more, main: where its main.js is}. */
export async function versioned(dist, { root, sha, before = [], page: goes = true }) {
  const map = {}; for (const f of scripts(dist)) { const body = readFileSync(join(dist, f)), to = named(f, body); writeFileSync(join(dist, to), body); map[`/${f}`] = `/${to}`; }
  if (goes) {
    const f = join(dist, "index.html"), page = readFileSync(f, "utf8"), had = JSON.parse(page.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
    const imports = { ...map, ...Object.fromEntries(Object.entries(had).filter(([k]) => !k.startsWith("/")).map(([k, v]) => [k, map[plain(v)] ?? v])) };
    writeFileSync(f, page.replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({ imports })}</script>`).replace(/(<(?:script|link)\b[^>]*\b(?:src|href)=")(\/[^"]+\.js)"/g, (all, a, u) => (map[plain(u)] ? `${a}${map[plain(u)]}"` : all)));
  }
  const old = [...new Set(before)].filter(c => c && c !== sha).slice(0, KEEP), made = {}; let more = 0;
  // By its own build, as it was when it went up, or its scripts would be at other addresses than its pages ask for. Four at once, and without what isn't a script and is heavy (a hundred megabytes of sounds and pictures each): one after another they were a minute more of a lake that's being put back.
  const remake = async c => {
    const dir = join(dist, "..", `was-${c}`), run = (cmd, args) => new Promise(done => spawn(cmd, args, { cwd: dir, env: { ...process.env, BARE: "1" }, stdio: ["ignore", "ignore", "inherit"] }).on("error", () => done(false)).on("exit", code => done(code === 0))); mkdirSync(dir, { recursive: true });
    try {
      if (!await run("git", ["-C", resolve(root), "archive", "--format=tar", "-o", resolve(dir, "it.tar"), c, ...partsOf(root, c), ...["mp3", "webp", "woff2", "bin"].map(x => `:(exclude,glob)web/**/*.${x}`)]) || !await run("tar", ["-xf", "it.tar"]) || !await run(process.execPath, ["tools/build.mjs"])) return;
      made[c] = scripts(join(dir, "dist")).map(f => { const body = readFileSync(join(dir, "dist", f)); return [named(f, body), body]; });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, left = [...old]; await Promise.all([1, 2, 3, 4].map(async () => { while (left.length) await remake(left.shift()); }));
  const kept = old.filter(c => made[c]?.length), lost = old.filter(c => !kept.includes(c));
  for (const c of kept) for (const [f, body] of made[c]) { const at = join(dist, f); if (existsSync(at)) continue; mkdirSync(join(at, ".."), { recursive: true }); writeFileSync(at, body); more++; }
  if (goes) writeFileSync(join(dist, "versions.json"), JSON.stringify([sha, ...kept])); return { scripts: Object.keys(map).length, kept, lost, more, main: map["/main.js"] };
}
/** What a lake says of its scripts: the commits it has them of, itself first; [] if it's from before any of this, or there's no lake there; null if it can't be told, though it was asked four times over a quarter of a minute. */
export async function standing(host, { pause = 2500 } = {}) {
  let none = 0; for (let i = 0; i < 4; i++) {
    if (i) await new Promise(r => setTimeout(r, pause * i)); const r = await fetch(`${host}/versions.json`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (r?.ok) { const v = await r.json().catch(() => null); if (Array.isArray(v)) return v.filter(c => /^[0-9a-f]{7,40}$/.test(c ?? "")); } else if (r?.status === 404 && ++none > 1) return []; // twice, since for a while after an update either version may answer
  }
  return null;
}
