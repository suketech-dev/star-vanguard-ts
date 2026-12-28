## [5.8.0] - 2026-12-28
### Changed
- Restored full vivid arcade colors across **all game rendering modules** (from `v4.24.0`: `BackgroundFX.ts`, `ShipSprites.ts`, `MonsterSprites.ts`, `PortraitCanvas.ts`, `PowerUpRenderer.ts`, `ProjectileSprites.ts`, `Player.ts`, `Boss.ts`, `Enemy.ts`, `Projectile.ts`, `GameEngine.ts`, `GameRenderer.ts`) and `tests/core.test.ts` (`#fef08a`).
- Restored semantic color accents across UI (`tokens.css`, `style.css`, `overlays-cockpit.css`, `main.ts`, `index.html`, `manifest.json`) while keeping:
  - Sharp `0px` modular CLI layout (`src/styles/`).
  - Locked **`PressStart2P`** + **`Google Sans`** (Thai only) with integer **`8 / 9 / 10 / 12px`** font scale.
  - Exact **`STAR VANGUARD`** wordmark (`#ffffff` / `#4b505c` / `#000000`).

## [5.7.1] - 2026-12-28
### Changed
- Standardized all pixel-font (`PressStart2P`) sizes across `hud-cockpit.css`, `overlays-cockpit.css`, and `style.css` to **integer pixel values** (`8px` floor; eliminated `7px`, `7.5px`, `8.5px`, `9.5px`, and `10.5px` sub-pixel shimmer).
- Tightened `letter-spacing` (`0.02em–0.04em`) so wide pixel glyphs stay balanced on `360px` mobile screens.
- Lifted `score-val` and `#overlay-menu .hero-cta-label` (`PLAY ARCADE`) to **`12px`** for clear hierarchy above `11px` `Google Sans` Thai subtitles.

## [5.7.0] - 2026-12-28
### Changed
- Locked typography across the entire app to **`PressStart2P` (Pixel)** for all English, numbers, buttons, badges, and telemetry, and **`Google Sans`** ONLY for Thai text (`--font-th: 'Google Sans', sans-serif`).
- Removed all references to `IBM Plex Mono`, `IBM Plex Sans Thai`, `Google Sans Code`, and `Noto Sans Thai` from `index.html`, `src/style.css`, and `src/styles/*.css`.
- Tuned pixel-font numeric readout sizes (`13px–13.5px` → `11px`) in `hud-cockpit.css` and `overlays-cockpit.css` so `PressStart2P` fits cleanly on `360px` mobile screens.
- Includes the updated `tests/core.test.ts:307` assertion (`#e9e9e9`) matching Hybrid Monochrome T5 Overclock shots.

## [5.6.0] - 2026-12-28
### Changed
- Matched the **`STAR VANGUARD`** wordmark and all pixel title canvases (`PixelFont.ts`, `src/main.ts`) to the exact requested design: pure **`#ffffff`** face, **`#4b505c`** cool slate-gray blocky shadow, and **`#000000`** deep ink outline (`GAME OVER` retains **`#ff3b30`** alert signal).
- Completed **Hybrid Monochrome** conversion across **every remaining rendering module** (`src/entities/Player.ts`, `Boss.ts`, `Enemy.ts`, `Projectile.ts`, `src/engine/GameEngine.ts`, `GameRenderer.ts`, `src/systems/PowerUpRenderer.ts`, `ProjectileSprites.ts`):
  - Player, power-ups, and player shots render in crisp pure monochrome (`#ffffff`–`#000000`).
  - Enemy bullets render in sharp **`#ff3b30` / `#ff6961`** crimson signal with **`#ffffff`** cores and **`#000000`** rims for bullet-hell clarity.
- Zero gameplay logic or hitbox changes.

## [5.5.0] - 2026-12-28
### Changed
- Converted all character & ship sprite modules to **Hybrid Monochrome**:
  - `src/systems/ShipSprites.ts`: converted all 5 player ships to crisp silver/alabaster/charcoal monochrome with full specular shading preserved.
  - `src/systems/MonsterSprites.ts`: converted enemy hulls to darker gunmetal-charcoal grayscale for sharp contrast against the player, preserving vivid hostile red cores/eyes as **`#ff3b30` / `#ff6961`**.
  - `src/ui/PortraitCanvas.ts`: converted all 5 pilot portraits to monochrome grayscale with **`#ff3b30`** danger visor accents.
- Zero gameplay logic or hitbox changes.

## [5.4.0] - 2026-12-28
### Changed
- Extended **Hybrid Monochrome** across the **entire system**:
  - `public/manifest.json` & `index.html`: switched `theme-color`, `background_color`, and inline SVG strokes to pure `#000000` / zinc grayscale.
  - `src/main.ts`: converted all 5 canvas title banners (`STAR VANGUARD`, `PAUSED`, `SELECT MODULE`, `HANGAR SHOP`) + wave banner to crisp `#f4f4f5`/`#52525b`/`#000000` monochrome, `GAME OVER` to sole alert signal `#ff3b30`/`#7f1d1d`/`#000000`, and dynamic combo/tier text colors to neutral white/zinc.
  - `src/systems/BackgroundFX.ts`: converted all `BG_TOKENS` (space void, nebulas, planet, cliffs, plateaus, grates, crystals, beacons, orbital grid) to pure obsidian-zinc grayscale (`#000000`–`#d4d4d8`).
  - `src/engine/GameRenderer.ts` & `src/systems/PowerUpRenderer.ts`: aligned dark outlines to pure `#000000`.
- Zero gameplay logic changes; enemy projectiles and power-ups remain crisp and unmistakable during dense bullet-hell waves.

## [5.3.0] - 2026-12-28
### Changed
- Reskinned the entire UI chrome into **Hybrid Monochrome** (`#000000` / `#0a0a0a` / `#141414` surfaces, `#27272a` / `#525252` zinc hairlines, `#f4f4f5` alabaster ink, inverted white-bg/black-text active states) while reserving **`#ff3b30`** as the sole danger/alert signal color (Game Over, Boss Rush, danger cues).
- Updated `index.html` inline backgrounds, combo readout, and HUD SVG icons to pure monochrome.
- Kept canvas playfield bullets and sprite colors un-filtered so enemy projectiles remain crisp and unmistakable during dense bullet-hell waves. Zero logic changes.

## [5.2.0] - 2026-12-27
### Fixed
- Unified **100% of the app** into the **Terminal CLI** theme by eliminating legacy purple-indigo `:root` tokens (`#070614`, `#121026`, `#1b1833`, `#2d2950`, `#3f3a6e`, `#6f6a99`, `#a9a4d1`), 13 legacy purple hex gradients, `backdrop-filter: blur(2px)`, and all `PressStart2P` UI `font-family` overrides in `src/style.css` and `index.html`.
- Added strict global Terminal CLI rules (`0px` corners, zero shadows, `IBM Plex Mono` / `IBM Plex Sans Thai`, green phosphor action buttons) covering nested Hangar, Ship, Gear, Medal, Draft, Mission, Black Market, and Boot Splash elements in `src/styles/overlays-cockpit.css`.
- Sprite pixel ink outlines inside canvas sprite modules remain untouched.

