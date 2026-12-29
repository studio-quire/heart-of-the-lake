// The measure of somebody: joints, widths at each height and movement are web/people's; head, neck and shoulders are ours. A head is in its
// sculptor's millimetres (x to their left, y back, z up, from between the eyes, irises 63 apart), and `face` puts a point of it where it is at rest.
import { measure as before, BONES, B, oldness, choice } from "../people/shape.js";
export { BONES, B, oldness, choice };

/** Where lips meet another's: the foremost of them, a hair within, young and at eighty-five. It was a guess once, and every kiss was a centimetre short. */
function lips(face) {
  if (face.lips) return face.lips; const z0 = face.mouth[0][1], S = 0.02, P = face.position; let at = -1; for (let i = 0; i < face.points; i++) if (Math.abs(P[i * 3] * S) < 4 && Math.abs(P[i * 3 + 2] * S - z0) < 7 && (at < 0 || P[i * 3 + 1] < P[at * 3 + 1])) at = i;
  const y = P[at * 3 + 1] * S + 1.5; return (face.lips = [[0, y, z0], [0, y + face.aged[at * 3 + 1] * S, z0 + face.aged[at * 3 + 2] * S]]);
}
export function measure(build, seed, face) {
  const m = before(build, seed), { k, H, f } = m, J = m.joints, kw = Math.pow(k, 0.75), mm = (m.mm = 1.07e-3 * Math.pow(k, 0.45) * face.size), top = face.skull[0][2] + face.skull[1][2] - 7;
  m.head = 1.075 * mm; // what the acts call a face's millimetre
  const eye = H - top * mm, z = -0.035 * kw + 15 * mm; m.eyes = [0, eye, z + 75 * mm];
  J.head = [0, eye - 37 * mm, z]; J.neck = [0, Math.max(eye - 148 * mm, 1.38 * k), -0.037 * kw];
  m.face = (p) => [p[0] * mm, eye + p[2] * mm, m.eyes[2] - p[1] * mm]; m.way = (n) => [n[0], n[2], -n[1]];
  const sx = 0.157 * f.sh * kw, sy = 1.365 * k, { lean, up, fore } = m.arm;
  for (const [s, g] of [["L", 1], ["R", -1]]) { J["clav" + s] = [g * 0.03 * kw, 1.40 * k, -0.01]; J["arm" + s] = [g * sx, sy, -0.022]; J["fore" + s] = [g * (sx + Math.sin(lean) * up), sy - Math.cos(lean) * up, -0.022]; J["hand" + s] = [g * (sx + Math.sin(lean) * (up + fore)), sy - Math.cos(lean) * (up + fore), -0.022]; }
  const lip = lips(face), land = (p) => [m.face(p), m.face(p)]; m.land = { mouth: lip.map((p) => m.face(p)), brow: land([0, -25, 20]), chin: land([0, -30, face.mouth[0][1] - 34]) }; m.fold = (H * 991) % 6.28; m.ear = face.ear; return m;
}
