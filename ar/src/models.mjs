// โมเดลโวเซลแบบภาพหน้าตรง: ตัวอักษร 1 ตัว = ลูกบาศก์ 1 ก้อน ('.' = ว่าง)
// ใช้ร่วมกันทั้งป้ายสแกน (SVG) และแอนิเมชัน (canvas) เพื่อให้ตัวละครหน้าตาเหมือนกันทุกที่

export const PALETTE = {
  O: '#f39a3b', // ส้มแมวลายสลิด
  D: '#c96a22', // ลายส้มเข้ม
  W: '#fff4e6', // ขาวครีม
  K: '#2a2233', // ตา / เส้น
  P: '#f4a3b8', // ชมพู
  S: '#6fc3e8', // ปลา
  s: '#3f97c9', // ปลาเข้ม
  Y: '#ffd23f', // เหลือง
  y: '#e8a33d', // ทอง
  R: '#e5484d', // แดง
  B: '#4fa3e0', // ฟ้า
  b: '#2c6fb3', // ฟ้าเข้ม
  N: '#9a6233', // ไม้
  n: '#6e4220', // ไม้เข้ม
  G: '#6cc04a', // เขียว
  g: '#3f8f35', // เขียวเข้ม
  F: '#f7c9a1', // ผิว
  H: '#3a2a26', // ผม
  U: '#ffffff', // เสื้อนักเรียน
  M: '#1f2a44', // กางเกงกรมท่า
  T: '#8f8f9e', // เทา
  L: '#cfe8f7', // จอแท็บเล็ต
};

export const MODELS = {
  kitten: [
    '..O......O....',
    '.OPO....OPO...',
    '.OOOOOOOOOO...',
    'OODODDDODOO...',
    'OOKOOOOOOKO...',
    'OOOOOPPOOOO...',
    'OWWWWKWWWWO...',
    '.OWWWWWWWO..DO',
    '..OOOOOOO...O.',
    '.ODOOOOODO.OO.',
    'OOOWWWWWOOOO..',
    '.ODWWWWWDOO...',
    '.OOWWWWWOO....',
    '.OO.OOO.OO....',
    '.WW.....WW....',
  ],
  // แมวยกอุ้งเท้าชี้ (ใช้บนป้ายสแกนและตอนเล่าเรื่อง)
  kittenPoint: [
    '..O......O.....',
    '.OPO....OPO....',
    '.OOOOOOOOOO....',
    'OODODDDODOO....',
    'OOKOOOOOOKO..WW',
    'OOOOOPPOOOO.OOW',
    'OWWWWKWWWWO.OO.',
    '.OWWWWWWWO.OO..',
    '..OOOOOOO.OO...',
    '.ODOOOOODOO..DO',
    'OOOWWWWWOO...O.',
    '.ODWWWWWDO..OO.',
    '.OOWWWWWOOOOO..',
    '.OO.OOO.OO.....',
    '.WW.....WW.....',
  ],
  fish: [
    '...SSS.....',
    '.SSSSSSS.ss',
    'SKSSsSSSSss',
    'SSSSsSSSSss',
    '.SSSSSSS.ss',
    '...SSS.....',
  ],
  bird1: [
    '...YYY....',
    '..YYKYY...',
    'yYYYYYYRR.',
    '..WWYYY...',
    '.WWWYYY...',
    '...YYY....',
    '...R.R....',
  ],
  bird2: [
    '.WW.......',
    '..WWYY....',
    '..YYKYY...',
    'yYYYYYYRR.',
    '..YYYYY...',
    '...YYY....',
    '...R.R....',
  ],
  ball: [
    '..UUU..',
    '.UKUUU.',
    'UKKKUUU',
    'UUKUUKU',
    'UUUUKKU',
    '.UUUKU.',
    '..UUU..',
  ],
  kid: [
    '..HHHH..',
    '.HHHHHH.',
    '.HFFFFH.',
    '.FKFFKF.',
    '.FFPPFF.',
    '..FFFF..',
    '.UUUUUU.',
    'FUUBUUUF',
    'FUUUUUUF',
    '.MMMMMM.',
    '.MM..MM.',
    '.FF..FF.',
    '.KK..KK.',
  ],
  kidKick: [
    '..HHHH...',
    '.HHHHHH..',
    '.HFFFFH..',
    '.FKFFKF..',
    '.FFPPFF..',
    '..FFFF...',
    '.UUUUUU..',
    'FUUBUUUF.',
    'FUUUUUUF.',
    '.MMMMMM..',
    '.MM..MMM.',
    '.FF...FFF',
    '.KK....KK',
  ],
  kite: [
    '....R....',
    '...RRR...',
    '..RRYRR..',
    '.RRYYYRR.',
    'RRYYYYYRR',
    '.RRYYYRR.',
    '..RRYRR..',
    '...RRR...',
    '....R....',
  ],
  broom: [
    '...n',
    '..n.',
    '..n.',
    '.n..',
    '.n..',
    'yyy.',
    'yyyy',
    'yyyy',
  ],
  table: [
    'NNNNNNNNNNNNNNNNNN',
    'nnnnnnnnnnnnnnnnnn',
    '.N..............N.',
    '.N..............N.',
    '.N..............N.',
    '.n..............n.',
  ],
  tablet: [
    'TTTTTTTTT',
    'TLLLLLLLT',
    'TLBLLLYLT',
    'TLLLLLLLT',
    'TLLGGLLLT',
    'TTTTKTTTT',
  ],
  sparkle: [
    '..Y..',
    '..Y..',
    'YYUYY',
    '..Y..',
    '..Y..',
  ],
  heart: [
    '.R.R.',
    'RRRRR',
    'RRRRR',
    '.RRR.',
    '..R..',
  ],
  cloud: [
    '...UUU.....',
    '.UUUUUUUU..',
    'UUUUUUUUUUU',
    '.UUUUUUUUU.',
  ],
  dust: [
    '.T.',
    'TTT',
    '.T.',
  ],
};

// ลบ 'ปลาที่ถูกกิน' ออกทีละคอลัมน์จากหัว (ใช้ในฉากแมวกินปลา)
export const bitten = (rows, cols) => rows.map((r) => '.'.repeat(Math.min(cols, r.length)) + r.slice(cols));
