// ระบบกล้อง: ตรวจความพร้อมของอุปกรณ์ และแปลข้อผิดพลาดของกล้องเป็นข้อความภาษาไทยสำหรับเด็กและครู
// หมายเหตุความเป็นส่วนตัว: ภาพจากกล้องประมวลผลในเบราว์เซอร์เท่านั้น ไม่บันทึกและไม่ส่งไปยังเซิร์ฟเวอร์ใด ๆ

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inAppBrowser = () => /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);

/** ตรวจว่าเปิด AR ได้หรือไม่ — คืน { ok, problems: [{title, text}] } */
export function checkARSupport() {
  const problems = [];
  if (!window.isSecureContext) {
    problems.push({
      title: 'ต้องเปิดผ่าน HTTPS',
      text: 'เบราว์เซอร์อนุญาตให้ใช้กล้องเฉพาะเว็บที่ขึ้นต้นด้วย https:// (หรือ localhost ตอนทดสอบ) กรุณาเปิดจากลิงก์ https ที่ครูให้มา',
    });
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    problems.push({
      title: 'เบราว์เซอร์นี้เปิดกล้องไม่ได้',
      text: inAppBrowser()
        ? 'ดูเหมือนจะเปิดลิงก์ในแอป LINE/Facebook ซึ่งมักใช้กล้องไม่ได้ ให้กด ⋯ แล้วเลือก “เปิดในเบราว์เซอร์” (Chrome หรือ Safari)'
        : (isIOS() ? 'บน iPhone/iPad ให้เปิดด้วย Safari (iOS 14.3 ขึ้นไป)' : 'ให้เปิดด้วย Chrome รุ่นล่าสุด'),
    });
  }
  if (!hasWebGL()) {
    problems.push({ title: 'อุปกรณ์ไม่รองรับภาพ 3 มิติ (WebGL)', text: 'ใช้โหมด 2 มิติแทนได้ หรือลองเปิดด้วยเบราว์เซอร์อื่น' });
  }
  return { ok: problems.length === 0, problems };
}

/** แปลง error จาก getUserMedia / AR.js เป็นข้อความที่เข้าใจง่าย */
export function explainCameraError(err) {
  const name = err?.name || '';
  const msg = err?.message || String(err || '');
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || /denied|permission/i.test(msg)) {
    return {
      kind: 'denied',
      title: 'ยังไม่ได้อนุญาตให้ใช้กล้อง',
      text: isIOS()
        ? 'แตะ “aA” หรือไอคอนกล้องที่แถบที่อยู่ของ Safari → การตั้งค่าเว็บไซต์ → กล้อง → อนุญาต แล้วกด “ลองอีกครั้ง” (หรือ การตั้งค่า > Safari > กล้อง > ถาม/อนุญาต)'
        : 'แตะไอคอนแม่กุญแจ/การตั้งค่าที่แถบที่อยู่ของ Chrome → สิทธิ์ → กล้อง → อนุญาต แล้วกด “ลองอีกครั้ง”',
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return { kind: 'nocamera', title: 'ไม่พบกล้องในอุปกรณ์นี้', text: 'ใช้โทรศัพท์หรือแท็บเล็ตที่มีกล้องหลัง หรือเลือกดูแบบ 2 มิติ' };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return { kind: 'busy', title: 'กล้องกำลังถูกใช้งานอยู่', text: 'ปิดแอปอื่นที่ใช้กล้อง (เช่น แอปกล้อง วิดีโอคอล) แล้วกด “ลองอีกครั้ง”' };
  }
  if (name === 'SecurityError' || /secure|https/i.test(msg)) {
    return { kind: 'insecure', title: 'ต้องเปิดผ่าน HTTPS', text: 'เปิดหน้าเว็บนี้จากลิงก์ที่ขึ้นต้นด้วย https://' };
  }
  if (/WebRTC|not present/i.test(msg)) {
    return { kind: 'unsupported', title: 'เบราว์เซอร์นี้เปิดกล้องไม่ได้', text: 'ลองเปิดด้วย Chrome (Android) หรือ Safari (iPhone/iPad)' };
  }
  return { kind: 'unknown', title: 'เปิดกล้องไม่สำเร็จ', text: `ลองกด “ลองอีกครั้ง” หรือรีเฟรชหน้าเว็บ (${name || msg})` };
}
