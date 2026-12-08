import React, { useEffect, useRef } from 'react';
import type { TreePaletteTheme } from '../types/cabinThemes';

interface TreeCanvasProps {
  palette: TreePaletteTheme;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const TreeCanvas: React.FC<TreeCanvasProps> = ({ palette }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef(palette);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width; // 170
    const H = canvas.height; // 230
    const cx = W * 0.5;

    // Pre-render the ultra-realistic pine needle tree onto an offscreen canvas
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const octx = off.getContext('2d');
    if (!octx) return;

    const rng = createRng(25122026);

    // 1. Soft contact shadow on wooden desk beneath clay pot
    const shadow = octx.createRadialGradient(cx + 2, H - 20, 3, cx + 2, H - 20, 36);
    shadow.addColorStop(0, 'rgba(18, 9, 6, 0.68)');
    shadow.addColorStop(1, 'rgba(18, 9, 6, 0)');
    octx.fillStyle = shadow;
    octx.beginPath();
    octx.ellipse(cx + 2, H - 20, 36, 9, 0, 0, Math.PI * 2);
    octx.fill();

    // 2. Smaller terracotta clay pot with organic speckled clay texture
    const potTopY = H - 46;
    const potBotY = H - 20;
    const clayGrad = octx.createLinearGradient(cx - 14, potTopY, cx + 14, potTopY);
    clayGrad.addColorStop(0, '#c4603e');
    clayGrad.addColorStop(0.38, '#d9724e');
    clayGrad.addColorStop(0.75, '#a84a2d');
    clayGrad.addColorStop(1, '#7a331d');
    octx.fillStyle = clayGrad;
    octx.beginPath();
    octx.moveTo(cx - 13, potTopY);
    octx.lineTo(cx - 9, potBotY);
    octx.quadraticCurveTo(cx, potBotY + 3.5, cx + 9, potBotY);
    octx.lineTo(cx + 13, potTopY);
    octx.closePath();
    octx.fill();

    // Clay rim collar
    octx.fillStyle = '#cf6a47';
    octx.beginPath();
    octx.roundRect(cx - 14.5, potTopY - 3, 29, 5, 2);
    octx.fill();

    // Clay speckles & mineral grit texture on pot
    for (let i = 0; i < 48; i++) {
      const px = cx + (rng() - 0.5) * 20;
      const py = potTopY + rng() * (potBotY - potTopY);
      octx.fillStyle = rng() > 0.5 ? 'rgba(72, 26, 14, 0.32)' : 'rgba(245, 196, 168, 0.25)';
      octx.fillRect(px, py, 1.2, 1.2);
    }

    // Dark potting soil & visible woody trunk ("leg" above the clay pot)
    octx.fillStyle = '#26160f';
    octx.beginPath();
    octx.ellipse(cx, potTopY - 2, 11.5, 3, 0, 0, Math.PI * 2);
    octx.fill();

    const trunkGrad = octx.createLinearGradient(cx - 4, 0, cx + 4, 0);
    trunkGrad.addColorStop(0, '#4f2f1f');
    trunkGrad.addColorStop(0.5, '#6b422d');
    trunkGrad.addColorStop(1, '#301b11');
    octx.fillStyle = trunkGrad;
    octx.fillRect(cx - 3.8, 46, 7.6, potTopY - 46);

    // 3. Draw hundreds of realistic pine branches & individual pine needles (back to front)
    const drawNeedleSprig = (
      bx: number,
      by: number,
      angle: number,
      len: number,
      colors: string[]
    ) => {
      const tipX = bx + Math.cos(angle) * len;
      const tipY = by + Math.sin(angle) * len;

      // Woody twig stem
      octx.strokeStyle = 'rgba(56, 36, 24, 0.75)';
      octx.lineWidth = 1.4;
      octx.beginPath();
      octx.moveTo(bx, by);
      octx.lineTo(tipX, tipY);
      octx.stroke();

      // Individual fine pine needles fanning out along the sprig
      const steps = Math.max(8, Math.floor(len * 0.65));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const px = bx + (tipX - bx) * t;
        const py = by + (tipY - by) * t;
        for (const side of [-1, 1]) {
          const nAngle = angle + side * (0.55 + rng() * 0.45);
          const nLen = 5.5 + rng() * 5.5;
          octx.strokeStyle = colors[Math.floor(rng() * colors.length)];
          octx.lineWidth = 0.9 + rng() * 0.55;
          octx.lineCap = 'round';
          octx.beginPath();
          octx.moveTo(px, py);
          octx.lineTo(px + Math.cos(nAngle) * nLen, py + Math.sin(nAngle) * nLen);
          octx.stroke();
        }
      }
    };

    const deepNeedles = ['#11241a', '#162d21', '#1a3527'];
    const midNeedles = ['#1e3f2e', '#264d39', '#2e5942'];
    const litNeedles = ['#3c6949', '#4c7a52', '#64854d'];

    // 11 tiers of organic radiating pine boughs from top (y=34) down to y=134 (leaving trunk & clay pot clearly visible!)
    for (let tier = 0; tier < 11; tier++) {
      const prog = tier / 10;
      const y = 34 + prog * 102;
      const maxSpan = 13 + prog * 46;
      const branchCount = 5 + Math.floor(prog * 7);

      // Back shadow boughs
      for (let b = 0; b < branchCount; b++) {
        const frac = branchCount === 1 ? 0 : b / (branchCount - 1) - 0.5;
        const sideAngle = Math.PI * 0.5 + frac * 1.55 + (rng() - 0.5) * 0.22;
        const len = maxSpan * (0.72 + rng() * 0.28);
        drawNeedleSprig(cx + frac * 7, y + rng() * 5, sideAngle, len, deepNeedles);
      }

      // Front mid & fireplace-lit boughs
      for (let b = 0; b < branchCount; b++) {
        const frac = branchCount === 1 ? 0 : b / (branchCount - 1) - 0.5;
        const sideAngle = Math.PI * 0.5 + frac * 1.45 + (rng() - 0.5) * 0.18;
        const len = maxSpan * (0.68 + rng() * 0.26);
        const isWarmSide = frac > 0.08;
        drawNeedleSprig(
          cx + frac * 5,
          y + 2 + rng() * 4,
          sideAngle,
          len,
          isWarmSide && rng() > 0.35 ? litNeedles : midNeedles
        );
      }
    }

    // Generate fairy-light positions nestled along the pine boughs
    const lights = Array.from({ length: 20 }, (_, i) => {
      const prog = 0.1 + (i / 19) * 0.82;
      const y = 38 + prog * 104;
      const span = (10 + prog * 46) * (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.22);
      return {
        x: cx + span,
        y: y + (i % 3) * 2,
        phase: i * 0.85,
      };
    });

    let frameId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.04;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(off, 0, 0);

      const pal = paletteRef.current;
      const lightColors =
        pal === 'candlelight'
          ? ['#ffe699', '#ffb347', '#fff2c2']
          : pal === 'sugarplum'
            ? ['#a8d8ff', '#f2b5d4', '#e6f4ff']
            : ['#ffe494', '#ffb347', '#ff7b6b', '#8be0b0'];

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < lights.length; i++) {
        const l = lights[i];
        const glow = 0.55 + 0.45 * Math.sin(tick + l.phase);
        const col = lightColors[i % lightColors.length];
        const rg = ctx.createRadialGradient(l.x, l.y, 0.5, l.x, l.y, 8 * glow);
        rg.addColorStop(0, col);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(l.x, l.y, 8 * glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(l.x, l.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={170}
      height={230}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
