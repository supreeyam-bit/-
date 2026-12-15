// ตรวจไฟล์ตั้งค่าและสื่อ: node tools/check-media.mjs
// - JSON ทุกไฟล์ใน config/ อ่านได้
// - Marker ทุกอันมีไฟล์ .patt และภาพสำหรับพิมพ์ และชี้ไปยังด่านที่มีอยู่
// - สื่อในด่านอ้างถึง id ที่มีใน media.json
// - สื่อ status "ready" มีไฟล์จริง / สื่อ "pending" ที่มีไฟล์แล้ว (ควรเปลี่ยนเป็น ready)
// - ภาพการ์ดใน cards.json มีไฟล์จริง
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const at = (p) => join(ROOT, p);
let bad = 0, warn = 0;
const err = (m) => { bad++; console.log('❌', m); };
const wrn = (m) => { warn++; console.log('⚠️ ', m); };
const ok = (m) => console.log('✅', m);

function json(name) {
  try { return JSON.parse(readFileSync(at(`config/${name}`), 'utf8')); } catch (e) { err(`config/${name} อ่านไม่ได้: ${e.message}`); return null; }
}
const app = json('app.json'), media = json('media.json'), cards = json('cards.json'), content = json('content.json');
if (!app || !media || !cards || !content) process.exit(1);
ok('ไฟล์ JSON ใน config/ อ่านได้ทั้งหมด');

const byId = Object.fromEntries(media.items.map((m) => [m.id, m]));
for (const m of app.markers) {
  if (!existsSync(at(m.patternUrl))) err(`Marker ${m.id}: ไม่พบ ${m.patternUrl} (สร้างด้วย node tools/make-markers.mjs)`);
  if (!existsSync(at(m.printImage))) err(`Marker ${m.id}: ไม่พบ ${m.printImage}`);
  if (!app.stages[m.stage]) err(`Marker ${m.id}: ชี้ไปยังด่าน ${m.stage} ที่ไม่มีใน app.json`);
}
ok(`Marker ${app.markers.length} อัน ตรวจแล้ว`);
for (const [sid, s] of Object.entries(app.stages)) {
  for (const [k, id] of Object.entries(s.media || {})) if (!byId[id]) err(`ด่าน ${sid} media.${k} = "${id}" ไม่มีใน media.json`);
  if (!content.stages[sid]) err(`ด่าน ${sid} ไม่มีเนื้อหาใน content.json`);
}

const pending = [];
for (const m of media.items) {
  const folder = m.src.endsWith('/') || m.src.includes('*');
  if (folder) { if (m.status === 'pending') pending.push(m); continue; }
  const has = existsSync(at(m.src));
  if (m.status === 'ready' && !has) err(`${m.id}: ระบุ ready แต่ไม่พบไฟล์ ${m.src}`);
  if (m.status === 'pending' && has) wrn(`${m.id}: พบไฟล์ ${m.src} แล้ว — แก้ status เป็น "ready" ใน media.json`);
  if (m.status === 'pending' && !has) pending.push(m);
}
let missingCards = 0;
for (const c of cards.cards) if (c.file && !existsSync(at(c.file))) { missingCards++; err(`การ์ด ${c.kind}:${c.word} ไม่พบไฟล์ ${c.file}`); }
ok(`การ์ดคำ ${cards.cards.length} ใบ (ไม่มีภาพ ${cards.cards.filter((c) => !c.file).length} ใบ ใช้การ์ดข้อความชั่วคราว)`);
const oldKinds = Object.entries(cards.kinds).filter(([, k]) => k.useOldImages === false).map(([id]) => id);
if (oldKinds.length) wrn(`ชนิดการ์ดที่ยังไม่ใช้ภาพ (ภาพฉบับเก่าสีไม่ตรงกระดานล่าสุด): ${oldKinds.join(', ')}`);
for (const d of ['coins', 'tokens', 'situation']) if (!existsSync(at(`media/${d}`)) || !readdirSync(at(`media/${d}`)).length) err(`โฟลเดอร์ media/${d} ว่าง`);

console.log(`\n⏳ รายการรอเพิ่มไฟล์ ${pending.length} รายการ:`);
for (const m of pending) console.log(`   - ${m.title}  →  ${m.src}`);
console.log(`\nสรุป: ผิดพลาด ${bad} • คำเตือน ${warn}`);
process.exit(bad ? 1 : 0);
