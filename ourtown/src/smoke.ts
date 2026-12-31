// Soft smoke: from an exhaust, from hot tyres, from a chimney and from the campfire.
import { CanvasTexture, Group, Sprite, SpriteMaterial } from 'three';

let soft: CanvasTexture | null = null;
const blob = () => { if (soft) return soft; const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = 64; for (const [x, y, r] of [[32, 32, 30], [22, 28, 18], [42, 26, 17], [36, 42, 18]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } return soft = new CanvasTexture(c); };
interface Puff { s: Sprite; t: number; life: number; vx: number; vy: number; vz: number; from: number; to: number; dark: number }
export class Smoke {
  group = new Group(); private all: Puff[] = []; private i = 0;
  constructor(n = 36) { for (let i = 0; i < n; i++) { const s = new Sprite(new SpriteMaterial({ map: blob(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; this.group.add(s); this.all.push({ s, t: 9, life: 1, vx: 0, vy: 0, vz: 0, from: 0.2, to: 1, dark: 0.4 }); } }
  puff(x: number, y: number, z: number, o: { vx?: number; vy?: number; vz?: number; from?: number; to?: number; life?: number; dark?: number; c?: string } = {}) {
    const p = this.all[this.i++ % this.all.length]; Object.assign(p, { t: 0, life: o.life ?? 1.2, vx: (o.vx ?? 0) + (Math.random() - 0.5) * 0.3, vy: o.vy ?? 0.5, vz: (o.vz ?? 0) + (Math.random() - 0.5) * 0.3, from: o.from ?? 0.2, to: o.to ?? 1, dark: o.dark ?? 0.4 }); p.s.position.set(x, y, z); p.s.material.rotation = Math.random() * 6; p.s.material.color.set(o.c ?? '#d9dbe4');
  }
  tick(dt: number) { for (const p of this.all) { if (p.t >= p.life) { p.s.visible = false; continue; } p.t += dt; const k = Math.min(1, p.t / p.life), q = Math.exp(-dt * 1.2); p.vx *= q; p.vz *= q; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; p.s.scale.setScalar(p.from + (p.to - p.from) * Math.sqrt(k)); p.s.material.rotation += dt * 0.4; p.s.material.opacity = p.dark * Math.min(1, k * 8) * (1 - k); p.s.visible = k < 1; } }
}
