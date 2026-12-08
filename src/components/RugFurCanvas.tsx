import React, { useEffect, useRef } from 'react';
import type { WeatherMode } from '../audio/cozyAudio';

interface RugFurCanvasProps {
  weather: WeatherMode;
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

export const RugFurCanvas: React.FC<RugFurCanvasProps> = ({ weather, onReady }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherRef = useRef<WeatherMode>(weather);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootedFibersRef = useRef<RootedFiber[]>([]);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const octx = off.getContext('2d');
    if (!octx) return;

    const rng = createRng(774199);

    // 1. Warm creamy-taupe under-coat base
    const bg = octx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#bfa990');
    bg.addColorStop(0.5, '#cbb59c');
    bg.addColorStop(1, '#b59d82');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, W, H);

    // 2. Soft, cloudy fur-pile depth patches (shadow crevices & bright fluffy mounds)
    for (let i = 0; i < 2400; i++) {
      const cx = rng() * W;
      const cy = rng() * H;
      const r = 18 + rng() * 52;
      const isHighlight = rng() > 0.46;
      const g = octx.createRadialGradient(cx, cy, 1, cx, cy, r);
      g.addColorStop(
        0,
        isHighlight ? 'rgba(250, 241, 229, 0.36)' : 'rgba(112, 90, 68, 0.3)'
      );
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }

