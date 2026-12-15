// ด่านที่ 1 : ย่านบ้าน — แม่กำลังทำอาหาร แมวแอบกินปลาบนโต๊ะ
// สื่อในฉาก: สถานการณ์ปัญหา 3 มิติ + ช่องการ์ด ○ △ □ ที่ยังว่าง (ไม่เฉลยทันที) + ตัวอย่าง 1 ประโยคเมื่อกดดู
import * as THREE from 'three';
import { Vox, faceCamera } from '../voxel.js';
import { makeCat, makeMom, makeExplorer, makeFish, idle } from '../characters.js';
import { makeLabel } from '../cards3d.js';
import { V, Tweens, flipTo, makeCardRow, islandRim } from './common.js';

export function buildHome(cfg, stage) {
  const root = new THREE.Group();
  const env = new THREE.Group();
  env.position.y = 2 * V;
  root.add(env);
  const tweens = new Tweens();

  // ---------- ห้อง ----------
  const v = new Vox(V);
  islandRim(v, -12, 11, -10, 9);
  v.box(-12, 0, -10, 11, 0, 9, (x) => (x % 2 ? '#d9a066' : '#c98d52'));              // พื้นไม้
  v.box(-12, 1, -10, 11, 9, -10, (x, y) => (y === 1 ? '#a8754a' : '#fff1d0'));         // ผนังหลัง
  v.box(-12, 1, -9, -12, 9, 9, (x, y, z) => (y === 1 ? '#a8754a' : (z > 3 && y > 6 ? null : '#ffe7b8'))); // ผนังซ้าย
  v.box(2, 5, -10, 7, 8, -10, (x, y) => (x === 2 || x === 7 || y === 5 || y === 8 ? '#ffffff' : '#a7dcff')); // หน้าต่าง
  v.box(-11, 1, -9, -2, 4, -7, (x, y, z) => (z === -7 && (x === -7 || x === -2 || y === 1) ? '#8ecae6' : '#f4f4f4')); // เคาน์เตอร์
  v.box(-11, 5, -9, -2, 5, -7, '#c9c9c9');
  v.box(-9, 5, -9, -6, 5, -7, '#3c3c46');                                                // เตา
  v.set(-8, 5, -8, '#ff8a1f'); v.set(-7, 5, -8, '#ff8a1f');
  v.box(-8, 6, -9, -7, 6, -7, '#5b5b66');                                                // กระทะ
  v.box(1, 5, -4, 9, 5, 2, '#a86b3c');                                                   // โต๊ะ
  for (const [x, z] of [[1, -4], [9, -4], [1, 2], [9, 2]]) v.box(x, 1, z, x, 4, z, '#7d4a24');
  v.box(4, 6, -2, 7, 6, 0, '#ffffff');                                                   // จาน
  v.box(-4, 1, 3, 3, 1, 8, (x, z) => ((x + z) % 2 ? '#ff9fb0' : '#ffc2cf'));             // พรม
  v.box(9, 1, -9, 10, 2, -8, '#b5651d'); v.box(9, 3, -9, 10, 5, -8, '#3fa34d'); v.set(10, 6, -8, '#3fa34d'); // ต้นไม้ในกระถาง
  env.add(v.build());

  // ---------- ตัวละคร ----------
  const mom = makeMom();
  mom.position.set(-7 * V, 1 * V, -5 * V);
  mom.rotation.y = Math.PI - 0.6;
  env.add(mom);

  const fish = makeFish('#8fb9d6');
  fish.position.set(5.5 * V, 7.2 * V, -1 * V);
  env.add(fish);

  const cat = makeCat();
  cat.position.set(2.3 * V, 6 * V, -1 * V);
  cat.rotation.y = Math.PI / 2;
  env.add(cat);

  const explorer = makeExplorer();
  explorer.position.set(-6 * V, 1 * V, 5 * V);
  explorer.rotation.y = 0.5;
  env.add(explorer);

  const bang = makeLabel('!', { size: 0.16, border: '#e5483c' });
  bang.position.set(-6 * V, 1 * V + 0.75, 5 * V);
  env.add(bang);

  const title = makeLabel(stage.title.replace(' : ', ' ').replace('ด่านที่ 1', 'ด่าน 1'), { size: 0.13 });
  title.position.set(0, 1.12, -0.85);
  root.add(title);

  const bubble = makeLabel('แมวแอบกินปลา!', { size: 0.1, border: '#ff8a1f' });
  bubble.position.set(2.5 * V, 0.95, -1 * V);
  root.add(bubble);

  // ---------- ช่องการ์ด ○ △ □ ----------
  const demo = stage.arDemo;
  const row = makeCardRow(cfg, demo.example, { y: 1.35, z: 0.45, question: true, scale: 0.9 });
  root.add(row);
  let shown = false;

  return {
    root, env, tweens,
    update(t, dt, camera) {
      tweens.update(dt);
      // แม่คนอาหาร
      const mp = mom.userData.parts;
      mp.arms[1].rotation.x = -1.1 + Math.sin(t * 4) * 0.35;
      mp.arms[1].rotation.z = Math.cos(t * 4) * 0.25;
      idle(mom, t);
      // แมวก้มกินปลา
      const cp = cat.userData.parts;
      cp.head.rotation.x = 0.35 + Math.max(0, Math.sin(t * 3)) * 0.35;
      cp.tail.rotation.z = Math.sin(t * 5) * 0.5;
      fish.rotation.z = Math.sin(t * 9) * 0.12;
      // นักสำรวจชี้
      const ep = explorer.userData.parts;
      ep.arms[1].rotation.x = -1.4 + Math.sin(t * 2) * 0.05;
      idle(explorer, t, 1);
      bang.position.y = 1 * V + 0.75 + Math.abs(Math.sin(t * 3)) * 0.05;
      bubble.position.y = 0.95 + Math.sin(t * 2) * 0.02;
      if (camera) faceCamera(row, camera);
    },
    actions: {
      /** เปิดดูตัวอย่าง 1 ประโยค (หลังทีมคิดเองแล้ว) */
      showExample(onCard) {
        demo.example.forEach((w, i) => flipTo(tweens, cfg, row.children[i], w.word, w.kind, i * 0.45, () => onCard?.(i)));
        shown = true;
      },
      reset() {
        if (!shown) return;
        demo.example.forEach((w, i) => flipTo(tweens, cfg, row.children[i], w.word, w.kind, i * 0.1, null, { question: true }));
        shown = false;
      },
    },
  };
}
