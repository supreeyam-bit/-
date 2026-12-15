// ระบบตรวจจับ Marker: ห่อ AR.js (ARToolKit) แบบ marker-based
// - เปิดกล้องจริงของอุปกรณ์ (กล้องหลัง)
// - ตรวจจับ pattern marker ตาม config/app.json
// - คืน Object3D (anchor) ของแต่ละ Marker ซึ่งถูกวางตามตำแหน่ง/มุมของ Marker ในภาพทุกเฟรม
// ภาพจากกล้องไม่ถูกบันทึกหรือส่งออกนอกเครื่อง
import * as THREE from 'three';
import { ArToolkitSource, ArToolkitContext, ArMarkerControls } from '../../vendor/arjs/ar-threex.mjs';

export class MarkerTracker extends EventTarget {
  /**
   * @param {object} arCfg  ค่า ar ใน config/app.json
   * @param {Array} markers รายการ markers ใน config/app.json
   */
  constructor(arCfg, markers) {
    super();
    this.cfg = arCfg;
    this.markers = markers;
    this.anchors = new Map(); // id -> Object3D
    this.state = new Map();   // id -> { visible, lastSeen }
    this.camera = new THREE.Camera();
    this.source = null;
    this.context = null;
  }

  /** เปิดกล้อง — resolve เมื่อพร้อม, reject พร้อม error ของกล้อง */
  startCamera(container) {
    return new Promise((resolve, reject) => {
      const source = new ArToolkitSource({
        sourceType: 'webcam',
        sourceWidth: this.cfg.sourceWidth || 640,
        sourceHeight: this.cfg.sourceHeight || 480,
      });
      this.source = source;
      source.init(() => {
        const v = source.domElement;
        v.setAttribute('playsinline', ''); v.muted = true;
        container.prepend(v); // ย้าย <video> เข้ามาในพื้นที่ AR
        const ready = () => (v.videoWidth ? resolve(v) : setTimeout(ready, 50));
        ready();
      }, (err) => reject(err));
    });
  }

  /** เตรียมตัวตรวจจับ Marker หลังกล้องพร้อม */
  async startDetection() {
    const v = this.source.domElement;
    const ctx = new ArToolkitContext({
      cameraParametersUrl: this.cfg.cameraParameters,
      detectionMode: this.cfg.detectionMode || 'mono',
      patternRatio: this.cfg.patternRatio ?? 0.5,
      maxDetectionRate: this.cfg.maxDetectionRate || 30,
      canvasWidth: v.videoWidth,
      canvasHeight: v.videoHeight,
    });
    this.context = ctx;
    await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('โหลดตัวตรวจจับ Marker ไม่สำเร็จ (camera_para.dat)')), 20000);
      ctx.init(() => { clearTimeout(t); resolve(); });
    });
    this.camera.projectionMatrix.copy(ctx.getProjectionMatrix());

    for (const m of this.markers) {
      const anchor = new THREE.Group();
      anchor.name = `marker-${m.id}`;
      // eslint-disable-next-line no-new
      new ArMarkerControls(ctx, anchor, {
        type: m.type || 'pattern',
        patternUrl: m.patternUrl,
        barcodeValue: m.barcodeValue,
        changeMatrixMode: 'modelViewMatrix',
        smooth: true, smoothCount: 5, smoothTolerance: 0.01, smoothThreshold: 2,
      });
      this.anchors.set(m.id, anchor);
      this.state.set(m.id, { visible: false, lastSeen: 0 });
    }
  }

  /** เรียกทุกเฟรม: ตรวจจับ และส่งเหตุการณ์ found / lost (หน่วงตาม markerLostDelayMs กันกะพริบ) */
  update(now = performance.now()) {
    if (!this.context?.arController || !this.source?.ready) return;
    this.context.update(this.source.domElement);
    const delay = this.cfg.markerLostDelayMs ?? 700;
    for (const [id, anchor] of this.anchors) {
      const st = this.state.get(id);
      if (anchor.visible) {
        st.lastSeen = now;
        if (!st.visible) { st.visible = true; this.dispatchEvent(new CustomEvent('found', { detail: { id } })); }
      } else if (st.visible && now - st.lastSeen > delay) {
        st.visible = false;
        this.dispatchEvent(new CustomEvent('lost', { detail: { id } }));
      }
    }
  }

  /** marker ยังถือว่าเห็นอยู่ไหม (รวมช่วงหน่วง) */
  isVisible(id) { return !!this.state.get(id)?.visible; }

  /** ขนาดวิดีโอแบบเต็มจอ (object-fit: cover) แล้วคัดลอกไปยัง canvas ของ three.js ให้ทับกันพอดี */
  layout(glCanvas) {
    const v = this.source?.domElement;
    if (!v || !v.videoWidth) return;
    const W = window.innerWidth, H = window.innerHeight;
    const r = v.videoWidth / v.videoHeight;
    let w, hgt;
    if (W / H < r) { hgt = H; w = H * r; } else { w = W; hgt = W / r; }
    for (const el of [v, glCanvas]) {
      if (!el) continue;
      Object.assign(el.style, {
        width: `${w}px`, height: `${hgt}px`, marginLeft: `${(W - w) / 2}px`, marginTop: `${(H - hgt) / 2}px`, zIndex: el === v ? 1 : 2,
      });
    }
    return { w, h: hgt };
  }

  stop() {
    const v = this.source?.domElement;
    if (v?.srcObject) v.srcObject.getTracks().forEach((t) => t.stop());
    v?.remove();
    this.context?.arController?.dispose?.();
    this.source = null; this.context = null; this.anchors.clear(); this.state.clear();
  }
}
