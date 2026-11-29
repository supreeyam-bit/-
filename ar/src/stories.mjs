// แอนิเมชัน AR 6 เรื่องของการ์ด L01 (ป้ายสแกน 6 × 6 ซม.)
// สีบล็อกตรงกับบล็อกคำที่พิมพ์ (print-and-play/src/blocks.mjs): ประธานแดง · กริยาเหลือง · กรรมน้ำเงิน · ส่วนขยายฟ้า
// แก้คำ เสียงอ่าน หรือเพิ่มเรื่องได้ที่ไฟล์นี้ แล้วสั่ง node ar/build.mjs

export const CARD = 'L01';

export const ROLES = {
  subject: { name: 'ประธาน', ask: 'ใครหรืออะไรเป็นผู้ทำ', fill: '#c8322b', ink: '#ffffff' },
  verb: { name: 'กริยา', ask: 'ทำอะไร', fill: '#f2b705', ink: '#2a2233' },
  object: { name: 'กรรม', ask: 'ทำกับอะไร', fill: '#1d4a9e', ink: '#ffffff' },
  modifier: { name: 'ส่วนขยาย', ask: 'เป็นอย่างไร อยู่ที่ไหน', fill: '#4f74b8', ink: '#ffffff' },
};

// blocks: เรียงตามลำดับในประโยคสุดท้าย · pre: บล็อกที่มาพร้อมกันตอนต้น (เรื่องที่ 6 ใช้ประโยคเดิมจากเรื่องที่ 2)
// say: เสียงอ่านของบล็อกแต่ละก้อน (ถ้าไม่ใส่ จะอ่าน "ชื่อหน้าที่ ... คำ")
export const STORIES = [
  {
    n: 1, title: 'นกบิน', scene: 'bird', building: 'กระท่อม', points: 1,
    lesson: 'ประโยค 2 ส่วน: ประธาน + กริยา',
    intro: 'สวัสดีจ้ะ มาต่อบล็อกเป็นประโยคกัน',
    blocks: [{ w: 'นก', role: 'subject' }, { w: 'บิน', role: 'verb' }],
    act: 'นกบินสูงขึ้นไปบนฟ้า',
    outro: 'ประธานกับกริยา ได้ประโยคบอกเล่า สร้างกระท่อมได้แล้ว',
  },
  {
    n: 2, title: 'แมวกินปลา', scene: 'catfish', building: 'บ้าน', points: 3,
    lesson: 'ประโยค 3 ส่วน: ประธาน + กริยา + กรรม',
    intro: 'ใครแอบกินปลาบนโต๊ะนะ มาดูกัน',
    blocks: [{ w: 'แมว', role: 'subject' }, { w: 'กิน', role: 'verb' }, { w: 'ปลา', role: 'object' }],
    act: 'ง่ำ ง่ำ แมวกินปลาจนหมดเลย',
    outro: 'ประธาน กริยา กรรม ครบสามส่วน สร้างบ้านได้แล้ว',
  },
  {
    n: 3, title: 'น้องชายเตะลูกบอล', scene: 'kidball', building: 'บ้าน', points: 3,
    lesson: 'ประโยค 3 ส่วน: ใครทำอะไรกับอะไร',
    intro: 'ที่สนามหน้าบ้าน มีใครกำลังเล่นอยู่นะ',
    blocks: [{ w: 'น้องชาย', role: 'subject' }, { w: 'เตะ', role: 'verb' }, { w: 'ลูกบอล', role: 'object' }],
    act: 'ตุ้บ ลูกบอลลอยไปไกลเลย',
    outro: 'น้องชายเป็นผู้ทำ เตะเป็นกริยา ลูกบอลเป็นกรรม',
  },
  {
    n: 4, title: 'ลมพัดว่าว', scene: 'windkite', building: 'บ้าน', points: 3,
    lesson: 'ประธานไม่จำเป็นต้องเป็นคนหรือสัตว์',
    intro: 'ที่ทุ่งนา ลมกำลังพัดแรงเลย',
    blocks: [{ w: 'ลม', role: 'subject' }, { w: 'พัด', role: 'verb' }, { w: 'ว่าว', role: 'object' }],
    act: 'ฟิ้ว ว่าวลอยสูงขึ้นไปบนฟ้า',
    outro: 'ลมก็เป็นประธานได้ เพราะลมเป็นผู้พัด',
  },
  {
    n: 5, title: 'นักเรียนกวาดห้องเรียน', scene: 'sweep', building: 'บ้าน', points: 3,
    lesson: 'ประโยค 3 ส่วน: ใช้คำบอกสถานที่เป็นกรรม',
    intro: 'ห้องเรียนรกจัง ใครจะช่วยทำความสะอาดนะ',
    blocks: [{ w: 'นักเรียน', role: 'subject' }, { w: 'กวาด', role: 'verb' }, { w: 'ห้องเรียน', role: 'object' }],
    act: 'ฟึ่บ ฟั่บ ห้องเรียนสะอาดแล้ว',
    outro: 'นักเรียนช่วยกันกวาด ห้องเรียนสะอาดน่าเรียน',
  },
  {
    n: 6, title: 'แมวสีส้มกินปลาบนโต๊ะ', scene: 'catfishTable', building: 'หอคอย', points: 6,
    lesson: 'ขยายประโยค: เพิ่มลักษณะและสถานที่',
    intro: 'จำแมวกินปลาได้ไหม มาเติมรายละเอียดกัน',
    blocks: [
      { w: 'แมว', role: 'subject', pre: true },
      { w: 'สีส้ม', role: 'modifier', say: 'แมวเป็นอย่างไร ... สีส้ม' },
      { w: 'กิน', role: 'verb', pre: true },
      { w: 'ปลา', role: 'object', pre: true },
      { w: 'บนโต๊ะ', role: 'modifier', say: 'กินที่ไหน ... บนโต๊ะ' },
    ],
    act: 'ส่วนขยายช่วยให้เห็นภาพชัดขึ้น',
    outro: 'ขยายสองส่วน ได้ประโยคยาวขึ้น สร้างหอคอยได้แล้ว',
  },
];

// ระยะเวลา (วินาที) — ใช้ทั้งในตัวเล่นและในการตรวจว่าแต่ละเรื่องยาว 20–30 วินาที
export const TIMING = { intro: 3.5, block: 3, pre: 3, join: 2.5, act: 7, outro: 4.5 };
export function timeline(story) {
  const T = TIMING;
  const flying = story.blocks.filter((b) => !b.pre).length;
  const hasPre = story.blocks.some((b) => b.pre);
  const t0 = T.intro, tBlocks = t0 + (hasPre ? T.pre : 0);
  const tJoin = tBlocks + flying * T.block, tAct = tJoin + T.join, tOutro = tAct + T.act;
  return { t0, tBlocks, tJoin, tAct, tOutro, end: tOutro + T.outro };
}