## [5.1.0] - 2026-12-27
### Changed
- Reskinned the modular `src/styles/` UI layer into a pure **Terminal CLI** aesthetic (`tokens.css`, `hud-cockpit.css`, `overlays-cockpit.css`): sharp `0px` corners, matte CRT black (`#040604`–`#070b07`), zero blur/drop shadows, `1px` phosphor green/amber/cyan/crimson hairlines, inverted CLI active button states, `> ` command prefixes, and 100% **`IBM Plex Mono` + `IBM Plex Sans Thai`**.
- Zero changes to game logic (`src/engine/`, `src/entities/`, `src/systems/`, `src/main.ts`, DOM IDs).

## [5.0.0] - 2026-12-27
### Changed
- Rebuilt the entire UI styling into the **Tactical Mecha Cockpit (Minimal HUD)** design system while keeping **100% of game logic, `src/engine/`, `src/main.ts`, and DOM IDs untouched**.
- Replaced stacked `v4.21.0`–`v4.24.0` CSS override sections (`6B`–`6E`) with clean modular stylesheets under `src/styles/`: `tokens.css`, `hud-cockpit.css`, and `overlays-cockpit.css` (imported via `src/style.css`).
- Slimmed `#hud-header` and `#hud-footer` with translucent matte obsidian bars, `1px` cyan hairlines, and compact `44px` wireframe/glowing `FOC` / `DASH` / `EMP` controls to maximize playable canvas area.
- Standardized all 6 overlays + boot splash on matte translucency, semantic `2px` top accents, `IBM Plex Sans Thai` (`>=11px`), and `IBM Plex Mono` (`tabular-nums`).

## [4.25.0] - 2026-12-27
### Changed
- Replaced `Google Sans`, `Google Sans Code`, and `Noto Sans Thai` completely with **`IBM Plex Sans Thai`** + **`IBM Plex Mono`** in `index.html` and `src/style.css` (`--font-pixel`, `--font-th`, `--font-code`), keeping `PressStart2P` for 16-bit English headers and buttons.

## [4.24.0] - 2026-12-27
### Changed
- Upgraded `#hud-header` (Head Panel) and `#load-screen .load-card` to complete the **Glass-Steel Flight Deck** UI unification (`v4.21.0`–`v4.24.0`): obsidian glass bar, cyan bottom laser rail, rounded portrait frame, pill-shaped HP/CMB/OD/wave indicators, `Google Sans Code` `tabular-nums` telemetry, and rounded bevel Mute/Pause buttons.

## [4.23.0] - 2026-12-27
### Changed
- Upgraded `#hud-footer` (Bottom Panel) to match the **Glass-Steel Flight Deck** design system (`v4.21.0`–`v4.22.0`): rounded `weapon-dock`, pill-shaped orbs/mod-chips/EXP bar, `Google Sans Code` `tabular-nums` badges, beveled `10px` radius `FOC` / `DASH` / `EMP` controls.
- Stacked `FOC` / `SLOW` vertically inside `.focus-btn` to eliminate horizontal crowding on `<=375px` mobile viewports.
- Replaced the legacy dark-cored square bomb SVG inside `#btn-bomb` with a crisp EMP lightning bolt icon in `index.html`.

## [4.22.0] - 2026-12-27
### Changed
- Extended the **Glass-Steel Flight Deck** visual system from `#overlay-menu` to **all remaining overlays**: `#overlay-pause`, `#overlay-draft`, `#overlay-gameover`, `#overlay-hangar`, and `#overlay-update` in `src/style.css`.
- Unified rounded glass panels, semantic top/bottom laser rails, beveled primary/secondary CTAs, `Google Sans` (`>=11px`) Thai labels, and `Google Sans Code` (`tabular-nums`) numeric readouts across all screens.

## [4.21.0] - 2026-12-27
### Changed
- Redesigned `#overlay-menu` into an **Edge-to-Edge Flight Deck** layout (removed heavy box-soup outer borders, translucent top/bottom gradient letting the deep-space background breathe, compact telemetry strip, glass-steel Ship Dock with spotlight preview, slim Heat stepper, compact Black Market pills, beveled `PLAY ARCADE` / `BOSS RUSH` / `DAILY RUN` launch deck).
- Updated Main Menu hint strip in `index.html` to include color-coded **`FOC`**, **`DASH`**, and **`EMP`** badges and raised Thai micro-labels to `>=11px`.
### Fixed
- Synced `focusHeld = false` reset across `startRun`, `togglePause`, `pauseIfPlaying`, `restoreOtaCheckpoint`, `GAMEOVER`, and `DRAFT` transitions in `src/engine/GameEngine.ts` (parity with Termux `v4.20.1`).

# Changelog

All notable changes to **STAR VANGUARD (`star-vanguard-ts`)** are documented in this file.
This project follows **Semantic Versioning (`MAJOR.MINOR.PATCH`)** and **Conventional Commits**.

## [4.20.0] - 2026-12-27
### Refactored (CSS Consolidation & Cascade Cleanup)
- **`src/style.css`**: กวาดรวม patch layer ที่ซ้อนกันตั้งแต่ `v4.7.0`–`v4.17.0` ให้เป็นชุด canonical เดียว (**`3606` → `3043` บรรทัด**, ลบโค้ดซ้ำ **563 บรรทัด**) แบ่ง 7 ส่วนชัดเจน (Fonts / Cabinet / Head Panel / Bottom Panel / Motion / Responsive / Reduced Motion) โดยคงหน้าตาและพฤติกรรมเดิม 100%

## [4.19.0] - 2026-12-26
### Changed (Complete Enemy Faction & Energy/Bullet Redesign)
- **Enemy Faction Re-theme (`src/systems/MonsterSprites.ts`, `src/entities/Enemy.ts`)**: เปลี่ยนชุดสีเกราะศัตรูจากโทนอินดิโก/ม่วงทึมเป็น **Crimson-Obsidian / Magma-Violet / Acid-Teal** และเพิ่ม **warm hostile exhaust glow** (`#f97316` / `#fef08a`) ด้านบนยานศัตรู แยกชัดจากยานผู้เล่นโทนเย็นและไอเทมขอบขาว
- **Enemy Bullet-Hell Gems (`src/entities/Projectile.ts`)**: ออกแบบกระสุนศัตรูครบ 5 แบบ (`void_star`, `fireball`, `fang`, `needle`, `orb`) ให้มีแกนขาวคมชัดและขอบ `#070612` ตัดพื้น **Abyssal Citadel**
- **Player Energy Shots (`src/systems/ProjectileSprites.ts`)**: เพิ่มความใสสว่างและแกนพลังงาน (`glow 0.30`, `body 0.84`, `core 0.96`) ให้พลังยิงผู้เล่นคมและสะใจขึ้นโดยไม่บังกระสุนศัตรู

## [4.18.0] - 2026-12-26
### Changed (Complete Pilot Character & Ship Contrast Redesign)
- **5 Redesigned Pilot Characters (`src/ui/PortraitCanvas.ts`)**: รื้อออกแบบนักบินทั้ง 5 คาแรคเตอร์ใหม่บนกรอบห้องนักบินตอบสนองตามอารมณ์ (`normal` / `power` / `hit`):
  - **VANGUARD**: Commander Ace หมวกขาว-แดง ผ้าพันคอแดงสะบัด และแว่นทองเฉียง
  - **PHANTOM**: Cyber Recon หมวกอินดิโกพร้อมเสาอากาศคู่ไซแอนและ HUD visor มีจุดสแกน
  - **TITAN**: Heavy Juggernaut เกราะเหล็กกว้าง หงอนทองเหลือง และเลนส์แดงคู่
  - **NOVA**: Celestial Android ตัวเครื่องมุก-ม่วง คริสตัลหู halo ลอยได้ และตานีออนชมพู
  - **SPECTRE**: Void Assassin ฮู้ดมรกต-ดำ เข็มกลัดทอง และตาเรืองแสงใต้เงาผ้าคลุม
