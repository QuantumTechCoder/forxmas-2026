---
title: "Show DEV: Forxé Cozy Cabin (Part 4) — Subtle Sittable Chair Glow & Polish"
published: false
description: "Part 4 of our zero-asset interactive Christmas web app: adding a subtle warm glow to the wooden desk chair so visitors immediately discover the Chair POV computer mode."
tags: showdev, react, svg, css
series: Forxé Cozy Cabin
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/covers/part4-cover.jpg"
---

# Show DEV: **Forxé Cozy Cabin** (PART 4) — Subtle Sittable Chair Glow 🎄🪑

> 🌐 **Try the Live Cabin:** **[https://forxmas-2026.pages.dev/](https://forxmas-2026.pages.dev/)**
>
> ⭐ **GitHub Repo:** **[QuantumTechCoder/forxmas-2026](https://github.com/QuantumTechCoder/forxmas-2026)** — *If you enjoy this Christmas project, please **drop a ⭐ Star on the repo**!*
>
> 📸 **Show Your Vibe:** Configure your own cozy cabin (blind open/closed, Gentle Flurries vs. Heavy Blizzard vs. Clear Starry Night, fireplace on/off, Cozy Transistor Mixer levels, sitting at the CRT desk, and today's Advent Calendar unlock) and **drop a screenshot in the comments!**

Welcome back to **Part 4** of building **Forxé Cozy Cabin** — a 100% self-contained, zero-asset interactive Christmas web app built with **React, TypeScript, Vite, inline SVG, HTML5 Canvas, and the Web Audio API**!
*(Missed Part 1? Check out [Part 1 here](https://dev.to/necoz/show-dev-building-forxe-cozy-cabin-a-zero-asset-interactive-holiday-web-app-part-1-46ck).)*

---

## ✨ What's New in Part 4

### 1. Subtle Sittable Glow on the Wooden Desk Chair (`CozyCabinScene.tsx`, `App.css`) 🪑✨
Many visitors mentioned they didn't realize you can **right-click the wooden chair** to sit down at the desk and browse `dev.to` up close on the CRT monitor!
- **Faint Breathing Amber Aura**: Added a gentle `.chair-sittable-glow` (`drop-shadow` breathing softly between `rgba(255, 200, 112, 0.22)` and `0.42`) around the wooden chair while standing, plus a brighter warm highlight on hover alongside the `"Desk Chair [Sit]"` callout.
- **Right-Click to Sit, `Esc` or `Stand Up` to Return**: Right-click (or click `Sit`) anytime to zoom smoothly into the 16:9 `XMasOS` CRT monitor.

![Forxé Cozy Cabin with Subtle Sittable Chair Glow](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part4-chair-glow.png)

---

### 2. Subtle CRT Power Button Glow & Floating Radio Musical Notes (`CozyCabinScene.tsx`, `App.css`) 🖥️🎶
- **CRT Power Button Cue**: Added a gentle `.crt-power-glow` pulse around the small round power button at the bottom-right of the CRT monitor when powered off so visitors immediately spot how to boot `XMasOS`.
- **Floating Musical Notes Above the Transistor Radio**: Whenever the Lo-Fi Music Box channel is actively playing (and not muted), three tiny inline SVG musical notes gently float upward above the walnut-and-brass transistor radio just like the rising steam from the cocoa mug!

---

### 3. Security & Time-Gate Hardening (Community Feedback!) 🔒🌍
Thanks to thoughtful community feedback on Part 3, Part 4 also ships several under-the-hood security and UX improvements:
- **Local-Morning Advent Unlocks (`calendarGate.ts`, `calendar-day.ts`)**: `/api/calendar-day` now accepts a bounded `tzOffset` (`-840` to `+720` minutes) and computes the visitor's local date from Cloudflare's server-verified UTC clock (`CDN-Cache-Control: no-store`), so doors unlock at **your local morning** without trusting your system clock.
- **Sandboxed CRT `<iframe>` (`CrtDevtoScreen.tsx`)**: The `dev.to` CRT `<iframe>` now uses `sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"` (without `allow-same-origin`), isolating third-party scripts into an opaque origin so they can never read the cabin's `localStorage` or cookies.
- **Credential-Path Blocking (`devtoProxy.ts`)**: `/api/devto` blocks login, sign-up, and account settings paths (`/enter`, `/users/sign_in`, `/settings`, `/oauth`, etc.) with `403` inside the CRT proxy, and `PocketChimeSynth` ignores `A–K` shortcuts when typing in inputs or holding modifier keys.

---

### 4. Full-Page `/gift` Cozy Christmas Card & Snowglobe Studio (`GiftCardPage.tsx`) 🎄❄️
Click the **Gift Card** pill in the top-left cabin HUD to open the dedicated **`/gift`** full-page Christmas Card Studio:
- **Interactive Brass-and-Walnut Glass Snowglobe**: Features a **Shake Snowglobe** button (with Web Audio ornament chime), 4 SVG centerpieces (*Pine Tree*, *Reindeer*, *Cocoa Mug*, *Snowflake*), 3 globe skies (*Starry Night*, *Northern Aurora*, *Fireside Glow*), and 3 snowfall modes (*Gentle Flurries*, *Snowstorm*, *Golden Stardust*).
- **Ultra-Flexible Card Customization**: Customize **To**, **From**, **Card Headline** (with presets), **Christmas Message** (`220`-char counter), 4 card palettes (*Spruce & Amber*, *Velvet Crimson*, *Starry Midnight*, *Warm Parchment*), 3 typography styles, and 3 date seals stamped with the server-verified `/api/calendar-day` date.
- **Shareable `/gift?...` URL & Receiver Page**: **Copy Link** encodes every customization into a `/gift` link; opening it launches a full-page **Received Christmas Card** presentation with **Create Your Own Card** and **Back to Cabin** buttons.

![Full-Page /gift Cozy Christmas Card Studio](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part4-gift-studio.png)

---

## 🔮 Coming in Future Parts (Placeholder Zones)
One last mystery spot in the cabin is still waiting:
- Open rug space on the right for a **mystery thing..?!**

---

## 🛠️ Run It Yourself

```bash
git clone https://github.com/QuantumTechCoder/forxmas-2026.git
cd forxmas-2026
npm install
npm run dev
```

If you enjoyed **Part 4**, please **drop a ⭐ Star on the [GitHub repo](https://github.com/QuantumTechCoder/forxmas-2026)** and **drop a screenshot of your configured vibe in the comments**!

Stay tuned for more updates! 🎄☕

#showdev
