// โหมดไม่ใช้กล้อง: แสดงฉาก 3 มิติของด่านในกรอบปกติ (ลากเพื่อหมุน ถ่างนิ้ว/เลื่อนเมาส์เพื่อซูม)
// ใช้เมื่ออุปกรณ์ไม่รองรับ AR หรือไม่อนุญาตกล้อง — เป็นโหมดทางเลือก ไม่ได้แสร้งว่าเป็นการสแกน AR
import * as THREE from 'three';

export class SceneViewer {
  constructor(container, stageScene) {
    this.container = container;
    this.stage = stageScene;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.05, 50);
    this.pivot = new THREE.Group();
    this.pivot.add(stageScene.root);
    this.scene.add(this.pivot);
    this.yaw = -0.35; this.pitch = 0.5; this.dist = 4.4; this.auto = true;
    this.clock = new THREE.Clock();
    this._bind();
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  _bind() {
    const el = this.renderer.domElement;
    const pts = new Map();
    let lastPinch = 0;
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); this.auto = false; });
    el.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      const [px, py] = pts.get(e.pointerId);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) {
        this.yaw -= (e.clientX - px) * 0.008;
        this.pitch = Math.min(1.3, Math.max(0.05, this.pitch + (e.clientY - py) * 0.006));
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (lastPinch) this.dist = Math.min(8, Math.max(2.2, this.dist * lastPinch / d));
        lastPinch = d;
      }
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) lastPinch = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.dist = Math.min(8, Math.max(2.2, this.dist * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: false });
  }

  resize() {
    const r = this.container.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  frame() {
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;
    if (this.auto) this.yaw += dt * 0.15;
    const target = new THREE.Vector3(0, 0.75, 0);
    this.camera.position.set(
      Math.sin(this.yaw) * Math.cos(this.pitch) * this.dist,
      target.y + Math.sin(this.pitch) * this.dist,
      Math.cos(this.yaw) * Math.cos(this.pitch) * this.dist,
    );
    this.camera.lookAt(target);
    this.stage.update(t, dt, this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._resize);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
