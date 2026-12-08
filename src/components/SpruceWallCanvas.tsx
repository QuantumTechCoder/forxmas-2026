import React, { useEffect, useRef } from 'react';
import type { WallTheme } from '../types/cabinThemes';

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface SpruceWallCanvasProps {
  theme: WallTheme;
  onReady?: () => void;
}

const WALL_PALETTES: Record<
  WallTheme,
  {
    bg: string;
    planks: Array<[string, string]>;
    seam: string;
    grainDark: string;
    grainLight: string;
    highlight: string;
  }
> = {
  spruce: {
    bg: '#140d0a',
    planks: [
      ['#211611', '#1a110d'],
      ['#261913', '#1d130e'],
      ['#1c130f', '#150e0b'],
      ['#241812', '#1b120e'],
      ['#1f1510', '#18100c'],
    ],
    seam: '#120b09',
    grainDark: 'rgba(12, 7, 5, 0.28)',
    grainLight: 'rgba(74, 49, 36, 0.18)',
    highlight: 'rgba(92, 62, 46, 0.28)',
  },
  pinewood: {
    bg: '#2b190f',
    planks: [
      ['#4a2c1a', '#392113'],
      ['#52321e', '#402516'],
      ['#422616', '#331c10'],
      ['#4e2f1c', '#3c2314'],
    ],
    seam: '#24140b',
    grainDark: 'rgba(28, 14, 7, 0.28)',
    grainLight: 'rgba(130, 82, 48, 0.22)',
    highlight: 'rgba(156, 102, 62, 0.3)',
  },
  birch: {
    bg: '#38322d',
    planks: [
      ['#5c534b', '#4a423b'],
      ['#635a52', '#524942'],
      ['#554c45', '#443c36'],
      ['#60574f', '#4e463f'],
    ],
    seam: '#2e2925',
    grainDark: 'rgba(35, 30, 26, 0.24)',
    grainLight: 'rgba(145, 134, 122, 0.22)',
    highlight: 'rgba(182, 170, 156, 0.28)',
  },
  gingerbread: {
    bg: '#24130d',
    planks: [
      ['#3d2015', '#2e170f'],
      ['#452418', '#341b12'],
      ['#361b12', '#29130c'],
      ['#402216', '#301910'],
    ],
    seam: '#1b0d08',
    grainDark: 'rgba(20, 8, 4, 0.3)',
    grainLight: 'rgba(112, 60, 38, 0.2)',
    highlight: 'rgba(140, 82, 52, 0.26)',
  },
};

