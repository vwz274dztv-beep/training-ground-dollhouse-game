// Coloured paper that falls from the sky when somebody has won.
import { BufferAttribute, BufferGeometry, Color, type Object3D, Points, PointsMaterial } from 'three';
const PAPER = ['#ff5d7d', '#ffd84d', '#62e08a', '#6ecbff', '#c9a0ff', '#ffffff'];
export class Paper {
  private p: Points; private t = 0;
  constructor(to: Object3D, x: number, z: number, n = 220) {
    const at = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { at.set([x + (Math.random() - 0.5) * 13, 2 + Math.random() * 7, z + (Math.random() - 0.6) * 6], i * 3); const c = new Color(PAPER[i % 6]); col.set([c.r, c.g, c.b], i * 3); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('color', new BufferAttribute(col, 3)); this.p = new Points(g, new PointsMaterial({ size: 0.16, vertexColors: true })); this.p.frustumCulled = false; to.add(this.p);
  }
  tick(dt: number) { this.t += dt; const at = this.p.geometry.attributes.position as BufferAttribute; for (let i = 0; i < at.count; i++) { let y = at.getY(i) - dt * (1 + (i % 5) * 0.2); if (y < -0.05) y = 8; at.setY(i, y); at.setX(i, at.getX(i) + Math.sin(this.t * 3 + i) * dt * 0.5); } at.needsUpdate = true; }
  end() { this.p.removeFromParent(); this.p.geometry.dispose(); (this.p.material as PointsMaterial).dispose(); }
}
