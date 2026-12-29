import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
registerHooks({
  resolve(s, c, n) {
    if (s === "cloudflare:workers") return { url: "stub:workers", shortCircuit: true };
    if (s === "@cloudflare/puppeteer") return { url: "stub:pup", shortCircuit: true };
    if (s.startsWith("/shared/")) return n(new URL(".." + s, import.meta.url).href, c); // as the page has it
    return n(s, c);
  },
  load(u, c, n) {
    if (u === "stub:workers") return { format: "module", shortCircuit: true, source: "export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}" };
    if (u === "stub:pup") return { format: "module", shortCircuit: true, source: "export default {}" };
    if (u.endsWith(".json")) return { format: "module", shortCircuit: true, source: "export default " + readFileSync(fileURLToPath(u), "utf8") };
    return n(u, c);
  },
});
