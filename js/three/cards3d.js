// การ์ดคำและป้ายข้อความในฉาก 3 มิติ
// - ใช้ภาพการ์ดต้นฉบับจาก config/cards.json เมื่อมี
// - ถ้ายังไม่มีภาพ (เช่น การ์ดประธาน/กริยา) วาดการ์ดข้อความชั่วคราวตามสีและสัญลักษณ์ของชนิดคำ
import * as THREE from 'three';

export const CARD_W = 0.42;
export const CARD_H = CARD_W * 87 / 56; // สัดส่วนการ์ดจริง 56 × 87 มม.

const loader = new THREE.TextureLoader();
const texCache = new Map();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function fitText(ctx, text, maxW, size, weight = 500) {
  let s = size;
  do { ctx.font = `${weight} ${s}px Mitr, sans-serif`; s -= 2; } while (ctx.measureText(text).width > maxW && s > 18);
}

/** วาดการ์ดข้อความชั่วคราว (ใช้เมื่อยังไม่มีภาพการ์ดต้นฉบับ) */
export function placeholderCanvas(word, kindInfo, { question = false } = {}) {
  const c = document.createElement('canvas');
  c.width = 280; c.height = 435;
  const x = c.getContext('2d');
  x.fillStyle = kindInfo.color; roundRect(x, 0, 280, 435, 26); x.fill();
  x.fillStyle = 'rgba(255,255,255,.95)'; roundRect(x, 18, 60, 244, 270, 20); x.fill();
  x.fillStyle = kindInfo.ink || '#fff'; x.font = '500 40px Mitr, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'top';
  x.fillText(kindInfo.symbol || '', 18, 8);
  x.font = '500 24px Mitr, sans-serif'; x.textAlign = 'right';
  x.fillText(kindInfo.label || '', 262, 16);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = kindInfo.ink || kindInfo.color;
  if (question) {
    x.font = '500 170px Mitr, sans-serif'; x.fillText('?', 140, 200);
  } else {
    fitText(x, word, 220, 72); x.fillText(word, 140, 195);
  }
  x.fillStyle = kindInfo.ink || '#fff'; x.font = '400 30px Mitr, sans-serif';
  x.fillText(question ? (kindInfo.ask || '') : word, 140, 372, 250);
  if (!question) { x.font = '400 15px Mitr, sans-serif'; x.globalAlpha = .85; x.fillText('การ์ดชั่วคราว (รอภาพต้นฉบับ)', 140, 415); }
  return c;
}

function cardTexture(cfg, word, kind, opts) {
  const card = cfg.card(word, kind);
  const key = opts?.question ? `?|${kind}` : `${kind}|${word}`;
  if (texCache.has(key)) return texCache.get(key);
  let tex;
  if (card.file && !opts?.question) {
    tex = loader.load(card.file);
  } else {
    tex = new THREE.CanvasTexture(placeholderCanvas(word, cfg.kind(kind), opts));
  }
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  texCache.set(key, tex);
  return tex;
}

const geo = new THREE.PlaneGeometry(CARD_W, CARD_H);
const backMat = new THREE.MeshBasicMaterial({ color: 0x2f7fd8, side: THREE.BackSide });

/** การ์ดคำ 1 ใบ (หันหน้า +Z) */
export function makeCard(cfg, word, kind, opts = {}) {
  const g = new THREE.Group();
  const front = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cardTexture(cfg, word, kind, opts), transparent: true }));
  const back = new THREE.Mesh(geo, backMat);
  g.add(front, back);
  g.userData = { word, kind };
  return g;
}

/** เปลี่ยนหน้าการ์ด (เช่น จาก ? เป็นคำ) */
export function setCardFace(cfg, cardGroup, word, kind, opts = {}) {
  cardGroup.children[0].material.map = cardTexture(cfg, word, kind, opts);
  cardGroup.children[0].material.needsUpdate = true;
  cardGroup.userData = { word, kind };
}

/** ป้ายข้อความ (sprite) เช่น ชื่อฉาก ฟองคำพูด */
export function makeLabel(text, { bg = '#ffffff', fg = '#1d2a4d', size = 0.12, border = '#ffcf26', pad = 26 } = {}) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const font = '500 64px Mitr, sans-serif';
  x.font = font;
  const w = Math.ceil(x.measureText(text).width) + pad * 2;
  c.width = w + 16; c.height = 64 + pad * 2 + 16;
  x.font = font;
  x.fillStyle = border; roundRect(x, 0, c.width, c.height, 40); x.fill();
  x.fillStyle = bg; roundRect(x, 8, 8, c.width - 16, c.height - 16, 34); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, c.width / 2, c.height / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(size * c.width / c.height, size, 1);
  s.renderOrder = 10;
  return s;
}

/** ดาวทอง (sprite) สำหรับฉากฉลองความสำเร็จ */
let starTex;
export function makeStar(size = 0.12) {
  if (!starTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.translate(64, 64); x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 26 : 58, a = (i * Math.PI) / 5 - Math.PI / 2;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath();
    x.fillStyle = '#ffd21e'; x.strokeStyle = '#e09a00'; x.lineWidth = 8; x.fill(); x.stroke();
    starTex = new THREE.CanvasTexture(c); starTex.colorSpace = THREE.SRGBColorSpace;
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false }));
  s.scale.set(size, size, 1);
  return s;
}
