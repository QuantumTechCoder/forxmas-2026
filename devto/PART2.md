---
title: "Show DEV: Forxé Cozy Cabin (Part 2) — Dark Spruce Walls, River-Stone Fireplace & Realistic Christmas Tree"
published: false
description: "Part 2 of our zero-asset interactive Christmas web app: upgrading to dark spruce plank walls, a layered-bough Christmas tree, irregular river-stone arch fireplace, and volumetric fire."
tags: showdev, react, svg, webdev
series: Forxé Cozy Cabin
cover_image: "https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/covers/part2-cover.jpg"
---

# Show DEV: **Forxé Cozy Cabin** (PART 2) — Realistic River-Stone Fireplace & Layered Christmas Tree 🎄🔥

> 🌐 **Try the Live Cabin:** **[https://forxmas-2026.pages.dev/](https://forxmas-2026.pages.dev/)**
>
> ⭐ **GitHub Repo:** **[QuantumTechCoder/forxmas-2026](https://github.com/QuantumTechCoder/forxmas-2026)** — *If you enjoy this Christmas project, please **drop a ⭐ Star on the repo**!*
>
> 📸 **Show Your Vibe:** Configure your own cozy cabin (blind open/closed, Gentle Flurries vs. Heavy Blizzard vs. Clear Starry Night, fireplace on/off, Cozy Mixer levels) and **drop a screenshot in the comments!**

Welcome back to **Part 2** of building **Forxé Cozy Cabin** — a 100% self-contained, zero-asset interactive Christmas web app built with **React, TypeScript, Vite, inline SVG, HTML5 Canvas, and the Web Audio API**!
*(Missed Part 1? Check out [Part 1 here](https://dev.to/necoz/show-dev-building-forxe-cozy-cabin-a-zero-asset-interactive-holiday-web-app-part-1-46ck).)*

In **Part 2**, I overhauled the two main cozy focal points of the room — the **Desk Christmas Tree** and the **Fireplace** — to give them handcrafted, storybook-cabin realism while still keeping every element pure inline SVG.

![Forxé Cozy Cabin Part 2 Realistic Upgrade](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part2-realistic-cabin.png)

---

## ✨ What's New in Part 2

### 1. Realistic Procedural Pine-Needle Christmas Tree (`TreeCanvas.tsx`) 🎄
Instead of simple flat polygons, the miniature desk tree is now rendered on `<canvas>` with **hundreds of individual layered pine needles** radiating along woody branches:
- **11 Tiers of Organic Pine Boughs**: Deep pine shadow under-layers paired with mid-emerald needles and warm fireplace-lit golden-green tips.
- **Smaller Speckled Clay Pot & Visible Trunk**: Hand-crafted terracotta clay pot with mineral speckles, rim collar, dark potting soil, and a visible woody trunk beneath the lowest pine boughs.
- **Twinkling Fairy Lights & Glossy Ornaments**: 20 soft-bloom fairy lights plus 7 clickable glossy glass ornaments that switch palettes (**Classic**, **Candlelight**, **Sugarplum**)!

---

### 2. 3D River-Stone Arch Fireplace, Woolen Stockings & Volumetric Fire 🔥
The fireplace received a full masonry and hearth upgrade:
- **3D River-Stone Masonry (`FireplaceStoneCanvas.tsx`)**: Procedural HTML5 `<canvas>` masonry with rounded organic river stones, sandy recessed mortar, mineral speckles, hairline stone cracks, 3D beveled stone lighting, and a **curved voussoir stone arch** with warm firelight rim-glow.
- **Wrought-Iron Fire Grate & Hearth Tools**: Added an iron grate cradling the logs inside the arched firebox, plus a matching iron tool stand (poker, shovel, brush) resting on the left of the stone hearth.
- **Real-Time Volumetric Blackbody Fire (`FireCanvas.tsx`)**: An HTML5 `<canvas>` particle & curl-turbulence simulation using additive (`lighter`) blending, a white-gold → amber → crimson blackbody temperature ramp, and rising glowing sparks licking behind the wrought-iron grate.
- **Chunky Woolen Cable-Knit Stockings & Mantel Decor**: Heavy timber mantelpiece dressed with pine garland, twinkling fairy lights, **three chunky woolen cable-knit Christmas stockings** (with ribbed cuffs, knit heels/toes, and Nordic Fair-Isle stitch bands), dripping pillar candles, and a tiny wooden reindeer figurine!

---

### 3. Ultra-Realistic Dark Spruce Plank Walls (`SpruceWallCanvas.tsx`) 🪵
To match the cozy cabin atmosphere, the flat backdrop was replaced with a procedural **dark spruce plank wall** rendered on `<canvas>`:
- **11 Horizontal Spruce Courses** with varied natural wood tones, staggered vertical butt-joints, longitudinal wood-grain fibers, and dark spruce knots with concentric grain rings.
- **Beveled Tongue-and-Groove Seams** and ambient occlusion along the ceiling beam, wall edges, and left corner return wall, catching the warm firelight bounce.

---

### 4. Full-Screen 16:9 Cabin + Christmas Customization Pill 🎨
- **Edge-to-Edge 16:9 Room**: Expanded the scene to `1800×1020` (`xMidYMid slice`) so the dark spruce plank walls and wall-to-wall cat-fur rug fill wide laptop & desktop screens cleanly without dark sidebars, paired with a taller wooden chair backrest.
- **Customize Cabin (`CustomizePill.tsx`)**: A collapsible glassmorphic panel letting you customize **everything** with Christmas-themed presets:
  - **Walls**: Spruce, Pinewood, Frosted Birch, Gingerbread
  - **Cat-Fur Carpet**: Snow Cat, Evergreen, Santa Crimson, Frost Silver
  - **Window Scene**: Alpine Pines, Santa's Sleigh, North Pole Village, Aurora Borealis
  - **Time of Day**: Christmas Eve Midnight, Frosty Dawn, Winter Dusk, Golden Afternoon
  - **Weather & Tree Lights**: Flurries / Blizzard / Clear Sky + Classic / Candlelight / Sugarplum

![Customized Evergreen & Pinewood Cabin](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part2-customized-cabin.png)

### 5. Smooth `"Loading your cabin..."` Pre-Render Screen ⏳
Because the procedural dark spruce plank walls (`SpruceWallCanvas`) and the 20,000+ fiber fluffy cat-fur rug (`RugFurCanvas`) are baked onto `<canvas>` on load, a cozy **"Loading your cabin..."** overlay waits until both canvases report ready before fading smoothly into the finished room.

![Heavy Blizzard & Cozy Mixer](https://raw.githubusercontent.com/QuantumTechCoder/forxmas-2026/main/assets/screenshots/part2-blizzard-mixer.png)

---

## 🔮 Coming in Future Parts (Placeholder Zones)
If you look closely at the room, there are still three clean spots waiting for upcoming parts:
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

If you enjoyed **Part 2**, please **drop a ⭐ Star on the [GitHub repo](https://github.com/QuantumTechCoder/forxmas-2026)** and **drop a screenshot of your configured vibe in the comments**!

Stay tuned for **Part 3**! 🎄☕

#showdev
