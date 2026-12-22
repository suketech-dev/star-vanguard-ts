# STAR VANGUARD — Technical Blueprint (Vite + TypeScript)

เกมยิงตะลุยอวกาศแนวตั้งสไตล์ **Pure 16-Bit Pixel Art Arcade Shmup** แยกโมดูลตาม **Technical Blueprint** พร้อมระบบ Object Pool, Data-Driven Waves, Multi-Phase Boss, Web Audio Chiptune Synth และ `localStorage` Save

## โครงสร้างโปรเจกต์

```text
src/
├── main.ts                 # Bootstrap, Canvas resize, Pilot portrait, HUD bindings
├── style.css               # Pure 16-bit pixel CSS (zero border-radius, zero blur)
├── types.ts                # Shared constants, weapon tiers, HUD/entity types
├── engine/
│   ├── GameEngine.ts       # Clamped dt loop (<= 0.05s), state machine, rendering
│   ├── InputManager.ts     # Keyboard (WASD/Arrows) + Relative Touch Drag + Bomb
│   └── ObjectPool.ts       # Generic zero-GC pool for bullets, particles, scraps
├── entities/
│   ├── Player.ts           # Movement, T1-T4 weapons, invuln frames, hitbox, sprite
│   ├── Enemy.ts            # Spider, Cruiser, Chest, Meteor AI & pixel sprites
│   ├── Boss.ts             # 2-phase Dreadnought + spiral barrage + telegraph laser
│   └── Projectile.ts       # Player/Enemy bullets + homing missile steering
├── systems/
│   ├── WaveDirector.ts     # Data-driven spawn scheduler reading waves.ts
│   ├── CollisionSystem.ts  # Circle-Circle / Circle-AABB stateless collision helpers
│   ├── BackgroundFX.ts     # 3-layer starfield + dithered asteroid/nebula + shake
│   └── AudioSynth.ts       # Web Audio API 16-bit chiptune synthesizer
├── data/
│   └── waves.ts            # Declarative Wave 1–5 + Endless Loop scaling
└── storage/
    └── SaveManager.ts      # High Score, Best Wave, Mute setting (localStorage)
tests/
└── core.test.ts            # Vitest unit tests
```

## วิธีใช้งานในเครื่อง

ต้องมี Node.js 18+

```bash
npm install
npm run dev      # เปิดเซิร์ฟเวอร์พัฒนา (http://localhost:5173)
npm test         # รัน Unit Tests ด้วย Vitest
npm run build    # เช็ค TypeScript (tsc --noEmit) และ build โปรดักชันไปที่ dist/
npm run preview  # ทดลองรันไฟล์ที่ build แล้วใน dist/
```

## ปุ่มควบคุม

- **มือถือ / เมาส์:** ลากนิ้วบนจอแบบ Relative Drag (นิ้วไม่บังยาน)
- **คีย์บอร์ด:** `WASD` หรือ `Arrow Keys` เพื่อเคลื่อนที่
- **EMP Bomb:** `Space` / `Shift` / `B` หรือกดปุ่ม `EMP` บนจอ
- **Pause:** `P` หรือ `Esc` (หยุดอัตโนมัติเมื่อสลับแท็บ)
- **Mute:** `M`

## ต่อยอดเป็น Android App (Capacitor)

```bash
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Star Vanguard" "com.starvanguard.game" --web-dir dist
npx cap add android
npx cap sync android
```
