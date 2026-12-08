import React, { useEffect, useRef } from 'react';
import type { WeatherMode } from '../audio/cozyAudio';

interface WindowSnowCanvasProps {
  weather: WeatherMode;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  layer: 0 | 1 | 2; // 0 = far, 1 = mid, 2 = near
  alpha: number;
  wobblePhase: number;
  wobbleSpeed: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

export const WindowSnowCanvas: React.FC<WindowSnowCanvasProps> = ({ weather }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherRef = useRef<WeatherMode>(weather);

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

    // Generate static twinkling stars
    const stars: Star[] = Array.from({ length: 58 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H * 0.72),
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.035,
    }));

    // Generate max pool of snowflakes for smooth transitions
    const MAX_FLAKES = 180;
    const flakes: Snowflake[] = Array.from({ length: MAX_FLAKES }, (_, i) => {
      const layer = (i % 3) as 0 | 1 | 2;
      const baseR = layer === 0 ? 1.1 : layer === 1 ? 2.1 : 3.3;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        radius: baseR + Math.random() * 0.9,
        speedY: (layer + 1) * (0.4 + Math.random() * 0.45),
        speedX: (Math.random() - 0.5) * 0.4,
        layer,
        alpha: layer === 0 ? 0.45 : layer === 1 ? 0.72 : 0.92,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.015 + Math.random() * 0.025,
      };
    });

    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let frameId = 0;
    let tick = 0;
    let currentDensity = weatherRef.current === 'blizzard' ? 180 : weatherRef.current === 'flurries' ? 65 : 0;

    const render = () => {
      tick += 1;
      const mode = weatherRef.current;

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      if (mode === 'clear') {
        skyGrad.addColorStop(0, '#090d1a');
        skyGrad.addColorStop(0.6, '#131d36');
        skyGrad.addColorStop(1, '#1e2c45');
      } else if (mode === 'blizzard') {
        skyGrad.addColorStop(0, '#101521');
        skyGrad.addColorStop(0.65, '#1b2333');
        skyGrad.addColorStop(1, '#263042');
      } else {
        skyGrad.addColorStop(0, '#0d1322');
        skyGrad.addColorStop(0.65, '#172238');
        skyGrad.addColorStop(1, '#22314a');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Stars (brightest in clear mode, soft in flurries, faint in blizzard)
      const starVisibility = mode === 'clear' ? 1 : mode === 'flurries' ? 0.55 : 0.15;
      for (const s of stars) {
        s.phase += s.speed;
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
        ctx.fillStyle = `rgba(255, 245, 224, ${twinkle * starVisibility})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crescent Moon
      const moonAlpha = mode === 'clear' ? 0.95 : mode === 'flurries' ? 0.65 : 0.25;
      ctx.save();
      ctx.globalAlpha = moonAlpha;
      ctx.fillStyle = '#ffe9b8';
      ctx.beginPath();
      ctx.arc(W * 0.76, H * 0.2, 20, 0, Math.PI * 2);
      ctx.fill();
      // Cutout for crescent
      ctx.fillStyle = mode === 'clear' ? '#0c1223' : mode === 'flurries' ? '#111829' : '#141a28';
      ctx.beginPath();
      ctx.arc(W * 0.76 + 8, H * 0.2 - 5, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Occasional shooting star in clear starry night
      if (mode === 'clear' && !shootingStar && Math.random() < 0.008) {
        shootingStar = {
          x: W * (0.15 + Math.random() * 0.5),
          y: H * (0.08 + Math.random() * 0.22),
          vx: 3.8 + Math.random() * 2,
          vy: 1.6 + Math.random() * 1.2,
          life: 1.0,
        };
      }
      if (shootingStar) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 244, 214, ${shootingStar.life})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 8, shootingStar.y - shootingStar.vy * 8);
        ctx.stroke();
        ctx.restore();
        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 0.035;
        if (shootingStar.life <= 0) shootingStar = null;
      }

      // Distant snowy hills & pine silhouettes
      ctx.fillStyle = '#141e2b';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.8);
      ctx.quadraticCurveTo(W * 0.3, H * 0.72, W * 0.62, H * 0.79);
      ctx.quadraticCurveTo(W * 0.85, H * 0.84, W, H * 0.76);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Foreground snowy hill
      ctx.fillStyle = '#1f2d3d';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.88);
      ctx.quadraticCurveTo(W * 0.45, H * 0.81, W, H * 0.89);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Smoothly interpolate active flake count
      const targetDensity = mode === 'blizzard' ? MAX_FLAKES : mode === 'flurries' ? 68 : 0;
      currentDensity += (targetDensity - currentDensity) * 0.05;
      const activeCount = Math.round(currentDensity);

      const windX = mode === 'blizzard' ? -2.8 - Math.sin(tick * 0.02) * 0.9 : mode === 'flurries' ? -0.35 : 0;
      const speedMult = mode === 'blizzard' ? 2.4 : 1.0;

      for (let i = 0; i < activeCount; i++) {
        const f = flakes[i];
        f.wobblePhase += f.wobbleSpeed;
        const parallax = f.layer === 0 ? 0.55 : f.layer === 1 ? 0.9 : 1.35;

        f.y += f.speedY * speedMult;
        f.x += (f.speedX + windX * parallax + Math.sin(f.wobblePhase) * 0.45 * parallax);

        if (f.y > H + 6) {
          f.y = -6;
          f.x = Math.random() * W;
        }
        if (f.x < -8) f.x = W + 6;
        if (f.x > W + 8) f.x = -6;

        ctx.fillStyle = `rgba(242, 247, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={340}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