- **Ship Contrast Pass (`src/systems/ShipSprites.ts`)**: เพิ่มความคมชัดเฉดสีตัวถัง `PHANTOM` และ `TITAN` ให้โดดเด่นตัดพื้นหลัง **Abyssal Citadel (`v4.16.0`)** ชัดเจน
- **Ship Preview Bay (`src/ui/PortraitCanvas.ts`)**: ปรับกรอบไอคอนยานให้เข้าชุดกับโทนสนามรบใหม่ พร้อมดาวเพชร Lv5 Ace Skin

## [4.17.0] - 2026-12-26
### Changed (Bottom Panel Redesign — Two-Tier Mobile Command Deck)
- **Layout Overhaul (`src/style.css`)**: เปลี่ยน `#hud-footer` จากแถวเดียวเบียดกันเป็น **2-Tier Command Deck**:
  - **แถวบน (`.weapon-dock`)**: แถบสถานะอาวุธแนวนอนเต็มความกว้าง (`tier pips` + `T# WEAPON` ซ้าย / `LV# MK-I` + `EXP bar` ขวา)
  - **แถวล่าง (`.deck-actions`)**: ขยายปุ่มควบคุม **3 ปุ่มเต็มโซนนิ้วโป้ง** (`0.72fr / 1fr / 1.32fr`, สูง `46px` แนวนอนอ่านชัดทั้ง `FOC`, `DASH [RDY]`, `EMP [2]`)
- **Responsive (`<= 360px`)**: ย่อระยะห่างและขนาดฟอนต์อย่างสมดุลโดยไม่ตัดข้อความหรือลดความสูงปุ่มกด

## [4.16.0] - 2026-12-26
### Changed (Canvas Background Redesign — Abyssal Citadel)
- **Deep-Space Palette (`src/systems/BackgroundFX.ts`)**: ปรับ `BG_TOKENS` จากโทนหินเทาสว่าง (`#707694`/`#8d93b0`/`#aab0cc`) เป็น **Abyssal Slate / Midnight Indigo** ลดความสว่างพื้นหลัง ~55% เพื่อให้กระสุนศัตรู, Power-ups ขอบขาว และยานผู้เล่นตัดพื้นชัดทันที
- **Atmospheric Veil & Orbital Grid (`src/systems/BackgroundFX.ts`)**: เพิ่มชั้นหมอกบรรยากาศบางๆ (`rgba(5,4,16,0.28)`), **scrolling orbital grid** อ่อนๆ ช่วยจับความรู้สึกความเร็ว และ **side corridor vignette** โฟกัสสายตาเข้ากลางสนามรบ

## [4.15.0] - 2026-12-26
### Changed (Gemini Font Stack — Google Sans + Google Sans Code)
- **Web Fonts (`index.html`)**: โหลด `Google Sans`, `Google Sans Code` และ `Noto Sans Thai` (fallback) ผ่าน Google Fonts CDN (`display=swap`)
- **Typography Tokens (`src/style.css`)**:
  - คง `PressStart2P` สำหรับหัวข้อ/ข้อความอังกฤษ 16-bit ตามเอกลักษณ์เดิม
  - เปลี่ยน fallback ภาษาไทยและ UI copy จาก `Sarabun` เป็น **`Google Sans`** (`--font-th`)
  - ใช้ **`Google Sans Code`** (`--font-code`, `tabular-nums`) สำหรับคะแนน, stats, `dash-cd`, `ver-badge`, `tier-chip`, `evo-badge`, `bomb-count`

## [4.14.1] - 2026-12-26
### Fixed (Power-up Visual Clarity — Zero Enemy Lookalike)
- **Friendly Supply Badge (`src/systems/PowerUpRenderer.ts`)**: ถอด **orbital pips, comet tail, และพื้นหลังเข้ม** ที่ทำให้คล้ายศัตรู/ทุ่นระเบิดออกทั้งหมด เปลี่ยนเป็น **ป้าย pill ขอบขาวล้วน (`#ffffff`) + พื้นในสีพาสเทลสว่าง + ไอคอนเรียบชัด** (`B` เปลี่ยนเป็นสายฟ้าแทนลูกระเบิด) พร้อมป้ายชื่อเล็กใต้ไอเทม (`PWR`, `SHD`, `EMP`, `HP+`, `MAG`, `2X`)

## [4.14.0] - 2026-12-26
### Changed (Power-ups Complete Overhaul)
- **Dedicated `src/systems/PowerUpRenderer.ts`**: รื้อการวาด Power-ups ออกจาก `GameRenderer.ts` สร้างไอคอนพิกเซล 16-bit เฉพาะตัวทั้ง 6 ชนิดแทนตัวอักษรเดิม:
  - `P` (**Weapon Power**): ลูกศรพลังงานคู่สี cyan
  - `S` (**Shield**): โล่หกเหลี่ยมสีฟ้า
  - `B` (**EMP**): ลูกระเบิดแกนทอง
  - `H` (**Repair**): กากบาทฟื้นเลือดสีเขียว
  - `M` (**OD Magnet**): แม่เหล็กรูปตัวยูสีม่วง
  - `X` (**Fever x2**): ดาวคู่สีชมพู
  พร้อมหาง comet ไหลลง, วง halo + 2 orbital pips หมุนรอบแคปซูล
- **Power-up Physics & Juice (`src/engine/GameEngine.ts`)**: เพิ่มการส่ายลงนุ่มนวล, **proximity magnet pull** (`46px` ปกติ / `64px` ช่วง Overdrive), colored pixel ring burst, micro shake และ haptic vibrate เมื่อเก็บ

## [4.13.0] - 2026-12-26
### Changed (16-Bit Item & Boss Visual Design Upgrade)
- **Scraps & Power-ups (`src/engine/GameRenderer.ts`)**:
  - เปลี่ยน **Scrap (`nut`)** เป็นคริสตัลเหลี่ยมเจียระไนมีประกายวิบวับ และ **Gear Coin** เป็นเหรียญเฟืองหกเหลี่ยมมี bevel ทอง
  - ยกเครื่อง **Power-ups (`P/S/B/M/X/R`)** เป็น **Octagonal Energy Pod** มีกรอบเป้า reticle หายใจเข้า-ออก, รางพลังงานสีขาวด้านข้าง และแกนกลางเข้ม แยกออกจากกระสุนศัตรูชัดเจน
- **Boss Visuals (`src/entities/Boss.ts`)**:
  - เพิ่ม **ambient under-boss halo** ช่วยแยกบอสออกจากฉากหลังทุกตัว
  - เพิ่มออร่า **Phase 3 (`ENRAGED CORE`)** แยกจาก Phase 2 ด้วยวงแหวน 2 ชั้นหมุนสวนทางสีแดง/ทอง/ขาว + **6 ember satellites**
  - ยกเครื่อง **`CHRONO WEAVER` (W25+)** เป็นบอสนาฬิกาทรายจักรกล 16-bit เต็มรูปแบบ (12 clock ticks, เข็มนาฬิกาหมุนจริง, ดาวบริวารข้าวหลามตัด 6 ดวง, ฐานทองเหลือง และทรายไหลแอนิเมชัน)

