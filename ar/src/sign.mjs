// ป้ายสแกน AR 1:1 (ภาพหน้าตรง): เสาป้ายโวเซล แผ่นป้ายมุมมนกรอบฟ้า #4FA3E0 ช่องขาวกลางสำหรับ QR
// แท็บเล็ตโวเซลมีประกายที่ขอบบน และแมวส้มลายสลิดจับเสาป้ายพร้อมชี้ ทุกชิ้นมีขอบขาวแบบสติกเกอร์และเงานุ่ม
import QRCode from 'qrcode';
import { PALETTE, MODELS } from './models.mjs';

const V = 600; // viewBox 600 × 600 → พิมพ์ที่ 60 × 60 มม. (1 หน่วย = 0.1 มม.)

const shade = (h, k) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
  return `rgb(${c})`;
};

// โวเซลหน้าตรงพร้อมด้านบนและด้านขวา (เหมือนตัวเล่นแอนิเมชัน)
export function voxelSvg(rows, cell, ox, oy) {
  const d = Math.round(cell * 0.42), at = (x, y) => rows[y]?.[x] && rows[y][x] !== '.';
  let back = '', front = '';
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    const c = PALETTE[ch], X = ox + x * cell, Y = oy + d + y * cell;
    if (!at(x, y - 1)) back += `<polygon points="${X},${Y} ${X + d},${Y - d} ${X + cell + d},${Y - d} ${X + cell},${Y}" fill="${shade(c, 0.3)}"/>`;
    if (!at(x + 1, y)) back += `<polygon points="${X + cell},${Y} ${X + cell + d},${Y - d} ${X + cell + d},${Y + cell - d} ${X + cell},${Y + cell}" fill="${shade(c, -0.28)}"/>`;
    front += `<rect x="${X}" y="${Y}" width="${cell + 0.4}" height="${cell + 0.4}" fill="${c}"/>`
      + `<rect x="${X + 1}" y="${Y + 1}" width="${cell - 2}" height="${Math.max(1.5, cell * 0.14)}" fill="#fff" opacity=".22"/>`;
  }));
  return back + front;
}
const size = (rows, cell) => ({ w: Math.max(...rows.map((r) => r.length)) * cell + Math.round(cell * 0.42), h: rows.length * cell + Math.round(cell * 0.42) });

const FILTER = `<filter id="st" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
<feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>
<feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/>
<feGaussianBlur in="d" stdDeviation="7" result="b"/><feOffset in="b" dy="7" result="bo"/>
<feFlood flood-color="#2a2233" flood-opacity=".28"/><feComposite in2="bo" operator="in" result="sh"/>
<feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

// ช่องขาว (พิกัด viewBox) ที่ใช้วาง QR — 276 หน่วย ≈ 27.6 มม. เมื่อพิมพ์ 6 × 6 ซม.
export const QR_BOX = { x: 162, y: 102, s: 276 };

function qrSvg(url) {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const n = qr.modules.size, q = 2, cell = QR_BOX.s / (n + q * 2);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${(QR_BOX.x + (x + q) * cell).toFixed(2)} ${(QR_BOX.y + (y + q) * cell).toFixed(2)}h${cell.toFixed(2)}v${cell.toFixed(2)}h-${cell.toFixed(2)}z`;
  return `<path d="${d}" fill="#000" shape-rendering="crispEdges"/>`;
}

// url = null → ภาพตั้งต้นที่ช่องกลางว่าง (สำหรับนำไปวาง QR เองหรือใช้เป็นภาพอ้างอิง)
export function signSvg(url, { bg = true } = {}) {
  const post = Array.from({ length: 7 }, () => 'nNNn');
  const ps = size(post, 22), kit = MODELS.kittenPoint, ks = size(kit, 12), tab = MODELS.tablet, ts = size(tab, 10);
  const px = 300 - ps.w / 2, kx = 112, ky = 590 - ks.h, tx = 296 - ts.w / 2, ty = 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${V} ${V}" width="100%" height="100%"><defs>${FILTER}</defs>
${bg ? `<rect width="${V}" height="${V}" rx="40" fill="#dff1fc"/><rect y="520" width="${V}" height="80" fill="#bfe6a6"/><rect y="520" width="${V}" height="10" fill="#d6f0c4"/>` : ''}
<g filter="url(#st)">${voxelSvg(post, 22, px, 410)}</g>
<g filter="url(#st)">
  <rect x="104" y="54" width="400" height="380" rx="54" fill="#2c6fb3"/>
  <rect x="96" y="46" width="400" height="380" rx="54" fill="#4fa3e0"/>
  <rect x="112" y="54" width="368" height="18" rx="9" fill="#fff" opacity=".28"/>
  ${[[118, 70], [452, 70], [118, 384], [452, 384]].map(([x, y]) => `<rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="#7cc0ee"/><rect x="${x + 22}" y="${y - 6}" width="6" height="22" fill="#2c6fb3" opacity=".5"/>`).join('')}
  <rect x="${QR_BOX.x - 18}" y="${QR_BOX.y - 18}" width="${QR_BOX.s + 36}" height="${QR_BOX.s + 36}" rx="26" fill="#fff"/>
  ${url ? qrSvg(url) : ''}
</g>
<g filter="url(#st)">${voxelSvg(tab, 10, tx, ty)}</g>
<g filter="url(#st)">${voxelSvg(MODELS.sparkle, 7, tx + ts.w + 2, ty - 14)}</g>
<g filter="url(#st)">${voxelSvg(kit, 12, kx, ky)}</g>
</svg>`;
}
