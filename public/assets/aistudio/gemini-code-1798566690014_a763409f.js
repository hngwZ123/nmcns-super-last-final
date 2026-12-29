// src/components/DragonMiniOverlay.jsx
import React, { useEffect, useRef } from 'react';
import './DragonMiniOverlay.css';

export const DragonMiniOverlay = ({
  children,
  src = '/images/dragon-mini.png',
  left = '-4%',
  top = '-34%',
  width = '34%',
  rotateDeg = -3,
  mouthX = 0.785,
  mouthY = 0.208,
  fireAngleDeg = -8,
  enableWeave = false,
  frontClipPath = 'polygon(22% 28%, 58% 28%, 58% 43%, 22% 43%)',
  debug = false,
  enabled = true,
  delaySec = 0.25,
}) => {
  const canvasRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let cw = 0;
    let ch = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = rect.width;
      ch = rect.height;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (prefersReduced) {
      if (glowRef.current) glowRef.current.style.opacity = '0.55';
      return () => ro.disconnect();
    }

    const particles = [];
    const baseAngle = (fireAngleDeg * Math.PI) / 180;
    const fireStartSec = delaySec + 1.55;
    const startTime = performance.now();
    let lastTime = startTime;
    let flameAcc = 0;
    let sparkAcc = 0;
    let smokeAcc = 0;

    const tick = (now) => {
      const dt = Math.min(0.045, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      ctx.clearRect(0, 0, cw, ch);

      const dw = cw / 2.4;
      const dh = ch / 1.4;
      const mx = mouthX * dw;
      const my = (mouthY + 0.2) * dh;
      const scale = Math.max(0.55, dw / 240);

      const ramp = Math.max(0, Math.min(1, (elapsed - fireStartSec) / 0.75));
      const smoothRamp = ramp * ramp * (3 - 2 * ramp);
      const pulse =
        0.72 +
        0.18 * Math.sin(elapsed * 2.1) +
        0.1 * Math.sin(elapsed * 5.7 + 1.3);
      const intensity = smoothRamp * Math.max(0.35, Math.min(1.05, pulse));

      if (glowRef.current) {
        glowRef.current.style.opacity = String(0.18 + intensity * 0.72);
      }

      if (intensity > 0.04 && dw > 20) {
        flameAcc += dt * 42 * intensity;
        while (flameAcc >= 1) {
          flameAcc -= 1;
          const spread = (Math.random() - 0.5) * 0.28;
          const speed = (105 + Math.random() * 85) * scale * (0.75 + 0.35 * intensity);
          particles.push({
            x: mx + (Math.random() - 0.5) * 3 * scale,
            y: my + (Math.random() - 0.5) * 3 * scale,
            vx: Math.cos(baseAngle + spread) * speed,
            vy: Math.sin(baseAngle + spread) * speed,
            r: (5.5 + Math.random() * 5) * scale,
            grow: (18 + Math.random() * 14) * scale,
            life: 0,
            maxLife: 0.38 + Math.random() * 0.28,
            kind: 'flame',
            seed: Math.random() * Math.PI * 2,
          });
        }

        smokeAcc += dt * 9 * intensity;
        while (smokeAcc >= 1) {
          smokeAcc -= 1;
          const spread = (Math.random() - 0.5) * 0.34;
          const speed = (65 + Math.random() * 45) * scale;
          particles.push({
            x: mx + Math.cos(baseAngle) * 28 * scale,
            y: my + Math.sin(baseAngle) * 28 * scale,
            vx: Math.cos(baseAngle + spread) * speed,
            vy: Math.sin(baseAngle + spread) * speed - 14 * scale,
            r: (10 + Math.random() * 7) * scale,
            grow: (22 + Math.random() * 16) * scale,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.5,
            kind: 'smoke',
            seed: Math.random() * Math.PI * 2,
          });
        }

        sparkAcc += dt * 16 * intensity;
        while (sparkAcc >= 1) {
          sparkAcc -= 1;
          const spread = (Math.random() - 0.5) * 0.55;
          const speed = (120 + Math.random() * 140) * scale;
          particles.push({
            x: mx + Math.cos(baseAngle) * 10 * scale,
            y: my + Math.sin(baseAngle) * 10 * scale,
            vx: Math.cos(baseAngle + spread) * speed,
            vy: Math.sin(baseAngle + spread) * speed - 12 * scale,
            r: (1 + Math.random() * 1.4) * scale,
            grow: 0,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.85,
            kind: 'spark',
            seed: Math.random() * Math.PI * 2,
          });
        }
      }

      // 1) Khói nền
      ctx.globalCompositeOperation = 'source-over';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        if (p.kind === 'smoke') {
          p.x += p.vx * dt;
          p.y += (p.vy - 18 * scale * t) * dt + Math.sin(elapsed * 4 + p.seed) * 9 * scale * dt;
          p.vx *= 0.98;
          const rad = p.r + p.grow * t;
          const alpha = Math.sin(t * Math.PI) * 0.14 * intensity;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
          g.addColorStop(0, `rgba(120, 74, 42, ${alpha})`);
          g.addColorStop(0.55, `rgba(52, 30, 18, ${alpha * 0.65})`);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2) Lửa & tàn lửa
      ctx.globalCompositeOperation = 'lighter';
      if (intensity > 0.04) {
        const coreR = (11 + 6 * intensity) * scale;
        const cg = ctx.createRadialGradient(mx, my, 0, mx, my, coreR);
        cg.addColorStop(0, `rgba(255, 250, 224, ${0.9 * intensity})`);
        cg.addColorStop(0.45, `rgba(255, 178, 66, ${0.55 * intensity})`);
        cg.addColorStop(1, 'rgba(200, 68, 12, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(mx, my, coreR, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const t = p.life / p.maxLife;
        if (p.kind === 'flame') {
          p.x += p.vx * dt;
          p.y +=
            (p.vy - 28 * scale * t) * dt +
            Math.sin(elapsed * 9 + p.seed) * 14 * scale * dt;
          p.vx *= 0.965;
          const rad = p.r + p.grow * t;
          const a = (1 - t) * (1 - t * 0.35) * 0.58;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
          if (t < 0.25) {
            g.addColorStop(0, `rgba(255, 250, 218, ${a})`);
            g.addColorStop(0.55, `rgba(255, 190, 74, ${a * 0.8})`);
            g.addColorStop(1, 'rgba(232, 92, 16, 0)');
          } else if (t < 0.65) {
            g.addColorStop(0, `rgba(255, 176, 56, ${a * 0.88})`);
            g.addColorStop(0.55, `rgba(220, 82, 16, ${a * 0.62})`);
            g.addColorStop(1, 'rgba(120, 24, 6, 0)');
          } else {
            g.addColorStop(0, `rgba(195, 58, 12, ${a * 0.65})`);
            g.addColorStop(1, 'rgba(70, 12, 4, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark') {
          p.x += p.vx * dt + Math.sin(elapsed * 6 + p.seed) * 18 * scale * dt;
          p.y += (p.vy - 24 * scale) * dt;
          p.vx *= 0.985;
          const a = (1 - t) * (0.65 + 0.35 * Math.sin(elapsed * 18 + p.seed));
          ctx.fillStyle = `rgba(255, 218, 130, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = 'source-over';

      if (debug) {
        ctx.strokeStyle = 'rgba(255, 80, 80, 0.7)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0.2 * dh, dw, dh);
        ctx.fillStyle = '#ff3b3b';
        ctx.beginPath();
        ctx.arc(mx, my, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [enabled, mouthX, mouthY, fireAngleDeg, delaySec, debug]);

  const dragonBoxStyle = {
    left,
    top,
    width,
    transform: `rotate(${rotateDeg}deg)`,
    '--dragon-delay': `${delaySec}s`,
  };

  return (
    <div className="dragon-hero-wrap">
      {enabled && (
        <div
          className={`dragon-box ${enableWeave ? 'is-back' : 'is-over'}`}
          style={dragonBoxStyle}
          aria-hidden="true"
        >
          <span ref={glowRef} className="dragon-fire-glow" />
          <img
            src={src}
            alt=""
            className="dragon-img dragon-reveal"
            draggable={false}
          />
        </div>
      )}

      <div className="dragon-title-slot">{children}</div>

      {enabled && (
        <div
          className="dragon-box dragon-front-layer"
          style={dragonBoxStyle}
          aria-hidden="true"
        >
          {enableWeave && (
            <img
              src={src}
              alt=""
              className="dragon-img dragon-reveal"
              style={{ clipPath: frontClipPath }}
              draggable={false}
            />
          )}
          <canvas ref={canvasRef} className="dragon-fire-canvas" />
        </div>
      )}
    </div>
  );
};