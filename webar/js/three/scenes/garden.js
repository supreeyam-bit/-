// ด่านที่ 2 : ย่านสวน — สุนัขวิ่งไล่แมว + ตัวอย่างการเพิ่มการ์ดขยายทีละใบ
// แมว / กิน / ปลา  →  แมว / ตัวเล็ก / กิน / ปลา
import * as THREE from 'three';
import { Vox, faceCamera, ease } from '../voxel.js';
import { makeCat, makeDog, makeExplorer, walkCycle, idle } from '../characters.js';
import { makeCard, makeLabel } from '../cards3d.js';
import { V, Tweens, rowX, makeCardRow, islandRim } from './common.js';

function rand(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export function buildGarden(cfg, stage) {
  const root = new THREE.Group();
  const env = new THREE.Group();
  env.position.y = 2 * V;
  root.add(env);
  const tweens = new Tweens();

  const v = new Vox(V);
  islandRim(v, -12, 11, -10, 9);
  const R = 6.2;
  v.box(-12, 0, -10, 11, 0, 9, (x, y, z) => {
    const d = Math.hypot(x + 0.5, (z + 0.5) * 1.2);
    if (Math.abs(d - R) < 1.1) return '#e8cf98';                      // ทางเดินวงรี
    return (x + z) % 2 ? '#7ccf5b' : '#8edc6a';                      // หญ้า
  });
  // แปลงดอกไม้กลางสวน
  const r = rand(7);
  for (let i = 0; i < 26; i++) {
    const x = Math.round((r() - 0.5) * 8), z = Math.round((r() - 0.5) * 7);
    if (Math.hypot(x, z * 1.2) > R - 2) continue;
    v.set(x, 1, z, '#3fa34d');
    v.set(x, 2, z, ['#ff6fa8', '#ffcf26', '#e5483c', '#a78bfa', '#ffffff'][i % 5]);
  }
  // ดอกไม้รอบนอก
  for (let i = 0; i < 30; i++) {
    const x = Math.round(-11 + r() * 22), z = Math.round(-9 + r() * 18);
    if (Math.hypot(x, z * 1.2) < R + 2) continue;
    v.set(x, 1, z, ['#ff6fa8', '#ffcf26', '#ffffff'][i % 3]);
  }
  // ต้นไม้ 2 ต้น
  for (const [tx, tz] of [[-10, -8], [9, -8]]) {
    v.box(tx, 1, tz, tx, 4, tz, '#8b5a2b');
    v.box(tx - 2, 5, tz - 2, tx + 2, 7, tz + 2, (x, y, z) => ((x + y + z) % 3 ? '#3fa34d' : '#2f8a3e'));
    v.box(tx - 1, 8, tz - 1, tx + 1, 8, tz + 1, '#3fa34d');
  }
  // รั้วด้านหลัง
  for (let x = -7; x <= 6; x++) { v.set(x, 1, -10, '#ffffff'); if (x % 2 === 0) v.box(x, 2, -10, x, 3, -10, '#ffffff'); }
  v.box(-7, 2, -10, 6, 2, -10, '#ffffff');
  // ม้านั่ง
  v.box(7, 2, 5, 10, 2, 6, '#c47a3a'); v.set(7, 1, 5, '#7d4a24'); v.set(10, 1, 5, '#7d4a24'); v.box(7, 3, 6, 10, 4, 6, '#c47a3a');
  env.add(v.build());

  const dog = makeDog(); env.add(dog);
  const cat = makeCat(); env.add(cat);
  const explorer = makeExplorer();
  explorer.position.set(8.5 * V, 3 * V, 5.5 * V); explorer.rotation.y = -0.6;
  env.add(explorer);

  const title = makeLabel('ด่าน 2 ย่านสวน', { size: 0.13, border: '#2e9d4e' });
  title.position.set(0, 1.0, -0.85);
  root.add(title);

  // ---------- ตัวอย่างการเพิ่มการ์ดขยาย ----------
  const demo = stage.arDemo;
  const row = makeCardRow(cfg, demo.base, { y: 1.35, z: 0.45, scale: 0.85 });
  root.add(row);
  let inserted = null;

  function layout(list, skip) {
    list.forEach((c, i) => { if (c !== skip) tweens.add(c, { to: { x: rowX(i, list.length) }, dur: 0.5 }); });
  }

  return {
    root, env, tweens,
    update(t, dt, camera) {
      tweens.update(dt);
      const th = t * 0.9;
      const rx = R * V, rz = (R / 1.2) * V;
      const place = (obj, a) => {
        obj.position.set(Math.cos(a) * rx, 1 * V, Math.sin(a) * rz);
        obj.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz) + Math.PI; // หันตามทิศวิ่ง
      };
      place(dog, th); place(cat, th + 0.95);
      walkCycle(dog, t, 12, 0.7); walkCycle(cat, t, 14, 0.7);
      cat.userData.parts.head.rotation.y = Math.sin(t * 6) * 0.3;     // แมวหันมองสุนัข
      dog.position.y = 1 * V + Math.abs(Math.sin(t * 12)) * 0.02;
      cat.position.y = 1 * V + Math.abs(Math.sin(t * 14)) * 0.02;
      explorer.userData.parts.arms[0].rotation.z = -2.4 + Math.sin(t * 6) * 0.4; // โบกมือเชียร์
      idle(explorer, t);
      if (camera) faceCamera(row, camera);
    },
    actions: {
      /** เล่นตัวอย่าง: แทรกการ์ดขยายที่ตำแหน่ง at */
      playInsert(onDone) {
        if (inserted) this.resetInsert();
        const ins = demo.insert;
        const list = [...row.children];
        const card = makeCard(cfg, ins.word, ins.kind);
        card.position.set(rowX(ins.at, list.length + 1), 0.9, 0);
        card.scale.setScalar(0.01);
        row.add(card);
        list.splice(ins.at, 0, card);
        layout(list, card);
        tweens.add(card, { prop: 'scale', to: { x: 1, y: 1, z: 1 }, dur: 0.5, delay: 0.5, fn: ease.outBack });
        tweens.add(card, { to: { y: 0 }, dur: 0.7, delay: 0.5, fn: ease.outBack, onDone });
        inserted = card;
      },
      resetInsert() {
        if (!inserted) return;
        row.remove(inserted); inserted = null;
        layout([...row.children]);
      },
    },
  };
}