## [4.12.0] - 2026-12-26
### Changed (Head Panel & Bottom Panel Redesign)
- **Head Panel (`#hud-header`, `src/style.css`)**: ออกแบบใหม่สไตล์ Glass-Steel Tactical Cockpit — ตัดกรอบหนาซ้อน, ใช้เส้น laser rail cyan ด้านล่าง, Pilot Pod กะทัดรัดพร้อม HP Bar เต็มช่อง, Telemetry กลางโปร่งอ่านง่าย และเกจ `CMB` / `OD` แบ่ง 2 คอลัมน์เท่ากัน
- **Bottom Panel (`#hud-footer`, `src/style.css`)**: เส้น laser rail cyan ด้านบนคู่ขนานกับ Head Panel, Weapon Dock โปร่งสะอาด, tier pips (`.orb`) ทรงแคปซูลเรืองแสง และปุ่มควบคุมแยกสีชัด (`FOC` สเลท-ทีล / `DASH` ไซแอน / `EMP` ทอง-อำพันพร้อม badge ตัวเลขเข้ม)
- **Responsive (`<= 360px`)**: ปรับ grid/min-width รองรับจอมือถือเล็กโดยไม่เบียดหรือตัดข้อความ

## [4.11.1] - 2026-12-26
### Fixed (`@fix-and-refactor` Audit Hotfix)
- **Wave/Boss Banner Alignment (`src/style.css`)**: แก้ `@keyframes svBannerIn` จาก `translate(-50%, ...)` เป็น `translateY(...)` เพราะ `#banner` เป็น full-width (`left: 0; right: 0;`) เดิมจะดันแบนเนอร์หลุดไปทางซ้ายครึ่งจอ
- **Boss Phase 3 Visual & Speed Regressions (`src/entities/Boss.ts`)**: แก้เงื่อนไข `this.phase === 2` ที่หลงเหลือใน `omega_core.spiralAngle` (`0.56` ใน P3), วงแหวน `chrono_weaver`, สีหลอดเลือดบอส และเพิ่มป้าย `[P3]` + สีเตือนกระพริบ

## [4.11.0] - 2026-12-26
### Changed (Visual Polish & Fluid Motion Pass)
- **Smooth Motion (`src/style.css`)**: เพิ่ม `@keyframes svPanelPop` และ `svBannerIn` (GPU-composited `transform`/`opacity`), easing `cubic-bezier(0.22, 1, 0.36, 1)` บนปุ่มและ `.draft-card`
- **Fluid HUD Gauges (`src/style.css`)**: ปรับ `.hp-fill`, `.exp-fill`, `.combo-fill`, `.od-fill` เป็น `transition: width 140ms cubic-bezier(0.22, 1, 0.36, 1)` ลื่นไหลแต่ยังคมแบบ 16-bit segmented
- **Surface Depth & Living Triggers (`src/style.css`)**: เพิ่ม `backdrop-filter: blur(2px)` บน overlay, ambient rim shadow รอบ `#stage`, แสง glow หายใจเบาๆ บน `.dash-btn.is-ready` / `.bomb-btn:not(:disabled)` และแสงนุ่มบน `.cta-btn.primary`
- **Accessibility (`src/style.css`)**: เพิ่ม `@media (prefers-reduced-motion: reduce)` ปิด animation/transition เมื่อผู้ใช้ตั้งลดการเคลื่อนไหว

## [4.10.0] - 2026-12-25
### Changed (Gameplay Screen Proportions Upgrade)
- **Dynamic Cabinet Framing (`src/style.css`)**: ปรับ `#stage` บน desktop/tablet ให้คำนวณความกว้างจากความสูงหน้าจอจริงตามสัดส่วน `9:16` ลดขอบดำด้านข้างในกรอบ พร้อมลวดลาย pixel rail บางๆ บน `.canvas-slot` และ `image-rendering: pixelated`
- **Playfield Vertical Budget (`src/style.css`)**: กระชับ padding ของ `#hud-header` / `#hud-footer` คืนพื้นที่แนวตั้งให้สนามรบเพิ่ม ~26px (คงขนาดปุ่มสัมผัสขั้นต่ำ `44px`)
- **Non-Shrinking Mod Chips (`src/style.css`)**: เปลี่ยน `.mod-chips` เป็นแถวเดียวเลื่อนแนวนอน (`overflow-x: auto`) เพื่อไม่ให้เก็บโมดูลเยอะแล้วดันความสูง footer จนสนามรบหด
- **Menu Hint Strip (`index.html`)**: อัปเดตคำแนะนำการควบคุมเพิ่มปุ่ม **`FOC`** (Focus Mode)

## [4.9.0] - 2026-12-25
### Added (Boss Phase 3 & Focus Mode)
- **Boss Phase 3 (`src/entities/Boss.ts`, `src/engine/GameEngine.ts`, `src/types.ts`)**: เพิ่ม Phase 3 (`ENRAGED CORE`) เมื่อ HP บอส `<= 25%` (เข้าชุดกับ BGM `boss3`) พร้อมเร่งความเร็ว/จังหวะยิง, เลเซอร์ต่อเนื่อง, วงกระสุนเสริมทุกบอส, hitstop/screen shake และ banner `PHASE 3`
- **Focus Mode (`src/engine/InputManager.ts`, `src/entities/Player.ts`, `src/engine/GameEngine.ts`, `src/engine/GameRenderer.ts`, `index.html`, `src/main.ts`, `src/style.css`)**: โหมดหลบละเอียดความเร็ว `0.46x` พร้อมวงแหวน cyan/gold ชัดรอบ hitbox โดยกดค้างปุ่ม `FOC` หรือแตะนิ้วที่สองบนสนามรบ
- **Tests (`tests/v490.test.ts`, `tests/core.test.ts`, `tests/endless.test.ts`)**: เพิ่มเทสต์ Boss Phase 3 และรวมแก้ assertion stale (`1.69`) กับ deterministic RNG ใน `endless.test.ts` (13 ไฟล์ / 85 เคส)

## [4.8.0] - 2026-12-25
### Changed (Full Arcade Cockpit Design Upgrade)
- **Bottom HUD Deck (`src/style.css`)**: ยกเครื่อง `#hud-footer` ให้เข้าชุดกับ `#hud-header` (`v4.7.0`) ด้วยพื้นหลังเมทัลลิก ขอบบนเรือง cyan และช่อง recessed `.weapon-dock`
- **Weapon Telemetry & Gauges (`src/style.css`)**: ขยาย `.exp-row` / `.exp-track` (`8px`) เต็มความกว้าง, เพิ่มแสง glow ให้ `.orb` ที่ทำงาน และใช้ `tabular-nums` บน `.tier-chip`
- **Arcade Trigger Buttons (`src/style.css`)**: ปรับ `.dash-btn` (cyan glow เมื่อ `.is-ready`) และ `.bomb-btn` (gold bevel + glow) พร้อม tactile press sink, `:focus-visible` ring และ responsive `<= 360px`
- **Playfield Frame & Banner (`src/style.css`)**: เพิ่ม inner rail accent บน `.canvas-slot` และพื้นหลัง pill เข้มให้ `#banner-sub` อ่านชัดเหนือพื้นหลังฉาก

