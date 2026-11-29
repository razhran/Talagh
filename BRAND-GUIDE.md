# Talagh | طلاقة — Brand Identity v13

**Concept:** Fluency as motion: two flowing ribbons forming an abstract expression/voice mark. Deep violet and mint give a distinctive mobile-app presence.

## Palette
- Indigo `#0B0A1F` — immersive background
- Violet `#6A35F6` — primary accent
- Lilac `#B69CFF` — highlights
- Mint `#4FE3C0` — expression / success emphasis
- Mist `#EDEBFF` — light typography

## Assets
- `assets/brand/icon-1024.png`, `icon-512.png`, `icon-192.png`, `icon-180.png` — exported application icons
- `assets/brand/symbol.png`, `symbol-512.png` — transparent standalone mark
- `assets/brand/wordmark-light.png` — raster primary lockup for light backgrounds
- `assets/brand/pattern-waves.png` — brand artwork, not a verified mathematically seamless tile
- `assets/brand/splash-art.png` — static splash artwork for social / reference
- `assets/brand/brand-board.png` — visual identity reference
- `assets/brand.css` — splash motion and brand accents; can be removed to revert styling

## Splash animation
Built from HTML + CSS layers and transparent symbol, not a video. Automatically honors `prefers-reduced-motion` and user's motion preference. Shown once per browser session (existing Talagh behavior), skipped if disabled in Settings. The button can dismiss it immediately.

## Accessibility and QA
Icon assets are raster exports. For perfect production vector geometries, manually trace the approved symbol in a vector editor; the fallback `assets/icon.svg` is an approximation. Android maskable icons may crop some icon decorative details. Verify on an actual iPhone installed PWA.

**No modifications to `js/db.js`, `js/engine.js`, `data/words.json`, or progress storage.**
