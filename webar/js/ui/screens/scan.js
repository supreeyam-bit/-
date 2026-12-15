// หน้าสแกน AR: เปิดกล้องจริง → ตรวจจับ Marker จริงด้วย AR.js (ARToolKit) → แสดงฉาก 3 มิติทับบน Marker
// ภาพจากกล้องประมวลผลในเบราว์เซอร์เท่านั้น ไม่บันทึกและไม่ส่งไปยังเซิร์ฟเวอร์
import * as THREE from 'three';
import { h, toast } from '../../core/dom.js';
import { sfx, stopNarration } from '../../core/audio.js';
import { checkARSupport, explainCameraError } from '../../ar/support.js';
import { MarkerTracker } from '../../ar/tracker.js';
import { createStageScene } from '../../three/scenes/index.js';
import { stagePanel } from '../stage-panel.js';
import { soundButton } from './home.js';

export function scanScreen(cfg) {
  const root = h('div.ar-root');
  const status = h('div.ar-status', 'กำลังเตรียมกล้อง…');
  const guide = h('div.ar-guide', h('div', 'ส่องกล้องให้ AR Marker', h('br'), 'อยู่ในกรอบนี้'));
  const hint = h('div.ar-hint', h('b', '🔎 ยังไม่พบ AR Marker'), h('ul',
    h('li', 'ถือกล้องห่างจาก Marker ประมาณ 20–40 ซม.'),
    h('li', 'ให้เห็น Marker ทั้งแผ่น รวมขอบดำและขอบขาวรอบนอก'),
    h('li', 'เปิดไฟให้สว่าง หลีกเลี่ยงแสงสะท้อนบนกระดาษ'),
    h('li', 'Marker ต้องพิมพ์ขนาดจริง 6 × 6 ซม. และวางเรียบ ไม่โค้งงอ')));
  const sheetBody = h('div.sheet-body');
  const sheet = h('div.sheet', h('button.sheet-handle', { type: 'button', 'aria-label': 'ย่อ/ขยายแผงภารกิจ', onclick: () => {
    sheet.classList.toggle('mini'); sheet.classList.toggle('open');
  } }), sheetBody);
  const title = h('div.title', '📷 สแกน AR Marker');
  root.append(
    h('div.ar-top', h('a.iconbtn', { href: '#/', 'aria-label': 'ออกจากการสแกน' }, '✖️'), title, soundButton()),
    guide, status, hint, sheet);

  let tracker, renderer, scene3, raf = 0, disposed = false, current = null, panel = null, hintTimer = 0;
  const stageScenes = new Map();

  function message(icon, head, text, actions = []) {
    root.querySelector('.ar-msg')?.remove();
    root.append(h('div.ar-msg', h('div.panel.stack.center',
      h('div', { style: { fontSize: '3rem' } }, icon), h('h2', head),
      typeof text === 'string' ? h('p', text) : text,
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' } },
        ...actions,
        h('a.btn.c-blue', { href: '#/view/stage1' }, h('span.ico', '🧊'), 'ใช้โหมด 2 มิติแทน'),
        h('a.btn.c-ghost', { href: '#/' }, 'กลับหน้าแรก')))));
  }

  function showStage(stageId) {
    if (current === stageId) { sheet.classList.add('mini'); return; }
    current = stageId;
    panel?.dispose?.();
    panel = stagePanel(cfg, stageId, () => stageScenes.get(stageId));
    sheetBody.replaceChildren(panel);
    sheet.classList.remove('open'); sheet.classList.add('mini');
    title.textContent = `${cfg.content.stages[stageId].title}`;
  }

  function armHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { if (![...stageScenes.keys()].some((id) => tracker?.isVisible(markerOf(id)))) hint.classList.add('show'); },
      (cfg.app.ar.notFoundHintSeconds || 8) * 1000);
  }
  const markerOf = (stageId) => cfg.app.markers.find((m) => m.stage === stageId)?.id;

  async function start() {
    const sup = checkARSupport();
    if (!sup.ok) {
      message('⚠️', 'อุปกรณ์หรือเบราว์เซอร์นี้ยังใช้ AR ไม่ได้', h('div', sup.problems.map((p) => h('div.box', { style: { textAlign: 'left' } }, h('h4', p.title), h('p.small', p.text)))));
      return;
    }
    tracker = new MarkerTracker(cfg.app.ar, cfg.app.markers);
    try {
      status.textContent = '📷 กำลังขอใช้กล้อง… กรุณากด “อนุญาต”';
      await tracker.startCamera(root);
    } catch (err) {
      const e = explainCameraError(err);
      message('📷', e.title, e.text, [h('button.btn.c-green', { type: 'button', onclick: () => { root.querySelector('.ar-msg')?.remove(); start(); } }, '🔄 ลองอีกครั้ง')]);
      return;
    }
    if (disposed) { tracker.stop(); return; }
    try {
      status.textContent = '⏳ กำลังเตรียมตัวตรวจจับ Marker…';
      await tracker.startDetection();
    } catch (err) {
      console.error(err);
      message('⚠️', 'เตรียมตัวตรวจจับ Marker ไม่สำเร็จ', 'ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต แล้วลองใหม่อีกครั้ง', [h('button.btn.c-green', { type: 'button', onclick: () => location.reload() }, '🔄 โหลดใหม่')]);
      return;
    }
    if (disposed) { tracker.stop(); return; }

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'ar-gl';
    root.prepend(renderer.domElement);
    scene3 = new THREE.Scene();
    scene3.add(tracker.camera);

    for (const m of cfg.app.markers) {
      const anchor = tracker.anchors.get(m.id);
      scene3.add(anchor);
      try {
        const st = await createStageScene(cfg, m.stage);
        st.root.scale.setScalar(cfg.app.ar.sceneScale || 1);
        anchor.add(st.root);
        stageScenes.set(m.stage, st);
      } catch (e) { console.error('สร้างฉากไม่สำเร็จ', m.stage, e); }
    }

    const fit = () => {
      const s = tracker.layout(renderer.domElement);
      if (s) renderer.setSize(tracker.source.domElement.videoWidth, tracker.source.domElement.videoHeight, false);
    };
    fit();
    window.addEventListener('resize', fit);
    cleanups.push(() => window.removeEventListener('resize', fit));

    tracker.addEventListener('found', (e) => {
      const m = cfg.app.markers.find((x) => x.id === e.detail.id);
      sfx.found();
      status.className = 'ar-status found';
      status.textContent = `✅ พบ Marker: ${m.title}`;
      guide.classList.add('hide'); hint.classList.remove('show');
      showStage(m.stage);
    });
    tracker.addEventListener('lost', () => {
      if (cfg.app.markers.some((m) => tracker.isVisible(m.id))) return;
      sfx.lost();
      status.className = 'ar-status lost';
      status.textContent = '🔎 Marker หลุดจากกล้อง — ส่องใหม่อีกครั้ง (แผงภารกิจยังเปิดอยู่)';
      guide.classList.remove('hide');
      armHint();
    });

    status.className = 'ar-status';
    status.textContent = '🔎 กำลังค้นหา AR Marker…';
    armHint();
    let last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      tracker.update(now);
      for (const [stageId, st] of stageScenes) {
        if (tracker.isVisible(markerOf(stageId))) st.update(now / 1000, dt, tracker.camera);
      }
      renderer.render(scene3, tracker.camera);
    };
    raf = requestAnimationFrame(loop);
  }

  const cleanups = [];
  root.dispose = () => {
    disposed = true;
    cancelAnimationFrame(raf); clearTimeout(hintTimer);
    stopNarration(); panel?.dispose?.();
    cleanups.forEach((f) => f());
    tracker?.stop();
    renderer?.dispose(); renderer?.domElement.remove();
  };
  // เปิดกล้องหลังหน้าแสดงผลแล้ว
  setTimeout(() => start().catch((e) => { console.error(e); toast('เกิดข้อผิดพลาด: ' + e.message); }), 50);
  return root;
}
