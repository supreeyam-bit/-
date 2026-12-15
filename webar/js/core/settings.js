// การตั้งค่าในเครื่อง (localStorage) — เก็บเฉพาะ เปิด/ปิดเสียง และโหมดครู ไม่มีข้อมูลส่วนบุคคล
const KEY = 'blockworld-webar-settings';
const listeners = new Set();
let state = { sound: true, teacher: false };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* ใช้ค่าเริ่มต้น */ }

export const settings = {
  get: (k) => state[k],
  set(k, v) {
    state[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* โหมดส่วนตัวของ Safari */ }
    listeners.forEach((fn) => fn(k, v));
  },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  initDefaults(app) {
    if (localStorage.getItem(KEY) == null && app?.sound) state.sound = app.sound.defaultOn !== false;
  },
};
