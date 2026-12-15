// เสียงประกอบ (สังเคราะห์ด้วย Web Audio ไม่ต้องใช้ไฟล์) และเสียงบรรยาย
// เสียงบรรยาย: ถ้ามีไฟล์ MP3 ตาม config/media.json ใช้ไฟล์นั้น
//              ถ้ายังไม่มี ใช้เสียงอ่านภาษาไทยของเครื่อง (ถ้าเครื่องมี) และแสดงข้อความบรรยายเสมอ
import { settings } from './settings.js';

let ctx;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime + start);
  g.gain.setValueAtTime(0.0001, a.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start); o.stop(a.currentTime + start + dur + 0.05);
}

export const sfx = {
  tap() { if (settings.get('sound')) tone(660, 0, 0.08, 'triangle', 0.12); },
  found() { if (settings.get('sound')) { tone(523, 0, 0.12, 'triangle'); tone(784, 0.1, 0.18, 'triangle'); } },
  lost() { if (settings.get('sound')) tone(330, 0, 0.15, 'sine', 0.1); },
  card() { if (settings.get('sound')) { tone(880, 0, 0.06, 'square', 0.06); tone(1320, 0.05, 0.08, 'triangle', 0.08); } },
  reveal() { if (settings.get('sound')) { [659, 784, 988].forEach((f, i) => tone(f, i * 0.08, 0.2, 'triangle', 0.12)); } },
  tick() { if (settings.get('sound')) tone(1000, 0, 0.03, 'square', 0.04); },
  alarm() { if (settings.get('sound')) { for (let i = 0; i < 3; i++) tone(880, i * 0.25, 0.18, 'square', 0.1); } },
  success() {
    if (!settings.get('sound')) return;
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.28, 'triangle', 0.16));
  },
  unlock() { ac(); }, // เรียกตอนผู้ใช้แตะครั้งแรก (iOS ต้องการการแตะก่อนเล่นเสียง)
};

// ---------- เสียงบรรยาย ----------
let current = null;
export function stopNarration() {
  if (current?.audio) { current.audio.pause(); current.audio.currentTime = 0; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  current = null;
}

function thaiVoice(lang) {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang?.replace('_', '-').toLowerCase() === lang.toLowerCase())
    || voices.find((v) => v.lang?.toLowerCase().startsWith('th')) || null;
}
if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = () => {};

/**
 * เล่นเสียงบรรยาย
 * @returns {Promise<'mp3'|'voice'|'text'|'muted'>} วิธีที่ใช้จริง
 */
export async function playNarration({ mp3, text, lang = 'th-TH', allowVoice = true, onEnd }) {
  stopNarration();
  if (!settings.get('sound')) return 'muted';
  if (mp3) {
    const audio = new Audio(mp3);
    current = { audio };
    audio.onended = () => onEnd?.();
    try { await audio.play(); return 'mp3'; } catch (e) { console.warn('เล่น MP3 ไม่ได้', e); }
  }
  const voice = allowVoice ? thaiVoice(lang) : null;
  if (voice && text) {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
    u.onend = () => onEnd?.();
    current = { utter: u };
    window.speechSynthesis.speak(u);
    return 'voice';
  }
  return 'text';
}
