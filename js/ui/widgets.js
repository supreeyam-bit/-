// ชิ้นส่วนหน้าจอที่ใช้ซ้ำ: การ์ดคำ 2 มิติ, นาฬิกาจับเวลา, แผ่นตรวจประโยค, แผนผังความคิด, การเปิดคำใบ้ทีละขั้น
import { h, src, toast } from '../core/dom.js';
import { sfx } from '../core/audio.js';
import { settings } from '../core/settings.js';

/** การ์ดคำ (ภาพต้นฉบับ หรือการ์ดข้อความชั่วคราว) */
export function wordCard(cfg, word, kind, { big = false, question = false } = {}) {
  const c = cfg.card(word, kind);
  const k = cfg.kind(kind);
  if (c.file && !question) {
    return h(`div.wcard${big ? '.big' : ''}`, { title: `${k.label}: ${word}` }, h('img', { src: c.file, alt: `การ์ด${k.label} ${word}`, loading: 'lazy' }));
  }
  return h(`div.wcard.ph${big ? '.big' : ''}`, { style: { background: k.color, color: k.ink || '' }, title: `${k.label}: ${question ? '?' : word}` },
    h('span.sym', k.symbol),
    h('b', question ? '?' : word),
    h('span.tmp', question ? k.label : 'การ์ดชั่วคราว'));
}

export function cardImage(cfg, word, kind) {
  const c = cfg.card(word, kind);
  return c.file ? h('img', { src: c.file, alt: word, loading: 'lazy' }) : h('span', { style: { fontSize: '2rem' } }, '🃏');
}

/** ป้ายสถานะสื่อ: พร้อมใช้ / รอเพิ่มไฟล์ (ไม่สร้างลิงก์ถ้าไฟล์ยังไม่มี) */
export function mediaLink(cfg, id, label) {
  const m = cfg.mediaById[id];
  if (!m) return null;
  if (m.available) {
    return h('a.btn.small.c-blue', { href: m.src, target: '_blank', rel: 'noopener' }, h('span.ico', m.type === 'pdf' ? '📄' : '📎'), label || m.title);
  }
  return h('div.box', h('span.chip.wait', '⏳ รอเพิ่มไฟล์'), ' ', h('b', label || m.title),
    h('div.small.muted', `ตำแหน่งไฟล์: `, h('code', m.src)), m.note ? h('div.small.muted', m.note) : null);
}

