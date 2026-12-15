// ด่านที่ 3 : ย่านศูนย์ชุมชน — ศูนย์ชุมชน + หอคอยการคิดสร้างสรรค์
// แอนิเมชัน: รื้อการ์ดคำจากประโยคเดิม แล้วนำการ์ดใบเดิมมาเรียงเป็นประโยคใหม่
// เมื่อทีมทำภารกิจสำเร็จ: หอคอยเปล่งแสง ดาวสีทอง และข้อความ "พิชิตหอคอยการคิดสร้างสรรค์"
import * as THREE from 'three';
import { Vox, faceCamera, ease } from '../voxel.js';
import { makeCat, makeDog, makeExplorer, idle } from '../characters.js';
import { makeCard, makeLabel, makeStar, CARD_H } from '../cards3d.js';
import { V, Tweens, rowX, islandRim } from './common.js';

export function buildCommunity(cfg, stage) {
  const root = new THREE.Group();
  const env = new THREE.Group();
  env.position.y = 2 * V;
  root.add(env);
  const tweens = new Tweens();

  const v = new Vox(V);
  islandRim(v, -12, 11, -10, 9);
  v.box(-12, 0, -10, 11, 0, 9, (x, y, z) => {
    if (x < -10 || x > 9 || z > 7) return (x + z) % 2 ? '#7ccf5b' : '#8edc6a';
    return (x + z) % 2 ? '#d8d2c4' : '#c6bfae';                          // ลานหิน
  });
  // ศูนย์ชุมชน
  v.box(-11, 1, -10, -2, 7, -4, (x, y, z) => {
    if (z === -4 && x >= -7 && x <= -6 && y <= 4) return '#8b5a2b';       // ประตู
    if (z === -4 && (x === -10 || x === -9 || x === -4 || x === -3) && y >= 3 && y <= 5) return '#a7dcff'; // หน้าต่าง
    return y === 1 ? '#d9b26f' : '#ffe7a8';
  });
  v.box(-12, 8, -10, -1, 8, -3, '#e5483c');
  v.box(-11, 9, -9, -2, 9, -4, '#e5483c');
  v.box(-10, 10, -8, -3, 10, -5, '#ff6a5c');
  v.box(-8, 1, -3, -5, 1, -2, '#bfb6a3');                                // บันได
  // ม้านั่งและต้นไม้
  v.box(-11, 1, 6, -11, 4, 6, '#8b5a2b'); v.box(-12, 5, 5, -10, 6, 7, '#3fa34d');
  v.box(8, 1, 6, 8, 4, 6, '#8b5a2b'); v.box(7, 5, 5, 9, 6, 7, '#3fa34d');
  env.add(v.build());

  // หอคอยการคิดสร้างสรรค์ (วัสดุแยก เพื่อให้เปล่งแสงได้)
  const towerMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x000000 });
  const tv = new Vox(V);
  const tiers = [
    [3, 9, -9, -3, 1, 3, '#2f7fd8'],
    [4, 8, -8, -4, 4, 6, '#2e9d4e'],
    [5, 7, -7, -5, 7, 9, '#ffcf26'],
    [5, 7, -7, -5, 10, 11, '#ff8a1f'],
    [6, 6, -6, -6, 12, 14, '#8b5cf6'],
  ];
  for (const [x0, x1, z0, z1, y0, y1, c] of tiers) tv.box(x0, y0, z0, x1, y1, z1, c);
  tv.box(5, 1, -3, 7, 2, -3, '#e5483c');                                  // ประตูหอคอย
  tv.set(4, 5, -4, '#ffffff'); tv.set(8, 5, -4, '#ffffff'); tv.set(6, 8, -5, '#ffffff');
  const tower = tv.build({ material: towerMat });
  env.add(tower);
  const topStar = makeStar(0.22);
  topStar.position.set(6.5 * V, 16.2 * V, -5.5 * V);
  env.add(topStar);
  const glow = new THREE.PointLight(0xffd54a, 0, 2.5);
  glow.position.set(6.5 * V, 12 * V, -5 * V);
  env.add(glow);

  const explorer = makeExplorer(); explorer.position.set(-3 * V, 1 * V, 4 * V); explorer.rotation.y = 0.3; env.add(explorer);
  const cat = makeCat(); cat.position.set(1 * V, 1 * V, 5 * V); cat.rotation.y = -0.4; env.add(cat);
  const dog = makeDog(); dog.position.set(4.5 * V, 1 * V, 4 * V); dog.rotation.y = -0.7; env.add(dog);

  const sign = makeLabel('ศูนย์ชุมชน', { size: 0.09, border: '#e5483c' });
  sign.position.set(-6.5 * V, 13.5 * V, -6 * V);
  env.add(sign);
  const title = makeLabel('ด่าน 3 หอคอยการคิดสร้างสรรค์', { size: 0.11, border: '#8b5cf6' });
  title.position.set(0, 1.62, -0.85);
  root.add(title);

  // ---------- การ์ด: ประโยคเดิม 3 แถว ----------
  const demo = stage.arDemo;
  const S = 0.62;                                 // ย่อการ์ดในด่านนี้
  const rowsY = [1.95, 1.95 - CARD_H * S * 1.12, 1.95 - CARD_H * S * 2.24];
  const deck = new THREE.Group();
  deck.position.set(0, 0, 0.5);
  root.add(deck);
  const slot = (r, i) => ({ x: rowX(i, 3) * S, y: rowsY[r] - 0.9, z: 0 });
  const cards = [];
  demo.old.forEach((row, r) => row.forEach((w, i) => {
    const c = makeCard(cfg, w.word, w.kind);
    c.scale.setScalar(S);
    Object.assign(c.position, slot(r, i));
    c.userData.home = slot(r, i);
    deck.add(c); cards.push(c);
  }));

  // จับคู่การ์ดใบเดิมกับตำแหน่งใหม่ (ใช้การ์ดใบเดิมเท่านั้น — ไม่สร้างการ์ดใหม่)
  const target = new Map();
  const used = new Set();
  demo.new.forEach((row, r) => row.forEach((w, i) => {
    const pick = cards.find((c) => !used.has(c) && c.userData.word === w.word && c.userData.kind === w.kind)
      || cards.find((c) => !used.has(c) && c.userData.word === w.word);
    if (pick) { used.add(pick); target.set(pick, slot(r, i)); }
  }));

  // ดาวฉลอง
  const stars = [];
  for (let i = 0; i < 14; i++) { const s = makeStar(0.1); s.visible = false; env.add(s); stars.push(s); }
  const winLabel = makeLabel(demo.successText, { size: 0.12, bg: '#fff6c2', border: '#ffb300' });
  winLabel.position.set(0.5, 1.55, -0.4); winLabel.visible = false;
  root.add(winLabel);

  let state = 'old';
  let won = false, wonAt = 0;
  let tNow = 0;

  return {
    root, env, tweens,
    get state() { return state; },
    update(t, dt, camera) {
      tNow = t;
      tweens.update(dt);
      idle(explorer, t); idle(cat, t, 1); idle(dog, t, 2);
      topStar.material.rotation = Math.sin(t * 2) * 0.3;
      if (camera) faceCamera(deck, camera);
      if (won) {
        const k = t - wonAt;
        const pulse = 0.55 + Math.sin(k * 5) * 0.25;
        towerMat.emissive.setRGB(pulse, pulse * 0.8, pulse * 0.2);
        glow.intensity = 2 + Math.sin(k * 5);
        topStar.scale.setScalar(0.22 + Math.sin(k * 4) * 0.04);
        stars.forEach((s, i) => {
          const a = i / stars.length * Math.PI * 2 + k * 1.2;
          const h = ((k * 0.35 + i * 0.13) % 1.4);
          s.position.set(6.5 * V + Math.cos(a) * 0.35, 2 * V + h, -5.5 * V + Math.sin(a) * 0.35);
          s.material.opacity = 1 - h / 1.4;
        });
        winLabel.position.y = 1.55 + Math.sin(k * 2) * 0.03;
      }
    },
    actions: {
      /** รื้อการ์ด แล้วเรียงเป็นประโยคใหม่ */
      rebuild(onDone) {
        tweens.clear();
        state = 'scatter';
        cards.forEach((c, i) => {
          const a = (i / cards.length) * Math.PI * 2;
          tweens.add(c, { to: { x: Math.cos(a) * 0.75, y: 0.15 + Math.sin(a) * 0.35, z: 0.15 }, dur: 0.7, delay: i * 0.05, fn: ease.outBack });
          tweens.add(c, { prop: 'rotation', to: { z: (i % 2 ? 1 : -1) * 0.5 }, dur: 0.7, delay: i * 0.05 });
        });
        setTimeout(() => {
          state = 'new';
          cards.forEach((c, i) => {
            const to = target.get(c) || c.userData.home;
            tweens.add(c, { to, dur: 0.8, delay: i * 0.08, fn: ease.outBack });
            tweens.add(c, { prop: 'rotation', to: { z: 0 }, dur: 0.6, delay: i * 0.08 });
          });
          setTimeout(() => onDone?.(), 1600);
        }, 1400);
      },
      /** กลับไปประโยคเดิม */
      showOld() {
        tweens.clear(); state = 'old';
        cards.forEach((c, i) => { tweens.add(c, { to: c.userData.home, dur: 0.6, delay: i * 0.04 }); tweens.add(c, { prop: 'rotation', to: { z: 0 }, dur: 0.3 }); });
      },
      /** ทีมทำภารกิจสำเร็จ: หอคอยเปล่งแสง */
      celebrate() {
        won = true; wonAt = tNow;
        stars.forEach((s) => { s.visible = true; });
        winLabel.visible = true;
      },
      resetCelebrate() {
        won = false; towerMat.emissive.setRGB(0, 0, 0); glow.intensity = 0;
        stars.forEach((s) => { s.visible = false; }); winLabel.visible = false; topStar.scale.setScalar(0.22);
      },
    },
  };
}
