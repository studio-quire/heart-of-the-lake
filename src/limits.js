// How often anything may be asked, by guest and by address: buckets that hold so many and refill one at a time (Lake.allow). Nobody's told no for good by any of them: they slow somebody down.
// An address here is always scrambled (Lake.addressOf).
const MOST = 20_000;                                // buckets at once, some five megabytes
const LASTS = 600_000, KEPT = 1500;                 // what will take longer than this to be full again is written down (Lake.settle), so many at the most
const WIDER = 3;                                    // how much more room all of a /48 has than one address

// An IPv6 address written out: eight numbers in hex, without the noughts before them. Null for any other. An IPv4 one written as IPv6 (::ffff:1.2.3.4) is an IPv4 one.
const spelt = ip => { if (!ip.includes(":") || /\d\.\d/.test(ip)) return null; const [a, b] = ip.toLowerCase().split("%")[0].split("::"), of = s => (s ? s.split(":") : []), p = of(a), q = of(b), all = b === undefined ? p : [...p, ...Array(Math.max(0, 8 - p.length - q.length)).fill("0"), ...q]; return all.length === 8 ? all.map(x => x.replace(/^0+(?=.)/, "")) : null; };
/** What a household has: all of an IPv4 address, and the first half of an IPv6 one. */
export const homeOf = ip => spelt(ip)?.slice(0, 4).join(":") ?? ip.match(/(?:\d+\.){3}\d+$/)?.[0] ?? ip;
/** The /48 it's in, or null. */
export const netOf = ip => spelt(ip)?.slice(0, 3).join(":") ?? null;

export class Limits {
  constructor(had) { this.all = new Map(Object.entries(had ?? {}).map(([name, [n, t, each, burst]]) => [name, { n, t, each, burst }])); this.nets = new Map(); this.kept = !!had; }
  /** That this address is one of a wider lot, or (net null) of none, whatever was thought. */
  within(home, net) { for (const n of [40, 12]) { const k = home.slice(0, n); this.nets.delete(k); if (net) this.nets.set(k, net); } while (this.nets.size > MOST) this.nets.delete(this.nets.keys().next().value); }
  netOf(home) { return (home && this.nets.get(home)) ?? null; }
  /** Whether there was one to take. By an address in a wider lot, there has to be one in that as well. */
  take(name, each, burst, take = 1) {
    if (!this.#one(name, each, burst, take)) return false; const home = name.match(/(?:[0-9a-f]{40}|[0-9a-f]{12})$/)?.[0], net = this.netOf(home);
    return !net || this.#one(`${name.slice(0, -home.length)}/${net}`, each / WIDER, burst * WIDER, take);
  }
  #one(name, each, burst, take) {
    const now = Date.now(), b = this.all.get(name) ?? { n: burst, t: now }; b.n = Math.min(burst, b.n + (now - b.t) / each); Object.assign(b, { t: now, each, burst }); if (!this.all.has(name)) { this.all.set(name, b); if (this.all.size > MOST) this.#room(now); }
    if (b.n < 1) return false; b.n -= take; return true;
  }
  // How long till it's full again, and so no different from none.
  #left(b, now) { return (b.burst - b.n) * b.each - (now - b.t); }
  // Those that are full go; and if that isn't enough, those that nearly are. The one that was asked for just now stays. So nobody makes the lake forget somebody's, or their own, by asking under a great many names.
  #room(now) {
    const last = [...this.all.keys()].at(-1); for (const [k, b] of this.all) if (k !== last && this.#left(b, now) <= 0) this.all.delete(k); if (this.all.size <= MOST * 0.9) return;
    for (const [k] of [...this.all].filter(([k]) => k !== last).sort(([, p], [, q]) => this.#left(p, now) - this.#left(q, now)).slice(0, this.all.size - MOST * 0.9)) this.all.delete(k);
  }
  /** What's to be written down, or null if there's nothing: {name: [n, t, each, burst]}. */
  lasting(now) { const xs = [...this.all].filter(([, b]) => b.each && this.#left(b, now) > LASTS).sort(([, p], [, q]) => this.#left(q, now) - this.#left(p, now)).slice(0, KEPT); return xs.length ? Object.fromEntries(xs.map(([k, b]) => [k, [Math.round(b.n * 100) / 100, b.t, b.each, b.burst]])) : null; }
}
