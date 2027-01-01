// A bubble bath: a mountain of foam on the water, and bubbles that rise, wobble and pop. One drawing call for all of them.
import { Color, InstancedMesh, MeshLambertMaterial, Object3D, SphereGeometry } from 'three';

const MANY = 110, ONE = new Object3D(), SOFT = ['#ffffff', '#f2fbff', '#ffe9f6', '#e6f6ff'];
export class Bubbles extends InstancedMesh {
  private much = 0; private clock = 0; private w = 1; private d = 0.6;
  constructor() {
    super(new SphereGeometry(1, 12, 9), new MeshLambertMaterial({ color: '#ffffff', emissive: '#8fb8d8', emissiveIntensity: 0.35 }), MANY); this.frustumCulled = false; this.visible = false;
    for (let i = 0; i < MANY; i++) this.setColorAt(i, new Color(i % 9 === 0 ? '#bfe8ff' : i % 13 === 0 ? '#ffc7e6' : SOFT[i % 4]));
  }
  /** Foam on water of this size, with its middle here. */
  at(x: number, y: number, z: number, w: number, d: number) { this.position.set(x, y, z); this.w = w / 2; this.d = d / 2; }
  tick(dt: number, on: boolean, rush = 1) {
    this.much = Math.max(0, Math.min(1, this.much + (on ? dt / 1.6 : -dt / 1.1))); this.visible = this.much > 0.01; if (!this.visible) return; this.clock += dt * rush; const t = this.clock;
    for (let i = 0; i < MANY; i++) {
      const a = i * 2.39996, r = Math.sqrt(((i * 7) % MANY) / MANY);
      if (i < 64) { // the foam lies on the water, thick at the edge and thin around the child
        const s = (0.1 + (i % 5) * 0.03 + 0.012 * Math.sin(t * 2.1 + i)) * this.much; ONE.position.set(Math.cos(a) * (0.35 + 0.62 * r) * this.w, 0.02 + (i % 4) * 0.045 * this.much + 0.015 * Math.sin(t * 1.7 + i * 1.3), Math.sin(a) * (0.35 + 0.62 * r) * this.d); ONE.scale.set(s, s * 0.86, s);
      } else { // and these fly
        const life = (t * (0.17 + (i % 7) * 0.022) + i * 0.137) % 1, up = life * (1.3 + (i % 5) * 0.25), pop = life > 0.95 ? 1.35 : Math.min(1, life * 7), s = (0.03 + (i % 6) * 0.014) * pop * this.much * (life > 0.985 ? 0 : 1); ONE.position.set(Math.cos(a) * r * this.w + Math.sin(t * 1.9 + i) * 0.09, 0.08 + up, Math.sin(a) * r * this.d + Math.cos(t * 1.5 + i) * 0.06); ONE.scale.set(s * (1 + 0.1 * Math.sin(t * 9 + i)), s, s);
      }
      ONE.updateMatrix(); this.setMatrixAt(i, ONE.matrix);
    }
    this.instanceMatrix.needsUpdate = true;
  }
}
