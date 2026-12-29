// A script, a stylesheet or a page without its comments, for what goes up (tools/build.mjs, BARE=1). (Claude Opus 5.6)
// Nothing else in it is any different: each line stays the line it was, so an error can be read beside the source, and what's in a string, a template (a shader's own comments too) or a pattern is left. Whether that's so is asked of esbuild, which has to read the same thing in both.
import { transform } from "esbuild";

// Where a "/" begins a pattern and doesn't divide: after none of these, or after one of the words.
const ENDS = /[\w$)\]}"'`\u0080-\uffff]$/, WORDS = /(?:^|[^\w$.\u0080-\uffff])(?:return|typeof|case|in|of|delete|void|throw|new|else|do|await|yield|instanceof)$/;
const lines = s => "\n".repeat(s.split("\n").length - 1);

/** A script's text without them. */
export function bareScript(s) {
  let out = "", i = 0; const open = [], heads = []; // open: braces, "`" for one that a template's ${ began. heads: round brackets, and whether each is an if's or a loop's, after which a "/" begins a pattern
  let after = false; // whether the last thing was such a bracket's end
  const upTo = n => { out += s.slice(i, n); i = n; }, drop = (n, put) => { i = n; out = /\n|^$/.test(s[n] ?? "\n") && !put ? out.replace(/[ \t]+$/, "") : out + (put || " "); };
  const quoted = q => { let n = i + 1; while (n < s.length && s[n] !== q) n += s[n] === "\\" ? 2 : 1; upTo(n + 1); };
  const template = () => { let n = i + 1; for (; n < s.length; n++) { if (s[n] === "\\") n++; else if (s[n] === "`") return upTo(n + 1); else if (s[n] === "$" && s[n + 1] === "{") { open.push("`"); return upTo(n + 2); } } upTo(n); };
  const pattern = () => { let n = i + 1, set = false; for (; n < s.length && (set || s[n] !== "/"); n++) { if (s[n] === "\\") n++; else if (s[n] === "[") set = true; else if (s[n] === "]") set = false; else if (s[n] === "\n") throw new Error(`a pattern that never ends, at line ${s.slice(0, i).split("\n").length}`); } upTo(n + 1); };
  while (i < s.length) {
    const c = s[i], two = s.slice(i, i + 2);
    if (two === "//") { const n = s.indexOf("\n", i); drop(n < 0 ? s.length : n); continue; }
    if (two === "/*") { const n = s.indexOf("*/", i + 2) + 2; if (n < 2) throw new Error("a comment that never ends"); drop(n, lines(s.slice(i, n))); continue; }
    if (/\s/.test(c)) { upTo(i + 1); continue; }
    if (c === "/") { const before = out.trimEnd().slice(-16); if (!after && ENDS.test(before) && !WORDS.test(before) || /(?:\+\+|--)$/.test(before)) upTo(i + 1); else pattern(); after = false; continue; }
    after = false;
    if (c === '"' || c === "'") quoted(c);
    else if (c === "`") template();
    else if (c === "{") { open.push("{"); upTo(i + 1); }
    else if (c === "}" && open.pop() === "`") template(); // on with the one it stands in
    else if (c === "(") { heads.push(/(?:^|[^\w$.])(?:if|while|for|for\s+await)\s*$/.test(out.slice(-24))); upTo(i + 1); }
    else if (c === ")") { after = !!heads.pop(); upTo(i + 1); }
    else upTo(i + 1);
  }
  return out;
}
/** A stylesheet's. */
export const bareStyle = s => s.replace(/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|url\((?!\s*["'])[^)]*\)|[ \t]*\/\*[^]*?\*\//g, x => (/^\s*\/\*/.test(x) ? lines(x) || " " : x));
/** A page's: its own, and those of what stands in it. */
export const barePage = s => s.replace(/<script\b([^>]*)>([^]*?)<\/script>|<style\b([^>]*)>([^]*?)<\/style>|<!--[^]*?-->/g, (all, script, code, style, css) => (code !== undefined ? (/type="(?!module)[^"]*"/.test(script) ? all : `<script${script}>${bareScript(code)}</script>`) : css !== undefined ? `<style${style}>${bareStyle(css)}</style>` : lines(all)));

const read = async (s, loader) => (await transform(s, { loader, minifyWhitespace: true, legalComments: "none", charset: "utf8", target: "esnext", logLevel: "silent" })).code;
const same = async (a, b, loader, what) => { const [x, y] = await Promise.all([read(a, loader), read(b, loader)]); if (x !== y || a.split("\n").length !== b.split("\n").length) throw new Error(`${what} isn't the same without its comments (tools/bare.mjs)`); };
/** What goes up in place of a file of ours, by its name; the same text, if it's of a kind that has none, or somebody else's (vendor/, whose licence is in it). */
export async function bare(path, text) {
  if (/(^|\/)vendor\//.test(path)) return text;
  if (/\.js$/.test(path)) { const b = bareScript(text); await same(text, b, "js", path); return b; }
  if (/\.css$/.test(path)) { const b = bareStyle(text); await same(text, b, "css", path); return b; }
  if (/\.html$/.test(path)) { const b = barePage(text), codes = t => [...t.matchAll(/<script\b(?![^>]*type="(?!module))[^>]*>([^]*?)<\/script>/g)].map(m => m[1]); const [x, y] = [codes(text), codes(b)]; if (x.length !== y.length) throw new Error(`${path} hasn't the same scripts without its comments`); for (let i = 0; i < x.length; i++) await same(x[i], y[i], "js", `${path}, script ${i + 1}`); return b; }
  return text;
}
