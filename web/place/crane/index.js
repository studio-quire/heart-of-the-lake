// The tame crane, whole: told the moment and how the floor stands, it's where it should be and doing what it does. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, quality } from "../gl.js";
import { BOARDS, TERRACE } from "/shared/shore.js";
import { craneAt, dancing } from "/shared/crane.js";
import { COUNT, LOOP } from "/shared/dance.js";
import { CraneBody } from "./body.js";
import { Follow } from "./follow.js";
import { pose, grass, PICKS, TOSSES } from "./moves.js";

const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const floorOf = (x, z) => (Math.abs(z) < BOARDS.z1 ? BOARDS.y + (TERRACE.y - BOARDS.y) * smooth((x - 8.6) / 0.8) : TERRACE.y);

// A few dry stalks, bent, held in the middle.
function stalks() {
  const p = [], ix = []; for (const [a, long, bend] of [[0.1, .23, .08], [0.5, .18, -.04], [-0.4, .20, .06], [3.0, .22, .08], [3.5, .15, -.03], [2.7, .19, .05]]) for (let i = 0; i < 3; i++) { const o = p.length / 3, at = u => [Math.cos(a) * long * u, bend * u * u, Math.sin(a) * long * u], A = at(i / 3), B = at((i + 1) / 3), w = .0062 * (1 - i / 4); p.push(A[0], A[1] - w, A[2], A[0], A[1] + w, A[2] + w, B[0], B[1] - w, B[2], B[0], B[1] + w, B[2] + w); ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const mat = paint({ side: THREE.DoubleSide, vertex: "out vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragment: "in vec3 vP; void main() { vec3 N = vec3(0, 1, 0); o = vec4(airOver(lit(vec3(.80, .73, .36), vP, N, .5, 1., sunAt(vP, N)), vP, cameraPosition), 1); }" });
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.customDepthMaterial = mat.shadow; m.visible = false; return m;
}

// Whatever it was at, pecking or seeing to its feathers, it may be called away from at any moment: its head goes over from there in so many seconds, where it was at the floor in one picture and up in the next.
const EASES = 0.7, HEAD = ["bill", "pitch", "turn", "tilt", "gape"], PARTS = ["neck", "open", "raise"]; // and its wings, half out in a bow
export function crane() {
  const OWN = 0.97, body = new CraneBody(OWN), group = new THREE.Group(), bit = stalks(), follow = new Follow(), aside = { x: 0, z: 0 }, tips = {}; let last = 0, room = 0, turn = 0, was = null, held = null, from_ = null, since = 0; group.add(body.object, bit);
  const world = (p, y, q) => { const s = body.size, c = Math.cos(p.way), n = Math.sin(p.way); return [p.x + (q[0] * c + q[2] * n) * s, y + q[1] * s, p.z + (q[2] * c - q[0] * n) * s]; };
  // Where the bill is as it picks the grass up, and as it lets it go: the same every time.
  for (const c of [PICKS, TOSSES]) { const t = (64 * LOOP + c) * COUNT; body.pose(pose(t, dancing(t), dancing)); tips[c] = body.top.tip; }
  /** folk: where everybody stands, for it to step round. ring: its place in the ring at a moment (Guests.craneIn). Gives where it is; room: 0 to 1, how much of the floor it wants kept clear (Guests.aside). */
  group.userData.tell = (now, told, seconds, folk, ring, still) => { if (still) follow.last = null; /* where it is, and not on its way there from where it was drawn before */
    if (!still && quality.low && !was?.rides && was && (turn ^= 1) && Math.abs(seconds - last) < 0.05) return was;                            // on a phone, every other frame
    const t = now / 1000, p = follow.tell(t, u => craneAt(u * 1000, told, ring)); let wx = 0, wz = 0;
    if (!["dances", "flies", "carries"].includes(p.how)) for (const b of folk ?? []) { const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 0.01; if (d < 1.05 && b.y < 2) { wx += dx / d * (1.05 - d); wz += dz / d * (1.05 - d); } }
    const gap = Math.abs(seconds - last), dt = Math.min(0.1, gap), on = p.how === "dances" && !p.ends && !p.away /* there the ring has its place in it */ || p.how === "comes" && !p.hails /* to somebody on the terrace: it wants no room on the floor, and whoever stood in the middle of it slid aside */ && p.there - t < 2; last = seconds; room = gap > 1 ? +on : Math.min(1, Math.max(0, room + (on ? dt : -dt) / 1.6)); aside.x += (wx - aside.x) * Math.min(1, dt * 1.6); aside.z += (wz - aside.z) * Math.min(1, dt * 1.6);
    body.object.scale.setScalar(body.size = OWN * (p.held?.size ?? 1)); /* opening its wings for somebody to ride on (shared/riding.js) */ const q = pose(t, p, u => follow.where(u)); if (still || gap > 1) held = from_ = null; const how = p.aloft ? "flies" : p.how + (p.part ?? ""); if (held && held.how !== how) { from_ = held.q; since = seconds; } if (from_) { const k = smooth((seconds - since) / EASES); if (k >= 1) from_ = null; else { for (const x of HEAD) q[x] = from_[x] + ((q[x] ?? 0) - from_[x]) * k; for (const x of PARTS) q[x] = q[x].map((v, i) => from_[x][i] + (v - from_[x][i]) * k); } } held = { how, q: { ...Object.fromEntries(HEAD.map(x => [x, q[x] ?? 0])), ...Object.fromEntries(PARTS.map(x => [x, q[x].slice()])) } }; for (const f of q.feet) { f.x /= body.size; f.z /= body.size; } const y = (p.y ?? floorOf(p.x, p.z)) + (p.high ?? 0), o = body.object; body.pose(q); o.position.set(p.x + aside.x, y, p.z + aside.z); o.rotation.y = p.way;
    const g = p.how === "dances" && !p.aloft ? grass(p.c) : null; bit.visible = !!g;
    if (g) {
      const at = c => { const u = t - (p.c - c) * COUNT, d = p.among ? follow.where(u) : dancing(u, p.turn); return world(d, p.y ?? floorOf(d.x, d.z), tips[c]); }, from = g.held ? world(p, y, body.top.tip) : at(g.lies !== undefined ? PICKS : TOSSES);
      if (g.lies !== undefined) { const off = 1 - g.lies; from[0] += off * 5.2; from[2] += off * 1.3 + 0.10 * Math.sin(g.lies * 17) * off; from[1] = y + 0.012 + 0.05 * Math.abs(Math.sin(g.lies * 23)) * off; } else if (g.s !== undefined) { const s = g.s, k = Math.min(s, 1.7); from[1] = Math.max(y + 0.012, from[1] + g.flies); from[0] += (0 - Math.sin(p.way)) * -0.22 * k + Math.sin(s * 5) * 0.05 * Math.min(1, s); from[2] += Math.cos(p.way) * 0.22 * k; }
      bit.position.set(...from); bit.rotation.set(g.turn ?? 0, g.lies !== undefined ? 1.3 + (1 - g.lies) * 14 : p.way + 1.3, 0); bit.scale.setScalar(Math.max(0.01, g.lies !== undefined ? Math.min(1, g.lies * 5) : g.gone ?? 1));
    }
    return was = { ...(p.rides && { rides: p.rides, held: p.held }), x: p.x + aside.x, z: p.z + aside.z, y, way: p.way, how: p.how, aloft: p.aloft, away: p.away, self: p.self, with: p.with, among: p.among, c: p.c, up: Math.max(0, q.lift, p.aloft ? p.high : p.how === "flies" ? 3 * Math.min(1, t - p.since, (p.lands - t) * 2) : 0) /* how far off the floor, for the dark under it */, room: smooth(room), bill: (([X, Y, Z]) => [X + aside.x, Y, Z + aside.z])(world(p, y, body.top.tip)) /* where the end of a sleeve is, when it has one in it (web/world/ribbons.js) */ };
  };
  return group;
}
