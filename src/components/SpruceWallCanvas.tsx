import React, { useEffect, useRef } from 'react';

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface SpruceWallCanvasProps {
  onReady?: () => void;
}

export const SpruceWallCanvas: React.FC<SpruceWallCanvasProps> = ({ onReady }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const rng = createRng(9042026);

    // Base dark cocoa/spruce background
    ctx.fillStyle = '#140d0a';
    ctx.fillRect(0, 0, W, H);

    const plankCount = 11;
    const plankH = H / plankCount;

    const spruceBases = [
      ['#211611', '#1a110d'],
      ['#261913', '#1d130e'],
      ['#1c130f', '#150e0b'],
      ['#241812', '#1b120e'],
      ['#1f1510', '#18100c'],
    ];

    for (let row = 0; row < plankCount; row++) {
      const y0 = row * plankH;
      const y1 = y0 + plankH;

      // Staggered vertical plank joints per row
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

        const pal = spruceBases[(row + s) % spruceBases.length];
        const pGrad = ctx.createLinearGradient(x0, y0, x0, y1);
        pGrad.addColorStop(0, pal[0]);
        pGrad.addColorStop(0.55, pal[1]);
        pGrad.addColorStop(1, '#120b09');
        ctx.fillStyle = pGrad;
        ctx.fillRect(x0, y0, segW, plankH);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, y0, segW, plankH);
        ctx.clip();

        // Fine longitudinal spruce wood-grain fibers
        const fiberCount = Math.floor(segW * 0.22);
        for (let f = 0; f < fiberCount; f++) {
          const fy = y0 + 3 + rng() * (plankH - 6);
          const fx = x0 + rng() * segW;
          const fLen = 45 + rng() * 140;
          const wave = (rng() - 0.5) * 4.5;
          const dark = rng() < 0.62;
          ctx.strokeStyle = dark
            ? `rgba(12, 7, 5, ${0.22 + rng() * 0.25})`
            : `rgba(74, 49, 36, ${0.14 + rng() * 0.16})`;
          ctx.lineWidth = 0.7 + rng() * 1.1;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.quadraticCurveTo(fx + fLen * 0.5, fy + wave, fx + fLen, fy + (rng() - 0.5) * 2);
          ctx.stroke();
        }

        // Authentic dark spruce knots with concentric grain rings
        const knotCount = segW > 320 ? 1 + (rng() < 0.45 ? 1 : 0) : rng() < 0.5 ? 1 : 0;
        for (let k = 0; k < knotCount; k++) {
          const kx = x0 + 45 + rng() * Math.max(40, segW - 90);
          const ky = y0 + 12 + rng() * (plankH - 24);
          const krx = 7 + rng() * 7;
          const kry = 3.2 + rng() * 2.5;

          // Concentric outer grain rings around knot
          for (let ring = 3; ring >= 1; ring--) {
            ctx.strokeStyle = `rgba(14, 9, 7, ${0.28 / ring})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.ellipse(kx, ky, krx + ring * 7, kry + ring * 2.4, (rng() - 0.5) * 0.15, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Dark knot core
          const kGrad = ctx.createRadialGradient(kx, ky, 1, kx, ky, krx);
          kGrad.addColorStop(0, '#0b0605');
          kGrad.addColorStop(0.65, '#190f0b');
          kGrad.addColorStop(1, 'rgba(28, 18, 13, 0)');
          ctx.fillStyle = kGrad;
          ctx.beginPath();
          ctx.ellipse(kx, ky, krx, kry, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle top-edge chamfer highlight on each plank
        ctx.strokeStyle = 'rgba(92, 62, 46, 0.28)';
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

          ctx.strokeStyle = 'rgba(72, 48, 36, 0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0 + 2, y0);
          ctx.lineTo(x0 + 2, y1);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Deep horizontal tongue-and-groove shadow seam between planks
      const seamGrad = ctx.createLinearGradient(0, y1 - 4, 0, y1 + 1);
      seamGrad.addColorStop(0, 'rgba(9, 6, 4, 0)');
      seamGrad.addColorStop(0.55, 'rgba(9, 6, 4, 0.78)');
      seamGrad.addColorStop(1, '#070403');
      ctx.fillStyle = seamGrad;
      ctx.fillRect(0, y1 - 4, W, 5);
    }

    // Subtle top ambient occlusion shadow under ceiling beam
    const topAO = ctx.createLinearGradient(0, 0, 0, 55);
    topAO.addColorStop(0, 'rgba(7, 4, 3, 0.75)');
    topAO.addColorStop(1, 'rgba(7, 4, 3, 0)');
    ctx.fillStyle = topAO;
    ctx.fillRect(0, 0, W, 55);

    // Subtle vignette on far left & right wall edges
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
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={1396}
      height={504}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
