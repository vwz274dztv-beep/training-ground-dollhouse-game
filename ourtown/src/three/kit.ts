// Original 3D shapes made in code. A model is one mesh with painted corners, so the iPad draws it in one go.
// Model space: x is right, y is away from you, z is up. done() turns it into the stage's space (y up, z towards you).
import { BoxGeometry, BufferGeometry, CapsuleGeometry, Color, Euler, Float32BufferAttribute, LatheGeometry, Matrix4, Mesh, MeshLambertMaterial, MeshPhongMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const PAINT = new MeshLambertMaterial({ vertexColors: true });
/** For wet, waxed and polished things: fruit, cars, gold. */
export const SHINE = new MeshPhongMaterial({ vertexColors: true, specular: '#5a5a5a', shininess: 46 });
/** The wind of the whole world. Leaves carry a number that says how far they swing. */
export const WIND = { value: 0 };
for (const m of [PAINT, SHINE]) m.onBeforeCompile = (s) => {
  s.uniforms.wind = WIND; s.vertexShader = `attribute float sway;\nuniform float wind;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
  if (sway > 0.0) {
    #ifdef USE_INSTANCING
      vec4 root = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    #else
      vec4 root = modelMatrix * vec4(floor(position.x * 0.4), 0.0, floor(position.z * 0.4), 1.0);
    #endif
    float gust = wind * 1.25 + root.x * 0.31 + root.z * 0.23, strong = 0.65 + 0.35 * sin(wind * 0.37 + root.x * 0.05);
    transformed.x += sway * strong * (sin(gust) + 0.35 * sin(gust * 2.3) + 0.5);
    transformed.z += sway * strong * 0.5 * cos(gust * 0.8);
    transformed.y += sway * 0.16 * sin(wind * 5.0 + position.x * 7.0 + position.z * 9.0);
  }`);
};
type V3 = [number, number, number];
interface Opt { rot?: V3; bev?: number; glow?: number; s?: V3 }
const UP = new Vector3(0, 0, 1);

