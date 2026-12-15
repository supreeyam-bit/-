// สร้าง AR Marker สำหรับพิมพ์ + ไฟล์ .patt สำหรับ AR.js จาก markers/marker-designs.json
// วิธีใช้:  node tools/make-markers.mjs        (ต้องมี Playwright + Chromium ในเครื่อง)
//
// ผลลัพธ์
//   markers/png/<id>.png      ภาพ Marker เดี่ยว (ขอบขาว 1 ซม. รอบกรอบดำ 6×6 ซม. ที่ 100 px/ซม.)
//   markers/patt/<id>.patt    ไฟล์รูปแบบสำหรับตรวจจับ (อัลกอริทึมเดียวกับ AR.js marker training)
//   markers/print/markers-A4.html / .pdf   แผ่นพิมพ์ A4 ขนาดจริง
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const design = JSON.parse(await readFile(path.join(ROOT, 'markers/marker-designs.json'), 'utf8'));
const app = JSON.parse(await readFile(path.join(ROOT, 'config/app.json'), 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<canvas id="c"></canvas>');

for (const m of design.markers) {
  const { png, patt } = await page.evaluate(({ grid, ratio }) => {
    // ภาพด้านใน (ไม่รวมกรอบดำ) — พื้นขาว ช่อง '#' สีดำ
    const inner = document.createElement('canvas');
    inner.width = inner.height = 512;
    const ic = inner.getContext('2d');
    ic.fillStyle = '#fff'; ic.fillRect(0, 0, 512, 512);
    ic.fillStyle = '#000';
    const n = grid.length, cell = 512 / n;
    grid.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') ic.fillRect(x * cell, y * cell, cell, cell); }));

    // encodeImage ของ AR.js (THREEx.ArPatternFile.encodeImage) — 16×16, 4 ทิศ, ช่อง B G R
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const ctx = c.getContext('2d');
    let out = '';
    for (let o = 0; o > -2 * Math.PI; o -= Math.PI / 2) {
      ctx.save(); ctx.clearRect(0, 0, 16, 16); ctx.translate(8, 8); ctx.rotate(o);
      ctx.drawImage(inner, -8, -8, 16, 16); ctx.restore();
      const d = ctx.getImageData(0, 0, 16, 16).data;
      if (o !== 0) out += '\n';
      for (let ch = 2; ch >= 0; ch--) {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            if (x !== 0) out += ' ';
            out += String(d[(y * 16 + x) * 4 + ch]).padStart(3);
          }
          out += '\n';
        }
      }
    }

    // ภาพเต็ม: ขอบขาว 1 ซม. + กรอบดำ 6 ซม. (100 px/ซม.)
    const full = document.createElement('canvas'); full.width = full.height = 800;
    const fc = full.getContext('2d');
    fc.fillStyle = '#fff'; fc.fillRect(0, 0, 800, 800);
    fc.fillStyle = '#000'; fc.fillRect(100, 100, 600, 600);
    const innerPx = 600 * ratio, off = 100 + (600 - innerPx) / 2;
    fc.imageSmoothingEnabled = false;
    fc.drawImage(inner, off, off, innerPx, innerPx);
    return { png: full.toDataURL('image/png'), patt: out };
  }, { grid: m.grid, ratio: design.patternRatio });

  await writeFile(path.join(ROOT, `markers/png/${m.id}.png`), Buffer.from(png.split(',')[1], 'base64'));
  await writeFile(path.join(ROOT, `markers/patt/${m.id}.patt`), patt);
  console.log('marker', m.id);
}

// ---------- แผ่นพิมพ์ A4 ----------
const card = (m, big) => `
  <div class="cell ${big ? 'big' : ''}">
    <div class="cut">
      <img class="mk" src="../png/${m.id}.png" alt="${m.title}">
    </div>
    <div class="lab"><b>${m.title}</b><span>${m.topic}</span>${big ? `<small>ไฟล์ตรวจจับ: markers/patt/${m.id}.patt</small>` : ''}</div>
  </div>`;
const html = `<!doctype html><html lang="th"><head><meta charset="utf-8">
<title>AR Marker BLOCK WORLD — พิมพ์ขนาดจริง</title>
<link rel="stylesheet" href="../../fonts/fonts.css">
<style>
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Mitr', sans-serif; color: #1d2340; }
  .page { width: 190mm; height: 277mm; page-break-after: always; position: relative; }
  .page:last-child { page-break-after: auto; }
  h1 { font-size: 13pt; margin: 0 0 1mm; }
  .note { font-size: 8.5pt; line-height: 1.4; margin: 0 0 2mm; font-family: 'Sarabun', sans-serif; }
  .note b { font-family: 'Mitr', sans-serif; font-weight: 500; }
  .grid { display: flex; flex-wrap: wrap; gap: 3mm 10mm; }
  .cell { display: flex; align-items: center; gap: 6mm; width: 190mm; }
  .grid.small .cell { width: 88mm; flex-direction: column; gap: 1mm; }
  /* กรอบตัด = ขนาดรูปภาพ 8 ซม. (ขอบขาว 1 ซม. + กรอบดำ 6 ซม.) */
  .cut { width: 80mm; height: 80mm; outline: 0.3mm dashed #9aa; flex: none; }
  .mk { width: 80mm; height: 80mm; display: block; image-rendering: pixelated; }
  .lab b { display: block; font-size: 15pt; font-weight: 500; }
  .lab span { display: block; font-size: 11pt; }
  .lab small { display: block; font-size: 8pt; color: #667; margin-top: 2mm; }
  .grid.small .lab { text-align: center; }
  .ruler { position: absolute; top: 0; right: 0; font-size: 8pt; text-align: right; }
  .ruler i { display: block; width: 50mm; height: 3mm; border: 0.3mm solid #000; border-top: none; margin-top: 1mm; }
</style></head><body>
<section class="page">
  <h1>AR Marker — BLOCK WORLD สร้างเมือง สร้างประโยค</h1>
  <p class="note"><b>พิมพ์ขนาดจริง 100%</b> (เลือก “ขนาดจริง / Actual size” ห้ามเลือก “พอดีหน้า / Fit”) แล้ววัดว่า<b>กรอบดำยาวด้านละ 6 ซม.</b> และเส้นทดสอบด้านล่างยาว 5 ซม.<br>
  ตัดตามเส้นประ ให้เหลือ<b>ขอบขาวรอบกรอบดำ 1 ซม.</b> (ขอบขาวช่วยให้กล้องเห็นกรอบ) · ใช้กระดาษด้าน ไม่เคลือบมัน เพื่อลดแสงสะท้อน · ติดบนบอร์ดให้เรียบ ไม่โค้งงอ · ห้ามวาดหรือเขียนทับในกรอบดำ · ใช้หลายทีมพร้อมกันได้ (พิมพ์หน้านี้ซ้ำตามจำนวนทีม)</p>
  <div class="grid">${design.markers.map((m) => card(m, true)).join('')}</div>
  <div class="ruler">เส้นทดสอบ 5 ซม.<i></i></div>
</section>
</body></html>`;
await mkdir(path.join(ROOT, 'markers/print'), { recursive: true });
const htmlPath = path.join(ROOT, 'markers/print/markers-A4.html');
await writeFile(htmlPath, html);
await page.goto(pathToFileURL(htmlPath).href);
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: path.join(ROOT, 'markers/print/markers-A4.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: true });
console.log('print sheet: markers/print/markers-A4.pdf');
await browser.close();
