// โหลดไฟล์ตั้งค่า (config/*.json) และตรวจว่าไฟล์สื่อแต่ละรายการมีอยู่จริงหรือไม่
// หลักการ: สื่อที่ยังไม่มีไฟล์ จะถูกแสดงเป็น "รอเพิ่มไฟล์" เสมอ — ไม่สร้างลิงก์ไปยังไฟล์ที่ไม่มี

async function getJSON(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`โหลด ${url} ไม่ได้ (HTTP ${res.status})`);
  try {
    return await res.json();
  } catch (e) {
    throw new Error(`ไฟล์ ${url} ไม่ใช่ JSON ที่ถูกต้อง: ${e.message}`);
  }
}

export async function fileExists(url) {
  try {
    let res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, { headers: { Range: 'bytes=0-0' }, cache: 'no-cache' });
    }
    if (!res.ok) return false;
    // บางเซิร์ฟเวอร์ (SPA fallback) ตอบ index.html แทนไฟล์ที่ไม่มี
    const type = res.headers.get('content-type') || '';
    return !(type.includes('text/html') && !url.endsWith('.html'));
  } catch {
    return false;
  }
}

export async function loadConfig() {
  const [app, content, cards, media] = await Promise.all([
    getJSON('config/app.json'),
    getJSON('config/content.json'),
    getJSON('config/cards.json'),
    getJSON('config/media.json'),
  ]);

  // ตรวจสื่อทุกรายการที่ชี้ไปยังไฟล์เดียว (ไม่ใช่โฟลเดอร์หรือ *)
  await Promise.all(media.items.map(async (item) => {
    const single = item.src && !item.src.endsWith('/') && !item.src.includes('*');
    if (single) {
      item.available = await fileExists(item.src);
      if (item.status === 'ready' && !item.available) {
        console.warn(`[สื่อ] ${item.id} ระบุว่า ready แต่ไม่พบไฟล์ ${item.src}`);
      }
    } else {
      item.available = item.status === 'ready';
    }
  }));
  const mediaById = Object.fromEntries(media.items.map((m) => [m.id, m]));

  const cardIndex = new Map();
  for (const c of cards.cards) {
    cardIndex.set(`${c.kind}|${c.word}`, c);
    if (!cardIndex.has(`*|${c.word}`)) cardIndex.set(`*|${c.word}`, c);
  }

  return {
    app, content, cards, media, mediaById,
    /** สื่อที่พร้อมใช้ (คืน null ถ้ายังไม่มีไฟล์) */
    mediaFor(id) {
      const m = mediaById[id];
      return m && m.available ? m : null;
    },
    /** หาการ์ดคำตามคำและชนิด */
    card(word, kind) {
      const c = cardIndex.get(`${kind}|${word}`) || { word, kind, file: null };
      // ชนิดที่ตั้ง useOldImages: false = ภาพการ์ดฉบับเก่าไม่ตรงกับกระดานฉบับล่าสุด → วาดการ์ดตามสีฉบับล่าสุดแทน
      return cards.kinds[kind]?.useOldImages === false ? { ...c, file: null } : c;
    },
    cardsOfKind(kind) {
      return cards.cards.filter((c) => c.kind === kind);
    },
    kind(kind) {
      return cards.kinds[kind] || { label: kind, symbol: '', color: '#888' };
    },
  };
}
