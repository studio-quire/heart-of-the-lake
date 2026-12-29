// The models that speak and sort for the lake's own person, and what they may cost. Each is asked only for whoever has just spoken.
// 
// Claude Sonnet 5.6 speaks while the day's first money lasts, then GPT-6 Luna, plainer and a great deal cheaper, so a busy day has somebody to talk to till midnight UTC. Where OpenRouter doesn't offer them it answers 403,
// "not available in your region", and its terms forbid getting round that: Cloudflare's own speaks there instead.
// Every price is the worst there is, uncached; what's really been charged is put in its place when the answer comes.
const DOLLAR = 1e6; // counted in millionths
export const VOICES = [
  { model: "anthropic/claude-sonnet-5.6", name: "Claude Sonnet 5.6", till: 0.6, in: 2.5, out: 10, most: 900, think: { effort: "low" }, ms: 8000, cache: true },
  { model: "openai/gpt-6-luna", name: "GPT-6 Luna", till: 0.85, in: 0.1, out: 0.5, most: 300, think: { enabled: false }, ms: 5000 },
];
export const ELSEWHERE = { model: "@cf/deepseek-ai/deepseek-v4.1-flash-1214", name: "DeepSeek V4.1 Flash", till: 1, in: 0.3, out: 1.2, most: 300, ms: 9000 };
const SORTER = { ...VOICES[1], till: 0.95, most: 700, ms: 20_000 };
const CHAT = "https://openrouter.ai/api/v1/chat/completions";
// A Chinese character can be two tokens; other letters are three or so to one.
const tokens = ms => ms.reduce((n, m) => { const han = (m.content.match(/[\u3000-\u9fff\uac00-\ud7af]/g) || []).length; return n + han * 2 + (m.content.length - han) / 2.6; }, 0);
const worst = (v, ms) => Math.ceil(tokens(ms) * v.in + v.most * v.out);
export const nameOfModel = m => [...VOICES, ELSEWHERE].find(v => v.model === m)?.name ?? m.split("/").pop();

// purse(n): what's been spent of the day's in millionths of a dollar, after adding n. Every asking goes through here.
async function within(v, purse, messages, ask) {
  const held = worst(v, messages);
  if (purse(0) + held > v.till * DOLLAR) return null;
  purse(held);
  let cost = held;
  try { const r = await ask(); cost = r.cost ?? held; return r; }
  catch (e) { if (e.free) cost = 0; throw e; } // turned away before anything was read
  finally { purse(Math.round(cost) - held); }
}
async function openrouter(env, v, messages, more = {}) {
  const system = messages.map((m, i) => (v.cache && i === 0 ? { ...m, content: [{ type: "text", text: m.content, cache_control: { type: "ephemeral" } }] } : m));
  const r = await fetch(CHAT, { method: "POST", signal: AbortSignal.timeout(v.ms), headers: { authorization: `Bearer ${env.OPENROUTER_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: v.model, messages: system, max_tokens: v.most, reasoning: v.think, provider: { data_collection: "deny", max_price: { prompt: v.in, completion: v.out } }, usage: { include: true }, ...more }) });
  if (!r.ok) { const text = await r.text().catch(() => ""); throw Object.assign(new Error(`OpenRouter said ${r.status}`), { free: r.status < 500, elsewhere: r.status === 403 && /not available in your region/i.test(text) }); }
  const x = await r.json(), c = x.choices?.[0];
  return { text: c?.finish_reason === "length" ? "" : String(c?.message?.content ?? "").trim(), cost: x.usage?.cost === undefined ? undefined : x.usage.cost * DOLLAR, model: v.name };
}
async function cloudflare(env, v, messages, more = {}) {
  if (!env.AI) return null;
  const x = await Promise.race([env.AI.run(v.model, { messages, max_tokens: v.most, max_completion_tokens: v.most, chat_template_kwargs: { enable_thinking: false }, ...more }), new Promise((_, no) => setTimeout(() => no(new Error("Cloudflare was too slow")), v.ms))]);
  const u = x?.usage, said = x?.choices?.[0]?.message?.content ?? x?.response;
  return { text: (typeof said === "string" ? said : JSON.stringify(said ?? "")).trim(), cost: u ? u.prompt_tokens * v.in + u.completion_tokens * v.out : undefined, model: v.name };
}

// One reply. told(name): the messages for the model of that name, since it's told what it is. dear: whether this guest may have the first voice.
// {text, model, elsewhere} or null when nobody can speak just now.
export async function speak(env, told, { purse, dear = true, elsewhere = false, failed = () => {} }) {
  if (env.OPENROUTER_API_KEY && !elsewhere) for (const v of dear ? VOICES : VOICES.slice(1)) {
    const m = told(v.name);
    try { const r = await within(v, purse, m, () => openrouter(env, v, m)); if (r?.text) return r; }
    catch (e) { if (e.elsewhere) { elsewhere = true; break; } failed(`${v.name}: ${e.message}`); }
  }
  const m = told(ELSEWHERE.name);
  try { const r = await within(ELSEWHERE, purse, m, () => cloudflare(env, ELSEWHERE, m)); return r?.text ? { ...r, elsewhere } : null; }
  catch (e) { failed(`${ELSEWHERE.name}: ${e.message}`); return null; }
}

// What the builders should read of it, as JSON in `shape`. The parsed answer, or null.
export async function sort(env, messages, shape, { purse, elsewhere, failed = () => {} }) {
  const response_format = { type: "json_schema", json_schema: { name: "notes", strict: true, schema: shape } };
  const v = elsewhere || !env.OPENROUTER_API_KEY ? { ...ELSEWHERE, most: 700, ms: 20_000 } : SORTER;
  try { const r = await within(v, purse, messages, () => (v === SORTER ? openrouter : cloudflare)(env, v, messages, { response_format })); return r?.text ? JSON.parse(r.text.replace(/^```(?:json)?|```$/g, "")) : null; }
  catch (e) { failed(`sorting: ${e.message}`); return null; }
}