export const SpruceWallCanvas: React.FC<SpruceWallCanvasProps> = ({ theme, onReady }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width; // 1756 (covers x=44..1800)
    const H = canvas.height;
    const rng = createRng(9042026);
    const palette = WALL_PALETTES[theme];

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, W, H);

    const plankCount = 11;
    const plankH = H / plankCount;

    for (let row = 0; row < plankCount; row++) {
      const y0 = row * plankH;
      const y1 = y0 + plankH;

      const joints = [0];
      let jx = 180 + ((row * 217) % 340);
      while (jx < W - 120) {
        joints.push(jx);
        jx += 380 + Math.floor(rng() * 260);
      }
      joints.push(W);

      for (let s = 0; s < joints.length - 1; s++) {
        const x0 = joints[s];
        const x1 = joints[s + 1];
        const segW = x1 - x0;

        const pal = palette.planks[(row + s) % palette.planks.length];
        const pGrad = ctx.createLinearGradient(x0, y0, x0, y1);
        pGrad.addColorStop(0, pal[0]);
        pGrad.addColorStop(0.55, pal[1]);
        pGrad.addColorStop(1, palette.seam);
        ctx.fillStyle = pGrad;
        ctx.fillRect(x0, y0, segW, plankH);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, y0, segW, plankH);
        ctx.clip();

        // Fine longitudinal wood-grain fibers
        const fiberCount = Math.floor(segW * 0.2);
        for (let f = 0; f < fiberCount; f++) {
          const fy = y0 + 3 + rng() * (plankH - 6);
          const fx = x0 + rng() * segW;
          const fLen = 45 + rng() * 140;
          const wave = (rng() - 0.5) * 4.5;
          ctx.strokeStyle = rng() < 0.62 ? palette.grainDark : palette.grainLight;
          ctx.lineWidth = 0.7 + rng() * 1.1;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.quadraticCurveTo(fx + fLen * 0.5, fy + wave, fx + fLen, fy + (rng() - 0.5) * 2);
          ctx.stroke();
        }

        // Authentic wood knots with concentric grain rings
        const knotCount = segW > 320 ? 1 + (rng() < 0.45 ? 1 : 0) : rng() < 0.5 ? 1 : 0;
        for (let k = 0; k < knotCount; k++) {
          const kx = x0 + 45 + rng() * Math.max(40, segW - 90);
          const ky = y0 + 12 + rng() * (plankH - 24);
          const krx = 7 + rng() * 7;
          const kry = 3.2 + rng() * 2.5;

          for (let ring = 3; ring >= 1; ring--) {
            ctx.strokeStyle = `rgba(14, 9, 7, ${0.24 / ring})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.ellipse(kx, ky, krx + ring * 7, kry + ring * 2.4, (rng() - 0.5) * 0.15, 0, Math.PI * 2);
            ctx.stroke();
          }

          const kGrad = ctx.createRadialGradient(kx, ky, 1, kx, ky, krx);
          kGrad.addColorStop(0, '#0b0605');
          kGrad.addColorStop(0.65, '#190f0b');
          kGrad.addColorStop(1, 'rgba(28, 18, 13, 0)');
          ctx.fillStyle = kGrad;
          ctx.beginPath();
          ctx.ellipse(kx, ky, krx, kry, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Top-edge chamfer highlight
        ctx.strokeStyle = palette.highlight;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + 2);
        ctx.lineTo(x1, y0 + 2);
        ctx.stroke();

        // Vertical plank butt-joint shadow
        if (s > 0) {
          ctx.strokeStyle = 'rgba(8, 5, 4, 0.85)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0, y1);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Deep horizontal tongue-and-groove shadow seam
      const seamGrad = ctx.createLinearGradient(0, y1 - 4, 0, y1 + 1);
      seamGrad.addColorStop(0, 'rgba(9, 6, 4, 0)');
      seamGrad.addColorStop(0.55, 'rgba(9, 6, 4, 0.78)');
      seamGrad.addColorStop(1, '#070403');
      ctx.fillStyle = seamGrad;
      ctx.fillRect(0, y1 - 4, W, 5);
    }

    // Subtle ambient occlusion under ceiling beam & corners
    const topAO = ctx.createLinearGradient(0, 0, 0, 55);
    topAO.addColorStop(0, 'rgba(7, 4, 3, 0.75)');
    topAO.addColorStop(1, 'rgba(7, 4, 3, 0)');
    ctx.fillStyle = topAO;
    ctx.fillRect(0, 0, W, 55);

    const leftAO = ctx.createLinearGradient(0, 0, 80, 0);
    leftAO.addColorStop(0, 'rgba(7, 4, 3, 0.55)');
    leftAO.addColorStop(1, 'rgba(7, 4, 3, 0)');
    ctx.fillStyle = leftAO;
    ctx.fillRect(0, 0, 80, H);

    const rightAO = ctx.createLinearGradient(W - 90, 0, W, 0);
    rightAO.addColorStop(0, 'rgba(7, 4, 3, 0)');
    rightAO.addColorStop(1, 'rgba(7, 4, 3, 0.52)');
    ctx.fillStyle = rightAO;
    ctx.fillRect(W - 90, 0, 90, H);

    requestAnimationFrame(() => {
      onReadyRef.current?.();
    });
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      width={1756}
      height={504}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
