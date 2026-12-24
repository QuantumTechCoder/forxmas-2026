import React, { useEffect, useRef } from 'react';
import type { WeatherMode } from '../audio/cozyAudio';
import type { RugTheme } from '../types/cabinThemes';

interface RugFurCanvasProps {
  weather: WeatherMode;
  rugTheme: RugTheme;
  hyperRealistic?: boolean;
  onReady?: () => void;
}

interface RootedFiber {
  sx: number;
  sy: number;
  angle: number;
  bend: number;
  len: number;
  toneIdx: 0 | 1 | 2;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const RUG_PALETTES: Record<
  RugTheme,
  {
    bg: [string, string, string];
    moundHi: string;
    moundLo: string;
    shadow: string[];
    mid: string[];
    light: string[];
    catA: [string[], string[]];
    catB: [string[], string[]];
  }
> = {
  snowCat: {
    bg: ['#bfa990', '#cbb59c', '#b59d82'],
    moundHi: 'rgba(250, 241, 229, 0.36)',
    moundLo: 'rgba(112, 90, 68, 0.3)',
    shadow: ['rgba(128, 105, 82, 0.35)', 'rgba(148, 124, 98, 0.38)', 'rgba(166, 141, 114, 0.4)'],
    mid: ['rgba(222, 204, 181, 0.55)', 'rgba(234, 219, 198, 0.58)', 'rgba(210, 190, 166, 0.52)'],
    light: ['rgba(250, 243, 233, 0.65)', 'rgba(244, 234, 219, 0.62)', 'rgba(255, 250, 244, 0.55)'],
    catA: [
      ['rgba(212, 108, 66, 0.78)', 'rgba(194, 91, 51, 0.78)', 'rgba(224, 128, 86, 0.72)'],
      ['rgba(238, 152, 112, 0.75)', 'rgba(245, 178, 140, 0.68)'],
    ],
    catB: [
      ['rgba(48, 82, 68, 0.8)', 'rgba(38, 66, 54, 0.82)', 'rgba(62, 102, 85, 0.74)'],
      ['rgba(86, 128, 109, 0.72)', 'rgba(110, 150, 132, 0.65)'],
    ],
  },
  evergreen: {
    bg: ['#1d3028', '#263f35', '#172821'],
    moundHi: 'rgba(84, 132, 108, 0.3)',
    moundLo: 'rgba(12, 24, 18, 0.38)',
    shadow: ['rgba(14, 28, 22, 0.45)', 'rgba(22, 42, 33, 0.45)', 'rgba(28, 52, 42, 0.42)'],
    mid: ['rgba(45, 82, 66, 0.58)', 'rgba(56, 98, 79, 0.58)', 'rgba(38, 70, 56, 0.55)'],
    light: ['rgba(94, 140, 118, 0.56)', 'rgba(118, 164, 140, 0.5)', 'rgba(78, 120, 100, 0.55)'],
    catA: [
      ['rgba(232, 172, 84, 0.82)', 'rgba(204, 138, 58, 0.82)', 'rgba(242, 194, 112, 0.76)'],
      ['rgba(252, 218, 154, 0.78)', 'rgba(255, 232, 180, 0.7)'],
    ],
    catB: [
      ['rgba(196, 74, 58, 0.82)', 'rgba(168, 56, 42, 0.82)', 'rgba(218, 98, 80, 0.75)'],
      ['rgba(235, 132, 114, 0.75)', 'rgba(246, 162, 146, 0.68)'],
    ],
  },
  crimson: {
    bg: ['#4a1b18', '#5e2420', '#3d1513'],
    moundHi: 'rgba(178, 84, 72, 0.3)',
    moundLo: 'rgba(36, 10, 9, 0.4)',
    shadow: ['rgba(42, 12, 10, 0.45)', 'rgba(64, 20, 18, 0.45)', 'rgba(78, 26, 22, 0.42)'],
    mid: ['rgba(124, 46, 40, 0.58)', 'rgba(146, 56, 48, 0.58)', 'rgba(108, 38, 32, 0.55)'],
    light: ['rgba(182, 84, 72, 0.55)', 'rgba(202, 106, 92, 0.48)', 'rgba(162, 68, 58, 0.52)'],
    catA: [
      ['rgba(240, 222, 198, 0.84)', 'rgba(222, 200, 174, 0.84)', 'rgba(250, 236, 216, 0.78)'],
      ['rgba(255, 248, 236, 0.8)', 'rgba(245, 232, 212, 0.72)'],
    ],
    catB: [
      ['rgba(54, 92, 74, 0.84)', 'rgba(42, 74, 58, 0.84)', 'rgba(68, 112, 90, 0.76)'],
      ['rgba(96, 142, 120, 0.75)', 'rgba(122, 166, 144, 0.68)'],
    ],
  },
  frostSilver: {
    bg: ['#6c7885', '#7e8b99', '#5d6875'],
    moundHi: 'rgba(224, 236, 248, 0.34)',
    moundLo: 'rgba(54, 64, 76, 0.34)',
    shadow: ['rgba(58, 68, 80, 0.42)', 'rgba(74, 86, 100, 0.42)', 'rgba(90, 102, 118, 0.42)'],
    mid: ['rgba(146, 160, 176, 0.56)', 'rgba(164, 178, 194, 0.58)', 'rgba(132, 146, 162, 0.54)'],
    light: ['rgba(218, 228, 240, 0.62)', 'rgba(234, 242, 250, 0.58)', 'rgba(202, 214, 228, 0.58)'],
    catA: [
      ['rgba(68, 92, 118, 0.82)', 'rgba(52, 74, 98, 0.82)', 'rgba(84, 110, 138, 0.75)'],
      ['rgba(118, 144, 172, 0.75)', 'rgba(144, 168, 194, 0.68)'],
    ],
    catB: [
      ['rgba(214, 152, 78, 0.82)', 'rgba(186, 124, 54, 0.82)', 'rgba(232, 176, 104, 0.76)'],
      ['rgba(246, 206, 148, 0.76)', 'rgba(252, 222, 176, 0.7)'],
    ],
  },
};

export const RugFurCanvas: React.FC<RugFurCanvasProps> = ({
  weather,
  rugTheme,
  hyperRealistic = false,
  onReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherRef = useRef<WeatherMode>(weather);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootedFibersRef = useRef<RootedFiber[]>([]);
  const lightPaletteRef = useRef<string[]>(RUG_PALETTES[rugTheme].light);
  const forceRedrawRef = useRef(true);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width; // 1800
    const H = canvas.height; // 410
    const pal = RUG_PALETTES[rugTheme];
    lightPaletteRef.current = pal.light;
    forceRedrawRef.current = true;

    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const octx = off.getContext('2d');
    if (!octx) return;

    const rng = createRng(774199);

    const bg = octx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, pal.bg[0]);
    bg.addColorStop(0.5, pal.bg[1]);
    bg.addColorStop(1, pal.bg[2]);
    octx.fillStyle = bg;
    octx.fillRect(0, 0, W, H);

    for (let i = 0; i < 2800; i++) {
      const cx = rng() * W;
      const cy = rng() * H;
      const r = 18 + rng() * 52;
      const isHighlight = rng() > 0.46;
      const g = octx.createRadialGradient(cx, cy, 1, cx, cy, r);
      g.addColorStop(0, isHighlight ? pal.moundHi : pal.moundLo);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }

    const drawFurLock = (
      target: CanvasRenderingContext2D,
      x: number,
      y: number,
      angle: number,
      len: number,
      spread: number,
      count: number,
      palette: string[]
    ) => {
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
        const a = angle + frac * spread + (rng() - 0.5) * 0.14;
        const fLen = len * (0.75 + rng() * 0.4);
        const sx = x + (rng() - 0.5) * 6;
        const sy = y + (rng() - 0.5) * 4;
        const bend = (rng() - 0.5) * 0.45;
        const cx = sx + Math.cos(a + bend) * fLen * 0.55;
        const cy = sy + Math.sin(a + bend) * fLen * 0.55;
        const ex = sx + Math.cos(a) * fLen;
        const ey = sy + Math.sin(a) * fLen;

        target.strokeStyle = palette[Math.floor(rng() * palette.length)];
        target.lineWidth = 0.7 + rng() * 0.9;
        target.lineCap = 'round';
        target.beginPath();
        target.moveTo(sx, sy);
        target.quadraticCurveTo(cx, cy, ex, ey);
        target.stroke();
      }
    };

