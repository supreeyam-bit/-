// หน้าแรก: โลโก้ BLOCK WORLD (ภาพต้นฉบับจากกระดานกลาง) + ปุ่มหลัก 5 ปุ่ม
import { h } from '../../core/dom.js';
import { sfx } from '../../core/audio.js';
import { settings } from '../../core/settings.js';

export function soundButton() {
  const b = h('button.iconbtn', { type: 'button', 'aria-label': 'เปิด/ปิดเสียง', onclick: () => { settings.set('sound', !settings.get('sound')); sync(); sfx.tap(); } });
  const sync = () => { b.textContent = settings.get('sound') ? '🔊' : '🔇'; b.setAttribute('aria-pressed', String(!!settings.get('sound'))); b.title = settings.get('sound') ? 'เสียงเปิดอยู่' : 'เสียงปิดอยู่'; };
  sync();
  return b;
}

export function topbar(title, extra = []) {
  return h('div.topbar',
    h('a.iconbtn', { href: '#/', 'aria-label': 'กลับหน้าแรก', onclick: () => sfx.tap() }, '🏠'),
    h('h1', title), ...extra, soundButton());
}

export function homeScreen(cfg) {
  const go = (hash) => () => { sfx.tap(); location.hash = hash; };
  const btn = (cls, icon, label, hash, sub) => h(`button.btn.big.col.${cls}`, { type: 'button', onclick: go(hash) },
    h('span.ico', icon), h('span', label), sub ? h('span.small', { style: { opacity: '.9' } }, sub) : null);
  const teacher = h('button.btn.small.c-ghost', { type: 'button', onclick: () => {
    const on = !settings.get('teacher');
    if (on && !window.confirm('เปิดโหมดครู? (แสดงการ์ดโค้ชและรายการสื่อที่รอเพิ่มไฟล์)')) return;
    settings.set('teacher', on); teacher.lastChild.textContent = on ? 'โหมดครู: เปิด' : 'โหมดครู: ปิด';
  } }, h('span.ico', '🧑‍🏫'), h('span', settings.get('teacher') ? 'โหมดครู: เปิด' : 'โหมดครู: ปิด'));

  return h('div.screen.home',
    h('div', { style: { display: 'flex', justifyContent: 'flex-end' } }, soundButton()),
    h('div.home-hero',
      h('img.home-logo', { src: 'media/brand/logo.jpg', alt: cfg.app.appTitle }),
      h('p.home-sub', cfg.app.subtitle),
      h('div.home-chars',
        h('img.round', { src: 'media/brand/cat.jpg', alt: 'เจ้าแมวส้ม' }),
        h('img', { src: 'media/brand/explorer.png', alt: 'นักสำรวจโลก' }),
        h('img.round', { src: 'media/brand/dog.jpg', alt: 'เจ้าสุนัขน้ำตาล' }))),
    h('div.home-menu',
      btn('scan.c-red', '📷', 'เริ่มสแกน AR', '#/scan', 'ส่องกล้องไปที่ AR Marker บนบอร์ดเกม'),
      btn('c-green', '📚', 'แหล่งเรียนรู้', '#/learn'),
      btn('c-blue', '🧠', 'ตัวช่วยการคิด', '#/tools'),
      btn('c-yellow', '📒', 'สมุดแนวทางการตอบภารกิจ', '#/key'),
      btn('c-purple', '❓', 'วิธีใช้งาน', '#/howto')),
    h('div.home-extra',
      h('a.btn.small.c-ghost', { href: '#/view/stage1', onclick: () => sfx.tap() }, h('span.ico', '🧊'), 'ดูแบบ 2 มิติ (ไม่ใช้กล้อง)'),
      h('a.btn.small.c-ghost', { href: 'markers/print/markers-A4.pdf', target: '_blank', rel: 'noopener' }, h('span.ico', '🖨️'), 'พิมพ์ AR Marker'),
      h('a.btn.small.c-ghost', { href: '#/media', onclick: () => sfx.tap() }, h('span.ico', '🗂️'), 'รายการสื่อ'),
      teacher),
    h('p.home-note', '🔒 ไม่ต้องสมัครสมาชิก ไม่เก็บข้อมูลส่วนตัว ภาพจากกล้องประมวลผลในเครื่องเท่านั้น ไม่ส่งไปที่เซิร์ฟเวอร์'));
}
