// ส่วนที่ใช้ร่วมกันของฉากทุกด่าน: แถวการ์ด แอนิเมชันการ์ด และตัวจัดการไทม์ไลน์ง่าย ๆ
import * as THREE from 'three';
import { makeCard, setCardFace, CARD_W } from '../cards3d.js';
import { ease } from '../voxel.js';

export const V = 0.08; // ขนาดบล็อกของฉาก (1 หน่วย = ความกว้าง Marker 6 ซม.)

/** วางตำแหน่งการ์ด n ใบเรียงแถวกลาง */
export function rowX(i, n, gap = CARD_W * 1.1) {
  return (i - (n - 1) / 2) * gap;
}

/** ทวีน (tween) ค่าต่าง ๆ ตามเวลา: tweens.add(obj, {to:{x,y,z}, dur, delay, ease, onDone}) */
export class Tweens {
  constructor() { this.list = []; }
  add(target, { from, to, dur = 0.6, delay = 0, fn = ease.inOut, onDone, prop = 'position' }) {
    const tw = { target, prop, from: from || null, to, dur, t: -delay, fn, onDone };
    this.list.push(tw);
    return tw;
  }
  clear() { this.list.length = 0; }
  update(dt) {
    for (const tw of [...this.list]) {
      tw.t += dt;
      if (tw.t < 0) continue;
      const obj = tw.prop === 'scale' ? tw.target.scale : tw.prop === 'rotation' ? tw.target.rotation : tw.target.position;
      if (!tw.from) tw.from = { x: obj.x, y: obj.y, z: obj.z };
      const k = tw.fn(Math.min(1, tw.t / tw.dur));
      for (const ax of ['x', 'y', 'z']) if (tw.to[ax] != null) obj[ax] = tw.from[ax] + (tw.to[ax] - tw.from[ax]) * k;
      if (tw.t >= tw.dur) {
        this.list.splice(this.list.indexOf(tw), 1);
        tw.onDone?.();
      }
    }
  }
  get busy() { return this.list.length > 0; }
}

/** พลิกการ์ด (หมุนรอบแกน Y) แล้วเปลี่ยนหน้า */
export function flipTo(tweens, cfg, card, word, kind, delay = 0, onFlip, opts = {}) {
  tweens.add(card, { prop: 'scale', to: { x: 0.02 }, dur: 0.18, delay, onDone: () => {
    setCardFace(cfg, card, word, kind, opts);
    onFlip?.();
    tweens.add(card, { prop: 'scale', to: { x: 1 }, dur: 0.22, fn: ease.outBack });
  } });
}

export function makeCardRow(cfg, words, { y = 1.15, z = 0.55, scale = 1, question = false } = {}) {
  const g = new THREE.Group();
  g.position.set(0, y, z);
  g.scale.setScalar(scale);
  words.forEach((w, i) => {
    const c = makeCard(cfg, w.word, w.kind, { question });
    c.position.x = rowX(i, words.length);
    g.add(c);
  });
  return g;
}

/** ฐานเกาะลอยแบบบล็อก (ดินด้านล่าง) — ให้ฉากดูเป็นเกาะ Voxel น่ารัก */
export function islandRim(vox, x0, x1, z0, z1) {
  vox.box(x0, -1, z0, x1, -1, z1, '#9b6b43');
  vox.box(x0 + 1, -2, z0 + 1, x1 - 1, -2, z1 - 1, '#7f5634');
}
