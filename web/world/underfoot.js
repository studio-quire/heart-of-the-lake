// The soft dark under whoever stands somewhere. The sun throws people's shadows; after it's gone, and wherever it doesn't reach, nothing did, and everybody seemed to float a little.
// One flat round for each, all drawn at once, for whole bodies and far figures alike, and the tame crane. (Claude Opus 5.6)
import * as THREE from "three";
import { paint } from "/place/gl.js";

const LOW = new Set(["sit", "kneel", "sew", "doze", "release", "flowers", "round"]), LIFT = 0.012; // who takes up more floor than when they stand; metres over the boards
const VERTEX = /* glsl */`
in vec4 aSpot; in vec2 aHow; out vec3 vP; out vec2 vQ; out float vMuch;
void main() {
  vQ = position.xz; vMuch = aHow.y; vec3 mid = (modelMatrix * vec4(aSpot.xyz, 1.)).xyz; vec2 away = vec2(0.); // away from the lanterns round them, the nearest most
  for (int i = 0; i < 14; i++) { vec4 L = uLamps[i]; vec2 d = mid.xz - L.xz; float m = dot(d, d) + 1.; if (L.w != 0. && m < L.w * L.w) away += d / (m * sqrt(m)) * (1. - m / (L.w * L.w)); }
  float lean = length(away); away = lean > 1e-4 ? away / lean * min(.30, lean * 6.) * uLampOn : vec2(0.);
  vec4 w = modelMatrix * vec4(aSpot.xyz + vec3(position.x, 0., position.z) * aHow.x, 1.); w.xz += away * (.5 + .5 * dot(normalize((w.xz - mid.xz) + 1e-5), normalize(away + 1e-5))); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
// As dark as it gets to the hem of a robe, .35 m or so, and gone half a metre past it. Where the sun is on the floor there's a real shadow, and this keeps back.
const FRAGMENT = /* glsl */`
in vec3 vP; in vec2 vQ; in float vMuch;
void main() { float r = length(vQ); if (r > 1. || vMuch <= 0.) discard; float near = smoothstep(1., .42, r), sun = sunAt(vP, vec3(0., 1., 0.)) * cloudShade(vP.xz) * smoothstep(.02, .5, lum(uSunC)), far = distance(vP, cameraPosition);
  o = vec4(vec3(.035, .018, .030) * (1. - uNight * .4), vMuch * mix(.52, .90, uNight) * near * (1. - .75 * sun) * exp(-far * .012)); }`;

export class Underfoot {
  static of(place) { return (place.underfoot ??= new Underfoot(place)); }
  constructor(place) {
    this.place = place;
    const flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m = paint({ vertex: VERTEX, fragment: FRAGMENT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    this.sets = [place.scene, place.hall].map((home) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", flat.attributes.position); g.setIndex(flat.index); g.instanceCount = 0; const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.layers.set(1); q.renderOrder = -1; home.add(q); const s = { home, q, room: 0 }; this.grow(s, 64); return s; });
  }
  grow(s, n) { s.room = n; s.spot = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); s.how = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage); s.q.geometry.setAttribute("aSpot", s.spot); s.q.geometry.setAttribute("aHow", s.how); delete s.q.geometry._maxInstanceCount; /* three keeps the first room there was, and draws no more than that */ }
  /** Once a frame. all: Guests' own, { at, body, how, speed, playing }. Whoever's off the ground, afloat or in the water has none. */
  tell(all) {
    const bird = this.place.cranes?.userData.tame, its = this.place.apart ? this.place.hall : this.place.scene; all = [...all]; // gone through once for each ground, and a map's values can be gone through only once
    for (const s of this.sets) {
      const on = []; for (const b of all) if (b.body?.object.parent === s.home && (!b.body.stand || b.body.look || b.body.peg) /* somebody's there to be seen */ && b.body.object.visible && !b.through && b.how === "walk" && b.dry) on.push(b); const n = on.length + (bird && s.home === its ? 1 : 0); if (n > s.room) this.grow(s, n + 32);
      on.forEach((b, i) => { const p = b.at, m = b.body.mover?.root, low = LOW.has(b.doing); s.spot.setXYZW(i, m ? m[0] : p.x, p.y + LIFT, m ? m[2] : p.z, 0); /* a whole body may have stepped closer to somebody than it was told to be */ s.how.setXY(i, low ? 1.15 : 1, 1); }); if (n > on.length) { s.spot.setXYZW(n - 1, bird.x, bird.y + LIFT, bird.z, 0); s.how.setXY(n - 1, 0.8, 0.8 * Math.max(0, 1 - bird.up / 0.7)); } /* less of it than of a robe, and less again as it leaps */ s.spot.needsUpdate = s.how.needsUpdate = n > 0; s.q.geometry.instanceCount = n; s.q.visible = n > 0;
    }
  }
}
