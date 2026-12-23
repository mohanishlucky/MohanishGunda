import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface SnowfallOverlayProps {
  isDark: boolean;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
}

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const flakeCount = Math.min(95, Math.max(45, Math.floor(width / 16)));
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: idx % 7 === 0 ? 2.4 + Math.random() * 1.4 : 1 + Math.random() * 1.6,
      vy: 18 + Math.random() * 34,
      vx: -6 + Math.random() * 12,
      swayAmp: 10 + Math.random() * 20,
      swaySpeed: 0.45 + Math.random() * 0.85,
      phase: Math.random() * Math.PI * 2,
      alpha: idx % 5 === 0 ? 0.58 + Math.random() * 0.28 : 0.24 + Math.random() * 0.34,
    }));

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const dark = isDarkRef.current;
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? `rgba(238, 241, 247, ${f.alpha.toFixed(3)})`
          : `rgba(100, 116, 139, ${(f.alpha * 0.38).toFixed(3)})`;
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawStatic();
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;
      const dark = isDarkRef.current;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(t * f.swaySpeed + f.phase) * f.swayAmp) * dt;

        if (f.y - f.r > height) {
          f.y = -f.r - Math.random() * 18;
          f.x = Math.random() * width;
        }
        if (f.x < -12) f.x = width + 12;
        if (f.x > width + 12) f.x = -12;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? `rgba(240, 243, 248, ${f.alpha.toFixed(3)})`
          : `rgba(100, 116, 139, ${(f.alpha * 0.42).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[12] h-full w-full"
    />
  );
};
