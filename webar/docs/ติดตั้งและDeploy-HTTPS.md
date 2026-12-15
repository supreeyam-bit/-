# ติดตั้งและ Deploy ผ่าน HTTPS

เบราว์เซอร์บนมือถือ **เปิดกล้องได้เฉพาะหน้าเว็บที่เป็น HTTPS** (ยกเว้น localhost) แอปนี้เป็นไฟล์ static ล้วน ไม่มีเซิร์ฟเวอร์ฝั่งหลัง ไม่ต้อง build — อัปโหลดโฟลเดอร์ `webar/` ทั้งโฟลเดอร์ไปยังโฮสต์ HTTPS ใดก็ได้

ก่อน deploy ทุกครั้ง:

```bash
node tools/check-media.mjs
```

## ตัวเลือก A: GitHub Pages (ฟรี)
1. Push repository ขึ้น GitHub
2. Settings → Pages → Source: *Deploy from a branch* → เลือก branch และโฟลเดอร์ `/ (root)`
3. เปิด `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/webar/`
   (หรือย้ายเนื้อหา `webar/` ไปไว้ที่ root ของ repo/branch แยก)
> repo ส่วนตัวต้องใช้แผนที่รองรับ Pages; ถ้าเปิด Pages แล้วไฟล์เป็นสาธารณะ — อย่าใส่ข้อมูลนักเรียนใน repo

## ตัวเลือก B: Netlify / Cloudflare Pages / Vercel (ลากวาง)
- Netlify: app.netlify.com → *Add new site → Deploy manually* → ลากโฟลเดอร์ `webar` ไปวาง ได้ URL https ทันที
- Cloudflare Pages: *Create → Pages → Upload assets* → อัปโหลดโฟลเดอร์ `webar`
- Vercel: `npx vercel deploy webar` (Framework: Other, ไม่มี build command)

## ตัวเลือก C: เซิร์ฟเวอร์โรงเรียน
วางไฟล์ในเว็บเซิร์ฟเวอร์ (Apache/Nginx) ที่มีใบรับรอง SSL (เช่น Let's Encrypt) ตรวจว่าเซิร์ฟเวอร์ส่ง MIME type ถูกต้อง: `.js`/`.mjs` → `text/javascript`, `.json` → `application/json`, `.patt`/`.dat` → ไฟล์ข้อมูลทั่วไป

## ข้อควรระวัง
- ต้องเปิดผ่านเว็บเซิร์ฟเวอร์ ห้ามดับเบิลคลิกเปิด `index.html` (file://) เพราะโหลด config ไม่ได้
- ถ้าโฮสต์ตั้ง “SPA fallback” (ส่ง index.html แทนไฟล์ที่ไม่มี) ระบบตรวจสื่อจะยังถือว่าไฟล์นั้น “รอเพิ่มไฟล์” อย่างถูกต้อง
- ลิงก์ที่แจกนักเรียนควรทำเป็น QR Code ให้เปิดใน Chrome/Safari โดยตรง (ไม่ใช่เบราว์เซอร์ในแอป LINE/Facebook ซึ่งมักเปิดกล้องไม่ได้)

## ทดสอบในเครื่องคอมพิวเตอร์
```bash
cd webar
python3 -m http.server 8765
```
เปิด http://localhost:8765 แล้วใช้เว็บแคมส่อง Marker ที่พิมพ์หรือเปิดบนอีกจอ

ทดสอบอัตโนมัติ (ต้องมี Playwright, ffmpeg, Pillow):
```bash
node tools/test-ar.cjs http://localhost:8765
```
