# STAR VANGUARD — v4.5.2 (Final Release)

เกมยิงตะลุยอวกาศแนวตั้งสไตล์ **Pure 16-Bit Pixel Art Vertical Shmup Roguelite** สำหรับมือถือและเว็บ พัฒนาด้วย **Vite + TypeScript (strict) + Vitest + Capacitor 6 Android + Vercel Instant OTA**

* **Live Web / Instant OTA:** https://star-vanguard-ts.vercel.app
* **Repository:** https://github.com/suketech-dev/star-vanguard-ts
* **Android Package ID:** `com.starvanguard.app`
* **Latest Version:** `v4.5.2`

## ฟีเจอร์หลัก (Final Roster)

* **3 โหมดการเล่น:** `Arcade` (Endless + Boss ทุก 5 เวฟ + Supply Convoy เวฟ 3/8/...), `Boss Rush` (ลุยบอสต่อเนื่อง), และ `Daily Run` (Seed ประจำวัน + ยานโบนัส +25%)
* **ยาน 5 ลำ (`src/data/ships.ts`):** `VANGUARD`, `PHANTOM`, `TITAN`, `SPECTRE`, `NOVA` พร้อมระบบ Ship Mastery (Lv.1–5), Evolution (`MK-I -> MK-II -> APEX`) และ Ace Skin
* **บอส 5 ตัว (`src/data/bosses.ts`):** `ABYSSAL KRAKEN` (W5), `SOLAR PHOENIX` (W10), `VOID HYDRA` (W15), `ELDRITCH OVERLORD` (W20), `CHRONO WEAVER` (W25) พร้อม MK-2+ scaling (`tierScale: 0.9`) และ Sub-Part Break
* **Module Draft 2.0 (`src/data/modules.ts`):** 10 โมดูล (8 ปกติ + 2 `CURSED`: `GLASS CANNON`, `OVERVOLT CORE`), 6 EX Synergies (`RAIL ARC EX`, `REPAIR POD EX`, `STORM EMP EX`, `SALVO STORM EX`, `HYPER RAIL EX`, `SUPERNOVA EX`), สิทธิ์ Reroll (2/รัน) และ Skip (+SCR)
* **Ascension Difficulty (`src/data/ascension.ts`):** `HEAT 0 (STANDARD)` ถึง `HEAT 5 (NIGHTMARE)` พร้อม modifier เชิงพฤติกรรม (Heat 3+ Revenge Shot, Heat 4+ Boss Early Phase 2)
* **Pre-Run Black Market (`src/data/blackMarket.ts`):** สัญญาเสริม 4 แบบก่อนเริ่มรัน (`+2 RRL`, `SHLD+EMP`, `RND MOD`, `2x SCR / +25% HP`)
* **Meta-Progression & Hangar:** 5 Upgrades, 6 Pilot Gears, 14 Medals และระบบ `EXPORT / IMPORT SAVE` (`SV2:...`)
* **Mobile Combat Feel & Accessibility:** `Phase Dash` (i-frames + เติม OD เมื่อเฉียดกระสุน), `EMP` ล้างจอ, กระสุนศัตรูวาดทับ `particles` เสมอ, `DIM SHOTS`, `HITBOX` toggle, Safe-Area UI และคำอธิบาย **ไทย + อังกฤษ**
* **Audio:** Web Audio API 16-bit Chiptune BGM Sequencer (รวมแทร็ก `boss3` 192 BPM ช่วงบอส HP <= 25%) และ SFX
* **OTA & Force Update:** ตรวจ `public/version.json` อัตโนมัติ, รองรับ `minVersion` / `forceUpdate` / `notes`, Service Worker cache purge และกู้คืนสถานะกลางรันผ่าน `RunCheckpoint` (รวม `activeContracts` และโบนัส `GLASS CANNON`)

## โครงสร้างโปรเจกต์

```text
src/
├── main.ts                 # Bootstrap, Menu/Overlay bindings, Force Update UI
├── style.css               # Pure 16-bit pixel CSS, safe-area & Thai font fallback
├── types.ts                # Shared constants, HUD snapshot & entity types
├── engine/                 # GameEngine, GameRenderer, InputManager, ObjectPool
├── entities/               # Player, Enemy, Boss, Projectile
├── systems/                # WaveDirector, CollisionSystem, AudioSynth, UpdateChecker, ShopService, etc.
├── data/                   # ships, bosses, modules, blackMarket, ascension, waves, gear, medals, upgrades, daily, evolution, missions
├── storage/                # SaveManager (localStorage + SV2 backup), RunCheckpoint (OTA resume)
└── ui/                     # HangarView, HudView, PortraitCanvas
tests/                      # 11 Vitest suites (80 test cases)
public/                     # version.json, sw.js, manifest.json, icons
scripts/check-version.mjs   # Automated 5-file SemVer sync checker
```

## การควบคุม

* **มือถือ / เมาส์:** ลากแบบ Relative Drag (นิ้วไม่บังยาน), แตะ `DASH` เพื่อพุ่งหลบอมตะ, แตะ `EMP` เพื่อล้างจอ
* **คีย์บอร์ด:** `WASD` / `Arrow Keys` เคลื่อนที่, `Shift` / `X` Phase Dash, `Space` / `B` EMP, `P` / `Esc` Pause, `M` Mute

## คำสั่งพัฒนา & ตรวจสอบ (Termux / Local)

ต้องมี Node.js 18+

```bash
npm install
npm run dev            # เซิร์ฟเวอร์พัฒนา (http://localhost:5173)
npm run check:version  # ตรวจความตรงกันของเลขเวอร์ชันทั้ง 5 ไฟล์
npm test               # รัน Unit Tests ด้วย Vitest (11 ไฟล์ / 80 เคส)
npm run build          # tsc --noEmit && vite build -> dist/
npm run cap:sync       # build และ sync ไปยัง Capacitor Android
```

## การจัดการเวอร์ชัน

โปรเจกต์ใช้ Semantic Versioning โดยซิงก์เลขเวอร์ชันทั้ง 5 ไฟล์ (`package.json`, `public/version.json`, `public/sw.js`, `src/systems/UpdateChecker.ts`, `index.html`) ตรวจด้วย `npm run check:version` และบันทึกประวัติใน `CHANGELOG.md`

## สถานะการทดสอบ (v4.5.1+)

* `npm run check:version` — 5/5 files in sync
* `npx vitest run` — 11 test files, 80/80 passed
* `npm run build` — `tsc --noEmit && vite build` clean (`dist/`)
* เมนูหลักเวอร์ชัน `v4.5.2` จัดเรียงตามลำดับใช้งานบนมือถือ: `Logo & Records -> Ship/Hangar -> Heat -> Black Market -> PLAY ARCADE / BOSS RUSH / DAILY RUN -> Hints`
