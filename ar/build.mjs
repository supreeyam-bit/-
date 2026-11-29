// สร้างชุด AR ของการ์ด L01
//   ar/index.html                         ตัวเล่นแอนิเมชัน 6 เรื่อง (ไฟล์เดียว เปิดได้ทันที)
//   ar/pdf/07-ป้ายสแกน-AR-L01-6x6ซม-A4.pdf  ป้ายสแกน 6 × 6 ซม. 6 ป้าย พร้อม QR และเส้นตัด
//   ar/sign/L01-<n>.png · L01-base.png     ภาพป้าย 1:1 (มี QR / ช่องกลางว่าง) ขนาด 1417 px = 6 ซม. ที่ 600 dpi
// ใช้: AR_BASE_URL=https://.../ar/ node ar/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { STORIES, ROLES, TIMING, CARD, timeline } from './src/stories.mjs';
import { PALETTE, MODELS } from './src/models.mjs';
import { signSvg } from './src/sign.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const FONTS = join(ROOT, '..', 'print-and-play', 'fonts');
const BASE = (process.env.AR_BASE_URL || 'https://supreeyam-bit.github.io/-/ar/').replace(/\/?$/, '/');
const url = (n) => `${BASE}#${CARD}-${n}`;

// ตรวจความยาว 20–30 วินาที
for (const s of STORIES) {
  const end = timeline(s).end;
  if (end < 20 || end > 30) throw new Error(`เรื่องที่ ${s.n} ยาว ${end} วินาที (ต้อง 20–30)`);
  console.log(`  ${CARD}-${s.n} ${s.title}: ${end.toFixed(1)} วินาที`);
}

// ฝังฟอนต์ Mitr 500 (ไทย + ละติน) ลงในตัวเล่น เพื่อให้เปิดแบบออฟไลน์ได้
const font = (file, range) => `@font-face{font-family:'Mitr';font-weight:500;font-display:block;src:url(data:font/woff2;base64,${readFileSync(join(FONTS, file)).toString('base64')}) format('woff2');unicode-range:${range}}`;
const fontCss = font('mitr_v13_pxiEypw5ucZF8c8bJIPecmNE.woff2', 'U+0E01-0E5B,U+200C-200D,U+25CC')
  + font('mitr_v13_pxiEypw5ucZF8c8bJJfecg.woff2', 'U+0000-00FF,U+2000-206F,U+2190-21FF,U+25CF');

const data = { STORIES, ROLES, TIMING, PALETTE, MODELS, CARD };
const player = readFileSync(join(ROOT, 'src', 'player.html'), 'utf8')
  .replace('/*FONTS*/', fontCss)
  .replace('/*DATA*/null', JSON.stringify(data));
writeFileSync(join(ROOT, 'index.html'), player);
console.log('✓ index.html');

// แผ่นพิมพ์ A4: ป้าย 60 × 60 มม. 2 คอลัมน์ × 3 แถว พร้อมเส้นตัด
const crop = `<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>`;
const sheet = `<!doctype html><html lang="th"><head><meta charset="utf-8"><link rel="stylesheet" href="../../print-and-play/fonts/fonts.css">
<style>@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Sarabun,sans-serif;color:#2a2233}
.page{width:210mm;height:297mm;padding:14mm 0 0}
h1{font:500 15pt Mitr,sans-serif;text-align:center;margin:0 0 1mm}.sub{text-align:center;font-size:9pt;color:#5f566b;margin:0 0 10mm}
.grid{display:grid;grid-template-columns:repeat(2,60mm);gap:12mm 24mm;justify-content:center}
.cell{position:relative}.sign{position:relative;width:60mm;height:60mm}
.c{position:absolute;width:4mm;height:4mm;border:0 solid #2a2233}.tl{left:-5mm;top:-5mm;border-right-width:.25mm;border-bottom-width:.25mm}
.tr{right:-5mm;top:-5mm;border-left-width:.25mm;border-bottom-width:.25mm}.bl{left:-5mm;bottom:-5mm;border-right-width:.25mm;border-top-width:.25mm}
.br{right:-5mm;bottom:-5mm;border-left-width:.25mm;border-top-width:.25mm}
.lab{margin-top:2.2mm;text-align:center;font:500 9.5pt/1.25 Mitr,sans-serif}.lab span{display:block;font:400 7.5pt Sarabun,sans-serif;color:#5f566b}
.foot{position:absolute;left:0;right:0;bottom:8mm;text-align:center;font-size:7.5pt;color:#5f566b}</style></head><body>
<div class="page"><h1>ป้ายสแกน AR · การ์ด ${CARD}</h1><p class="sub">พิมพ์ขนาดจริง 100% · ตัดตามเส้นมุม ป้ายละ 6 × 6 ซม. · สแกน QR ด้วยกล้องมือถือเพื่อดูแอนิเมชัน 20–30 วินาทีพร้อมเสียงอ่าน</p>
<div class="grid">${STORIES.map((s) => `<div class="cell"><div class="sign">${signSvg(url(s.n)).replace(/id="st"/, `id="st${s.n}"`).replace(/url\(#st\)/g, `url(#st${s.n})`)}${crop}</div>
<div class="lab">เรื่องที่ ${s.n} · ${s.title}<span>${s.lesson}</span></div></div>`).join('')}</div>
<div class="foot">ลิงก์: ${BASE} · ถ้าสแกนไม่ได้ ให้เปิดลิงก์แล้วเลือกเรื่องที่ 1–6</div></div></body></html>`;
mkdirSync(join(ROOT, 'html'), { recursive: true }); mkdirSync(join(ROOT, 'pdf'), { recursive: true }); mkdirSync(join(ROOT, 'sign'), { recursive: true });
const sheetFile = join(ROOT, 'html', 'sheet.html');
writeFileSync(sheetFile, sheet);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await browser.newPage();
await page.goto(pathToFileURL(sheetFile).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: join(ROOT, 'pdf', `07-ป้ายสแกน-AR-${CARD}-6x6ซม-A4.pdf`), printBackground: true, preferCSSPageSize: true });
console.log('✓ pdf');

// ภาพป้าย 1:1
const png = await browser.newPage({ viewport: { width: 1417, height: 1417 } });
const shots = [...STORIES.map((s) => [`${CARD}-${s.n}`, url(s.n)]), [`${CARD}-base`, null]];
for (const [name, u] of shots) {
  await png.setContent(`<!doctype html><body style="margin:0;background:transparent">${signSvg(u)}</body>`);
  await png.screenshot({ path: join(ROOT, 'sign', name + '.png'), omitBackground: true });
}
console.log('✓ sign/*.png');
await browser.close();
