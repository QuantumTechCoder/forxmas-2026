import React, { useEffect, useRef } from 'react';

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface StonePoly {
  pts: Array<[number, number]>;
  base: [string, string]; // light, dark
  warmRim?: boolean;
}

export const FireplaceStoneCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width; // 324 (covers x=768..1092)
    const H = canvas.height; // 570 (covers y=42..612)
    const rng = createRng(12252026);

    // Local coordinates relative to x0=768, y0=42
    const ox = -768;
    const oy = -42;

    // 1. Draw recessed sandy mortar bed for chimney breast & surround body
    const drawMortar = () => {
      ctx.fillStyle = '#18110e';
      // Chimney breast
      ctx.fillRect(814 + ox, 42 + oy, 232, 298);
      // Surround body
      ctx.beginPath();
      ctx.roundRect(770 + ox, 352 + oy, 320, 258, 6);
      ctx.fill();

      // Subtle sandy mortar grain
      for (let i = 0; i < 2400; i++) {
        const mx = rng() * W;
        const my = rng() * H;
        ctx.fillStyle = rng() > 0.5 ? 'rgba(65, 48, 38, 0.25)' : 'rgba(8, 5, 4, 0.35)';
        ctx.fillRect(mx, my, 1.5, 1.5);
      }
    };
    drawMortar();

    const stoneTones: Array<[string, string]> = [
      ['#635046', '#332722'],
      ['#54433b', '#2b201c'],
      ['#6b574b', '#3a2c26'],
      ['#4b3c35', '#251c18'],
      ['#5c4a41', '#2f241f'],
    ];

    const traceRoundedPoly = (pts: Array<[number, number]>, radius = 7) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[(i - 1 + pts.length) % pts.length];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];

        const v1x = p0[0] - p1[0];
        const v1y = p0[1] - p1[1];
        const v2x = p2[0] - p1[0];
        const v2y = p2[1] - p1[1];
        const d1 = Math.hypot(v1x, v1y) || 1;
        const d2 = Math.hypot(v2x, v2y) || 1;
        const r = Math.min(radius, d1 * 0.35, d2 * 0.35);

        const a1x = p1[0] + (v1x / d1) * r;
        const a1y = p1[1] + (v1y / d1) * r;
        const a2x = p1[0] + (v2x / d2) * r;
        const a2y = p1[1] + (v2y / d2) * r;

        if (i === 0) ctx.moveTo(a1x, a1y);
        else ctx.lineTo(a1x, a1y);
        ctx.quadraticCurveTo(p1[0], p1[1], a2x, a2y);
      }
      ctx.closePath();
    };

    const drawRealisticStone = (stone: StonePoly) => {
      const pts = stone.pts.map(([x, y]): [number, number] => [x + ox, y + oy]);
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }

      // Drop shadow into mortar crevice
      ctx.save();
      ctx.translate(1.5, 2.5);
      traceRoundedPoly(pts, 7);
      ctx.fillStyle = 'rgba(6, 4, 3, 0.72)';
      ctx.fill();
      ctx.restore();

      // Main 3D stone body gradient
      ctx.save();
      traceRoundedPoly(pts, 7);
      const grad = ctx.createLinearGradient(minX, minY, maxX, maxY);
      grad.addColorStop(0, stone.base[0]);
      grad.addColorStop(0.55, stone.base[1]);
      grad.addColorStop(1, '#201714');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.clip();

      // Soft cloudy mineral variation inside stone
      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      const rad = Math.max(maxX - minX, maxY - minY) * 0.65;
      const innerGlow = ctx.createRadialGradient(
        cx - rad * 0.2,
        cy - rad * 0.2,
        2,
        cx,
        cy,
        rad
      );
      innerGlow.addColorStop(0, 'rgba(135, 110, 94, 0.24)');
      innerGlow.addColorStop(1, 'rgba(18, 12, 10, 0.35)');
      ctx.fillStyle = innerGlow;
      ctx.fillRect(minX - 2, minY - 2, maxX - minX + 4, maxY - minY + 4);

      // Mineral speckles & micro-pitting
      const area = (maxX - minX) * (maxY - minY);
      const speckles = Math.floor(area * 0.045);
      for (let i = 0; i < speckles; i++) {
        const sx = minX + rng() * (maxX - minX);
        const sy = minY + rng() * (maxY - minY);
        const sz = 0.7 + rng() * 1.6;
        ctx.fillStyle =
          rng() > 0.45 ? 'rgba(20, 14, 11, 0.38)' : 'rgba(155, 130, 112, 0.22)';
        ctx.beginPath();
        ctx.arc(sx, sy, sz, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle hairline mineral vein / stone fracture
      if (rng() < 0.75) {
        const vx0 = minX + rng() * (maxX - minX) * 0.4;
        const vy0 = minY + rng() * (maxY - minY);
        const vx1 = vx0 + 12 + rng() * 24;
        const vy1 = vy0 + (rng() - 0.5) * 14;
        ctx.strokeStyle = 'rgba(15, 10, 8, 0.38)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(vx0, vy0);
        ctx.quadraticCurveTo((vx0 + vx1) * 0.5, vy0 + (rng() - 0.5) * 8, vx1, vy1);
        ctx.stroke();
      }

      // Top-left 3D beveled stone edge catch-light
      ctx.strokeStyle = 'rgba(165, 138, 118, 0.24)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Warm amber firelight bounce on inner firebox-facing stones
      if (stone.warmRim) {
        const fireRim = ctx.createRadialGradient(
          930 + ox,
          520 + oy,
          20,
          930 + ox,
          500 + oy,
          170
        );
        fireRim.addColorStop(0, 'rgba(255, 155, 65, 0.28)');
        fireRim.addColorStop(1, 'rgba(255, 120, 35, 0)');
        ctx.fillStyle = fireRim;
        ctx.fillRect(minX - 2, minY - 2, maxX - minX + 4, maxY - minY + 4);
      }

      ctx.restore();
    };

    const pick = (i: number) => stoneTones[i % stoneTones.length];

    const stones: StonePoly[] = [
      // Chimney breast river stones
      { pts: [[820, 47], [886, 45], [894, 77], [818, 81]], base: pick(0) },
      { pts: [[897, 45], [972, 47], [968, 82], [896, 78]], base: pick(1) },
      { pts: [[975, 47], [1039, 45], [1040, 84], [971, 82]], base: pick(2) },

      { pts: [[818, 84], [869, 82], [875, 117], [818, 121]], base: pick(3) },
      { pts: [[878, 82], [947, 84], [954, 122], [877, 118]], base: pick(0) },
      { pts: [[957, 84], [1040, 86], [1038, 124], [956, 122]], base: pick(4) },

      { pts: [[818, 124], [904, 122], [908, 162], [818, 161]], base: pick(2) },
      { pts: [[911, 124], [982, 126], [976, 164], [910, 162]], base: pick(1) },
      { pts: [[985, 126], [1040, 128], [1040, 166], [979, 164]], base: pick(0) },

      { pts: [[818, 164], [872, 166], [878, 204], [818, 206]], base: pick(4) },
      { pts: [[881, 166], [958, 166], [952, 208], [880, 204]], base: pick(2) },
      { pts: [[961, 168], [1040, 168], [1040, 208], [955, 208]], base: pick(3) },

      { pts: [[818, 210], [912, 208], [908, 248], [818, 250]], base: pick(0) },
      { pts: [[915, 210], [988, 212], [982, 252], [911, 248]], base: pick(4) },
      { pts: [[991, 212], [1040, 212], [1040, 252], [985, 252]], base: pick(1) },

      { pts: [[818, 254], [886, 252], [892, 292], [818, 294]], base: pick(3) },
      { pts: [[895, 254], [970, 254], [964, 294], [894, 292]], base: pick(2) },
      { pts: [[973, 256], [1040, 256], [1040, 294], [967, 294]], base: pick(1) },

      { pts: [[818, 297], [928, 295], [924, 333], [818, 333]], base: pick(0) },
      { pts: [[931, 297], [1040, 297], [1040, 333], [927, 333]], base: pick(4) },

      // Left surround pillar
      { pts: [[774, 366], [839, 368], [842, 411], [772, 413]], base: pick(2), warmRim: true },
      { pts: [[772, 416], [844, 414], [840, 459], [774, 463]], base: pick(1), warmRim: true },
      { pts: [[774, 466], [842, 462], [846, 509], [772, 511]], base: pick(0), warmRim: true },
      { pts: [[772, 514], [844, 512], [840, 560], [774, 562]], base: pick(4), warmRim: true },
      { pts: [[774, 565], [844, 563], [846, 608], [772, 608]], base: pick(3), warmRim: true },

      // Right surround pillar
      { pts: [[1021, 368], [1086, 366], [1088, 413], [1018, 411]], base: pick(0), warmRim: true },
      { pts: [[1016, 414], [1088, 416], [1086, 463], [1020, 459]], base: pick(3), warmRim: true },
      { pts: [[1018, 462], [1086, 466], [1088, 511], [1014, 509]], base: pick(2), warmRim: true },
      { pts: [[1016, 512], [1088, 514], [1086, 562], [1020, 560]], base: pick(1), warmRim: true },
      { pts: [[1016, 563], [1086, 565], [1088, 608], [1014, 608]], base: pick(4), warmRim: true },

      // Upper corner & arch voussoir stones + keystone
      { pts: [[842, 368], [896, 366], [892, 405], [844, 411]], base: pick(1) },
      { pts: [[964, 366], [1018, 368], [1016, 411], [968, 405]], base: pick(2) },

      { pts: [[844, 413], [876, 395], [888, 425], [854, 442]], base: pick(0), warmRim: true },
      { pts: [[878, 393], [912, 383], [916, 417], [890, 423]], base: pick(4), warmRim: true },
      { pts: [[914, 381], [946, 381], [944, 417], [916, 417]], base: pick(2), warmRim: true },
      { pts: [[948, 383], [982, 393], [970, 423], [944, 417]], base: pick(1), warmRim: true },
      { pts: [[984, 395], [1016, 413], [1006, 442], [972, 425]], base: pick(0), warmRim: true },
    ];

    stones.forEach(drawRealisticStone);

    // Cut out the recessed arched firebox opening cleanly so the SVG firebox sits inside
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(848 + ox, 608 + oy);
    ctx.lineTo(848 + ox, 452 + oy);
    ctx.quadraticCurveTo(848 + ox, 414 + oy, 930 + ox, 414 + oy);
    ctx.quadraticCurveTo(1012 + ox, 414 + oy, 1012 + ox, 452 + oy);
    ctx.lineTo(1012 + ox, 608 + oy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={324}
      height={570}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
