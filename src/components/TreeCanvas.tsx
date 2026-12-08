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

    // 1. Soft contact shadow on wooden desk
    const shadow = octx.createRadialGradient(cx + 3, H - 16, 4, cx + 3, H - 16, 52);
    shadow.addColorStop(0, 'rgba(18, 9, 6, 0.65)');
    shadow.addColorStop(1, 'rgba(18, 9, 6, 0)');
    octx.fillStyle = shadow;
    octx.beginPath();
    octx.ellipse(cx + 3, H - 16, 52, 12, 0, 0, Math.PI * 2);
    octx.fill();

    // 2. Turned wooden pot / pedestal stand + woody trunk
    const potGrad = octx.createLinearGradient(cx - 20, H - 40, cx + 20, H - 40);
    potGrad.addColorStop(0, '#472a1c');
    potGrad.addColorStop(0.45, '#6e432d');
    potGrad.addColorStop(1, '#331d13');
    octx.fillStyle = potGrad;
    octx.beginPath();
    octx.moveTo(cx - 19, H - 40);
    octx.lineTo(cx - 14, H - 16);
    octx.quadraticCurveTo(cx, H - 11, cx + 14, H - 16);
    octx.lineTo(cx + 19, H - 40);
    octx.closePath();
    octx.fill();

    octx.fillStyle = '#7d4d34';
    octx.beginPath();
    octx.ellipse(cx, H - 40, 20, 5.5, 0, 0, Math.PI * 2);
    octx.fill();

    // Central woody trunk
    octx.fillStyle = '#361f14';
    octx.fillRect(cx - 4, 48, 8, H - 86);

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

    // 11 tiers of organic radiating pine boughs from top (y=36) to bottom (y=178)
    for (let tier = 0; tier < 11; tier++) {
      const prog = tier / 10;
      const y = 38 + prog * 134;
      const maxSpan = 14 + prog * 54;
      const branchCount = 5 + Math.floor(prog * 7);

      // Back shadow boughs
      for (let b = 0; b < branchCount; b++) {
        const frac = branchCount === 1 ? 0 : b / (branchCount - 1) - 0.5;
        const sideAngle = Math.PI * 0.5 + frac * 1.45 + (rng() - 0.5) * 0.25;
        const len = maxSpan * (0.75 + rng() * 0.35);
        drawNeedleSprig(cx + frac * 8, y + rng() * 6, sideAngle, len, deepNeedles);
      }

      // Front mid & fireplace-lit boughs
      for (let b = 0; b < branchCount; b++) {
        const frac = branchCount === 1 ? 0 : b / (branchCount - 1) - 0.5;
        const sideAngle = Math.PI * 0.5 + frac * 1.35 + (rng() - 0.5) * 0.2;
        const len = maxSpan * (0.7 + rng() * 0.32);
        const isWarmSide = frac > 0.08;
        drawNeedleSprig(
          cx + frac * 6,
          y + 2 + rng() * 5,
          sideAngle,
          len,
          isWarmSide && rng() > 0.35 ? litNeedles : midNeedles
        );
      }
    }

    // Generate fairy-light positions nestled along the pine boughs
    const lights = Array.from({ length: 20 }, (_, i) => {
      const prog = 0.1 + (i / 19) * 0.82;
      const y = 42 + prog * 130;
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
