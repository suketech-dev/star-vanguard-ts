# STAR VANGUARD — Android App + Instant OTA Setup

## โครงสร้างการทำงาน
- **Instant OTA:** แอป Android (Capacitor) ชี้ `server.url` ไปที่ **Vercel Production URL** เมื่อคุณ `git push` อัปเดตโค้ดขึ้น GitHub → Vercel ดีพลอยอัตโนมัติ → เปิดแอปบนมือถือได้เวอร์ชันใหม่ทันทีโดยไม่ต้องโหลด APK ใหม่
- **Offline Playable:** มี `public/sw.js` (Network-First สำหรับ HTML + Cache-First สำหรับ Assets) ทำให้เมื่อไม่มีเน็ตยังเปิดเล่นเกมต่อได้เต็มรูปแบบ
- **Auto APK Build:** GitHub Actions (`.github/workflows/android-apk.yml`) จะเทสต์ บิลด์เว็บ ล็อกแนวตั้ง (Portrait) ใส่ไอคอน 16-bit และสร้างไฟล์ `.apk` ให้อัตโนมัติ

## ขั้นตอนติดตั้ง (ทำครั้งเดียว)

### 1. Push โค้ดขึ้น GitHub (ใน Termux)
```bash
cd ~/star-vanguard-ts
npm install
npm test && npm run build
git init
git add .
git commit -m "feat: Star Vanguard Android + OTA"
git branch -M main
git remote add origin git@github.com:<USERNAME>/<REPO>.git
git push -u origin main
```

### 2. Deploy ขึ้น Vercel เพื่อรับ URL สำหรับ Instant OTA
1. เข้า [vercel.com](https://vercel.com) → **Add New Project** → เลือก Repo นี้
2. Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist` → กด **Deploy**
3. คัดลอก URL ที่ได้ (เช่น `https://star-vanguard-ts.vercel.app`)

### 3. เปิดใช้ Instant OTA ใน GitHub Actions
1. ไปที่ GitHub Repo → **Settings → Secrets and variables → Actions → Variables**
2. กด **New repository variable**:
   - Name: `VERCEL_OTA_URL`
   - Value: `https://star-vanguard-ts.vercel.app` (URL จากข้อ 2)
3. ไปที่แท็บ **Actions → Build Android APK (OTA Ready) → Run workflow**
4. โหลด Artifact `star-vanguard-debug-apk` แล้วติดตั้งลงมือถือ Android ได้เลย

*(เสริม: หากต้องการ Signed Release APK ให้เพิ่ม Secrets 4 ตัว: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`)*

## การอัปเดตเกมในอนาคต (Instant OTA)
แค่แก้โค้ดแล้ว `git push origin main` — Vercel อัปเดตเว็บใน ~15 วินาที แล้วเปิดแอปบนมือถือจะอัปเดตเองทันที ไม่ต้องติดตั้ง APK ซ้ำครับ
