// Camera, light and fingers. It knows nothing about the rules of the game.
import { WIND } from './kit.ts';
import { Color, DirectionalLight, Fog, HemisphereLight, type Object3D, OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera, SphereGeometry, Mesh, ShaderMaterial, BackSide, Plane, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, Box3, WebGLRenderer } from 'three';

/** Look at x, y, z and show at least w by h around it. */
export interface View { x: number; y: number; z: number; w: number; h: number; pitch: number }
const TAN = Math.tan((30 * Math.PI) / 360);

export class Stage {
  scene = new Scene();
  camera = new PerspectiveCamera(30, 1, 1, 260);
  renderer: WebGLRenderer;
  sun = new DirectionalLight('#fff2dc', 2.5);
  private goal: View = { x: 8, y: 0, z: 1, w: 30, h: 16, pitch: 0.62 };
  private at = { ...this.goal, yaw: 0, zoom: 1 };
  yaw = 0; zoom = 1; pitch = 0;
  inset = { right: 0, bottom: 0, top: 0 };
  w = 1; h = 1;
  private ray = new Raycaster();
  private slow = 0;
  private dpr = Math.min(devicePixelRatio || 1, 2);
  /** Far things fade into the sky, as they do outside. */
  private mist = new Fog('#b9e3fb', 60, 200);
  /** A real sky: lighter at the horizon, deeper above, with soft clouds that drift. */
  private dome = new Mesh(new SphereGeometry(150, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { c: { value: new Color('#b9e3fb') }, t: { value: 0 }, day: { value: 1 } },
    vertexShader: 'varying vec3 d; void main() { d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }',
    fragmentShader: `uniform vec3 c; uniform float t; uniform float day; varying vec3 d;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() { vec3 v = normalize(d); float up = max(v.y, 0.0); vec3 top = c * vec3(0.5, 0.68, 0.94); vec3 k = mix(c, top, smoothstep(0.02, 0.6, up));
        vec2 q = v.xz / (up + 0.16) * 1.5 + t * 0.012; float w = n(q) * 0.55 + n(q * 2.1 + 3.7) * 0.3 + n(q * 4.3) * 0.15; k = mix(k, vec3(1.0), smoothstep(0.52, 0.78, w) * smoothstep(0.02, 0.16, up) * day * 0.8);
        gl_FragColor = vec4(k, 1.0);
        #include <colorspace_fragment>
      }` }));
  private look = new Scene(); private sky: HemisphereLight;
  private air = { back: new Color('#b9e3fb'), light: new Color('#ffffff'), sun: 2.5, sky: 1.75 };
  private small = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40);

  private count = 0;
  constructor(root: HTMLElement) {
    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    root.append(this.renderer.domElement);
    this.scene.background = new Color('#b9e3fb'); this.scene.fog = this.mist;
    const sky = () => new HemisphereLight('#ffffff', '#d9c9ef', 1.75); this.sky = sky();
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03; this.sun.shadow.radius = 3;
    this.scene.add(this.sky, this.sun, this.sun.target);
    const l = new DirectionalLight('#fff2dc', 2.2); l.position.set(3, 6, 7);
    this.look.add(sky(), l); this.dome.frustumCulled = false; this.dome.renderOrder = 50; this.scene.add(this.dome);
    this.size();
  }
  size() {
    const e = this.renderer.domElement.parentElement!;
    this.w = e.clientWidth || 1; this.h = e.clientHeight || 1;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h);
  }
  go(v: View, now = false) { this.goal = v; this.yaw = 0; this.zoom = 1; this.pitch = 0; if (now) this.at = { ...v, yaw: 0, zoom: 1 }; }
  /** Keeps up with somebody who walks. */
  follow(x: number, z: number, pitch: number, more: Partial<View> = {}) { this.goal = { ...this.goal, ...more, x, z, pitch }; }
  /** Looks from another side, for example from behind a car. */
  turn(yaw: number, now = false) { this.yaw = yaw; if (now) this.at.yaw = yaw; }
  get focus() { return this.at; }
  /** The colour of the air and how strong the light is. It changes softly. */
  mood(back: string, light: string, sun: number, sky: number, now = false) { this.air = { back: new Color(back), light: new Color(light), sun, sky }; if (now) this.breathe(1); }
  private breathe(k: number) { (this.scene.background as Color).lerp(this.air.back, k); this.sky.color.lerp(this.air.light, k); this.sun.intensity += (this.air.sun - this.sun.intensity) * k; this.sky.intensity += (this.air.sky - this.sky.intensity) * k; }
  /** Turning and zooming by hand, inside gentle limits. */
  orbit(dx: number, dy: number) { this.yaw = Math.max(-0.75, Math.min(0.75, this.yaw - dx * 0.005)); this.pitch = Math.max(-0.3, Math.min(0.4, this.pitch + dy * 0.004)); }
  pinch(k: number) { this.zoom = Math.max(0.5, Math.min(1.25, this.zoom / k)); }

  frame(dt: number) {
    WIND.value += dt;
    const k = 1 - Math.exp(-dt * 6), a = this.at, g = this.goal;
    for (const n of ['x', 'y', 'z', 'w', 'h'] as const) a[n] += (g[n] - a[n]) * k;
    a.pitch += (g.pitch + this.pitch - a.pitch) * k; a.yaw += (this.yaw - a.yaw) * k; a.zoom += (this.zoom - a.zoom) * k;
    this.breathe(1 - Math.exp(-dt * 2.5));
    const w = Math.max(200, this.w - this.inset.right), h = Math.max(200, this.h - this.inset.bottom - this.inset.top);
    // The free part of the screen shows the view; the rest of the picture lies under the panel.
    const d = Math.max(a.h / 2 / TAN * (this.h / h), a.w / 2 / TAN / (this.w / this.h) * (this.w / w)) * a.zoom;
    { const u = (this.dome.material as ShaderMaterial).uniforms, b = this.scene.background as Color; u.c.value.copy(b); u.t.value += dt; u.day.value = Math.max(0, Math.min(1, (b.r + b.g + b.b - 0.9) * 1.1)); }
    this.mist.color.copy(this.scene.background as Color); this.mist.near = d * 1.25; this.mist.far = Math.max(d * 4.4, 120);
    const c = this.camera;
    c.aspect = this.w / this.h;
    c.setViewOffset(this.w, this.h, this.inset.right / 2, (this.inset.bottom - this.inset.top) / 2, this.w, this.h);
    c.position.set(a.x + Math.sin(a.yaw) * Math.cos(a.pitch) * d, a.y + Math.sin(a.pitch) * d, a.z + Math.cos(a.yaw) * Math.cos(a.pitch) * d);
    c.lookAt(a.x, a.y, a.z);
    c.updateMatrixWorld(); this.dome.position.copy(c.position);
    const r = Math.max(7, a.w * 0.62), s = this.sun.shadow.camera;
    this.sun.target.position.set(a.x, 0, a.z); this.sun.position.set(a.x - r * 0.75, r * 1.7, a.z + r * 1.05);
    if (Math.abs(s.right - r) > 0.05) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 0.5; s.far = r * 5; s.updateProjectionMatrix(); }
    // From far away (the map) small shadows move slowly, so every fourth picture is enough.
    const m = this.renderer.shadowMap; m.autoUpdate = a.w < 40; if (!m.autoUpdate && this.count++ % 4 === 0) m.needsUpdate = true;
    this.renderer.render(this.scene, c);
    m.autoUpdate = true;
    // Softer picture if this iPad cannot keep up.
    this.slow = dt > 0.024 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 90 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.5); this.slow = 0; this.size(); }
  }
  point(v: Vector3 | [number, number, number]) {
    const p = (Array.isArray(v) ? new Vector3(...v) : v.clone()).project(this.camera);
    return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h };
  }
  private aim(x: number, y: number) { this.ray.setFromCamera(new Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera); return this.ray; }
  /** Where a finger touches a flat plane. */
  on(plane: Plane, x: number, y: number) { return this.aim(x, y).ray.intersectPlane(plane, new Vector3()); }
  /** The first of these under the finger, or the closest one if a small finger just misses. */
  pick(list: Object3D[], x: number, y: number, near = 38): Object3D | null {
    const hit = this.aim(x, y).intersectObjects(list, true)[0]?.object;
    for (let o: Object3D | null = hit ?? null; o; o = o.parent) if (list.includes(o)) return o;
    let best: Object3D | null = null;
    for (const o of list) {
      const c = new Box3().setFromObject(o).getCenter(new Vector3()), p = this.point(c), f = Math.hypot(p.x - x, p.y - y);
      if (f < near) { near = f; best = o; }
    }
    return best;
  }
  /** A small picture of a thing, for the buttons. */
  thumb(o: Object3D, back = '#f1edff', px = 150): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = px;
    const b = new Box3().setFromObject(o, o.rotation.y !== 0), m = b.getCenter(new Vector3()), r = b.getSize(new Vector3()).length() * 0.46 * ((o.userData.zoom as number) ?? 1);
    this.small.left = this.small.bottom = -r; this.small.right = this.small.top = r;
    this.small.position.set(m.x + 6, m.y + 6, m.z + 11); this.small.lookAt(m); this.small.updateProjectionMatrix();
    this.look.background = new Color(back);
    this.look.add(o);
    const R = this.renderer, size = px / this.dpr, keep = R.shadowMap.enabled;
    R.setViewport(0, 0, size, size); R.setScissor(0, 0, size, size); R.setScissorTest(true);
    R.shadowMap.autoUpdate = false;
    R.render(this.look, this.small);
    c.getContext('2d')!.drawImage(R.domElement, 0, R.domElement.height - px, px, px, 0, 0, px, px);
    R.shadowMap.autoUpdate = true; R.shadowMap.enabled = keep;
    R.setScissorTest(false); R.setViewport(0, 0, this.w, this.h);
    this.look.remove(o);
    return c;
  }
}
export { Plane, Vector3 };