    const shadowLoops = hyperRealistic ? 11500 : 7200;
    for (let i = 0; i < shadowLoops; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const depth = y / H;
      const angle = -Math.PI * 0.5 + (rng() - 0.5) * 2.4;
      const len = (16 + rng() * 18) * (0.72 + depth * 0.52);
      drawFurLock(octx, x, y, angle, len, 0.7, hyperRealistic ? 9 : 7, pal.shadow);
    }

    const midLoops = hyperRealistic ? 17500 : 10200;
    for (let i = 0; i < midLoops; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const depth = y / H;
      const clumpAngle =
        -Math.PI * 0.45 + Math.sin(x * 0.014) * 0.75 + Math.cos(y * 0.02) * 0.55 + (rng() - 0.5) * 0.9;
      const len = (17 + rng() * 20) * (0.7 + depth * 0.55);
      drawFurLock(octx, x, y, clumpAngle, len, 0.58, hyperRealistic ? 9 : 7, pal.mid);
    }

    if (hyperRealistic) {
      // Extra silky micro-sheen tufts for 10x hyper-realistic plushness
      for (let i = 0; i < 6500; i++) {
        const x = rng() * W;
        const y = rng() * H;
        const depth = y / H;
        const angle = -Math.PI * 0.48 + Math.sin(x * 0.02) * 0.65 + (rng() - 0.5) * 0.6;
        const len = (12 + rng() * 14) * (0.75 + depth * 0.5);
        drawFurLock(octx, x, y, angle, len, 0.42, 5, pal.light);
      }
    }

