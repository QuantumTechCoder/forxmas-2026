import React, { useEffect, useRef } from 'react';
import type { WeatherMode } from '../audio/cozyAudio';
import type { TimeOfDayTheme, WindowSceneTheme } from '../types/cabinThemes';

interface WindowSnowCanvasProps {
  weather: WeatherMode;
  windowScene: WindowSceneTheme;
  timeOfDay: TimeOfDayTheme;
  shootingStarTick?: number;
  fireworksActive?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  layer: 0 | 1 | 2;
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

const SKY_GRADIENTS: Record<TimeOfDayTheme, [string, string, string]> = {
  midnight: ['#090d1a', '#131d36', '#1e2c45'],
  frostyDawn: ['#2a3b5c', '#6e6a8a', '#d99b82'],
  winterDusk: ['#17142b', '#4d2b48', '#b86146'],
  goldenAfternoon: ['#3d6596', '#6994bd', '#a7c5de'],
};

export const WindowSnowCanvas: React.FC<WindowSnowCanvasProps> = ({
  weather,
  windowScene,
  timeOfDay,
  shootingStarTick = 0,
  fireworksActive = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherRef = useRef<WeatherMode>(weather);
  const sceneRef = useRef<WindowSceneTheme>(windowScene);
  const timeRef = useRef<TimeOfDayTheme>(timeOfDay);
  const manualStarRef = useRef(0);
  const fireworksRef = useRef(fireworksActive);

  useEffect(() => {
    fireworksRef.current = fireworksActive;
  }, [fireworksActive]);

  useEffect(() => {
    if (shootingStarTick > 0) {
      manualStarRef.current += 1;
    }
  }, [shootingStarTick]);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  useEffect(() => {
    sceneRef.current = windowScene;
  }, [windowScene]);

  useEffect(() => {
    timeRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const stars: Star[] = Array.from({ length: 58 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H * 0.72),
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.035,
    }));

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
    let sleighX = -80;
    let frameId = 0;
    let tick = 0;
    let currentDensity =
      weatherRef.current === 'blizzard' ? 180 : weatherRef.current === 'flurries' ? 65 : 0;

    const drawPine = (px: number, py: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(px, py - h);
      ctx.lineTo(px - h * 0.36, py);
      ctx.lineTo(px + h * 0.36, py);
      ctx.closePath();
      ctx.fill();
    };

    const render = () => {
      tick += 1;
      const mode = weatherRef.current;
      const scene = sceneRef.current;
      const tod = timeRef.current;

      // Sky gradient based on Time of Day
      const skyStops = SKY_GRADIENTS[tod];
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, skyStops[0]);
      skyGrad.addColorStop(0.62, skyStops[1]);
      skyGrad.addColorStop(1, skyStops[2]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Stars (visible at night & dusk, faint at dawn, hidden in afternoon)
      const baseStarVis =
        tod === 'midnight' ? 1 : tod === 'winterDusk' ? 0.55 : tod === 'frostyDawn' ? 0.25 : 0;
      const weatherStarMult = mode === 'clear' ? 1 : mode === 'flurries' ? 0.6 : 0.18;
      const starVisibility = baseStarVis * weatherStarMult;

      if (starVisibility > 0.02) {
        for (const s of stars) {
          s.phase += s.speed;
          const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
          ctx.fillStyle = `rgba(255, 245, 224, ${twinkle * starVisibility})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Aurora Borealis scene
      if (scene === 'aurora') {
        ctx.save();
        for (let band = 0; band < 3; band++) {
          const grad = ctx.createLinearGradient(0, 40, W, 170);
          grad.addColorStop(0, band === 1 ? 'rgba(255, 190, 90, 0.22)' : 'rgba(72, 224, 164, 0.28)');
          grad.addColorStop(0.5, 'rgba(98, 240, 185, 0.32)');
          grad.addColorStop(1, 'rgba(60, 170, 220, 0.14)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 110 + band * 18);
          for (let x = 0; x <= W; x += 20) {
            const y = 75 + band * 22 + Math.sin(x * 0.022 + tick * 0.025 + band) * 22;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(W, 185 + band * 15);
          ctx.lineTo(0, 185 + band * 15);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Moon or Winter Sun
      if (tod === 'goldenAfternoon') {
        const sunGrad = ctx.createRadialGradient(W * 0.76, H * 0.24, 4, W * 0.76, H * 0.24, 42);
        sunGrad.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
        sunGrad.addColorStop(0.4, 'rgba(255, 218, 130, 0.45)');
        sunGrad.addColorStop(1, 'rgba(255, 218, 130, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(W * 0.76, H * 0.24, 42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const moonAlpha = mode === 'clear' ? 0.95 : mode === 'flurries' ? 0.68 : 0.28;
        ctx.save();
        ctx.globalAlpha = moonAlpha;
        ctx.fillStyle = '#ffe9b8';
        ctx.beginPath();
        ctx.arc(W * 0.76, H * 0.2, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skyStops[0];
        ctx.beginPath();
        ctx.arc(W * 0.76 + 8, H * 0.2 - 5, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Santa's Sleigh & Reindeer flying silhouette
      if (scene === 'santasSleigh') {
        sleighX += 0.45;
        if (sleighX > W + 90) sleighX = -90;
        const sy = H * 0.28 + Math.sin(sleighX * 0.03) * 8;
        ctx.save();
        ctx.fillStyle = 'rgba(20, 14, 18, 0.85)';
        // Sleigh body & runners
        ctx.fillRect(sleighX, sy, 22, 8);
        ctx.fillRect(sleighX - 3, sy + 9, 26, 2);
        // Tiny Santa hat silhouette
        ctx.beginPath();
        ctx.arc(sleighX + 10, sy - 3, 4, 0, Math.PI * 2);
        ctx.fill();
        // Reindeer silhouettes ahead
        for (let r = 0; r < 3; r++) {
          const rx = sleighX + 32 + r * 14;
          const ry = sy - 2 + Math.sin(tick * 0.15 + r) * 2;
          ctx.fillRect(rx, ry, 8, 4);
          ctx.fillRect(rx + 6, ry - 4, 3, 5);
        }
        ctx.restore();
      }

      // Occasional shooting star in clear night or triggered by Dec 20 Constellation Stargazer
      if (
        (manualStarRef.current > 0 || (tod === 'midnight' && mode === 'clear' && Math.random() < 0.008)) &&
        !shootingStar
      ) {
        if (manualStarRef.current > 0) manualStarRef.current -= 1;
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

      // Window Fireworks Display (triggered by Schrödinger's Secret Santa)
      if (fireworksRef.current) {
        const colors = ['#ffb347', '#ff6b6b', '#8ce0b3', '#9fd3ff', '#ffe494'];
        for (let b = 0; b < 3; b++) {
          const cycle = (tick + b * 29) % 88;
          const bx = 56 + ((b * 83 + Math.floor((tick + b * 29) / 88) * 47) % 168);
          const by = 44 + ((b * 37 + Math.floor((tick + b * 29) / 88) * 23) % 88);
          const progress = cycle / 88;
          const col = colors[(b + Math.floor((tick + b * 29) / 88)) % colors.length];
          if (progress < 0.78) {
            const p = progress / 0.78;
            const alpha = (1 - p) * 0.92;
            const maxR = 26 + (b % 2) * 10;
            for (let s = 0; s < 14; s++) {
              const ang = (s / 14) * Math.PI * 2 + b * 0.4;
              const dist = p * maxR;
              const sx = bx + Math.cos(ang) * dist;
              const sy = by + Math.sin(ang) * dist + p * p * 10;
              ctx.globalAlpha = alpha;
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.arc(sx, sy, 1.8 * (1 - p * 0.4), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
        }
      }

      // Distant snowy hills
      const farHill = tod === 'goldenAfternoon' ? '#6a8299' : '#141e2b';
      const nearHill = tod === 'goldenAfternoon' ? '#95adc2' : '#1f2d3d';

      ctx.fillStyle = farHill;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.8);
      ctx.quadraticCurveTo(W * 0.3, H * 0.72, W * 0.62, H * 0.79);
      ctx.quadraticCurveTo(W * 0.85, H * 0.84, W, H * 0.76);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Scene-specific valley details
      if (scene === 'alpinePines' || scene === 'aurora' || scene === 'santasSleigh') {
        drawPine(42, H * 0.82, 42, farHill);
        drawPine(74, H * 0.84, 34, farHill);
        drawPine(232, H * 0.82, 46, farHill);
        drawPine(264, H * 0.83, 32, farHill);
      } else if (scene === 'northPoleVillage') {
        // Tiny snowy cottages with warm glowing Christmas windows
        const cottages = [
          { x: 48, y: H * 0.79, w: 32, h: 20 },
          { x: 118, y: H * 0.81, w: 28, h: 18 },
          { x: 215, y: H * 0.78, w: 36, h: 22 },
        ];
        cottages.forEach((c) => {
          ctx.fillStyle = '#2b1d17';
          ctx.fillRect(c.x, c.y, c.w, c.h);
          // Snowy roof
          ctx.fillStyle = '#e8eff7';
          ctx.beginPath();
          ctx.moveTo(c.x - 4, c.y);
          ctx.lineTo(c.x + c.w * 0.5, c.y - 12);
          ctx.lineTo(c.x + c.w + 4, c.y);
          ctx.closePath();
          ctx.fill();
          // Warm glowing windows
          ctx.fillStyle = '#ffb347';
          ctx.fillRect(c.x + 6, c.y + 6, 7, 7);
          ctx.fillRect(c.x + c.w - 13, c.y + 6, 7, 7);
        });
      }

      // Foreground snowy hill
      ctx.fillStyle = nearHill;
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

      const windX =
        mode === 'blizzard' ? -2.8 - Math.sin(tick * 0.02) * 0.9 : mode === 'flurries' ? -0.35 : 0;
      const speedMult = mode === 'blizzard' ? 2.4 : 1.0;

      for (let i = 0; i < activeCount; i++) {
        const f = flakes[i];
        f.wobblePhase += f.wobbleSpeed;
        const parallax = f.layer === 0 ? 0.55 : f.layer === 1 ? 0.9 : 1.35;

        f.y += f.speedY * speedMult;
        f.x += f.speedX + windX * parallax + Math.sin(f.wobblePhase) * 0.45 * parallax;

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