    // Helper: draw a natural organic fur lock made of fine, soft-alpha tapered fibers
    const drawFurLock = (
      target: CanvasRenderingContext2D,
      x: number,
      y: number,
      angle: number,
      len: number,
      spread: number,
      count: number,
      palette: string[],
      sway = 0
    ) => {
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
        const a = angle + frac * spread + (rng() - 0.5) * 0.14;
        const fLen = len * (0.75 + rng() * 0.4);
        const sx = x + (rng() - 0.5) * 6;
        const sy = y + (rng() - 0.5) * 4;
        const bend = (rng() - 0.5) * 0.45;
        const cx = sx + Math.cos(a + bend) * fLen * 0.55 + sway * 0.45;
        const cy = sy + Math.sin(a + bend) * fLen * 0.55;
        const ex = sx + Math.cos(a) * fLen + sway;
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

    // 3. Dense overlapping fur layers (~6,500+ fine silky strands, zero gaps!)
    const shadowFibers = [
      'rgba(128, 105, 82, 0.35)',
      'rgba(148, 124, 98, 0.38)',
      'rgba(166, 141, 114, 0.4)',
    ];
    const midFibers = [
      'rgba(222, 204, 181, 0.55)',
      'rgba(234, 219, 198, 0.58)',
      'rgba(210, 190, 166, 0.52)',
    ];
    const lightFibers = [
      'rgba(250, 243, 233, 0.65)',
      'rgba(244, 234, 219, 0.62)',
      'rgba(255, 250, 244, 0.55)',
    ];

    // Pass A: Deep dense under-fur (tripled again)
    for (let i = 0; i < 5850; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const depth = y / H;
      const angle = -Math.PI * 0.5 + (rng() - 0.5) * 2.4;
      const len = (16 + rng() * 18) * (0.72 + depth * 0.52);
      drawFurLock(octx, x, y, angle, len, 0.7, 7, shadowFibers);
    }

    // Pass B: Lush mid-pile fur locks (tripled again)
    for (let i = 0; i < 8550; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const depth = y / H;
      const clumpAngle =
        -Math.PI * 0.45 + Math.sin(x * 0.014) * 0.75 + Math.cos(y * 0.02) * 0.55 + (rng() - 0.5) * 0.9;
      const len = (17 + rng() * 20) * (0.7 + depth * 0.55);
      drawFurLock(octx, x, y, clumpAngle, len, 0.58, 7, midFibers);
    }

    // Pass C: Silky bright cream/ivory top highlights — roots stay anchored on base, tips gently flex in blizzard
    const rootedFibers: RootedFiber[] = [];
    for (let i = 0; i < 6480; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const depth = y / H;
      const angle =
        -Math.PI * 0.48 + Math.sin(x * 0.014) * 0.7 + Math.cos(y * 0.02) * 0.5 + (rng() - 0.5) * 0.8;
      const len = (15 + rng() * 18) * (0.72 + depth * 0.55);
      const nearCat =
        (Math.abs(x - 175) < 50 && Math.abs(y - 310) < 42) ||
        (Math.abs(x - 720) < 50 && Math.abs(y - 310) < 42) ||
        (Math.abs(x - 1245) < 50 && Math.abs(y - 310) < 42);
      if (nearCat && i % 3 !== 0) continue;

      if (i % 3 === 0) {
        // Anchored-root flexible fur lock (4 strands per lock, batched for 60fps)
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
        drawFurLock(octx, x, y, angle, len, 0.52, 6, lightFibers);
      }
    }

    // Pass D: Cute real-cat motifs & paws woven directly out of colored fur fibers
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

      // Dense colored fur for ears & chubby-cheeked head
      for (let i = 0; i < 420; i++) {
        const px = (rng() - 0.5) * 92;
        const py = (rng() - 0.5) * 76 - 4;
        const inHead = (px * px) / (39 * 39) + (py * py) / (26 * 26) <= 1;
        const inLeftEar = inTriangle(px, py, -33, -10, -37, -39, -12, -20);
        const inRightEar = inTriangle(px, py, 33, -10, 37, -39, 12, -20);
        if (!inHead && !inLeftEar && !inRightEar) continue;

        const a = -Math.PI * 0.5 + (px / 45) * 0.45 + (rng() - 0.5) * 0.65;
        const pal = rng() > 0.35 ? bodyPal : highlightPal;
        drawFurLock(octx, px, py, a, 10 + rng() * 7, 0.55, 5, pal);
      }

      // Soft cream fur inner ears & cute fluffy muzzle cheeks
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

      // Cute closed happy eyes (^ ^) made of fine dark-cocoa fur fibers
      [-14, 14].forEach((ex) => {
        for (let t = -5; t <= 5; t += 1.2) {
          const ey = -4 - Math.cos((t / 5) * (Math.PI * 0.5)) * 4.5;
          drawFurLock(octx, ex + t, ey, -Math.PI * 0.5 + t * 0.08, 4.5, 0.25, 3, detailPal);
        }
      });

      // Tiny cute furry nose
      for (let i = 0; i < 16; i++) {
        const nx = (rng() - 0.5) * 7;
        const ny = 2 + (rng() - 0.5) * 4;
        drawFurLock(octx, nx, ny, -Math.PI * 0.5, 4.2, 0.35, 3, nosePal);
      }

      // Sweet :3 fur smile
      [-3.5, 3.5].forEach((mx) => {
        for (let t = -3; t <= 3; t += 1.2) {
          const my = 7.5 + Math.cos((t / 3) * (Math.PI * 0.5)) * 2.2;
          drawFurLock(octx, mx + t, my, Math.PI * 0.5, 3.2, 0.2, 2, detailPal);
        }
      });

      // Soft delicate whisker fur strands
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

    const drawFurPaw = (cx: number, cy: number, pal: string[], hiPal: string[]) => {
      // Main pad (larger and clearer)
      for (let i = 0; i < 65; i++) {
        const px = cx + (rng() - 0.5) * 24;
        const py = cy + 6 + (rng() - 0.5) * 16;
        if (((px - cx) ** 2) / 144 + ((py - (cy + 6)) ** 2) / 64 <= 1) {
          drawFurLock(octx, px, py, -Math.PI * 0.5 + (rng() - 0.5) * 0.55, 7 + rng() * 4, 0.45, 4, rng() > 0.3 ? pal : hiPal);
        }
      }
      // Distinct separated toe beans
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
          drawFurLock(octx, px, py, -Math.PI * 0.5 + (rng() - 0.5) * 0.45, 5, 0.35, 3, pal);
        }
      });
    };

    const gingerFur = ['rgba(212, 108, 66, 0.78)', 'rgba(194, 91, 51, 0.78)', 'rgba(224, 128, 86, 0.72)'];
    const gingerHi = ['rgba(238, 152, 112, 0.75)', 'rgba(245, 178, 140, 0.68)'];
    const pineFur = ['rgba(48, 82, 68, 0.8)', 'rgba(38, 66, 54, 0.82)', 'rgba(62, 102, 85, 0.74)'];
    const pineHi = ['rgba(86, 128, 109, 0.72)', 'rgba(110, 150, 132, 0.65)'];
    const darkFur = ['rgba(44, 29, 22, 0.88)', 'rgba(62, 42, 32, 0.85)'];
    const roseNose = ['rgba(232, 134, 118, 0.85)', 'rgba(245, 168, 154, 0.8)'];

    drawFurCat(175, 312, gingerFur, gingerHi, darkFur, roseNose, -0.06);
    drawFurCat(720, 312, pineFur, pineHi, darkFur, roseNose, 0);
    drawFurCat(1245, 312, gingerFur, gingerHi, darkFur, roseNose, 0.06);

    drawFurPaw(548, 318, gingerFur, gingerHi);
    drawFurPaw(892, 318, pineFur, pineHi);
    drawFurPaw(1082, 318, gingerFur, gingerHi);

    baseCanvasRef.current = off;
    rootedFibersRef.current = rootedFibers;

    const batchColors = [
      'rgba(250, 243, 233, 0.65)',
      'rgba(244, 234, 219, 0.62)',
      'rgba(255, 250, 244, 0.56)',
    ];

    const drawRootedFibers = (t: number, amp: number) => {
      const fibers = rootedFibersRef.current;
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
        if (lastMode !== mode) {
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
      // 10x slower, anchored-root 1cm (~13px) tip-only sway (zero sliding layers!)
      const t = now * 0.000012;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0);
      drawRootedFibers(t, 13);

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={1440}
      height={410}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