/** นาฬิกาจับเวลาแบบนับถอยหลัง */
export function timer(minutes = 5) {
  let left = minutes * 60, id = null;
  const t = h('span.t', fmt(left));
  const startBtn = h('button.btn.small.c-green', { type: 'button', onclick: toggle }, '▶ เริ่ม');
  const resetBtn = h('button.btn.small.c-ghost', { type: 'button', onclick: reset }, '↺');
  function fmt(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  function toggle() {
    sfx.tap();
    if (id) { clearInterval(id); id = null; startBtn.textContent = '▶ ต่อ'; return; }
    startBtn.textContent = '⏸ หยุด';
    id = setInterval(() => {
      left -= 1; t.textContent = fmt(Math.max(0, left));
      if (left <= 10 && left > 0) sfx.tick();
      if (left <= 0) { clearInterval(id); id = null; t.classList.add('done'); sfx.alarm(); toast('⏰ หมดเวลา! ช่วยกันนับประโยคของทีม'); startBtn.textContent = '▶ เริ่ม'; }
    }, 1000);
  }
  function reset() { clearInterval(id); id = null; left = minutes * 60; t.textContent = fmt(left); t.classList.remove('done'); startBtn.textContent = '▶ เริ่ม'; }
  const el = h('div.timer', t, startBtn, resetBtn);
  el.stop = () => clearInterval(id);
  return el;
}

/** แผ่นตรวจประโยค (เช็กลิสต์แตะได้) */
export function checklist(list) {
  return h('div.box.green',
    h('h3', '✅ ', list.title),
    list.items.map((it) => h('label.check', h('input', { type: 'checkbox', onchange: (e) => e.target.checked && sfx.tap() }), h('span', it))),
    h('p.small', 'พบข้อผิดพลาด แก้ไขได้เลย!'),
    src(list.source));
}

/** แผ่นนักสืบคำ T01 — โครงสร้างประโยค */
export function organizer(tool) {
  return h('div.box',
    h('h3', `🧩 ${tool.id} ${tool.title}`),
    h('p.small.muted', tool.subtitle),
    h('div.organizer', tool.slots.map((s) => h('div.slot',
      h('div.hd', { style: { background: s.color } }, h('span', s.q), h('b', s.symbol)),
      h('div.bd', s.role)))),
    h('div.slot', { style: { marginTop: '8px' } }, h('div.hd', { style: { background: '#1d2a4d' } }, h('span', '✏️ ' + tool.footer)), h('div.bd', '(เรียงการ์ดบนกระดานสร้างประโยค แล้วอ่านออกเสียง)')),
    src(tool.source));
}

/** แผนผังความคิดการแต่งประโยค (SVG) */
export function mindMap(highlight = []) {
  const W = 640, H = 400, cx = W / 2, cy = H / 2;
  const nodes = [
    { t: 'ชนิดของคำ', s: 'นาม • สรรพนาม • กริยา', c: '#2f7fd8', id: 'word' },
    { t: 'องค์ประกอบประโยค', s: 'ประธาน + กริยา (+ กรรม)', c: '#e5483c', id: 'part' },
    { t: 'การสร้างประโยค', s: 'ดูภาพ → เลือกคำ → เรียง → ตรวจ', c: '#2e9d4e', id: 'build' },
    { t: 'การขยายประโยค', s: 'ใคร/ทำ/กรรม เป็นอย่างไร • เมื่อไร • ที่ไหน', c: '#f08c1a', id: 'extend' },
    { t: 'ชนิดของประโยค', s: 'บอกเล่า ปฏิเสธ คำถาม คำสั่ง ขอร้อง', c: '#8b5cf6', id: 'type' },
    { t: 'สร้างประโยคใหม่', s: 'รื้อการ์ดเดิม → เรียงใหม่', c: '#e0569b', id: 'new' },
  ];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'mindmap'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'แผนผังความคิดการแต่งประโยค');
  const el = (tag, attrs, text) => { const e = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (text) e.textContent = text; svg.append(e); return e; };
  nodes.forEach((n, i) => {
    const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    n.x = cx + Math.cos(a) * 225; n.y = cy + Math.sin(a) * 140;
    el('line', { x1: cx, y1: cy, x2: n.x, y2: n.y, stroke: n.c, 'stroke-width': 6, 'stroke-linecap': 'round' });
  });
  el('rect', { x: cx - 80, y: cy - 34, width: 160, height: 68, rx: 18, fill: '#ffcf26', stroke: '#1d2a4d', 'stroke-width': 3 });
  el('text', { x: cx, y: cy + 10, 'text-anchor': 'middle', 'font-size': 28, 'font-family': 'Mitr', fill: '#1d2a4d' }, 'การแต่งประโยค');
  nodes.forEach((n) => {
    const on = !highlight.length || highlight.includes(n.id);
    el('rect', { x: n.x - 110, y: n.y - 34, width: 220, height: 68, rx: 16, fill: on ? n.c : '#c9d2e3' });
    el('text', { x: n.x, y: n.y - 6, 'text-anchor': 'middle', 'font-size': 20, 'font-family': 'Mitr', fill: '#fff' }, n.t);
    el('text', { x: n.x, y: n.y + 20, 'text-anchor': 'middle', 'font-size': 13, 'font-family': 'Mitr', fill: '#fff' }, n.s);
  });
  return svg;
}

/** เปิดทีละขั้น: แสดงรายการแรก แล้วกดปุ่มเพื่อเปิดขั้นต่อไป (ไม่เฉลยทั้งหมดทันที) */
export function stepReveal(items, render, { button = 'เปิดขั้นต่อไป', confirm = null, first = 1 } = {}) {
  let shown = 0;
  const list = h('div.stack');
  const btn = h('button.btn.c-yellow', { type: 'button', onclick: next }, h('span.ico', '🔓'), button);
  function next() {
    if (shown >= first && confirm && !window.confirm(confirm)) return;
    sfx.reveal();
    list.append(render(items[shown], shown));
    shown += 1;
    if (shown >= items.length) btn.remove();
  }
  for (let i = 0; i < first && i < items.length; i++) { list.append(render(items[i], i)); shown += 1; }
  const wrap = h('div.stack', list, shown < items.length ? btn : null);
  return wrap;
}

/** การ์ดพลิกเปิด (ตัวช่วย/โค้ช) */
export function flipCard(head, body, { open = false } = {}) {
  const b = h(`button.flip${open ? '' : '.closed'}`, { type: 'button', 'aria-expanded': String(open), onclick: () => {
    sfx.card(); b.classList.toggle('closed'); b.setAttribute('aria-expanded', String(!b.classList.contains('closed')));
  } }, head, h('div.txt', body));
  return b;
}

export function teacherGate(render) {
  if (settings.get('teacher')) return render();
  return h('div.box.purple.stack',
    h('h3', '🧑‍🏫 ส่วนนี้สำหรับครู'),
    h('p', 'คำถามชี้แนะสำหรับครู ใช้ถามนักเรียนทีละขั้น โดยไม่เฉลยคำตอบทันที'),
    h('button.btn.c-purple', { type: 'button', onclick: (e) => {
      if (window.confirm('เปิดโหมดครูใช่ไหม? (นักเรียนไม่ต้องเปิดส่วนนี้)')) {
        settings.set('teacher', true);
        const box = e.target.closest('.box'); box.replaceWith(render());
      }
    } }, 'เปิดโหมดครู'));
}
