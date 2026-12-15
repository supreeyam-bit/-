// จุดเริ่มต้นของแอป: โหลดค่าตั้ง → เส้นทางหน้า (hash router)
import { h, toast } from './core/dom.js';
import { loadConfig } from './core/config.js';
import { settings } from './core/settings.js';
import { sfx, stopNarration } from './core/audio.js';
import { homeScreen } from './ui/screens/home.js';
import { scanScreen } from './ui/screens/scan.js';
import { learnScreen, toolsScreen, keyScreen, howtoScreen, mediaScreen, viewScreen } from './ui/screens/pages.js';

const app = document.getElementById('app');
let cfg, current;

const ROUTES = {
  '': homeScreen, scan: scanScreen, learn: learnScreen, tools: toolsScreen, key: keyScreen,
  howto: howtoScreen, media: mediaScreen, view: (c, arg) => viewScreen(c, arg),
};

function route() {
  const [, name = '', arg] = (location.hash.replace(/^#\/?/, '#/').match(/^#\/([^/]*)\/?(.*)$/) || []);
  const make = ROUTES[name] || homeScreen;
  current?.dispose?.();
  stopNarration();
  try {
    current = make(cfg, arg);
  } catch (e) {
    console.error(e);
    current = h('div.screen', h('div.panel', h('h2', 'เกิดข้อผิดพลาด'), h('p', e.message), h('a.btn', { href: '#/' }, 'กลับหน้าแรก')));
  }
  app.replaceChildren(current);
  document.body.classList.toggle('in-ar', name === 'scan');
  window.scrollTo(0, 0);
}

async function boot() {
  try {
    cfg = await loadConfig();
  } catch (e) {
    console.error(e);
    app.replaceChildren(h('div.screen', h('div.panel.stack',
      h('h2', '⚠️ โหลดไฟล์ตั้งค่าไม่สำเร็จ'),
      h('p', e.message),
      h('p.small', 'ตรวจว่าเปิดผ่านเว็บเซิร์ฟเวอร์ (ไม่ใช่เปิดไฟล์ตรงจากเครื่อง file://) และไฟล์ใน config/ เป็น JSON ที่ถูกต้อง (ตรวจด้วย node tools/check-media.mjs)'))));
    return;
  }
  settings.initDefaults(cfg.app);
  document.title = `${cfg.app.appTitle} — WebAR`;
  // ฟอนต์ไทยต้องพร้อมก่อนวาดตัวอักษรลงการ์ด 3 มิติ
  try { await Promise.race([Promise.all(['500 40px Mitr', '400 20px Mitr', '400 20px Sarabun'].map((f) => document.fonts.load(f, 'กขค'))), new Promise((r) => setTimeout(r, 3000))]); } catch { /* ใช้ฟอนต์สำรอง */ }
  window.addEventListener('pointerdown', () => sfx.unlock(), { once: true });
  window.addEventListener('hashchange', route);
  route();
}

window.addEventListener('unhandledrejection', (e) => { console.error(e.reason); toast('เกิดข้อผิดพลาด: ' + (e.reason?.message || e.reason)); });
boot();
