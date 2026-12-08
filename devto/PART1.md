---
title: "Show DEV: Building Forxé Cozy Cabin — A Zero-Asset Interactive Holiday Web App (Part 1)"
published: false
description: "How I built an interactive 3D-perspective holiday cabin with procedural Web Audio soundscapes, a multi-layered fluffy cat-fur rug canvas, and zero external MP3 or PNG assets."
tags: showdev, react, typescript, webdev
series: Forxé Cozy Cabin
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/covers/part1-cover.jpg"
---

# Show DEV: Building **Forxé Cozy Cabin** — A Zero-Asset Interactive Holiday Web App (PART 1) 🎄☕🔥

> 🌐 **Try the Live Cabin:** **[https://forxmas-2026.pages.dev/](https://forxmas-2026.pages.dev/)**
>
> ⭐ **GitHub Repo:** **[QuantumTechCoder/forxmas-2026](https://github.com/QuantumTechCoder/forxmas-2026)** — *If you enjoy this project, please **drop a ⭐ Star on the repo**!*
>
> 📸 **Show Your Vibe:** Configure your own cozy cabin (blind open/closed, Gentle Flurries vs. Heavy Blizzard vs. Clear Starry Night, fireplace on/off, Cozy Mixer levels) and **drop a screenshot in the comments!**

Have you ever wanted a cozy winter cabin you could keep open on a second monitor while coding — complete with a crackling fireplace, howling blizzard wind, a steaming mug of hot cocoa, and a lo-fi holiday music box — **without relying on a single external `.mp3` or `.png` file**?

That's what **Forxé Cozy Cabin** is! Everything you see and hear is generated 100% in the browser using **React, TypeScript, Vite, inline SVG, HTML5 `<canvas>`, CSS animations, and the Web Audio API**.

![Forxé Cozy Cabin Overview](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/cabin-overview.png)

---

## ✨ What's Inside Part 1

### 1. A 3D-Perspective SVG Cabin Room
Instead of a flat 2D wall, the scene uses a slightly elevated camera angle (`viewBox="0 0 1440 1020"`) so you can see the receding floor, recessed window jambs, 3D stone fireplace mantel & firebox, and the full wooden coder desk surface — including a sculpted **mechanical keyboard** right in front of a turned-off retro CRT monitor.

Every object in the room is interactive:
- **Paned Cabin Window**: Click to cycle weather states (**Gentle Flurries → Heavy Blizzard → Clear Starry Night**). Hover and **scroll** to smoothly roll down or roll up the woven linen window blind!
- **Stone Fireplace**: Click to toggle the fire on/off (extinguishing both the SVG flames/embers, the warm floor glow, and the fireplace audio).
- **Steaming Ceramic Mug**: Click to boost the rising steam and trigger a synthesized ceramic clink.
- **Desk Christmas Tree**: Click any of the 7 twinkling fairy-light ornaments to play a cozy pentatonic chime note.

| Heavy Blizzard & Cozy Mixer | Closed Window Blind | Clear Starry Night |
| :---: | :---: | :---: |
| ![Heavy Blizzard](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/heavy-blizzard-mixer.png) | ![Window Blind Closed](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/window-blind-closed.png) | ![Clear Starry Night](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/clear-starry-night.png) |

---

### 2. Procedural Web Audio API Soundscapes (`src/audio/cozyAudio.ts`)
Zero audio files are loaded over the network. All 4 channels in the top-right glassmorphism **Cozy Mixer** pill are synthesized in real time:

1. **Fireplace Crackle** — Warm analog-filtered (`4800 Hz` low-pass) multi-layered fire:
   - Low hearth rumble (`210 Hz` low-pass with a slow breathing LFO)
   - Soft dancing flame air-rush (`900 Hz` band-pass with flutter LFO)
   - Clustered sap/ember sparks, woody-body fiber snaps, and occasional deep log settles.
2. **Winter Wind** — Dual-LFO modulated band-pass noise that automatically shifts its center frequency, resonance (`Q`), and gain to match the window weather (`flurries`, `blizzard`, or `clear`).
3. **Lo-Fi Holiday Music Box Loop** — Sine + triangle bell overtones passed through a warm `2600 Hz` low-pass filter and subtle delay echo.
4. **Soft Mechanical Keycaps** — Natural typing bursts combining a thocky triangle transient (`260–400 Hz`) with a crisp band-pass top click (`2100–3000 Hz`).

Plus one-shot procedural **ceramic clink** (three inharmonic high-Q partials) and **ornament chime** notes!

---

### 3. Two Procedural `<canvas>` Worlds Embedded in SVG
Using `<foreignObject>` with SVG `<clipPath>` lets HTML5 `<canvas>` scale 1:1 with the responsive SVG room:

- **`WindowSnowCanvas.tsx`**: Renders the night sky gradient, twinkling stars, crescent moon, occasional shooting stars in clear weather, distant snowy hills, and 3-layer depth-parallax snowfall.
- **`RugFurCanvas.tsx`**: Renders a wall-to-wall plush cat-fur rug made of **thousands of silky tapered fur fibers** (under-fur shadows, swirling mid-pile locks, and cream/ivory top highlights), with **colored-fur cat faces and paw prints** woven directly into the pile. During **Heavy Blizzard**, ~8,640 anchored-root top fibers gently flex their tips in a subtle, slow-motion breeze while their roots stay planted.

---

## 🔮 Coming in Future Parts (Placeholder Zones)
If you look closely at the room, there are three clean spots waiting for upcoming parts:
- Empty wall space on the right for an interactive **wall c\^\^\^\^er**(not revealing to you right now😼)
- The **turned-off retro CRT monitor** sitting on the desk
- Open rug space on the right for a **mystery thing..?!**

---

## 🛠️ Run It Yourself

```bash
git clone https://github.com/QuantumTechCoder/forxmas-2026.git
cd forxmas-2026
npm install
npm run dev
```

If you enjoyed **Part 1**, please **definitely drop a ⭐ Star on the [GitHub repo](https://github.com/QuantumTechCoder/forxmas-2026)** — it means a lot and keeps the cabin warm!

And I'd love to see your setup: **drop a screenshot in the comments of you enjoying your configured vibe!** (Blind open or closed, Heavy Blizzard vs. Clear Starry Night, fireplace on/off, your Cozy Mixer levels — show me how you've dialed in your cabin!)

Stay tuned for **Part 2**! 🎄☕

#showdev
