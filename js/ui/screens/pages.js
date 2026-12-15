// หน้าอื่น ๆ: แหล่งเรียนรู้ / ตัวช่วยการคิด / สมุดแนวทางการตอบภารกิจ / วิธีใช้งาน / รายการสื่อ / โหมด 2 มิติ
import { h, src } from '../../core/dom.js';
import { sfx } from '../../core/audio.js';
import { settings } from '../../core/settings.js';
import { hasWebGL } from '../../ar/support.js';
import { SceneViewer } from '../../three/viewer.js';
import { createStageScene } from '../../three/scenes/index.js';
import { stagePanel, resourceBox } from '../stage-panel.js';
import { organizer, mindMap, checklist, mediaLink, stepReveal, flipCard, wordCard } from '../widgets.js';
import { topbar } from './home.js';

const STAGES = ['stage1', 'stage2', 'stage3'];

export function learnScreen(cfg) {
  return h('div.screen', topbar('📚 แหล่งเรียนรู้'),
    h('div.panel.stack',
      h('p', 'ความรู้เรื่องประโยคสำหรับใช้ระหว่างเล่นบอร์ดเกม เลือกอ่านหัวข้อที่ทีมต้องการ'),
      mediaLink(cfg, cfg.app.documents.learningResource, 'เปิดเอกสารแหล่งเรียนรู้ (PDF)')),
    h('div.stack', { style: { marginTop: '14px' } }, cfg.content.learningResources.map((r) => h('div.panel', resourceBox(r)))));
}

export function toolsScreen(cfg) {
  const t1 = cfg.content.thinkingTools.find((t) => t.id === 'T01');
  const kinds = ['subject', 'verb', 'object', 'ext-subject', 'ext-verb', 'ext-object', 'ext-time', 'ext-place'];
  return h('div.screen', topbar('🧠 ตัวช่วยการคิด'),
    h('div.stack',
      h('div.panel', organizer(t1)),
      h('div.panel.stack', h('h3', '🎨 สีและสัญลักษณ์ของการ์ด (ตามกระดานกลางฉบับล่าสุด)'),
        h('div.cardrow', kinds.map((k) => wordCard(cfg, '', k, { question: true }))), src('2.กระดานกลาง.pdf')),
      h('div.panel', h('h3', '🗺️ แผนผังความคิด: ประโยค'), mindMap([])),
      ...STAGES.map((id) => h('div.panel', h('h3', `แถบตรวจประโยค — ${cfg.content.stages[id].title}`), checklist(cfg.content.stages[id].checklist)))));
}

export function keyScreen(cfg) {
  return h('div.screen', topbar('📒 สมุดแนวทางการตอบภารกิจ'),
    h('div.panel.stack', h('p', 'KEY FOR MISSION — เปิดคำใบ้ทีละขั้น ลองคิดเองก่อนทุกครั้ง แนวคำตอบเป็นเพียงตัวอย่าง ไม่ใช่คำตอบทั้งหมด')),
    h('div.stack', { style: { marginTop: '14px' } }, STAGES.map((id) => {
      const st = cfg.content.stages[id];
      return h('div.panel.stack',
        h('h2', `${st.no}. ${st.title}`), h('p.muted', st.topic),
        flipCard(h('b', 'เปิดสมุดของด่านนี้'), h('div.stack',
          stepReveal(st.keyForMission.levels, (lv) => h('div.box', h('h4', lv.title), h('p', lv.text), src(lv.source)),
            { first: 0, button: 'เปิดคำใบ้ขั้นต่อไป', confirm: 'ทีมลองคิดเองก่อนแล้วใช่ไหม?' }),
          mediaLink(cfg, st.keyForMission.pdf))));
    })));
}

export function howtoScreen(cfg) {
  return h('div.screen', topbar('❓ วิธีใช้งาน'),
    h('div.stack',
      h('div.panel', h('ol.steps', cfg.content.howTo.map((s) => h('li', h('b', `${s.icon} ${s.title}`), h('br'), s.text)))),
      h('div.panel.stack', h('h3', '🖨️ AR Marker'),
        h('p', 'พิมพ์ไฟล์ด้านล่างที่ขนาดจริง (100% / Actual size) แล้วตรวจด้วยไม้บรรทัดทดสอบ 5 ซม. บนกระดาษ'),
        h('div.cardrow', cfg.app.markers.map((m) => h('div.center', h('img', { src: m.printImage, alt: m.title, style: { width: '110px' } }), h('div.small', m.title)))),
        h('a.btn.c-blue', { href: 'markers/print/markers-A4.pdf', target: '_blank', rel: 'noopener' }, '📄 เปิดไฟล์ Marker สำหรับพิมพ์ (A4)')),
      h('div.panel.stack', h('h3', '🛠️ แก้ปัญหา'), h('ul.qlist',
        h('li', 'กล้องไม่เปิด: ต้องเปิดผ่านลิงก์ https:// ใน Chrome (Android) หรือ Safari (iPhone/iPad) ไม่ใช่เบราว์เซอร์ในแอป LINE/Facebook'),
        h('li', 'เคยกด “ไม่อนุญาต”: Android → แตะไอคอนแม่กุญแจข้างที่อยู่เว็บ → สิทธิ์ → กล้อง → อนุญาต; iPhone → การตั้งค่า → Safari → กล้อง → อนุญาต แล้วโหลดหน้าใหม่'),
        h('li', 'ไม่พบ Marker: เพิ่มแสง ถือให้นิ่ง ให้เห็นขอบดำครบ 4 ด้าน และระยะ 20–40 ซม.'),
        h('li', 'เครื่องรุ่นเก่าหรือไม่รองรับ: ใช้ “ดูแบบ 2 มิติ” ซึ่งมีเนื้อหาภารกิจครบเหมือนโหมด AR'))),
      h('div.panel', h('h3', '🔒 ความเป็นส่วนตัว'),
        h('p', 'ไม่ต้องสมัครสมาชิกหรือกรอกข้อมูลส่วนตัว ภาพจากกล้องถูกประมวลผลในเครื่องเพื่อหา Marker เท่านั้น ไม่บันทึกและไม่ส่งไปยังเซิร์ฟเวอร์ แอปจำเพียงการตั้งค่าเปิด/ปิดเสียงและโหมดครูไว้ในเครื่อง'))));
}