## [4.7.0] - 2026-12-24
### Changed (Head Panel / Top HUD Upgrade)
- **Top HUD (`src/style.css`)**: ยกเครื่อง `#hud-header` สไตล์ Arcade Cockpit แบ่ง 3 โซนสมมาตรชัดเจน:
  - **Pilot Dock:** กรอบรูปนักบินขอบ cyan `42×42` พร้อมแถบ HP ขยายเต็มช่อง (`100% × 9px`) ไร้พื้นที่ว่างเกินจำเป็น
  - **Telemetry Bay:** กล่องกลาง recessed, คะแนน `tabular-nums` + gold glow, ป้ายเวฟ `W# H#` แบบ pill, เกจ `CMB`/`OD` ใหญ่ขึ้น (`8px`) พร้อม glow เมื่อทำงาน
  - **Action Controls:** ปุ่ม Mute/Pause ไล่เฉดเมทัลลิก `44×44` พร้อม `:focus-visible` ring และรองรับจอแคบ `<= 360px`

## [4.6.1] - 2026-12-24
### Balanced (Endless & Heat 5 Balance Hotfix)
- **Speed Cap (`src/data/waves.ts`)**: ย้าย cap `speedScale` ไปหลังคูณ `heatCfg.speedMult` (สูงสุด `2.55x`) แก้ปัญหาความเร็วพุ่งถึง `3.24x` บน Heat 5
- **Bonus Spawn Caps (`src/data/waves.ts`)**: จำกัดฝูงสุ่มไม่ให้เกิด `miniboss` เกิน `1` ตัว/เวฟ และ `carrier` เกิน `2` ตัว/เวฟ
- **Smooth Endless HP Curve (`src/data/waves.ts`)**: ลดตัวคูณกำลังสองจาก `0.08` เหลือ `0.04` (W6: `1.69x`, W11: `2.46x`, W51: `11.50x`)
- **Boss Tier Scaling (`src/entities/Boss.ts`)**: เปลี่ยน `tierScale` เป็นแบบ exponential `Math.pow(2.15, tier - 1)` เพื่อให้บอส `W55 KRAKEN MK-3` เลือดสูงกว่า `W50 CHRONO WEAVER MK-2` อย่างต่อเนื่อง

## [4.6.0] - 2026-12-24
### Added / Changed (Endless Escalation & Randomized Swarms)
- **Endless Loop Scaling (`src/data/waves.ts`)**: เปลี่ยนสูตร `hpScale` เป็นแบบทวีความโหด `(1 + loopTier * 0.65 + loopTier * loopTier * 0.08) * heat.hpMult` (W6: `1.73x`, W11: `2.62x`, W51: `15.50x`), ปรับ `speedScale` โตไวขึ้น (cap `2.35`), และเร่งจังหวะ spawn + เพิ่มจำนวนศัตรูต่อฝูงตาม `loopTier`
- **Randomized Bonus Squads (`src/data/waves.ts`, `src/systems/WaveDirector.ts`, `src/engine/GameEngine.ts`)**: สุ่มฝูงศัตรูเสริมจากทั้ง 8 ชนิด (`spider`, `chaser`, `cruiser`, `meteor`, `turret`, `shielder`, `carrier`, `miniboss`) เพิ่ม `1–6` ฝูงต่อเวฟตามลูป พร้อมสลับหมุน blueprint ไม่ซ้ำบน W11+ (Daily Run ใช้ `dailyRng` คงความยุติธรรม)
- **Tests (`tests/endless.test.ts`, `tests/core.test.ts`)**: เพิ่ม 3 เคสทดสอบการไต่ระดับวนลูป, จำนวนศัตรูที่โตขึ้น และความหลากหลายของ RNG (รวม 12 ไฟล์ / 83 เคส)

## [4.5.2] - 2026-12-23
### Changed (Main Menu UX Reorder)
- **Main Menu (`index.html`, `src/style.css`)**: จัดเรียงลำดับบนลงล่างตามการใช้งานจริง: `Logo & Records` -> `Active Ship & Hangar Dock` -> `Ascension Heat` -> `Black Market` -> `PLAY ARCADE` + `BOSS RUSH / DAILY RUN` (โซนล่างใกล้นิ้วโป้ง) -> `Hints`
- ปรับกรอบ/สีปุ่ม `BLACK MARKET` ให้เข้าชุดกับ `heat-bar` และ `menu-loadout-dock` และเพิ่มความคมชัดข้อความคำแนะนำด้านล่าง

## [4.5.1] - 2026-12-23
### Fixed (Final Polish — OTA Checkpoint Parity)
- **RunCheckpoint (`src/storage/RunCheckpoint.ts`, `src/engine/GameEngine.ts`)**: บันทึกและกู้คืน `activeContracts` (Black Market) และคำนวณ `glass_cannon` (`getCursedDmgMult`) ซ้ำตอน resume หลัง Force Update กลางรัน
- **Tests (`tests/core.test.ts`)**: ซิงก์ `armedContracts: []` ในเทสต์ `SaveManager` ทั้ง 3 จุด และเพิ่ม `glass_cannon: 1, overvolt_core: 1` ใน `allMaxed` ให้ครบ `80/80`

## [4.5.0] - 2026-12-23
### Added (Wave C — Endgame Scrap Sink & Cursed Modules)
- **Pre-Run Black Market** (`src/data/blackMarket.ts`): สัญญาเสริม 4 แบบก่อนเริ่มรัน (`extra_reroll` 60 SCR, `start_shield` 90 SCR, `start_module` 120 SCR, `double_scrap` 150 SCR) แบบ toggle ได้บนเมนูหลัก หัก Scrap เมื่อเริ่มรันจริง
- **Cursed / High-Risk Modules** (`src/data/modules.ts`): เพิ่มโมดูลต้องคำสาป 2 ชิ้น — `GLASS CANNON` (+45% DMG / -1 Max HP) และ `OVERVOLT CORE` (+35% RoF / -25% Scrap) พร้อมกรอบคำเตือนสีแดงและป้าย `CURSED` ใน Draft
- **Unit Tests** (`tests/waveC.test.ts`): เพิ่ม 3 เคสทดสอบ Black Market, `SaveManager.armedContracts` และตัวคูณ Cursed Modules

### Fixed
- ปรับ `tierScale` ของบอส MK-2+ ใน `src/entities/Boss.ts` จาก `0.45` เป็น `0.9` เพื่อให้ `W30 ABYSSAL KRAKEN MK-2` มี HP สูงกว่า `W25 CHRONO WEAVER`
- อัปเดต assertion ใน `tests/core.test.ts` (บอส 5 ตัว, `shipMastery.spectre`, Boss Rush stage 6) และ `tests/combat.test.ts` (`MODULE_CONFIGS.length === 10`)