    const rootedFibers: RootedFiber[] = [];
    for (let i = 0; i < 7600; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const depth = y / H;
      const angle =
        -Math.PI * 0.48 + Math.sin(x * 0.014) * 0.7 + Math.cos(y * 0.02) * 0.5 + (rng() - 0.5) * 0.8;
      const len = (15 + rng() * 18) * (0.72 + depth * 0.55);
      const nearCat =
        (Math.abs(x - 320) < 50 && Math.abs(y - 310) < 42) ||
        (Math.abs(x - 900) < 50 && Math.abs(y - 310) < 42) ||
        (Math.abs(x - 1465) < 50 && Math.abs(y - 310) < 42);
      if (nearCat && i % 3 !== 0) continue;

      if (i % 3 === 0) {
        for (let s = 0; s < 4; s++) {
          const frac = s / 3 - 0.5;
          rootedFibers.push({
            sx: x + (rng() - 0.5) * 5,
            sy: y + (rng() - 0.5) * 3,
            angle: angle + frac * 0.48 + (rng() - 0.5) * 0.12,
            bend: (rng() - 0.5) * 0.4,
            len: len * (0.8 + rng() * 0.35),
            toneIdx: (s % 3) as 0 | 1 | 2,
          });
        }
      } else {
        drawFurLock(octx, x, y, angle, len, 0.52, 6, pal.light);
      }
    }

    const drawFurCat = (
      cx: number,
      cy: number,
      bodyPal: string[],
      highlightPal: string[],
      detailPal: string[],
      nosePal: string[],
      tilt = 0
    ) => {
      octx.save();
      octx.translate(cx, cy);
      octx.rotate(tilt);

      const inTriangle = (
        px: number,
        py: number,
        ax: number,
        ay: number,
        bx: number,
        by: number,
        cxp: number,
        cyp: number
      ) => {
        const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
        const d2 = (px - cxp) * (by - cyp) - (bx - cxp) * (py - cyp);
        const d3 = (px - ax) * (cyp - ay) - (cxp - ax) * (py - ay);
        return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
      };

      for (let i = 0; i < 420; i++) {
        const px = (rng() - 0.5) * 92;
        const py = (rng() - 0.5) * 76 - 4;
        const inHead = (px * px) / (39 * 39) + (py * py) / (26 * 26) <= 1;
        const inLeftEar = inTriangle(px, py, -33, -10, -37, -39, -12, -20);
        const inRightEar = inTriangle(px, py, 33, -10, 37, -39, 12, -20);
        if (!inHead && !inLeftEar && !inRightEar) continue;

        const a = -Math.PI * 0.5 + (px / 45) * 0.45 + (rng() - 0.5) * 0.65;
        const p = rng() > 0.35 ? bodyPal : highlightPal;
        drawFurLock(octx, px, py, a, 10 + rng() * 7, 0.55, 5, p);
      }

      const creamMuzzle = ['rgba(252, 245, 236, 0.78)', 'rgba(243, 230, 214, 0.75)'];
      for (let i = 0; i < 60; i++) {
        const px = (rng() - 0.5) * 26;
        const py = 5 + (rng() - 0.5) * 14;
        if ((px * px) / (13 * 13) + ((py - 5) * (py - 5)) / (7 * 7) <= 1) {
          drawFurLock(octx, px, py, -Math.PI * 0.5 + (rng() - 0.5) * 0.7, 6 + rng() * 4, 0.45, 4, creamMuzzle);
        }
      }
      for (let i = 0; i < 36; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const px = side * (22 + rng() * 9);
        const py = -17 - rng() * 11;
        drawFurLock(octx, px, py, -Math.PI * 0.5 + side * 0.2, 5 + rng() * 4, 0.4, 3, nosePal);
      }

      [-14, 14].forEach((ex) => {
        for (let t = -5; t <= 5; t += 1.2) {
          const ey = -4 - Math.cos((t / 5) * (Math.PI * 0.5)) * 4.5;
          drawFurLock(octx, ex + t, ey, -Math.PI * 0.5 + t * 0.08, 4.5, 0.25, 3, detailPal);
        }
      });

      for (let i = 0; i < 16; i++) {
        const nx = (rng() - 0.5) * 7;
        const ny = 2 + (rng() - 0.5) * 4;
        drawFurLock(octx, nx, ny, -Math.PI * 0.5, 4.2, 0.35, 3, nosePal);
      }

      [-3.5, 3.5].forEach((mx) => {
        for (let t = -3; t <= 3; t += 1.2) {
          const my = 7.5 + Math.cos((t / 3) * (Math.PI * 0.5)) * 2.2;
          drawFurLock(octx, mx + t, my, Math.PI * 0.5, 3.2, 0.2, 2, detailPal);
        }
      });

      [-1, 1].forEach((side) => {
        [-1, 4].forEach((wy) => {
          drawFurLock(
            octx,
            side * 21,
            wy,
            side === -1 ? Math.PI + 0.08 : -0.08,
            13,
            0.12,
            2,
            detailPal
          );
        });
      });

      octx.restore();
    };