export class Kit {
  private parts: BufferGeometry[] = [];
  private add(g: BufferGeometry, c: string, at: V3, o: Opt = {}, q?: Quaternion) {
    let n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'tone') n.deleteAttribute(k);
    n.clearGroups?.();
    const m = new Matrix4().compose(new Vector3(...at), q ?? new Quaternion().setFromEuler(new Euler(...(o.rot ?? [0, 0, 0]), 'ZYX')), new Vector3(...(o.s ?? [1, 1, 1])));
    n = n.applyMatrix4(m);
    const col = new Color(c).multiplyScalar(o.glow ?? 1), a = new Float32Array(n.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) { a[i] = col.r; a[i + 1] = col.g; a[i + 2] = col.b; }
    if (n.attributes.tone) { a.set(n.attributes.tone.array as Float32Array); n.deleteAttribute('tone'); }
    n.setAttribute('color', new Float32BufferAttribute(a, 3));
    this.parts.push(n);
    return this;
  }
  /** z is the bottom of the box. */
  box(x: number, y: number, z: number, w: number, d: number, h: number, c: string, o: Opt = {}) {
    const r = Math.min(o.bev ?? 0.04, w * 0.45, d * 0.45, h * 0.45);
    return this.add(r < 0.006 ? new BoxGeometry(w, d, h) : new RoundedBoxGeometry(w, d, h, r > 0.06 ? 3 : 2, r), c, [x, y, z + h / 2], o);
  }
  ball(x: number, y: number, z: number, r: number, c: string, s: V3 = [1, 1, 1], o: Opt = {}) {
    const n = r < 0.07 ? 8 : r < 0.2 ? 12 : 22;
    return this.add(new SphereGeometry(r, n, Math.ceil(n * 0.7)), c, [x, y, z], { ...o, s });
  }
  /** A round post, cup or cone with soft edges. */
  tube(x: number, y: number, z: number, r: number, h: number, c: string, o: Opt & { r2?: number; n?: number } = {}) {
    const t = o.r2 ?? r, b = Math.min(o.bev ?? 0.02, h * 0.45, r * 0.45, Math.max(0.003, t * 0.45));
    const pts = [[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [t, h / 2 - b], [Math.max(0, t - b), h / 2], [0, h / 2]].map(([a, k]) => new Vector2(a, k));
    const g = new LatheGeometry(pts, o.n ?? (r > 0.5 ? 40 : 20)).toNonIndexed();
    g.computeVertexNormals();
    if ((o.n ?? 20) > 8) smooth(g, x);
    return this.add(g.rotateX(Math.PI / 2), c, [x, y, z + h / 2], o);
  }
  link(a: V3, b: V3, r: number, c: string, o: Opt = {}) {
    const p = new Vector3(...a), d = new Vector3(...b).sub(p), l = d.length();
    return this.add(new CapsuleGeometry(r, l, 3, r < 0.05 ? 6 : 12).rotateX(Math.PI / 2), c, p.addScaledVector(d, 0.5).toArray() as V3, o, new Quaternion().setFromUnitVectors(UP, d.normalize()));
  }
  ring(x: number, y: number, z: number, R: number, r: number, c: string, o: Opt = {}) { return this.add(new TorusGeometry(R, r, 8, 30), c, [x, y, z], o); }
  /** A ball with everything on one side of a plane cut away: hair caps and big smiles. */
  cut(x: number, y: number, z: number, r: number, c: string, s: V3, at: V3, normal: V3) {
    const g = new SphereGeometry(r, 26, 18).toNonIndexed(), p = g.attributes.position, out: number[] = [], nor: number[] = [], v = [0, 1, 2].map(() => new Vector3()), N = new Vector3(...normal).normalize(), A = new Vector3(...at);
    g.applyMatrix4(new Matrix4().makeRotationX(Math.PI / 2));
    for (let i = 0; i < p.count; i += 3) {
      v.forEach((q, k) => q.fromBufferAttribute(p, i + k));
      const d = v.map((q) => q.clone().sub(A).dot(N));
      if (d.every((e) => e > 0)) continue;
      for (const [k, q] of v.entries()) { if (d[k] > 0) q.addScaledVector(N, -d[k]); out.push(q.x, q.y, q.z); const n = q.clone().normalize(); nor.push(n.x, n.y, n.z); }
    }
    const h = new BufferGeometry();
    h.setAttribute('position', new Float32BufferAttribute(out, 3));
    h.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    return this.add(h, c, [x, y, z], { s });
  }
  /** A free form with soft skin: `at` says where the surface is in each direction, `tone` paints it there. */
  form(n: number, m: number, c: string, at: (d: Vector3) => V3, tone?: (c: Color, d: Vector3, p: Vector3) => void, o: V3 = [0, 0, 0]) {
    const pos: number[] = [], col: number[] = [], ix: number[] = [], d = new Vector3(), base = new Color(c), q = new Color(), p = new Vector3();
    for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) {
      const t = (j / m) * Math.PI, f = (i / n) * Math.PI * 2; d.set(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)); p.set(...at(d)); pos.push(p.x, p.y, p.z); q.copy(base); tone?.(q, d, p); col.push(q.r, q.g, q.b);
      if (j < m) { const a = j * n + i, b = a + n, e = j * n + ((i + 1) % n), g = e + n; if (j) ix.push(a, b, e); if (j < m - 1) ix.push(e, b, g); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('tone', new Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
    return this.add(g, c, o);
  }
  /** A tube along a line whose thickness and colour change on the way: bananas, carrots, arms. */
  bend(line: V3[], thick: (t: number) => number, c: string, n = 10, tone?: (c: Color, t: number, a: number) => void) {
    const pts = line.map((v) => new Vector3(...v)), pos: number[] = [], col: number[] = [], ix: number[] = [], base = new Color(c), q = new Color(), m = pts.length, side = new Vector3(), up = new Vector3(), dir = new Vector3();
    pts.forEach((p, j) => {
      dir.copy(pts[Math.min(m - 1, j + 1)]).sub(pts[Math.max(0, j - 1)]).normalize(); side.set(0, 1, 0); if (Math.abs(dir.y) > 0.9) side.set(1, 0, 0); up.crossVectors(dir, side).normalize(); side.crossVectors(up, dir);
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = thick(j / (m - 1)); pos.push(p.x + (side.x * Math.cos(a) + up.x * Math.sin(a)) * r, p.y + (side.y * Math.cos(a) + up.y * Math.sin(a)) * r, p.z + (side.z * Math.cos(a) + up.z * Math.sin(a)) * r); q.copy(base); tone?.(q, j / (m - 1), a); col.push(q.r, q.g, q.b); if (j < m - 1) { const A = j * n + i, B = j * n + ((i + 1) % n); ix.push(A, B, A + n, B, B + n, A + n); } }
    });
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('tone', new Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
    return this.add(g, c, [0, 0, 0]);
  }
  private gloss = false; shine() { this.gloss = true; return this; }
  /** Everything so far becomes smaller or bigger and moves. Used to set a head on a neck. */
  fit(s: number, x: number, y: number, z: number) { const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion(), new Vector3(s, s, s)); for (const p of this.parts) p.applyMatrix4(m); return this; }
  take(k: Kit) { this.parts.push(...k.parts); return this; }
  get count() { return this.parts.length; }
  /** Everything added since then moves in the wind: the higher above `foot`, the more. */
  sway(since: number, foot: number, much: number) { for (const g of this.parts.slice(since)) { const q = g.attributes.position, a = new Float32Array(q.count); for (let i = 0; i < a.length; i++) a[i] = Math.max(0, q.getZ(i) - foot) * much; g.setAttribute('sway', new Float32BufferAttribute(a, 1)); } return this; }
  geometry() {
    if (this.parts.some((g) => g.attributes.sway)) for (const g of this.parts) if (!g.attributes.sway) g.setAttribute('sway', new Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
    const g = mergeGeometries(this.parts)!.applyMatrix4(new Matrix4().makeRotationX(-Math.PI / 2));
    if (this.gloss) g.userData.shine = true;
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
  done() { return mesh(this.geometry()); }
}
/** Soft normals around the side, sharp ones at the rims. */
function smooth(g: BufferGeometry, _x: number) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), l = Math.hypot(x, z), side = Math.hypot(n.getX(i), n.getZ(i));
    if (l > 1e-5 && side > 0.2) n.setXYZ(i, (x / l) * side, n.getY(i), (z / l) * side);
  }
}
export function mesh(g: BufferGeometry) { const m = new Mesh(g, g.userData.shine ? SHINE : PAINT); m.castShadow = m.receiveShadow = true; return m; }