## [4.4.0] - 2026-12-23
### Added
- **Wave B — 5th Boss `CHRONO WEAVER` (`src/data/bosses.ts`, `src/entities/Boss.ts`)**: Clockwork celestial boss at Wave 25 (and Boss Rush Stage 5) featuring `720` base HP, 6 orbiting pixel hourglass nodes, chrono-ring bursts, and dual phase-2 beams (`[x - 34, x + 34]`).
- **Wave B — 5th Playable Starfighter `SPECTRE` (`src/data/ships.ts`, `src/systems/ShipSprites.ts`, `src/ui/PortraitCanvas.ts`, `src/entities/Player.ts`, `src/data/daily.ts`)**: Emerald cyber-assassin (`750 SCR`) with custom 16-bit sprite & Ace Skin (`EMERALD ECHO`), rapid twin lance + homing chrono needles, and fastest Phase Dash cooldown (`3.3s`).
- **Mid-Wave Supply Convoy Event (`src/data/waves.ts`)**: Injects flanking `chest` escort spawns during the Wave 3 cycle (W3, W8, W13...) for extra mid-stage loot and tempo.
- **Heat 3+ Behavioral Modifiers (`src/data/ascension.ts`, `src/engine/GameEngine.ts`, `src/entities/Boss.ts`)**: Heat 3+ causes heavy enemies to fire an aimed revenge bolt on death (`hasRevengeShotModifier`), and Heat 4+ triggers Boss Phase 2 earlier at `60%` HP (`getBossPhaseTwoThreshold`).
- **Tests (`tests/waveB.test.ts`, `tests/core.test.ts`)**: Added 4 unit tests (77 tests across 10 suites).

## [4.3.0] - 2026-12-23
### Added
- **Wave A — Phase Dash Active Skill (`src/entities/Player.ts`, `src/engine/GameEngine.ts`, `index.html`, `src/main.ts`, `src/style.css`)**:
  - Added **Phase Dash** (`#btn-dash` next to EMP, or `Shift` / `X`) granting `0.28s` phase-dash aura + `0.34s` invulnerability frames on a `4.5s` cooldown (`3.6s` on Phantom, `-20%` during Overdrive).
  - Dashing near enemy bullets (`<= 34px`) triggers a **PHASE +OD!** burst (`+12` Overdrive) with cyan ring VFX and `AudioSynth.dash()` SFX.
- **Bullet Readability & Precision Hitbox (`src/engine/GameRenderer.ts`, `src/storage/SaveManager.ts`)**:
  - Moved `enemyBullets` above `particles` so incoming lethal bullets are always rendered on the topmost combat layer.
  - Added persistent `DIM SHOTS` (`dimPlayerBullets`, dims player bullets to 45% alpha) and `HITBOX` (`showHitbox`, pulsing core hitbox ring) toggles in Pause Settings and Save Backup codes.
- **Adaptive Boss Climax Audio (`src/systems/AudioSynth.ts`)**: Added `boss3` (`192 BPM`) climax BGM when boss HP drops to `<= 25%` plus `dash()` chiptune SFX.
- **Tests (`tests/waveA.test.ts`)**: Added 3 unit tests (73 tests across 9 suites).

## [4.2.2] - 2026-12-23
### Added
- **Thai Bilingual Descriptions (คำอธิบายภาษาไทย)**:
  - Added concise Thai explanations alongside English stat tags across `src/data/upgrades.ts` (5 upgrades), `src/data/ships.ts` (4 ships), `src/data/gear.ts` (6 gears), `src/data/modules.ts` (8 modules), `src/data/medals.ts` (14 medals), and `src/data/ascension.ts` (Heat 0–5).
  - Localized Main Menu hints, Hero CTA subtitle, Heat unlock guidance, Boss Draft prompt, and Force Update modal instructions (`index.html`, `src/main.ts`).
  - Added `'Noto Sans Thai', 'Sarabun', system-ui, sans-serif` fallback and `line-height: 1.65` in `src/style.css` so Thai vowels and tone marks render cleanly without clipping while keeping 16-bit pixel typography for English and numbers.

## [4.2.1] - 2026-12-23
### Changed
- **Mobile Proportions & Safe-Area Polish (`src/style.css`)**:
  - Added `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` framing to `.overlay` so modals never collide with Android notches or gesture bars.
  - Restored pinned header, 4 tabs, and `BACK` button inside `.hangar-panel` (`overflow: hidden`) so only `.hangar-list` scrolls.
  - Rebalanced `.hud-top` grid (`minmax(74px, 82px) minmax(0, 1fr) minmax(74px, 82px)`) and added `white-space: nowrap` to `.mini-stats` / `.wave-tag` so `W# H#` never wraps on 360px screens.
  - Unified 8px vertical rhythm across Main Menu sections, restyled `.heat-bar` with 16-bit pixel bevel tokens, and enlarged `.heat-step-btn` to `44px × 44px` mobile touch targets.
  - Refined Force Update modal proportions (`.update-panel`, `.update-badge`, scrollable `.update-notes`, and `44px` `.update-later-btn`) plus `@media (max-height: 700px)` compact rules.

## [4.2.0] - 2026-12-23
### Added
- **Force Update System (`src/systems/UpdateChecker.ts`, `public/version.json`, `src/main.ts`)**:
  - Extended `public/version.json` with `minVersion`, `forceUpdate`, `notes`, and optional `downloadUrl` (for native APK / store redirect when needed).
  - Added `isBelowVersion()` and `checkForRemoteUpdateDetailed()` enforcing a mandatory hard-lock whenever `current < minVersion` or `forceUpdate !== false`, while supporting optional dismissible updates (`LATER`) when `forceUpdate: false` and `current >= minVersion`.
  - Upgraded `applyHardUpdate()` to promote waiting Service Workers (`SKIP_WAITING` + `controllerchange` race), purge all Cache Storage entries, and hard-reload with cache-busting params while preserving mid-run `RunCheckpoint` state.
  - Added periodic polling (every 3 minutes while visible), `online` reconnect trigger, in-flight request deduplication, and `popstate` back-button lock during mandatory updates.
- **Force Update Modal UI (`index.html`, `src/style.css`)**: Added crimson mandatory border/badge (`REQUIRED` / `OPTIONAL`), release notes box (`#update-notes`), and conditional `LATER` button (`44px` touch target).
- **Tests (`tests/update.test.ts`)**: Added 4 unit tests covering SemVer comparison, `minVersion` mandatory override, optional update flow, and offline/up-to-date handling (70 tests across 8 suites).

## [4.1.0] - 2026-12-23
### Added
- **Ascension Difficulty (Heat 0–5)**: Added `src/data/ascension.ts` with 6 escalating difficulty tiers (`STANDARD`, `IGNITION`, `OVERHEAT`, `INFERNO`, `CATACLYSM`, `NIGHTMARE`) scaling enemy/boss HP (`1.0x–2.45x`), speed (`1.0x–1.38x`), Scrap (`1.0x–2.6x`), and Score (`1.0x–2.5x`).
- **Progressive Unlock & Persistence**: Clearing Wave 5 unlocks Heat 1; defeating an Arcade boss at Heat N unlocks Heat N+1. Added `selectedHeat` and `bestHeatCleared` to `SaveManager` (including Backup/Restore save codes) and `heatLevel` to `RunCheckpoint` for OTA resume continuity.
- **Menu Heat Selector & HUD Badge**: Added interactive `< HEAT N >` selector bar on the main menu (`index.html`, `src/main.ts`, `src/style.css`) and `W# H#` indicator on the top HUD during active Heat runs.
- **Ascension Pilot Medals**: Expanded Medals Rack from 12 to 14 medals (`HEAT BREAKER` +180 SCR for Heat 1, `APEX ASCENDANT` +600 SCR for Heat 5).
- **Tests**: Added `tests/ascension.test.ts` (2 unit tests) and updated `tests/medals.test.ts` and `tests/core.test.ts` (66 tests across 7 suites).

