// The paper lanterns that go up from the flying hall as a century turns (shared/lanterns.js says where each is): tied at the rim,
// rising, hanging far up among the stars for years, and coming down by somebody. All of them are one drawing. Fetched when there's one to draw. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, U } from "../gl.js";
import { floorAt, ground } from "../floor.js";
import { lanternAt } from "/shared/lanterns.js";
import { lampsLow } from "/shared/rising.js";
import { WORDS } from "/shared/words.js";

const MOST = 160, LIT = 10, TALL = 0.78;
// A paper bag open at the foot, a little wider above than below, with a flame in its mouth; and the thread it's held by. aK: 0 paper, 1 flame, 2 thread.
function shape() {
  const p = [], k = [], ix = [], put = (x, y, z, kind) => (p.push(x, y, z), k.push(kind), p.length / 3 - 1), N = 14, R = [[0.00, 0.150], [0.05, 0.158], [0.22, 0.200], [0.44, 0.236], [0.60, 0.238], [0.70, 0.200], [0.755, 0.120], [TALL, 0.0]];
  R.forEach(([y, r]) => { for (let i = 0; i <= N; i++) { const a = i / N * 6.28318; put(Math.cos(a) * r, y, Math.sin(a) * r, 0); } }); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  for (const a of [0, 1.5708]) { const c = Math.cos(a), s = Math.sin(a), o = put(-0.035 * c, 0.02, -0.035 * s, 1); put(0.035 * c, 0.02, 0.035 * s, 1); put(0, 0.17, 0, 1); ix.push(o, o + 1, o + 2); }
  const o = put(-1, 0, 0, 2); put(1, 0, 0, 2); put(-1, 1, 0, 2); put(1, 1, 0, 2); ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix); return g;
}
export class Paper {
  constructor(place) {
    this.place = place; const g = shape(); this.at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); this.tie = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); this.dye = [0, 1].map(() => new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3));
    g.setAttribute("aAt", this.at.setUsage(THREE.DynamicDrawUsage)); g.setAttribute("aTie", this.tie.setUsage(THREE.DynamicDrawUsage)); g.setAttribute("aDye", this.dye[0]); g.setAttribute("aDye2", this.dye[1]); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, paint({ side: THREE.DoubleSide,
      // aAt: where its foot is, and a number of its own; aTie: where its thread is tied, and whether it is
      vertex: /* glsl */`in float aK; in vec4 aAt, aTie; in vec3 aDye, aDye2; out vec3 vP, vN, vD, vD2; out vec3 vL; flat out float vK, vS;
        void main() { vec3 p = position; float s = aAt.w * 6.2832, far = distance(aAt.xyz, cameraPosition), big = max(1., far * .0042 / .24);                                  // never so small that it isn't there
          vL = p; vK = aK; vS = aAt.w; vD = aDye; vD2 = aDye2; vec3 w;
          if (aK > 1.5) { vec3 a = aAt.xyz, b = aTie.xyz, q = mix(b, a, p.y); q.y -= .10 * sin(p.y * 3.1416); vec3 side = normalize(cross(a - b, cameraPosition - q)); w = q + side * p.x * max(.004, far * .0006); if (aTie.w < .5) w = vec3(0., -999., 0.); vN = vec3(0, 1, 0); }
          else { float t = .07 * sin(uTime * .8 + s), u = .07 * sin(uTime * .63 + s * 2.); p.xy = mat2(cos(t), sin(t), -sin(t), cos(t)) * p.xy; p.zy = mat2(cos(u), sin(u), -sin(u), cos(u)) * p.zy; float c = cos(s + uTime * .05), d = sin(s + uTime * .05); p.xz = mat2(c, d, -d, c) * p.xz; if (aK > .5) p.y *= .8 + .3 * sin(uTime * 13. + s * 9.) * sin(uTime * 7.1 + s); w = aAt.xyz + p * big; vN = vec3(p.x, .05, p.z); }
          vP = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1); }`,
      fragment: /* glsl */`in vec3 vP, vN, vD, vD2, vL; flat in float vK, vS;
        void main() { vec3 l; float lit_ = mix(.30, 1., uNight);
          if (vK > 1.5) l = lit(vec3(.35, .25, .16), vP, vec3(0, 1, 0), 0., 1., 1.); else if (vK > .5) l = vec3(3.2, 2.1, .9) * (.5 + .5 * lit_);
          else { vec3 N = normalize(vN); float y = vL.y / ${TALL.toFixed(2)}, a = atan(vL.z, vL.x), n = noise(vec2(a * 3., vL.y * 9.) + vS * 40.).r, f = noise(vec2(a * 14., vL.y * 30.) + vS * 90.).g, rib = smoothstep(.10, .03, abs(fract(a / 6.2832 * 4. + .125) - .5));
            /* the paper takes the flame from below: brightest a third of the way up, amber at the crown; its foot is bound in two of its owner's five colours */
            float up = exp(-pow((y - .30) / .42, 2.)); vec3 paper = vec3(.93, .80, .58) * (.86 + .22 * n + .08 * f), glow = mix(vec3(.95, .30, .07), vec3(1.55, .92, .36), up) * (.80 + .32 * n) * (.94 + .06 * sin(uTime * 9. + vS * 50.));
            float band = smoothstep(.135, .125, y), two = smoothstep(.165, .155, y) * step(.142, y); vec3 dye = band > .5 ? vD : vD2; float b = max(band, two); paper = mix(paper, dye, b * .9); glow = mix(glow, dye * 1.5 + dye * vec3(.5, .25, .08), b * .92); glow *= 1. - .45 * rib;
            float far = length(vP - cameraPosition); glow *= 1. + .9 * smoothstep(30., 220., far) * uNight; l = lit(paper, vP, N, .7, 1., sunAt(vP, N)) * .75 + glow * lit_; }
          o = vec4(airOver(l, vP, cameraPosition), 1); }` }));
    this.mesh.frustumCulled = false; this.mesh.name = "paper lanterns"; this.mesh.layers.enable(4); this.dyed = []; this.lamps = Array.from({ length: LIT }, () => ({ at: new THREE.Vector3(0, -99, 0), reach: 0 })); place.lampList.push(...this.lamps);
  }
  /** list: the traces there are of the kind "sky". */
  show(list) { this.list = list.slice(-MOST); this.list.forEach((q, i) => [0, 1].forEach(j => { const c = new THREE.Color(WORDS[q.wearing?.[j]]?.colour ?? "#b8452e"); this.dye[j].setXYZ(i, c.r, c.g, c.b); })); this.dye.forEach(d => (d.needsUpdate = true)); }
  /** Where one of them is, as whoever's looking counts it. */
  where(q) { if (!q || this.now === undefined) return null; const s = lanternAt(q, this.now, this.finds); if (!s) return null; const v = new THREE.Vector3(...s.at), P = this.place; return s.side === "hall" ? P.ofHall(v) : P.ofLake(v); }
  // Where one that's coming down is bound: beside whoever it's for, wherever they've got to.
  finds = q => { const f = q.falls, g = q.state === "sky" && this.place.folkAt?.(f.to), x = g ? g.x + Math.sin((g.facing ?? 0) + 0.5) * 1.1 : f.x, z = g ? g.z + Math.cos((g.facing ?? 0) + 0.5) * 1.1 : f.z; return [x, Math.max(ground.as(f.side, () => floorAt(x, z, g ? g.y + 0.5 : f.y === undefined ? undefined : f.y + 0.5)), U.uLevel.value) + 0.03, z]; };
  tell(now) {
    this.now = now;
    const P = this.place, h = P.hall.matrixWorld, v = this.v ??= new THREE.Vector3(), near = []; let n = 0; for (const q of this.list ?? []) { if (q.state === "found" && now > q.until) continue;
      const s = lanternAt(q, now, this.finds); if (!s) continue; v.set(...s.at); if (s.side === "hall") v.applyMatrix4(h); this.at.setXYZW(n, v.x, v.y, v.z, ((parseInt(q.id.slice(1), 36) || 7) % 997) / 997); const x = v.x, y = v.y, z = v.z; near.push([x, y + 0.25, z]);
      if (s.tied) { v.set(q.x, 0.62, q.z).applyMatrix4(h); this.tie.setXYZW(n, v.x, v.y, v.z, 1); } else this.tie.setXYZW(n, x, y, z, 0); n++; }
    this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; this.at.needsUpdate = this.tie.needsUpdate = true;
    // The nearest few light what's round them. Only fourteen lights are drawn, so with a rim full of these they leave most to the hall's own lamps, and take their places stroke by stroke as those go down.
    const e = P.eye.value, few = LIT / 2 + Math.round(LIT / 2 * (1 - lampsLow(now))); near.sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y, a[2] - e.z) - Math.hypot(b[0] - e.x, b[1] - e.y, b[2] - e.z)); this.lamps.forEach((l, i) => { const on = near[i] && i < few; l.reach = on ? -5.5 : 0; if (on) l.at.set(...near[i]); else l.at.set(0, -99, 0); });
  }
}
