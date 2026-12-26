---
title: "Show DEV: Forxé Cozy Cabin (Part 7) — Schrödinger's Secret Santa Quantum Gift Box"
published: false
description: "Part 7 of our zero-asset interactive Christmas web app: adding Schrödinger's Secret Santa — an interactive wrapped SVG gift box with drag-to-unwrap ribbon, 4 quantum surprises, and a Re-Wrap Box loop."
tags: showdev, react, svg, webdev
series: Forxé Cozy Cabin
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/covers/part7-cover.jpg"
---

# Show DEV: **Forxé Cozy Cabin** (PART 7) — Schrödinger's Secret Santa Quantum Gift Box 🎄🎁

> 🌐 **Try the Live Cabin:** **[https://forxmas-2026.pages.dev/](https://forxmas-2026.pages.dev/)**
>
> ⭐ **GitHub Repo:** **[QuantumTechCoder/forxmas-2026](https://github.com/QuantumTechCoder/forxmas-2026)** — *If you enjoy this Christmas project, please **drop a ⭐ Star on the repo**!*
>
> 📸 **Show Your Vibe:** Configure your own cozy cabin (blind open/closed, Gentle Flurries vs. Heavy Blizzard vs. Clear Starry Night, fireplace on/off, Cozy Transistor Mixer levels, pet the kitten, or unwrap Schrödinger's Secret Santa) and **drop a screenshot in the comments!**

Welcome to **Part 7** (the grand Christmas Day finale!) of building **Forxé Cozy Cabin** — a 100% self-contained, zero-asset interactive Christmas web app built with **React, TypeScript, Vite, inline SVG, HTML5 Canvas, and the Web Audio API**!
*(Missed Part 6? Check out [Part 6 here](https://dev.to/necoz/show-dev-forxe-cozy-cabin-part-6-sleeping-cabin-kitten-secret-15-pet-easter-egg-4oop).)*

---

## ✨ What's New in Part 7

### 1. In-Room Quantum Gift Box & Drag/Hold Unwrapping (`CozyCabinScene.tsx`, `QuantumGiftModal.tsx`) 🎁ψ
Sitting on the warm firelit cat-fur rug right in front of the fireplace is **Schrödinger's Secret Santa** — a large evergreen-and-gold wrapped SVG gift box with a crimson ribbon bow and gently floating quantum sparkles (`ψ`, `✦`, `❄`):
- **Drag the Bow or Hold to Observe**: Clicking the gift box opens the focused **Schrödinger's Secret Santa** modal. Drag the SVG ribbon bow downward or hold **Hold to Observe & Unwrap** to collapse the wave function with a particle burst and a synthesized chime (`playGiftUnwrapBurst`).
- **Live Server-Verified Date**: Every date-stamped keepsake uses the live Cloudflare `/api/calendar-day` edge clock (`2026-12-25` today!), with zero preview or forced-outcome controls.

![Cabin View with Schrödinger's Secret Santa Quantum Gift Box](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part7-quantum-box.png)

---

### 2. Four Interactive Surprises + `Re-Wrap Box` ✨❄️
Each unwrapping collapses into one of **4 complete interactive Christmas surprises**:
1. **Catch-the-Snowflakes Mini-Game**: Move an SVG cocoa mug left/right (pointer or arrow keys) for 20 seconds to catch falling snowflakes (`+1`) and marshmallows (`+3`) with a live score counter.
2. **Collectible SVG Holiday Badge**: Generates a custom **"Quantum Cozy Coder 2026"** SVG commemorative badge with your chosen name and verified date, downloadable directly as `.svg` or `.png`!
3. **Cozy Lo-Fi Chord & Dev Fortune**: Plays a warm synthesized lo-fi chord progression (`playCozyChordProgression`) via Web Audio API alongside a practical programming/Christmas fortune card.
4. **Window Fireworks Display**: Launches a 15-second firework burst outside the cabin window (`WindowSnowCanvas.tsx`) alongside the falling snow!

Click **Re-Wrap Box** anytime to return the gift to its wrapped superposition and draw another surprise!

![Unwrapped Collectible Christmas Badge in Schrödinger's Secret Santa](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part7-gift-unwrapped.png)

---

## 🐾 Community Fix (Thanks @nyaomaru!)

Big thank you to **@nyaomaru** for spotting on Part 6 that the kitten's open emerald eyes shifted slightly upward when waking up!
- Re-aligned both open eyes directly over the closed eyelids (`rotate(-20)` matching the kitten's head tilt) and moved them inside the `.kitten-breathe` layer in `src/components/SleepingKitten.tsx` so they breathe in lockstep without drifting.

---

## 🛠️ Run It Yourself

```bash
git clone https://github.com/QuantumTechCoder/forxmas-2026.git
cd forxmas-2026
npm install
npm run dev
```

If you enjoyed **Part 7**, please **drop a ⭐ Star on the [GitHub repo](https://github.com/QuantumTechCoder/forxmas-2026)** and **drop a screenshot of your configured vibe in the comments**!

Merry Christmas! 🎄☕

#showdev