## [4.0.0] - 2026-12-23
### Added (v4.0.0 Phase 1 — Module Draft 2.0)
- Expanded roguelite Module Draft from 5 to **8 Modules** (`src/data/modules.ts`, `src/entities/Player.ts`, `src/engine/GameEngine.ts`):
  - **SEEKER POD (`missiles`)**: Auto-fires twin homing micro-missiles alongside primary fire.
  - **OVERCLOCK CORE (`rapid_core`)**: Boosts primary fire rate (`-14%`/`-26%` cooldown) and extends Overdrive duration (`+20%`/`+40%`).
  - **NOVA SHATTER (`blast_nova`)**: Enemies detonate on death into AOE shockwaves (`38px`/`54px`, 1-hop recursion cap).
- Expanded Synergies from 3 to **6 EX Synergies**:
  - **SALVO STORM EX** (`missiles` + `drones`): 4-missile homing salvo on faster cooldown.
  - **HYPER RAIL EX** (`rapid_core` + `pierce`): +1 extra pierce and +20% primary damage.
  - **SUPERNOVA EX** (`blast_nova` + `emp_charge`): `72px` death shatter that also cancels enemy bullets within `32px`.
- Added **Reroll (`2/run`)** and **Skip for Scrap** (`+14..45` base Scrap scaled by Wave) to `#overlay-draft` with 44px mobile touch targets (`index.html`, `src/style.css`, `src/main.ts`, `src/engine/GameEngine.ts`), plus OTA checkpoint persistence (`draftRerollsLeft`).
- Added synergy-weighted draft rolls and real-time **`* UNLOCKS <SYNERGY>!`** / **`SYNERGY: <NAME>`** preview badges on Draft cards (`src/ui/HudView.ts`).
- Added 3 unit tests in `tests/combat.test.ts` (total 64 unit tests across 6 files).

## [3.9.3] - 2026-12-23
### Fixed & Optimized (Batch 2 SW Hygiene, State Sync & Mobile Perf)
- Guarded navigation caching in `public/sw.js` with `if (res.ok)` and normalized cache key to `'/index.html'` so OTA query URLs never pollute SW cache or store error responses.
- Stripped one-time `?_ota` / `?v` query parameters via `history.replaceState` after OTA reload in `src/main.ts`.
- Synced `input.setTouchSensitivity()` after `applySaveBackupCode()` in `src/engine/GameEngine.ts` and exposed `activeShip` on `HudSnapshot` so the in-game HUD pilot portrait matches `dailyFeaturedShip` during Daily Challenge runs.
- Optimized `src/ui/HangarView.ts` to rebuild only the active tab instead of all 4 tabs and ship canvases on every interaction.
- Cached `canvas.getBoundingClientRect()` in `src/engine/InputManager.ts` (refreshed on `pointerdown` and invalidated on `resize`/`orientationchange`) to eliminate synchronous layout thrashing during touch drags.

## [3.9.2] - 2026-12-23
### Fixed (Batch 1 Stability & Gameplay Bug Fixes)
- Fixed potential re-entrant array-mutation `TypeError` in `src/engine/GameEngine.ts` when `NOVA` Overdrive triggers mid-loop during `triggerBomb()`, `AUTO EMP`, or `activateOverdrive()` via `damageEnemiesSafely()` and `activatingOverdrive` guard.
- Fixed Daily Challenge `dailyBestScore` never being saved during runs by adding `recordDailyBestScore()` in `src/data/daily.ts` and calling it from `GameEngine.addScore()`.
- Fixed BGM continuing to play on `GAMEOVER` and `DRAFT` screens by invoking `syncBgm()` on state transitions in `src/engine/GameEngine.ts`.
- Fixed OTA checkpoint resume in `DRAFT` mode re-loading the completed wave (re-triggering boss alerts and free `AUTO-SHIELD`) by adding `WaveDirector.setCompletedWave()` in `src/systems/WaveDirector.ts`.
- Fixed underlying modals (`MENU` / `PAUSED` / `DRAFT` / `HANGAR`) re-appearing behind `#overlay-update` on HUD ticks or `Escape` key by enforcing `updateGateLocked` in `src/main.ts`.
- Added 2 regression unit tests in `tests/daily.test.ts` and `tests/checkpoint.test.ts` (total 61 unit tests across 6 files).

## [3.9.1] - 2026-12-23
### Fixed (Critical Boot Freeze on INIT SYSTEMS...)
- Fixed Temporal Dead Zone (`ReferenceError: Cannot access 'activeGameEngine' before initialization`) in `src/main.ts` caused by calling `bootstrap()` before declaring `let activeGameEngine`.
- Wrapped `engine.tryRestoreOtaCheckpoint()` in a defensive `try/catch` so boot can never stall on malformed checkpoints.

## [3.9.0] - 2026-12-23
### Added (Seamless OTA Mid-Run Resume)
- Added `src/storage/RunCheckpoint.ts` (`saveRunCheckpoint`, `consumeRunCheckpoint`, `clearRunCheckpoint`) with 2-hour expiry and one-shot consumption so tapping `UPDATE NOW` mid-run preserves the active run.
- Added `hasActiveRun()`, `saveOtaCheckpoint()`, and `tryRestoreOtaCheckpoint()` in `src/engine/GameEngine.ts`, restoring wave, score, kills, combo, overdrive, modules, missions, ship, HP, shield, EMPs, weapon tier, evolution form, and `DRAFT`/`PAUSED` state with 1.8s spawn invulnerability.
- Wired `src/main.ts` to auto-pause active runs when the Update Gate appears, display a reassurance message, snapshot the run before reload, and resume seamlessly upon boot.
- Added `tests/checkpoint.test.ts` (2 unit tests; total 59 unit tests across 6 files).

## [3.8.0] - 2026-12-23
### Changed (16-Bit Boss Visual & HUD Overhaul)
- Upgraded all 4 boss presentations in `src/entities/Boss.ts`: Phase 2 Overload pulsing crimson-gold energy aura + orbiting sparks, hull breakdown sparks below 50%/25% HP, Solar Phoenix corona + twin ember plumes, Void Hydra dorsal neck spines + pulsing venom sacs, Eldritch Overlord dual counter-rotating rune rings, and Abyssal Kraken 5-segment bioluminescent tentacles.
- Overhauled Boss HP Bar into a 16-bit Arcade Boss Gauge featuring a `7×7` boss crest emblem, delayed damage trail (`hpTrailRatio`), 3-tone shaded fill, 50% Phase 2 threshold notch, flashing `[P2]` tag, and beveled sub-part mini HP bars.

## [3.7.3] - 2026-12-23
### Fixed (Update Gate Overlap & False-Positive NEW VER Loop)
- Hidden all underlying `.overlay.show` modals when `#overlay-update` opens and set `.overlay.update-overlay` to a solid opaque backdrop (`var(--void)`) so panels never visually stack or bleed through (`src/main.ts`, `src/style.css`).
- Verified waiting/newly installed Service Workers against `/version.json` before showing `#overlay-update`; if `APP_VERSION` is already current, silently promotes the SW via `SKIP_WAITING` instead of showing a false `vX.Y.Z -> NEW VER` popup.

