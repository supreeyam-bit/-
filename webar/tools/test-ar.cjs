// ทดสอบการตรวจจับ Marker จริงแบบอัตโนมัติ (ไม่ต้องใช้มือถือ):
// สร้างวิดีโอกล้องปลอมจากภาพ Marker → เปิดหน้า #/scan ใน Chromium ที่ใช้วิดีโอนั้นเป็นกล้อง → ตรวจว่าแอปแจ้ง "พบ Marker" ของด่านที่ถูกต้อง
// ต้องมี: Node + Playwright (Chromium), ffmpeg, python3 + Pillow และเปิดเว็บเซิร์ฟเวอร์ไว้ก่อน เช่น  python3 -m http.server 8765
// ใช้งาน:  node tools/test-ar.cjs [http://localhost:8765]
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const BASE = process.argv[2] || 'http://localhost:8765';
const ROOT = path.join(__dirname, '..');
const TMP = mkdtempSync(path.join(tmpdir(), 'bw-ar-'));
const markers = require(path.join(ROOT, 'config/app.json')).markers;

function fakeCamera(png, out) {
  const frame = path.join(TMP, 'frame.png');
  execFileSync('python3', ['-c', `
from PIL import Image
bg=Image.new('RGB',(640,480),(150,120,90))
m=Image.open(r'''${png}''').convert('RGB').resize((260,260))
bg.paste(m,(190,110)); bg.save(r'''${frame}''')`]);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-loop', '1', '-i', frame, '-t', '6', '-r', '15', '-pix_fmt', 'yuv420p', out]);
}

(async () => {
  let fail = 0;
  for (const m of markers) {
    const y4m = path.join(TMP, `${m.id}.y4m`);
    fakeCamera(path.join(ROOT, m.printImage), y4m);
    const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${y4m}`, '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
    const ctx = await b.newContext({ viewport: { width: 640, height: 480 }, permissions: ['camera'] });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/#/scan`);
    let status = '';
    for (let i = 0; i < 40 && !status.includes('พบ Marker'); i++) { await p.waitForTimeout(500); status = (await p.textContent('.ar-status').catch(() => '')) || ''; }
    const okFound = status.includes(m.title);
    console.log(`${okFound ? '✅' : '❌'} ${m.id}: ${status || '(ไม่มีสถานะ)'}`);
    if (!okFound) fail++;
    await p.screenshot({ path: path.join(TMP, `${m.id}.png`) });
    await b.close();
  }
  console.log(`ภาพหน้าจอ: ${TMP}`);
  process.exit(fail ? 1 : 0);
})();
