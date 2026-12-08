import React, { useEffect, useRef } from 'react';

interface FireCanvasProps {
  fireOn: boolean;
}

interface FlameParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  seed: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export const FireCanvas: React.FC<FireCanvasProps> = ({ fireOn }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireOnRef = useRef(fireOn);

  useEffect(() => {
    fireOnRef.current = fireOn;
  }, [fireOn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const flames: FlameParticle[] = [];
    const sparks: Spark[] = [];
    let intensity = fireOnRef.current ? 1 : 0;
    let time = 0;
    let frameId = 0;

    const spawnFlame = (spreadX: number) => {
      // Concentrate hotter core near center, wider thick base along logs
      const bias = (Math.random() + Math.random()) * 0.5 - 0.5;
      const x = W * 0.5 + bias * spreadX;
      const y = H * 0.89 + (Math.random() - 0.5) * 12;
      flames.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(1.45 + Math.random() * 1.55),
        radius: 18 + Math.random() * 20,
        life: 0,
        maxLife: 34 + Math.random() * 28,
        seed: Math.random() * Math.PI * 2,
      });
    };

    const spawnSpark = () => {
      sparks.push({
        x: W * 0.5 + (Math.random() - 0.5) * 68,
        y: H * 0.86 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(1.6 + Math.random() * 2.1),
        life: 0,
        maxLife: 38 + Math.random() * 44,
        size: 0.9 + Math.random() * 1.4,
      });
    };

    const render = () => {
      time += 0.06;
      const target = fireOnRef.current ? 1 : 0;
      intensity += (target - intensity) * 0.08;

      ctx.clearRect(0, 0, W, H);

      if (intensity < 0.01 && flames.length === 0 && sparks.length === 0) {
        frameId = requestAnimationFrame(render);
        return;
      }

      // Spawn dense, thick flame plumes along the logs
      if (intensity > 0.05) {
        const count = Math.round(12 * intensity);
        for (let i = 0; i < count; i++) {
          spawnFlame(86);
        }
        if (Math.random() < 0.35 * intensity) {
          spawnSpark();
        }
      }

      // 1. Rich glowing ember bed & hearth heat behind the thick flames
      if (intensity > 0.02) {
        const pulse = 0.9 + Math.sin(time * 2.3) * 0.06 + Math.sin(time * 5.1) * 0.04;
        const glow = ctx.createRadialGradient(W * 0.5, H * 0.8, 10, W * 0.5, H * 0.7, 88);
        glow.addColorStop(0, `rgba(255, 210, 110, ${0.55 * intensity * pulse})`);
        glow.addColorStop(0.45, `rgba(240, 100, 28, ${0.34 * intensity * pulse})`);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
      }

      // 2. Additive blackbody-colored volumetric flames
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = flames.length - 1; i >= 0; i--) {
        const p = flames[i];
        p.life += 1;
        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          flames.splice(i, 1);
          continue;
        }

        // Thermal buoyancy + natural turbulent curl
        const curl = Math.sin(time * 1.8 + p.seed + p.y * 0.07) * 0.35;
        // Pull flame tongues slightly inward as they taper near the top
        const inward = (W * 0.5 - p.x) * 0.018;
        p.vx = p.vx * 0.96 + curl * 0.22 + inward;
        p.vy *= 0.992;
        p.x += p.vx;
        p.y += p.vy;

        const r = p.radius * (1 - progress * 0.52);
        if (r <= 0.8) continue;

        const alpha = Math.sin(progress * Math.PI) * 0.36 * intensity;

        // Blackbody temperature gradient: white-gold core -> amber -> deep orange-red
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r);
        if (progress < 0.28) {
          g.addColorStop(0, `rgba(255, 250, 225, ${alpha * 1.35})`);
          g.addColorStop(0.35, `rgba(255, 200, 85, ${alpha})`);
          g.addColorStop(0.75, `rgba(235, 95, 22, ${alpha * 0.55})`);
          g.addColorStop(1, 'rgba(180, 35, 10, 0)');
        } else if (progress < 0.65) {
          g.addColorStop(0, `rgba(255, 215, 105, ${alpha * 1.1})`);
          g.addColorStop(0.45, `rgba(245, 115, 30, ${alpha * 0.8})`);
          g.addColorStop(1, 'rgba(170, 30, 8, 0)');
        } else {
          g.addColorStop(0, `rgba(240, 105, 28, ${alpha * 0.85})`);
          g.addColorStop(0.55, `rgba(185, 42, 12, ${alpha * 0.5})`);
          g.addColorStop(1, 'rgba(90, 15, 5, 0)');
        }

        ctx.fillStyle = g;
        ctx.beginPath();
        // Slightly vertically stretched flame puff
        ctx.ellipse(p.x, p.y, r * 0.85, r * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Rising glowing embers & sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        const progress = s.life / s.maxLife;
        if (progress >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx += (Math.random() - 0.5) * 0.16;
        s.x += s.vx;
        s.y += s.vy;

        const a = (1 - progress) * 0.9 * Math.max(0.25, intensity);
        ctx.fillStyle = progress < 0.5 ? `rgba(255, 232, 150, ${a})` : `rgba(255, 125, 40, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      frameId = requestAnimationFrame(render);
    };

    // Pre-warm particle pool so thick fire is immediately blazing on load
    if (fireOnRef.current) {
      for (let step = 0; step < 42; step++) {
        for (let i = 0; i < 12; i++) spawnFlame(86);
        for (let i = flames.length - 1; i >= 0; i--) {
          const p = flames[i];
          p.life += 1;
          p.x += p.vx;
          p.y += p.vy;
          if (p.life >= p.maxLife) flames.splice(i, 1);
        }
      }
    }

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={150}
      height={186}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