## [3.7.2] - 2026-12-23
### Fixed (Mobile Overlay & Hangar Width Expansion)
- Fixed `.panel` (296px) overriding `.hangar-panel` due to CSS source order and double horizontal padding inside `.overlay`.
- Reduced `.overlay` horizontal padding to `8px` and expanded `.overlay .panel` / `.draft-panel` / `.go-panel` to `min(396px, 100%)` and `.overlay .panel.hangar-panel` to `min(414px, 100%)` for wide, comfortable mobile readability.

## [3.7.1] - 2026-12-23
### Fixed (Hangar Shop Mobile UI Polish)
- Fixed Medal tab buttons using `px-btn` (44×44 square HUD icon class) which caused `LOCKED` text overflow and system sans-serif fallback; switched to `upg-buy medal-btn` with crisp pixel font, gold `CLAIM` CTA styling, and emerald `CLAIMED` badge (`src/ui/HangarView.ts`, `src/style.css`).
- Increased Hangar Ship preview canvas from `28×28` to `32×32` so wider `30×26` `Titan` and `Nova` sprites never clip at wingtips.
- Differentiated Gear `EQUIPPED` state with emerald highlight (`#4ade80` / `#0f291e`) distinct from gold Scrap purchase buttons, and compacted maxed `ACE SKIN` badge height (`28px`).

## [3.7.0] - 2026-12-23
### Changed (16-Bit Starfighter Visual Overhaul)
- Upgraded all 4 player starfighter pixel matrices in `src/systems/ShipSprites.ts` (`Vanguard` & `Phantom` 28×26, `Titan` & `Nova` 30×26) with deeper 4-tone hull shading, panel seams, and sharper silhouettes across both Standard and Lv5 Ace Skins.
- Tailored `buildEvolvedRows()` MK-II STRIKER wingtip pod heights and MK-III APEX blade profiles per ship (`shipId` optional for full test backward compatibility).
- Upgraded Wingman Drone sprite (`DRONE_ROWS`) to a sharper 10×9 mini-fighter silhouette.
- Upgraded `src/entities/Player.ts` with tapered 3-layer plasma thruster plumes, alternating port/starboard wingtip navigation strobes, and a crisp 3×3 diamond core hitbox indicator.

## [3.6.0] - 2026-12-23
### Added / Changed (Phase D4 — Mobile Ergonomics & WCAG 2.1 AA Pass)
- Added descriptive `aria-label` attributes on compact/icon controls (`#btn-bomb`, `#btn-hangar-menu`, `#btn-export-save`, `#btn-import-save`, and all 4 Hangar tabs).
- Added `touch-action: manipulation` on all buttons/tabs, safe-area inset padding (`env(safe-area-inset-top/bottom)`) for `.hud-top-bar` and `.hud-footer`, and safe modal scrolling (`max-height: 100dvh` minus insets).
- Added unmistakable `:disabled` state styling (`opacity: 0.55`, `grayscale(0.4)`, `cursor: not-allowed`) for locked Update Gate and unavailable shop buttons.
- Enforced `min-height: 44px` on Hangar item action buttons (`.upg-btn`, `.buy-btn`, `.ship-btn`, `.medal-btn`).

## [3.5.1] - 2026-12-23
### Added
- `scripts/check-version.mjs` automated guard verifying exact version parity across `package.json`, `public/version.json`, `public/sw.js`, `src/systems/UpdateChecker.ts`, and `index.html`.
- `CHANGELOG.md` release log following Keep a Changelog format.
- `npm run check:version` script in `package.json`.

## [3.5.0] - 2026-12-23
### Changed (Phase D3 — HUD, Draft & Hangar Polish)
- Fixed `.hangar-tabs` grid from `repeat(3, 1fr)` to `repeat(4, minmax(0, 1fr))` (`index.html`, `src/style.css`).
- Added `10×10` 16-bit pixel SVG icons for `UPG`, `SHIPS`, `GEAR`, and `MEDAL` tabs with gold active state.
- Raised `.draft-card` min-height to `62px` with tactile `:active` press feedback and improved `.draft-desc` contrast (`--slate-hi`).
- Raised `.backup-btn` touch targets (`EXPORT SAVE` / `IMPORT SAVE`) to `min-height: 44px` and tightened `.go-panel` vertical spacing.

## [3.4.0] - 2026-12-23
### Changed (Phase D2 — Main Menu & Mode Hub Redesign)
- Promoted `PLAY ARCADE` (`#btn-start`) to a single primary Hero CTA (`.hero-cta`, `min-height: 52px`) with subtitle.
- Grouped `BOSS RUSH` and `DAILY RUN` into a 2-column `.mode-hub-grid` (`min-height: 52px`) with badges beneath titles.
- Integrated active ship loadout, Scrap readout, and `HANGAR` button (`#btn-hangar-menu`, `min-height: 44px`) into `.menu-loadout-dock`.
- Converted 3-line control hint into compact single-row `.hint-strip`.

## [3.3.0] - 2026-12-23
### Changed (Phase D1 — 16-Bit Design System & Token Consolidation)
- Consolidated semantic color tokens in `:root` (hardcoded hex outside `:root`: `179 -> 19`, `var()` usages: `177 -> 378`).
- Added 6-step typography scale (`--fs-micro: 7px` through `--fs-xl: 16px`), eliminating all raw `px` `font-size` values outside `:root`.
- Raised `6px`/`6.5px` micro text to `7px` and overlay descriptions to `8px` for mobile legibility.
- Added `:focus-visible` outline (`--focus-ring`) and `@media (prefers-reduced-motion: reduce)`.

## [3.2.2] - 2026-12-23
### Fixed
- Replaced invalid `'scout'` literal with `'spider'` (`EnemyKind`) in `tests/loot.test.ts`.

## [3.2.1] - 2026-12-23
### Fixed
- Updated `findNearestTarget` test query point in `tests/loot.test.ts` to `(103, 101)` so boss is strictly closer than `enemies[0]`.

## [3.2.0] - 2026-12-23
### Refactored
- Extracted `src/systems/DropTableSystem.ts` (`isHeavyEnemy`, `resolveEnemyDrops`, `computeBossDeathBonus`, `getBossSlainLabel`).
- Extracted `src/systems/LootAndArcSystem.ts` (`spawnScrapItems`, `spawnPowerUpItem`, `spawnVolatileBurst`, `clearBulletsInRadius`, `findChainArcTargetIndex`, `findNearestTarget`).
- Reduced `src/engine/GameEngine.ts` from `1,514` to `1,441` lines.
### Added
- `tests/loot.test.ts` (3 unit tests; total 57 tests across 5 files).

## [3.1.2] - 2026-12-23
### Fixed
- Removed unused `nextDailyCheck` variable in `GameEngine.addScore` (`TS6133`).

## [3.1.1] - 2026-12-23
### Fixed
- Removed duplicate `dailyDateKey`/`dailyBestScore` keys in `SaveManager.save()`.
- Added missing `dailyDateKey`/`dailyBestScore` fields to `exportSaveCode()` in `src/storage/SaveManager.ts`.

## [3.1.0] - 2026-12-23
### Added
- Daily Challenge / Seeded Run (`src/data/daily.ts`, FNV-1a + Mulberry32 PRNG keyed by `YYYY-MM-DD`, Featured Ship free for the day, `+25%` Scrap bonus, `DL` tag).
- `tests/daily.test.ts`.
