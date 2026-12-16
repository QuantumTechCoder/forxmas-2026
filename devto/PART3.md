---
title: "Show DEV: Forxé Cozy Cabin (Part 3) — 10-Day Advent Wall Calendar, Transistor Radio Mixer & Edge Unlocks"
published: false
description: "Part 3 of our zero-asset interactive Christmas web app: revealing the wooden-and-linen 10-Day Advent Wall Calendar, a right-click vintage Transistor Radio sound mixer modal with master mute, and Cloudflare edge-verified daily unlocks."
tags: showdev, react, svg, cloudflare
series: Forxé Cozy Cabin
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/covers/part3-cover.jpg"
---

# Show DEV: **Forxé Cozy Cabin** (PART 3) — 10-Day Advent Wall Calendar & Transistor Radio Mixer 🎄📻

> 🌐 **Try the Live Cabin:** **[https://forxmas-2026.pages.dev/](https://forxmas-2026.pages.dev/)**
>
> ⭐ **GitHub Repo:** **[QuantumTechCoder/forxmas-2026](https://github.com/QuantumTechCoder/forxmas-2026)** — *If you enjoy this Christmas project, please **drop a ⭐ Star on the repo**!*
>
> 📸 **Show Your Vibe:** Configure your own cozy cabin (blind open/closed, Gentle Flurries vs. Heavy Blizzard vs. Clear Starry Night, fireplace on/off, Cozy Mixer levels, and today's Advent Calendar unlock) and **drop a screenshot in the comments!**

Welcome back to **Part 3** of building **Forxé Cozy Cabin** — a 100% self-contained, zero-asset interactive Christmas web app built with **React, TypeScript, Vite, inline SVG, HTML5 Canvas, and the Web Audio API**!
*(Missed earlier parts? Check out [Part 1 here](https://dev.to/necoz/show-dev-building-forxe-cozy-cabin-a-zero-asset-interactive-holiday-web-app-part-1-46ck).)*

Remember that empty spot on the right spruce wall we teased in Parts 1 & 2? Today, the **wall c\^\^\^\^er** mystery is officially revealed: a handcrafted **10-Day Advent Wall Calendar (Dec 16 – Dec 25)**!

![Forxé Cozy Cabin with the Wooden-and-Linen Advent Wall Calendar](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part3-wall-calendar.png)

---

## ✨ What's New in Part 3

### 1. Handcrafted SVG Wooden-and-Linen Wall Calendar (`CozyCabinScene.tsx`) 🪵
Mounted on the right dark spruce plank wall above the hearth area is a brand-new inline SVG **wooden-and-linen 10-day calendar (`DEC 16 – 25`)**:
- **Warm Cabin Details**: Wood-grain header bar, twine hanger loop & brass nail, a tiny SVG pine sprig with berries, linen backing card, and warm fairy-light bulbs reacting to the cabin's lighting.
- **Right-Click Trigger**: **Right-click** the wall calendar to open the Advent Calendar modal (native browser context menu is suppressed across the cabin so near-miss right-clicks stay seamless). Left-clicking shows a gentle `"Right-click to open calendar"` callout with a quick `Open` button for touch and trackpad users.

---

### 2. Server-Verified Cloudflare Edge Time Gating (`functions/api/calendar-day.ts`) 🔒
No cheating the Christmas countdown by changing your system clock!
- **Edge UTC Verification**: Instead of trusting client `Date.now()` or `new Date()`, the calendar fetches `/api/calendar-day` from a **Cloudflare Pages Function** (`functions/api/calendar-day.ts`) that verifies the current date on the server (`Cache-Control: no-store`).
- **Local Pages Function Parity**: A custom Vite dev middleware (`localCloudflarePagesFunctions` in `vite.config.ts`) runs the exact same `/api/calendar-day` handler locally during development, fetching live edge time via Cloudflare's `cdn-cgi/trace`.
- **Strict Payload Gating (`src/shared/calendarGate.ts`)**: Future days (`Dec 17` – `Dec 25`) are gated at the API level so locked doors are never rendered or handed out early, and there are zero preview/admin bypass toggles anywhere in the app. Opened status for unlocked days is persisted in `localStorage`.

---

### 3. Glassmorphic Advent Modal & Day 1 (`Dec 16`): Pocket Chime & Carol Synth 🎶
Right-clicking the wall calendar opens the glassmorphic **Forxé 10-Day Advent Calendar** modal showing the server-verified date and 10 daily doors (`Dec 16` – `Dec 25`):

![Forxé 10-Day Advent Calendar Modal with Dec 16 Pocket Chime & Carol Synth](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part3-advent-modal.png)

- **Dec 16 — Pocket Chime & Carol Synth (Unlocked Today!)**: Playable inline SVG marimba/celesta bars (`C5` through `C6`) synthesized live via Web Audio API (`playCarolNote`). Click the bars or press keys **`A`–`K`** on your keyboard, with interactive sheet-music step hints for **"Jingle Bells"** and **"Silent Night"**!
- **Dec 17 – Dec 25 (9 Daily Surprises)**: Each morning through Christmas Day unlocks a new interactive SVG/Canvas mini-experience inside the cabin — no spoilers yet, come back each day to open the next door!

---

### 4. Vintage Transistor Radio & Centered Mixer Modal (`SoundMixerModal.tsx`) 📻
Instead of a floating pill in the top-right corner, the cabin's soundscape controls now live inside a **walnut-and-brass vintage transistor radio** resting on the wooden desk right behind the steaming coffee mug:
- **In-Scene Radio**: Complete with a telescopic antenna, linen speaker grille, warm backlit amber tuning dial, brass knobs, and a live power/mute LED indicator.
- **Right-Click to Open**: Right-clicking the transistor radio opens the centered glassmorphic **Cozy Transistor Mixer** modal with the same smooth pop-in animation as the Advent Calendar (left-clicking shows a `"Right-click to open mixer"` callout + `Open` button for touch/trackpad users).
- **Master Mute (`Mute All` / `Unmute All`)**: A single header button mutes or unmutes the entire Web Audio mixer at once without losing your individual channel levels.

![Centered Cozy Transistor Mixer Modal with Master Mute](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part3-transistor-mixer.png)

---

### 5. Retro CRT Monitor: `XMasOS` & Real `dev.to` Browser (`CrtDevtoScreen.tsx`) 🖥️
Remember the turned-off retro CRT monitor on the desk? Click the small round power button at the bottom-right of the CRT bezel to boot it up!
- **Custom `XMasOS` Boot Splash**: Lights up the CRT glass with subtle phosphor scanlines, a glowing pine-tree-and-star `XMasOS v12.25` logo, and a boot progress bar.
- **Real `https://dev.to` via Cloudflare Pages Functions (`/api/devto`)**: Instead of a mock feed, `/api/devto` (`functions/api/devto.ts` + local Vite dev middleware) proxies the **actual `dev.to` website** at full **16:9 PC desktop resolution (`1280×720`)** into the CRT `<iframe>`, bridging navigation, live search, and dynamic infinite-scroll feed requests so browsing `dev.to` works just like a real PC inside the monitor.
- **Right-Click Chair POV Zoom**: Right-clicking the wooden desk chair smoothly zooms the camera into a **sitting-at-the-desk POV** centered on the 16:9 CRT monitor so you can comfortably read and browse `dev.to` (press `Esc` or click **Stand Up** to return to the full cabin).
- **Cursor-Isolated Input**: Clicks, right-clicks, and wheel scrolling inside the `<iframe>` are active **only while your cursor is inside the CRT screen** (`pointer-events` gated on cursor hover).

![Chair POV Sitting at the Desk Browsing 16:9 PC dev.to on XMasOS](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part3-chair-pov.png)

---

## 🔮 Coming in Future Parts (Placeholder Zones)
One last mystery spot in the cabin is still waiting for Part 4:
- Open rug space on the right for a **mystery thing..?!**

---

## 🛠️ Run It Yourself

```bash
git clone https://github.com/QuantumTechCoder/forxmas-2026.git
cd forxmas-2026
npm install
npm run dev
```

If you enjoyed **Part 3**, please **drop a ⭐ Star on the [GitHub repo](https://github.com/QuantumTechCoder/forxmas-2026)** and **drop a screenshot of your configured vibe in the comments**!

Stay tuned for **Part 4**! 🎄☕

#showdev
