// ตัวละครหลักแบบ Voxel: นักสำรวจโลก แมวสีส้ม สุนัขสีน้ำตาล และคุณแม่
// ทุกตัวหันหน้าไปทาง +Z เท้าอยู่ที่ y = 0 มีชิ้นส่วนที่ขยับได้ (userData.parts)
import * as THREE from 'three';
import { Vox, part } from './voxel.js';

const CS = 0.035; // ขนาดบล็อกของตัวละคร

// ---------- สัตว์สี่ขา ----------
function quadruped({ body, light, dark, eye = '#1d1d1d', nose, collar = '#e5483c', big = false, ears = 'cat' }) {
  const root = new THREE.Group();
  const parts = {};
  const L = big ? 2 : 1;     // ขายาวขึ้นสำหรับสุนัข
  const by = L + 1;          // ความสูงลำตัวเริ่ม
  const bw = big ? 2 : 1;    // ครึ่งความกว้าง
  const bl = big ? 4 : 3;    // ครึ่งความยาว

  const b = new Vox(CS);
  b.box(-bw, by, -bl, bw, by + 2, bl, (x, y) => (y === by ? light : body));
  if (!big) [-2, 0, 2].forEach((z) => b.box(-bw, by + 2, z, bw, by + 2, z, dark)); // ลายแมว
  const bodyMesh = b.build(); root.add(bodyMesh); parts.body = bodyMesh;

  // ขา 4 ข้าง (pivot ด้านบน)
  const legXs = [-bw, bw]; const legZs = [-bl, bl - 1];
  parts.legs = [];
  for (const lx of legXs) for (const lz of legZs) {
    const v = new Vox(CS);
    v.box(lx, 0, lz, lx, L, lz, body); v.set(lx, 0, lz, light);
    const g = part(v, [lx + 0.5, L + 1, lz + 0.5], CS);
    root.add(g); parts.legs.push(g);
  }

  // หัว (pivot ที่คอ)
  const hz = bl; const hy = by + 2;
  const hv = new Vox(CS);
  const hw = big ? 3 : 2;
  hv.box(-hw, hy, hz, hw, hy + 4, hz + 3, body);
  hv.box(-hw, hy, hz, hw, hy, hz + 3, collar);           // ปลอกคอสีแดง
  hv.set(0, hy, hz + 4, '#ffd21e');                        // กระดิ่ง
  hv.set(-1 - (big ? 1 : 0), hy + 3, hz + 3, eye); hv.set(1 + (big ? 1 : 0), hy + 3, hz + 3, eye);
  if (big) {
    hv.box(-1, hy + 1, hz + 4, 1, hy + 2, hz + 5, light);   // ปากยื่น
    hv.set(0, hy + 2, hz + 6, '#1d1d1d');                   // จมูก
    hv.set(0, hy, hz + 5, '#ff7aa2');                       // ลิ้น
  } else {
    hv.box(-1, hy + 1, hz + 4, 1, hy + 1, hz + 4, light);   // ปาก
    hv.set(0, hy + 2, hz + 4, nose || '#ff7aa2');           // จมูก
  }
  if (ears === 'cat') {
    hv.box(-hw, hy + 5, hz + 1, -hw + 1, hy + 5, hz + 2, body); hv.set(-hw, hy + 6, hz + 1, body); hv.set(-hw + 1, hy + 5, hz + 2, '#ffb3c7');
    hv.box(hw - 1, hy + 5, hz + 1, hw, hy + 5, hz + 2, body); hv.set(hw, hy + 6, hz + 1, body); hv.set(hw - 1, hy + 5, hz + 2, '#ffb3c7');
  } else {
    hv.box(-hw - 1, hy + 1, hz + 1, -hw - 1, hy + 4, hz + 2, dark); // หูตก
    hv.box(hw + 1, hy + 1, hz + 1, hw + 1, hy + 4, hz + 2, dark);
  }
  const head = part(hv, [0.5, hy + 0.5, hz + 0.5], CS);
  root.add(head); parts.head = head;

  // หาง (pivot ที่โคนหาง)
  const tv = new Vox(CS);
  if (big) { tv.box(0, by + 2, -bl - 1, 0, by + 4, -bl - 1, body); }
  else { tv.box(0, by + 2, -bl - 1, 0, by + 2, -bl - 2, body); tv.box(0, by + 3, -bl - 2, 0, by + 6, -bl - 2, body); tv.set(0, by + 6, -bl - 2, dark); }
  const tail = part(tv, [0.5, by + 2.5, -bl - 0.5], CS);
  root.add(tail); parts.tail = tail;

  root.userData.parts = parts;
  return root;
}

export function makeCat() {
  const g = quadruped({ body: '#f28c28', light: '#fff1de', dark: '#cf6a10', ears: 'cat' });
  g.name = 'แมวสีส้ม';
  return g;
}

export function makeDog() {
  const g = quadruped({ body: '#9a5b2e', light: '#d9a06b', dark: '#5e3517', ears: 'dog', big: true });
  g.name = 'สุนัขสีน้ำตาล';
  return g;
}

