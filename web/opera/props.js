// The few things on the stage: the sail that a life is sewn into, an oar, a lamp, a basin, a child, and the boat that comes
// ashore with nobody in it.
import * as THREE from "three";
import { floorAt } from "/place/floor.js";
import { U } from "/place/gl.js";

// three's own cloth and wood, lit by the lake's lamps as well (they aren't three's lights: place/gl.js).
const lamplit = m => {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uLamps: U.uLamps, uLampC: U.uLampC, uLampOn: U.uLampOn });
    s.vertexShader = "varying vec3 vLampP, vLampN;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvLampP = (modelMatrix * vec4(transformed, 1.)).xyz; vLampN = normalize(mat3(modelMatrix) * objectNormal);");
    s.fragmentShader = "varying vec3 vLampP, vLampN; uniform vec4 uLamps[14]; uniform vec3 uLampC; uniform float uLampOn;\n" + s.fragmentShader.replace("#include <opaque_fragment>", `
      { vec3 lit = vec3(0.); for (int i = 0; i < 14; i++) { vec4 L = uLamps[i]; if (L.w <= 0.) continue; vec3 d = L.xyz - vLampP; float m = dot(d, d), R = L.w * L.w; if (m > R) continue; float f = 1. - m / R; lit += uLampC * f * f / (m + .5) * (abs(dot(normalize(vLampN), d) / sqrt(m)) + .4) / 1.4; }
        outgoingLight += diffuseColor.rgb * (lit * uLampOn * 3.2 + vec3(.10, .060, .040) * uLampOn); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "lamplit"; return m;
};
const V = (x, y, z) => new THREE.Vector3(x, y, z), cloth = (o = {}) => lamplit(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o })), wood = lamplit(new THREE.MeshLambertMaterial({ color: new THREE.Color("#5a2a1c") }));
const pole = (r0, r1, len, m = wood) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 10), m); x.castShadow = true; return x; };

// What each piece was, in the order she sewed them on. The first is the print of a hand.
const PIECES = [
  ["#c9d3cf", "hand"], ["#7d8f86", "stripe"], ["#a9563c", ""], ["#6f86a0", "check"], ["#d9c7a0", ""], ["#8c2026", "flower"], ["#94262a", ""], ["#4a6b7c", "stripe"], ["#cdb48a", "check"], ["#9a3030", "flower"], ["#8a1f26", ""],
  ["#e6e2d6", "salt"], ["#8f2028", "veil"], ["#f0eadb", "sleeve"], ["#d9a62e", "flag"], ["#8b7350", "patch"],
];
export class Sail {
  constructor(place) {
    this.group = new THREE.Group(); this.group.position.set(-3.15, floorAt(-3.15, 2.75), 2.75); this.group.rotation.y = 1.18; place.hall.add(this.group);
    this.canvas = document.createElement("canvas"); this.canvas.width = 768; this.canvas.height = 1024; this.map = new THREE.CanvasTexture(this.canvas); this.map.colorSpace = THREE.SRGBColorSpace; this.map.anisotropy = 4;
    const g = new THREE.PlaneGeometry(2.5, 2.9, 18, 20); this.flat = g.attributes.position.array.slice(); this.mesh = new THREE.Mesh(g, cloth({ map: this.map, alphaTest: 0.5, color: new THREE.Color(0.62, 0.60, 0.56) })); this.mesh.position.set(0.1, 1.85, 0.05); this.mesh.castShadow = true;
    const mast = pole(0.055, 0.04, 3.7); mast.position.set(-0.35, 1.85, -0.02); const foot = pole(0.24, 0.16, 0.16); foot.position.set(-0.35, 0.08, -0.02); this.group.add(mast, foot, this.mesh); this.battens = [];
    for (let i = 0; i < 6; i++) { const b = pole(0.016, 0.016, 2.6); b.rotation.z = Math.PI / 2; b.position.set(0.1, 0.42 + i * 0.575, 0.02); this.group.add(b); this.battens.push(b); }
  }
  tell(n, torn, t) {
    if (n !== this.n || torn !== this.torn) { this.n = n; this.torn = torn; this.draw(n, torn); }
    const p = this.mesh.geometry.attributes.position, w = U.uWind?.value, blow = 0.05 + 0.02 * Math.min(8, w ? Math.hypot(w.x ?? 0, w.y ?? 0) : 2);
    for (let i = 0; i < p.count; i++) { const x = this.flat[i * 3], y = this.flat[i * 3 + 1], between = Math.abs(Math.sin((y + 1.45) / 2.9 * Math.PI * 5)); p.array[i * 3 + 2] = between * blow * (1 + 0.35 * Math.sin(t * 1.3 + x * 1.7 + y)) + 0.012 * Math.sin(t * 2.1 + y * 3 + x * 2); }
    p.needsUpdate = true; if (!((this.k = (this.k ?? 0) + 1) % 6)) this.mesh.geometry.computeVertexNormals();
  }
  end() { this.group.removeFromParent(); this.map.dispose(); }
  // Sixteen places, four across and four down, each cut a little crooked; sewn with long stitches.
  draw(n, torn) {
    const c = this.canvas.getContext("2d"), W = 768, H = 1024; c.clearRect(0, 0, W, H); let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, X = i => W * i / 4, Y = j => H * j / 4;
    const order = [5, 6, 9, 10, 1, 2, 13, 14, 4, 7, 8, 11, 0, 3, 12, 15];
    for (let k = 0; k < Math.min(n, 16); k++) {
      const q = order[k], i = q % 4, j = q >> 2, x0 = X(i) - 9 + r() * 14, y0 = Y(j) - 9 + r() * 14, x1 = X(i + 1) + 9 - r() * 14, y1 = Y(j + 1) + 9 - r() * 14, [colour, what] = PIECES[k], w = x1 - x0, h = y1 - y0; c.save();
      c.beginPath(); c.moveTo(x0, y0 + r() * 9); c.lineTo(x1, y0 + r() * 9); c.lineTo(x1 - r() * 9, y1); c.lineTo(x0 + r() * 9, y1 - r() * 9); c.closePath(); c.fillStyle = colour; c.fill(); c.clip();
      for (let a = 0; a < 90; a++) { c.fillStyle = `rgba(${a % 2 ? "255,245,225" : "40,20,10"},${0.03 + 0.03 * r()})`; a % 3 ? c.fillRect(x0, y0 + r() * h, w, 1.5) : c.fillRect(x0 + r() * w, y0, 1.5, h); }
      const line = (col, wd) => { c.strokeStyle = col; c.lineWidth = wd; };
      if (what === "stripe") for (let a = 0; a < w; a += 26) { c.fillStyle = "rgba(240,230,205,.35)"; c.fillRect(x0 + a, y0, 9, h); }
      if (what === "check") { c.fillStyle = "rgba(245,235,210,.28)"; for (let a = 0; a < w; a += 34) c.fillRect(x0 + a, y0, 13, h); for (let a = 0; a < h; a += 34) c.fillRect(x0, y0 + a, w, 13); }
      if (what === "flower") for (let a = 0; a < 7; a++) { const fx = x0 + r() * w, fy = y0 + r() * h; c.fillStyle = "rgba(232,184,92,.75)"; for (let b = 0; b < 5; b++) { c.beginPath(); c.ellipse(fx + 11 * Math.cos(b * 1.257), fy + 11 * Math.sin(b * 1.257), 9, 6, b * 1.257, 0, 7); c.fill(); } }
      if (what === "veil") { line("rgba(240,196,96,.9)", 5); c.strokeRect(x0 + 20, y0 + 20, w - 40, h - 40); c.font = "bold 92px 'Lake Kai', serif"; c.fillStyle = "rgba(240,196,96,.9)"; c.textAlign = "center"; c.fillText("囍", x0 + w / 2, y0 + h / 2 + 32); }
      if (what === "salt") { c.fillStyle = "rgba(255,255,255,.7)"; for (let a = 0; a < 60; a++) c.fillRect(x0 + r() * w, y0 + r() * h, 3, 3); }
      if (what === "sleeve") { line("rgba(120,160,170,.7)", 4); for (let a = 0; a < 4; a++) { c.beginPath(); c.arc(x0 + w * 0.5, y0 + h + 30, 60 + a * 42, 3.4, 6.0); c.stroke(); } }
      if (what === "flag") { c.fillStyle = "rgba(150,30,28,.85)"; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0 + h / 2); c.lineTo(x0, y1); c.fill(); }
      if (what === "patch") for (let a = 0; a < 6; a++) { c.fillStyle = ["#6d5b43", "#a08a63", "#7d7a5e"][a % 3]; c.fillRect(x0 + (a % 3) * w / 3 + 6, y0 + (a > 2) * h / 2 + 6, w / 3 - 12, h / 2 - 12); }
      if (what === "hand") hand(c, x0 + w / 2, y0 + h * 0.60, Math.min(w, h) * 0.46);
      c.restore(); c.save(); c.setLineDash([11, 9]); line("rgba(60,34,22,.75)", 3); c.strokeRect(x0 + 9, y0 + 9, w - 18, h - 18); c.restore();
    }
    if (torn) { c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.moveTo(W * 0.98, H * 0.30); c.lineTo(W * 0.52, H * 0.42); c.lineTo(W * 0.60, H * 0.45); c.lineTo(W * 0.44, H * 0.55); c.lineTo(W * 0.99, H * 0.50); c.fill(); c.restore(); }
    this.map.needsUpdate = true;
  }
}
/** The print of a dyer's hand. */
export function hand(c, x, y, s) {
  c.save(); c.translate(x, y); c.rotate(-0.12); c.fillStyle = "#1f6673"; c.strokeStyle = "#1f6673"; c.globalAlpha = 0.86; c.beginPath(); c.ellipse(0, 0, s * 0.40, s * 0.44, 0, 0, 7); c.fill(); c.lineCap = "round";
  for (const [a, len, w, ox] of [[-0.42, 0.62, 0.15, -0.28], [-0.12, 0.78, 0.165, -0.10], [0.08, 0.80, 0.165, 0.09], [0.30, 0.68, 0.15, 0.27]]) { c.lineWidth = s * w; c.beginPath(); c.moveTo(s * ox, -s * 0.30); c.lineTo(s * ox + Math.sin(a) * s * len, -s * 0.30 - Math.cos(a) * s * len); c.stroke(); }
  c.lineWidth = s * 0.18; c.beginPath(); c.moveTo(s * 0.26, s * 0.10); c.lineTo(s * 0.74, -s * 0.26); c.stroke(); c.restore();
}

export class Oar {
  constructor(place) { this.g = new THREE.Group(); const shaft = pole(0.026, 0.021, 1); this.shaft = shaft; const blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1, 0.022), wood); blade.castShadow = true; this.blade = blade; this.g.add(shaft, blade); place.scene.add(this.g); }
  tell({ from, to }) {   // the grip, and where it goes under; the floor is the water
    this.g.visible = true; const a = V(...from), b = V(...to), d = b.clone().sub(a), y = floorAt(a.x, a.z, a.y) + 0.015, k = Math.min(1, (a.y - y) / Math.max(0.01, a.y - b.y)); b.copy(a).addScaledVector(d, k); const L = a.distanceTo(b), u = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), u);
    this.shaft.position.copy(a).addScaledVector(u, L * 0.36); this.shaft.scale.y = L * 0.80; this.shaft.quaternion.copy(q); this.blade.position.copy(a).addScaledVector(u, L * 0.86); this.blade.scale.y = L * 0.28; this.blade.quaternion.copy(q);
  }
  hide() { this.g.visible = false; }
  end() { this.g.removeFromParent(); this.shaft.geometry.dispose(); this.blade.geometry.dispose(); }
}

export class Lamp {
  constructor(place, x, y, z) {
    this.g = new THREE.Group(); this.g.position.set(x, y, z); const foot = pole(0.10, 0.06, 0.05), stem = pole(0.018, 0.018, 0.42), dish = pole(0.05, 0.085, 0.035); foot.position.y = 0.025; stem.position.y = 0.24; dish.position.y = 0.46;
    this.flame = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 4.6, 1.3) })); this.flame.position.y = 0.515; this.flame.scale.y = 2.1;
    const c = document.createElement("canvas"); c.width = c.height = 128; const x2 = c.getContext("2d"), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,190,100,.75)"); gr.addColorStop(0.3, "rgba(255,140,60,.22)"); gr.addColorStop(1, "rgba(255,120,40,0)"); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false })); this.halo.position.y = 0.53;
    this.g.add(foot, stem, dish, this.flame, this.halo); place.scene.add(this.g); this.place = place; this.lit = { at: V(x, y + 0.62, z), reach: 3 }; place.lampList.push(this.lit);
  }
  tell(k, t) { const f = k * (1 + 0.07 * Math.sin(t * 11.3) * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 23)); this.flame.scale.set(0.8 + 0.3 * f, 1.4 + 1.2 * f, 0.8 + 0.3 * f); this.halo.scale.setScalar(0.5 + 1.1 * f); this.lit.reach = 1.6 + 2.2 * f; }
  end() { this.g.removeFromParent(); this.place.lampList = this.place.lampList.filter(l => l !== this.lit); }
}

export class Basin {
  constructor(place, x, y, z) {
    this.g = new THREE.Group(); this.g.position.set(x, y, z); const side = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.20, 28, 1, true), new THREE.MeshLambertMaterial({ color: new THREE.Color("#8a5a34"), side: THREE.DoubleSide })); side.position.y = 0.10; side.castShadow = true;
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.325, 28), new THREE.MeshLambertMaterial({ color: new THREE.Color("#6f97a0") })); water.rotation.x = -Math.PI / 2; water.position.y = 0.155;
    const c = document.createElement("canvas"); c.width = c.height = 256; const q = c.getContext("2d"); q.fillStyle = "#f0ebe0"; q.fillRect(0, 0, 256, 256); hand(q, 128, 150, 120); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.PlaneGeometry(0.46, 0.46, 12, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), out = Math.max(0, Math.hypot(X, Y) - 0.16); p.setZ(i, 0.012 * Math.sin(X * 21 + Y * 9) + 0.010 * Math.sin(Y * 27) + out * 0.35); } g.computeVertexNormals();
    const rag = new THREE.Mesh(g, cloth({ map })); rag.rotation.set(-Math.PI / 2, 0, -0.5); rag.position.set(-0.02, 0.185, 0); rag.castShadow = true; this.g.add(side, water, rag); place.scene.add(this.g);
  }
  end() { this.g.removeFromParent(); }
}

export class Child {
  constructor(place) {
    this.g = new THREE.Group(); const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), P = ["#a9563c", "#6f86a0", "#cbb68c", "#96242a", "#7d8f86", "#b79c72", "#4a6b7c", "#a83434", "#c0902c"]; for (let i = 0; i < 36; i++) { x.fillStyle = P[(i * 5 + (i / 6 | 0) * 2) % 9]; x.fillRect((i % 6) * 43, (i / 6 | 0) * 43, 43, 43); x.strokeStyle = "rgba(50,28,18,.6)"; x.setLineDash([5, 4]); x.strokeRect((i % 6) * 43 + 3, (i / 6 | 0) * 43 + 3, 37, 37); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const wrap = [[0, -0.25], [0.045, -0.245], [0.072, -0.20], [0.088, -0.12], [0.096, -0.03], [0.090, 0.06], [0.076, 0.115], [0.074, 0.14], [0.082, 0.18], [0.078, 0.225], [0.055, 0.255], [0, 0.265]].map(([r, y]) => new THREE.Vector2(r, y));
    this.body = new THREE.Mesh(new THREE.LatheGeometry(wrap, 22), cloth({ map, color: new THREE.Color(0.6, 0.57, 0.52) })); this.body.rotation.x = Math.PI / 2; this.body.scale.set(1, 1, 0.86); this.body.castShadow = true;
    const skin = new THREE.MeshLambertMaterial({ color: new THREE.Color("#dba585") }), dark = new THREE.MeshLambertMaterial({ color: new THREE.Color("#3a2018") }), face = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 14), skin); face.position.set(0, 0.036, 0.185); face.scale.set(0.92, 0.80, 1.05);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), dark); e.position.set(s * 0.021, 0.0795, 0.188); e.scale.set(1.5, 0.3, 0.35); this.g.add(e); } const m = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshLambertMaterial({ color: new THREE.Color("#a8433c") })); m.position.set(0, 0.0775, 0.160); m.scale.set(1.2, 0.3, 0.7);
    this.g.add(this.body, face, m); place.scene.add(this.g); this.g.visible = false;
  }
  tell(p, held) {   // across her, its head in the crook of her left arm
    this.g.visible = held && p.object.visible; if (!this.g.visible) return; const j = p.m.joints, foot = p.rig.point("chest", [-0.10, j.chest[1] - 0.12, j.chest[2] + 0.24]), head = p.rig.point("chest", [0.20, j.chest[1] - 0.02, j.chest[2] + 0.22]), up = p.rig.point("chest", [0.05, j.chest[1] + 0.3, j.chest[2] + 0.75]), mid = V((foot[0] + head[0]) / 2, (foot[1] + head[1]) / 2, (foot[2] + head[2]) / 2);
    this.g.position.copy(mid); this.g.up.set(up[0] - mid.x, up[1] - mid.y, up[2] - mid.z).normalize(); this.g.lookAt(...head);
  }
  end() { this.g.removeFromParent(); }
}

export class Boat {
  constructor(place) { this.place = place; const m = new THREE.Mesh(place.built?.hull ?? new THREE.BoxGeometry(1.2, 0.4, 3.6), new THREE.MeshLambertMaterial({ color: new THREE.Color("#6a4028"), side: THREE.DoubleSide })); m.castShadow = true; m.scale.set(0.82, 0.8, 0.72); this.m = m; const oar = pole(0.026, 0.021, 2.6); oar.rotation.set(1.05, 0, 0.35); oar.position.set(0.35, 0.35, -2.1); m.add(oar); place.scene.add(m); }
  tell(go, s, t) {
    let i = 0; while (i + 1 < go.length && go[i + 1][0] <= s) i++; const a = go[i], b = go[i + 1] ?? a, k = b === a ? 0 : Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), e = k * (2 - k); const x = a[1] + (b[1] - a[1]) * e, z = a[2] + (b[2] - a[2]) * e;
    this.m.position.set(x, U.uLevel.value + 0.02 + 0.02 * Math.sin(t * 1.1), z); if (Math.hypot(b[1] - a[1], b[2] - a[2]) > 2) this.turn = Math.atan2(b[1] - a[1], b[2] - a[2]); this.m.rotation.set(0.015 * Math.sin(t * 0.9), (this.turn ?? -2) + 0.05 * Math.sin(t * 0.31), 0.03 * Math.sin(t * 1.3)); this.m.visible = Math.hypot(x, z) < 58;
  }
  end() { this.m.removeFromParent(); }
}