export function mediaScreen(cfg) {
  const rows = cfg.media.items.map((m) => h('tr',
    h('td', m.available ? '✅ พร้อมใช้' : '⏳ รอเพิ่มไฟล์'),
    h('td', h('b', m.title), h('div.small.muted', m.note || '')),
    h('td', h('code', m.src)),
    h('td.small', m.source || '')));
  const pending = cfg.media.items.filter((m) => !m.available).length;
  return h('div.screen', topbar('🗂️ รายการสื่อ'),
    h('div.panel.stack',
      h('p', `สื่อทั้งหมด ${cfg.media.items.length} รายการ — พร้อมใช้ ${cfg.media.items.length - pending} • รอเพิ่มไฟล์ ${pending}`),
      h('p.small.muted', 'รายการ “รอเพิ่มไฟล์” ยังไม่มีไฟล์จริง ระบบจะไม่สร้างลิงก์ให้ เมื่อวางไฟล์ตามที่อยู่ในตาราง (ชื่อไฟล์ตรงกัน) ระบบจะตรวจพบและใช้ไฟล์นั้นโดยอัตโนมัติ — ดูวิธีใน docs/เพิ่มสื่อภายหลัง.md'),
      h('div', { style: { overflowX: 'auto' } }, h('table.media', h('thead', h('tr', h('th', 'สถานะ'), h('th', 'สื่อ'), h('th', 'ที่อยู่ไฟล์'), h('th', 'ที่มา'))), h('tbody', rows)))));
}

export function viewScreen(cfg, stageId = 'stage1') {
  if (!cfg.content.stages[stageId]) stageId = 'stage1';
  const st = cfg.content.stages[stageId];
  const pick = h('div.stage-pick', STAGES.map((id) => {
    const s = cfg.content.stages[id];
    return h(`a.btn.col${id === stageId ? '' : '.c-ghost'}`, { href: `#/view/${id}`, style: id === stageId ? { background: s.color, color: '#fff' } : {}, onclick: () => sfx.tap() },
      h('span.ico', ['🏠', '🌳', '🏰'][STAGES.indexOf(id)]), h('span.small', s.title.replace(/^ด่านที่ \d+ : /, `ด่าน ${s.no} `)));
  }));
  const box = h('div.viewer');
  let viewer, scene, panel;
  const wrap = h('div.screen', topbar('🧊 โหมด 2 มิติ (ไม่ใช้กล้อง)'),
    h('div.notice', 'โหมดนี้ไม่ได้สแกน AR — ใช้เมื่ออุปกรณ์ไม่รองรับกล้องหรือ AR ', h('a', { href: '#/scan' }, 'ลองสแกน AR')),
    pick, h('div', { style: { height: '12px' } }), box);
  const panelWrap = h('div.panel', { style: { marginTop: '14px' } });
  wrap.append(panelWrap);

  if (hasWebGL()) {
    box.append(h('div.vhint', 'ลากเพื่อหมุน • ถ่างนิ้วเพื่อซูม'));
    createStageScene(cfg, stageId).then((s) => {
      if (wrap.disposed) return;
      scene = s; viewer = new SceneViewer(box, s);
    }).catch((e) => { console.error(e); box.append(h('p.center', 'แสดงฉาก 3 มิติไม่สำเร็จ')); });
  } else {
    const img = cfg.mediaFor(cfg.app.stages[stageId].media.situationImage);
    box.replaceChildren(img ? h('img', { src: img.src, alt: st.title, style: { width: '100%', height: '100%', objectFit: 'contain' } })
      : h('p.center', 'อุปกรณ์นี้ไม่รองรับภาพ 3 มิติ (WebGL) — ใช้เนื้อหาด้านล่างได้ตามปกติ'));
  }
  panel = stagePanel(cfg, stageId, () => scene);
  panelWrap.append(panel);
  wrap.dispose = () => { wrap.disposed = true; viewer?.dispose(); panel?.dispose?.(); };
  return wrap;
}

export function teacherOnly() { return settings.get('teacher'); }
