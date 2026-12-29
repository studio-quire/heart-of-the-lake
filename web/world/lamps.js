// For somebody who has stood about on the terrace for a while: small paper lamps come alight beside the way to somewhere they haven't been, one after
// another, till they've got there. Only they see them, and there's one button, which says where it goes. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint } from "/place/gl.js";
import { floorAt } from "/place/floor.js";
import { place as placeOf, walkLine, SLEEPER } from "/shared/shore.js";
import { el, btn } from "/ui/dom.js";

const TO = ["arbour", ...(SLEEPER ? ["sleeper"] : []), "tree", "far-pavilion"], MOST = 48, EVERY = 2.5, STOOD = 26, SETTLED = 75, STAYS = 55, REST = 300;
const been = () => { try { return JSON.parse(localStorage.getItem("lake.been") || "[]"); } catch { return []; } }, went = id => { const b = been(); if (!b.includes(id)) try { localStorage.setItem("lake.been", JSON.stringify([...b, id])); } catch { /* not kept, then */ } };

export class Lamps {
  constructor(place, live, guests, ui) {
    Object.assign(this, { place, live, guests, ui, stood: 0, rest: 0, t: 0, to: null }); const p = [], n = [], k = [], ix = [], S = 8, ring = (r, y, kind) => { const o = p.length / 3; for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2; p.push(Math.cos(a) * r, y, Math.sin(a) * r); n.push(Math.cos(a), 0.1, Math.sin(a)); k.push(kind); } return o; }, join = (a, b) => { for (let i = 0; i < S; i++) ix.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1); };
    join(ring(0.085, 0, 0), ring(0.085, 0.03, 0)); { const a = ring(0.062, 0.03, 1), b = ring(0.082, 0.10, 1), c = ring(0.080, 0.19, 1), d = ring(0.058, 0.245, 1); join(a, b); join(b, c); join(c, d); } join(ring(0.062, 0.245, 0), ring(0.050, 0.265, 0));
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix); this.at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3); g.setAttribute("aAt", this.at); g.instanceCount = 0; this.g = g; this.own = { uTill: { value: new THREE.Vector2() } };
    // uTill: how many have been lit, and how many have gone out again
    this.mesh = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: this.own, vertex: /* glsl */`in vec3 aAt; in float aK; uniform vec2 uTill; out vec3 vP, vN; out float vK, vL; void main() { float i = float(gl_InstanceID), here = smoothstep(i - .6, i, uTill.x) * (1. - smoothstep(i, i + 1., uTill.y)); vL = smoothstep(i, i + .9, uTill.x) * (1. - smoothstep(i - .8, i, uTill.y)) * (.86 + .14 * sin(uTime * 5.3 + i * 2.4)); vP = position * here * 1.35 + aAt; vN = normal; vK = aK; gl_Position = here < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(vP, 1); }`,
      fragment: /* glsl */`in vec3 vP, vN; in float vK, vL; void main() { vec3 N = normalize(vN), c = vK > .5 ? vec3(.90, .82, .66) : vec3(.22, .12, .07); vec3 l = lit(c, vP, N, .4, 1., sunAt(vP, N)); if (vK > .5) l += uLampC * (1.1 + .9 * uNight) * vL * (.9 + .5 * abs(N.z)); o = vec4(airOver(l, vP, cameraPosition), 1); }` }));
    this.mesh.frustumCulled = false; this.mesh.layers.set(1); this.mesh.name = "lamps along the way"; this.mesh.visible = false; place.scene.add(this.mesh); this.glow = Array.from({ length: 4 }, () => ({ at: new THREE.Vector3(0, -99, 0), reach: 0 })); place.lampList.push(...this.glow);
  }
  light(id) {
    const m = this.guests.mine, me = this.live.guests.get(this.live.me), q = placeOf(id), line = walkLine([m.x, m.z], me.place, id, q.spots[q.front ?? 0]), pts = []; let left = 2.6;
    for (let i = 1; i < line.length && pts.length < MOST; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue; while (left < L && pts.length < MOST) { const k = left / L, s = 0.5, x = ax + (bx - ax) * k - (bz - az) / L * s, z = az + (bz - az) * k + (bx - ax) / L * s, y = floorAt(x, z, 1); if (y > -0.05) pts.push([x, y, z]); left += EVERY; } left -= L; }
    if (pts.length < 6) return; pts.forEach((p, i) => this.at.setXYZ(i, ...p)); this.at.needsUpdate = true; this.pts = pts; this.g.instanceCount = pts.length; this.to = id; this.t = 0; this.looks = true; this.yaw = undefined; this.mesh.visible = true; this.place.dissolve(0.8);
    this.box = el("div", { class: "offered", role: "status" }, el("span", {}, `Lamps are being lit along the way to ${q.name}`), btn(null, "Follow the lamps", () => { this.told(true); this.looks = true; this.yaw = undefined; this.ui.do({ go: id }, { quiet: true }); }), el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: () => this.told() })); this.ui.captions.before(this.box); this.hint(false);
  }
  // They've answered, or it's been long enough: the words go, and the lamps too unless they're being followed.
  told(goes) { this.box?.remove(); this.box = null; this.hint(true); if (!goes && this.t < STAYS) this.t = STAYS; this.follows = goes; }
  // How to walk is said at the foot till somebody has; it makes room for this, which is a way of walking too.
  hint(shown) { if (this.ui.hinted) this.ui.hinted.style.display = shown ? "" : "none"; }
  tell(now, dt) {
    const m = this.guests.mine, me = this.live.guests.get(this.live.me), ui = this.ui, at = me && me.path.at(-1)[2] < now ? me.place : null /* a guest has a place's name from when they set out for it */, still = m && me && !this.guests.place.hallNow.flight /* nor while the hall's going, or in, the air */ && ["terrace", "stage"].includes(at) && !(m.speed > 0.05) && !me.act?.name?.match(/dance|opera/) && !ui.flies && !ui.sheet && !ui.rite && !ui.attending && !ui.place.below && !ui.offered && !ui.unfinished?.up && !ui.aloud?.first /* what somebody has just done comes before somewhere to go */ && ui.cam.mode === "self";
    if (at && at !== this.at_) { this.at_ = at; went(at); if (this.to === at) { this.follows = false; this.t = Math.max(this.t, STAYS - 4); } }
    if (!this.to) { this.rest = Math.max(0, this.rest - dt); this.stood = still ? this.stood + dt : 0; if (this.stood > (ui.settling ? SETTLED : STOOD) && !this.rest) { this.stood = 0; const had = been(), id = TO.find(x => !had.includes(x)); if (id) this.light(id); else this.rest = 1e9; } return; }
    if (!me || ui.rite || (ui.sheet && this.t > 3 || ui.flies || ui.riding) && !this.follows || this.box && me.act?.name?.match(/dance|opera/) /* they've chosen something else, and it turned the picture away from it */) { this.looks = false; this.told(); } if (!this.follows || this.t < STAYS - 6) this.t += dt; const n = this.pts.length, on = this.t * 5.5, off = Math.max(0, this.t - STAYS) * 16; this.own.uTill.value.set(Math.min(n + 1, on), off); if (this.box && this.t > STAYS - 8 && !this.follows) this.told();
    // The look comes round to them as they're lit, and goes along behind whoever follows; a drag of their own ends that.
    const cam = ui.cam; if (this.looks && m && cam.mode === "self") { if (cam.yaw !== this.yaw && this.yaw !== undefined) this.looks = false; else { const p = this.pts[Math.min(n - 1, 5)], to = this.follows ? (me.path.at(-1)[2] > now ? (this.guests.all.get(me.id)?.heading ?? 0) + Math.PI : cam.yaw) : Math.atan2(m.x - p[0], m.z - p[2]), d = Math.atan2(Math.sin(to - cam.yaw), Math.cos(to - cam.yaw)); this.yaw = cam.yaw += d * Math.min(1, dt * (this.follows ? 1.6 : 1.1)); if (!this.follows && this.t > 5) this.looks = false; } }
    const near = this.pts.map((p, i) => [i, m ? Math.hypot(p[0] - m.x, p[2] - m.z) : 99]).filter(([i]) => i < on - 1 && i > off).sort((a, b) => a[1] - b[1]); this.glow.forEach((l, j) => { const q = near[j * 2]; if (q) { const p = this.pts[q[0]]; l.at.set(p[0], p[1] + 0.16, p[2]); l.reach = 2.6; } else l.reach = 0; });
    if (off > n + 1) { this.to = null; this.follows = false; this.mesh.visible = false; this.rest = REST; for (const l of this.glow) l.reach = 0; }
  }
}