    const drawFurPaw = (cx: number, cy: number, palArr: string[], hiPal: string[]) => {
      for (let i = 0; i < 65; i++) {
        const px = cx + (rng() - 0.5) * 24;
        const py = cy + 6 + (rng() - 0.5) * 16;
        if (((px - cx) ** 2) / 144 + ((py - (cy + 6)) ** 2) / 64 <= 1) {
          drawFurLock(octx, px, py, -Math.PI * 0.5 + (rng() - 0.5) * 0.55, 7 + rng() * 4, 0.45, 4, rng() > 0.3 ? palArr : hiPal);
        }
      }
      const toes = [
        [-14, -6],
        [-5, -11.5],
        [5, -11.5],
        [14, -6],
      ];
      toes.forEach(([tx, ty]) => {
        for (let i = 0; i < 20; i++) {
          const px = cx + tx + (rng() - 0.5) * 6;
          const py = cy + ty + (rng() - 0.5) * 5;
          drawFurLock(octx, px, py, -Math.PI * 0.5 + (rng() - 0.5) * 0.45, 5, 0.35, 3, palArr);
        }
      });
    };

    const darkFur = ['rgba(44, 29, 22, 0.88)', 'rgba(62, 42, 32, 0.85)'];
    const roseNose = ['rgba(232, 134, 118, 0.85)', 'rgba(245, 168, 154, 0.8)'];

    drawFurCat(320, 312, pal.catA[0], pal.catA[1], darkFur, roseNose, -0.06);
    drawFurCat(900, 312, pal.catB[0], pal.catB[1], darkFur, roseNose, 0);
    drawFurCat(1465, 312, pal.catA[0], pal.catA[1], darkFur, roseNose, 0.06);

    drawFurPaw(690, 318, pal.catA[0], pal.catA[1]);
    drawFurPaw(1085, 318, pal.catB[0], pal.catB[1]);
    drawFurPaw(1275, 318, pal.catA[0], pal.catA[1]);

    baseCanvasRef.current = off;
    rootedFibersRef.current = rootedFibers;

    const drawRootedFibers = (t: number, amp: number) => {
      const fibers = rootedFibersRef.current;
      const batchColors = lightPaletteRef.current;
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      for (let tone = 0; tone < 3; tone++) {
        ctx.strokeStyle = batchColors[tone];
        ctx.beginPath();
        for (let i = 0; i < fibers.length; i++) {
          const f = fibers[i];
          if (f.toneIdx !== tone) continue;
          const sway = amp === 0 ? 0 : Math.sin(t + f.sx * 0.003 + f.sy * 0.005) * amp;
          const cx = f.sx + Math.cos(f.angle + f.bend) * f.len * 0.55 + sway * 0.35;
          const cy = f.sy + Math.sin(f.angle + f.bend) * f.len * 0.55;
          const ex = f.sx + Math.cos(f.angle) * f.len + sway;
          const ey = f.sy + Math.sin(f.angle) * f.len;
          ctx.moveTo(f.sx, f.sy);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
        }
        ctx.stroke();
      }
    };

    let frameId = 0;
    let lastMode: WeatherMode | null = null;

    const render = (now: number) => {
      const mode = weatherRef.current;
      const base = baseCanvasRef.current;
      if (!base) return;

      if (mode !== 'blizzard') {
        if (lastMode !== mode || forceRedrawRef.current) {
          forceRedrawRef.current = false;
          ctx.clearRect(0, 0, W, H);
          ctx.drawImage(base, 0, 0);
          drawRootedFibers(0, 0);
          if (lastMode === null) {
            onReadyRef.current?.();
          }
          lastMode = mode;
        }
        frameId = requestAnimationFrame(render);
        return;
      }

      if (lastMode === null) {
        onReadyRef.current?.();
      }
      lastMode = mode;
      forceRedrawRef.current = false;
      const t = now * 0.000012;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0);
      drawRootedFibers(t, 13);

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, [rugTheme, hyperRealistic]);

  return (
    <canvas
      ref={canvasRef}
      width={1800}
      height={410}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
