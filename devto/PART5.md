---
title: "Show DEV: Forxé Cozy Cabin (Part 5) — Full-Page /gift Snowglobe & Christmas Card Studio"
published: false
description: "Part 5 of our zero-asset interactive Christmas web app: launching a dedicated full-page /gift Christmas Card & Snowglobe Studio with custom palettes, aurora skies, shakeable snow, and shareable links."
tags: showdev, react, svg, webdev
series: Forxé Cozy Cabin
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/covers/part5-cover.jpg"
---

# Show DEV: **Forxé Cozy Cabin** (PART 5) — Full-Page `/gift` Snowglobe & Christmas Card Studio 🎄🎁

> 🌐 **Try the Live Cabin:** **[https://forxmas-2026.pages.dev/](https://forxmas-2026.pages.dev/)**
>
> ⭐ **GitHub Repo:** **[QuantumTechCoder/forxmas-2026](https://github.com/QuantumTechCoder/forxmas-2026)** — *If you enjoy this Christmas project, please **drop a ⭐ Star on the repo**!*
>
> 📸 **Show Your Vibe:** Configure your own cozy cabin (blind open/closed, Gentle Flurries vs. Heavy Blizzard vs. Clear Starry Night, fireplace on/off, Cozy Transistor Mixer levels, or craft a `/gift` Snowglobe Card) and **drop a screenshot in the comments!**

Welcome back to **Part 5** of building **Forxé Cozy Cabin** — a 100% self-contained, zero-asset interactive Christmas web app built with **React, TypeScript, Vite, inline SVG, HTML5 Canvas, and the Web Audio API**!
*(Missed Part 4? Check out [Part 4 here](https://dev.to/necoz/show-dev-forxe-cozy-cabin-part-4-subtle-sittable-chair-glow-3cp1).)*

---

## ✨ What's New in Part 5

### 1. Top-Left `Gift Card` HUD Pill & Dedicated `/gift` Page (`App.tsx`, `GiftCardPage.tsx`) 🎁
Right alongside **Forxé Cozy Cabin** and **Customize Cabin** in the top-left HUD, there's now a **Gift Card** pill button! Clicking it navigates cleanly (`pushState`/`popstate`) to the dedicated full-page **`/gift`** Christmas Card Studio (and **Back to Cabin** returns you smoothly to `/`).

---

### 2. Interactive Brass-and-Walnut Glass Snowglobe ❄️✨
At the center of every card sits a handcrafted SVG + `<canvas>` **Glass Snowglobe**:
- **Shake Snowglobe**: Click **Shake Snowglobe** to swirl all snow particles inside the dome and play a soft Web Audio ornament chime.
- **4 SVG Centerpieces**: Choose between **Pine Tree** (with twinkling lights and tiny gifts), **Reindeer** (with knitted scarf and glowing nose), **Cocoa Mug** (with marshmallows, candy cane, and rising steam), or **Snowflake**.
- **3 Globe Skies & 3 Snowfall Modes**: Pair **Starry Night**, **Northern Aurora**, or **Fireside Glow** with **Gentle Flurries**, **Snowstorm**, or **Golden Stardust** that drift and settle along the snowy base.

![Full-Page /gift Cozy Christmas Card Studio](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part5-gift-studio.png)

---

### 3. Ultra-Flexible Card Customization & Shareable `/gift` Receiver View 💌
- **Personalize Everything**: Customize **To**, **From**, **Card Headline** (with festive presets), **Christmas Message** (`220`-char live counter), **4 Card Palettes** (*Spruce & Amber*, *Velvet Crimson*, *Starry Midnight*, *Warm Parchment*), **3 Typography Styles**, and **3 Date Seals** stamped with the server-verified `/api/calendar-day` date.
- **Shareable URL & Drift-Free Seal**: Click **Copy Link** to encode every customization — including the sender's `date` seal — into a `/gift?...` URL. When opened later, the card compares the URL's `date` against `/api/calendar-day` before rendering so a card sent on Dec 23 still shows its Dec 23 seal (while rejecting forged future dates), with **Create Your Own Card** and **Back to Cabin** buttons.

![Full-Page /gift Received Christmas Card View](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part5-gift-received.png)

---

### 4. Sleeping Kitten & Full-Cabin Procedural Realism (`SleepingKitten.tsx`, `CozyCabinScene.tsx`) 🐱🪵
Curled up right on the warm cat-fur rug between the wooden desk and the glowing river-stone fireplace is a **sleeping ginger-and-cream tabby kitten** with segmented body and tail sprites, run through a custom SVG procedural fur/tonal shader (`#kittenCodeGenReal`) so it harmonizes seamlessly with the code-generated cabin:
- **Lifelike Cozy Details**: Soft tabby fur, closed sleeping eyes, tiny pink nose, tucked cream paws, subtle firelight warmth & contact shadow, gentle breathing (`kittenBreathe`), floating `Zzz`s, and a segmented fluffy tail (`kitten-tail.png`) that **lazily waves now and then** in its sleep!
- **Interactive Pet & Secret Easter Egg**: Left-click or right-click the kitten to wake it up — it **opens its emerald-green eyes**, floats a **heart SVG** instead of `Zzz`, says **"Meow"**, and plays a synthesized dual-formant **Web Audio kitten meow** (`playKittenMeow`). *(Psst... try petting it 15 times for a secret 10x hyper-realistic desk & carpet texture Easter egg!)*
- **Full-Cabin Procedural Lighting & Material Realism**: Upgraded the desk, mantelpiece, and window sill with procedural SVG hardwood grain (`#woodGrainRealistic`), 3D cylindrical chair legs and spindles (`#chairSpindleGrad`), glossy ceramic mug sheen, recessed CRT plastic bevel shadows, and a subtle cinematic room vignette (`#roomVignetteGrad`).

![Sleeping Kitten Curled Up Near the Fireplace & Desk](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part5-sleeping-kitten.png)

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

If you enjoyed **Part 5**, please **drop a ⭐ Star on the [GitHub repo](https://github.com/QuantumTechCoder/forxmas-2026)** and **drop a screenshot of your configured vibe in the comments**!

Stay tuned for more updates! 🎄☕

#showdev
