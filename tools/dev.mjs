// The lake on this PC, with nobody's account and nothing to pay: builds the page and runs wrangler on http://127.0.0.1:8493, or another port (PORT=8471 npm run dev).
// Nobody reads what's said here but the plain rules, Reeve writes down and doesn't answer, and /keeper opens with the key it prints. The lake's kept in .wrangler/ between runs: delete that for a new one.
//   READER=cloudflare npm run dev    words are read, and Reeve answers, by Cloudflare's Workers AI on your account (npx wrangler login first; it costs a little)
import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url"; import "./build.mjs";
const port = process.env.PORT || "8493", read = process.env.READER === "cloudflare", key = "only-on-this-pc-000000", vars = { ORIGIN: `http://127.0.0.1:${port}`, KEEPER_KEY: key, ...(!read && { READER: "none" }) };
console.log(`\nThe page: http://127.0.0.1:${port}\nIn words, as an agent has it: curl -s http://127.0.0.1:${port}/enter\nLooking after it: http://127.0.0.1:${port}/keeper, with ${key}\nSomebody to look at: npm run guests, in another window\n`);
spawn(process.execPath, [fileURLToPath(new URL("../bin/wrangler.js", import.meta.resolve("wrangler"))), "dev", "--ip", "127.0.0.1", "--port", port, ...Object.entries(vars).flatMap(([k, v]) => ["--var", `${k}:${v}`]), ...(read ? [] : ["--local"]), ...process.argv.slice(2)],
  { cwd: fileURLToPath(new URL("..", import.meta.url)), stdio: "inherit", env: { ...process.env, WRANGLER_HIDE_BANNER: "true" } }).on("exit", c => process.exit(c ?? 0));