// ---------- คน ----------
function humanoid({ skin = '#f6c9a0', hair = '#4a2a14', top, bottom, shoes = '#6b3f1d', hat = null, apron = null, bun = false, star = false, pack = false }) {
  const root = new THREE.Group();
  const parts = {};
  // ขา
  parts.legs = [-2, 0].map((x0) => {
    const v = new Vox(CS);
    v.box(x0, 0, -1, x0 + 1, 0, 0, shoes); v.box(x0, 1, -1, x0 + 1, 2, 0, skin); v.box(x0, 3, -1, x0 + 1, 4, 0, bottom);
    const g = part(v, [x0 + 1, 5, -0.5], CS); root.add(g); return g;
  });
  // ลำตัว
  const t = new Vox(CS);
  t.box(-2, 5, -1, 1, 9, 1, top);
  if (apron) { t.box(-2, 5, 2, 1, 8, 2, apron); t.box(-1, 9, 2, 0, 9, 2, apron); }
  if (star) { t.set(-1, 8, 2, '#ffd21e'); t.box(0, 6, 2, 0, 9, 2, '#fff3d6'); }
  if (pack) t.box(-2, 6, -3, 1, 9, -2, '#7a4a22');
  root.add(t.build());
  // แขน (pivot ที่ไหล่)
  parts.arms = [-3, 2].map((x) => {
    const v = new Vox(CS);
    v.box(x, 7, 0, x, 9, 0, top); v.box(x, 5, 0, x, 6, 0, skin);
    const g = part(v, [x + 0.5, 9.5, 0.5], CS); root.add(g); return g;
  });
  // หัว
  const hv = new Vox(CS);
  hv.box(-3, 10, -2, 2, 14, 2, skin);
  hv.box(-3, 14, -2, 2, 14, 2, hair); hv.box(-3, 10, -2, 2, 13, -2, hair);
  hv.box(-3, 12, -1, -3, 13, 1, hair); hv.box(2, 12, -1, 2, 13, 1, hair);
  hv.box(-3, 14, 2, 2, 14, 2, hair);
  hv.set(-2, 12, 3, '#1d1d1d'); hv.set(1, 12, 3, '#1d1d1d');
  hv.box(-1, 11, 3, 0, 11, 3, '#c2453b');
  hv.set(-3, 11, 3, '#ff9fb0'); hv.set(2, 11, 3, '#ff9fb0');
  if (bun) { hv.box(-2, 15, -2, 1, 15, 1, hair); hv.box(-1, 16, -2, 0, 17, -1, hair); hv.box(-3, 9, -2, 2, 11, -2, hair); }
  if (hat) { hv.box(-3, 15, -2, 2, 15, 2, hat); hv.box(-2, 16, -2, 1, 16, 1, hat); hv.box(-2, 15, 3, 1, 15, 4, hat); hv.box(-1, 16, 2, 0, 16, 2, '#ffffff'); }
  const head = part(hv, [-0.5, 10, 0.5], CS);
  root.add(head); parts.head = head;
  root.userData.parts = parts;
  return root;
}

export function makeExplorer() {
  const g = humanoid({ top: '#d93a32', bottom: '#3b3f4a', hat: '#d93a32', star: true, pack: true });
  g.name = 'นักสำรวจโลก';
  return g;
}

export function makeMom() {
  const g = humanoid({ top: '#f37ca4', bottom: '#6a4fb3', hair: '#2b1a10', apron: '#ffcf26', bun: true, shoes: '#8a4b2a' });
  g.name = 'คุณแม่';
  return g;
}

export function makeFish(color = '#4aa3df') {
  const v = new Vox(0.025);
  v.box(-2, 0, 0, 2, 1, 0, color); v.box(-1, 2, 0, 1, 2, 0, color); v.set(-1, -1, 0, color); v.set(1, -1, 0, color);
  v.box(3, 0, 0, 3, 1, 0, '#2d6fa8'); v.set(4, -1, 0, '#2d6fa8'); v.set(4, 2, 0, '#2d6fa8');
  v.set(-2, 1, 1, '#1d1d1d');
  const m = v.build(); const g = new THREE.Group(); g.add(m); m.rotation.y = Math.PI / 2;
  return g;
}

// ---------- ท่าทาง ----------
export function walkCycle(ch, t, speed = 8, amp = 0.6) {
  const legs = ch.userData.parts.legs || [];
  legs.forEach((l, i) => { l.rotation.x = Math.sin(t * speed + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * amp; });
  const tail = ch.userData.parts.tail;
  if (tail) tail.rotation.z = Math.sin(t * speed * 1.5) * 0.5;
}

export function idle(ch, t, phase = 0) {
  const p = ch.userData.parts;
  if (p.head) p.head.rotation.z = Math.sin(t * 1.5 + phase) * 0.06;
  if (p.tail) p.tail.rotation.z = Math.sin(t * 3 + phase) * 0.4;
}
