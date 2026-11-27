import React, { useState, useEffect, useRef } from 'react';
import mainLogoImg from '../assets/splash/main_logo.png';
import nilaSymbolImg from '../assets/splash/nila_symbol.png';
import energyOrbitImg from '../assets/splash/energy_orbit.png';
import starSparkleImg from '../assets/splash/star_sparkle.png';

const SPLASH_DURATION_MS = 5000;
const REDUCED_DURATION_MS = 650;
const PALETTE = ['#0066FF', '#00CFFF', '#174BFF', '#7028FF', '#8B20FF'];

export const SplashScreen = () => {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem('nila_splash_shown');
    } catch (_) {
      return true;
    }
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!visible) return;

    // Preload transparent logo layers immediately to eliminate flicker
    [mainLogoImg, nilaSymbolImg, energyOrbitImg, starSparkleImg].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const prefersReduced = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    setReducedMotion(prefersReduced);

    const totalDuration = prefersReduced ? REDUCED_DURATION_MS : SPLASH_DURATION_MS;
    const dismissTimer = setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('nila_splash_shown', 'true');
      } catch (_) {}
    }, totalDuration);

    if (prefersReduced) {
      return () => clearTimeout(dismissTimer);
    }

    // Controlled 60fps Canvas Layer: Energy Trails (0-1s) & Subtle Particles (1-2s, 4-5s)
    // Strictly rendered behind the logo & typography so text remains 100% crisp and readable
    const canvas = canvasRef.current;
    if (!canvas) return () => clearTimeout(dismissTimer);
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const ribbons = Array.from({ length: 4 }, (_, i) => {
      const angle = (i / 4) * Math.PI * 2 + 0.45;
      const dist = Math.max(width, height) * 0.65;
      return {
        startX: width / 2 + Math.cos(angle) * dist,
        startY: height / 2 + Math.sin(angle) * dist,
        ctrlX: width / 2 + Math.cos(angle + 0.75) * (dist * 0.42),
        ctrlY: height / 2 + Math.sin(angle + 0.75) * (dist * 0.42),
        color: PALETTE[i % PALETTE.length],
        width: 2 + (i % 2) * 1.2
      };
    });

    const particles = Array.from({ length: 42 }, (_, i) => ({
      angle: (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
      speed: 1.1 + Math.random() * 2.8,
      radius: 1.5 + Math.random() * 2.5,
      color: PALETTE[i % PALETTE.length],
      isSweep: i >= 18
    }));

    const startTime = performance.now();
    let rafId = 0;

    const renderFrame = (now) => {
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const logoCenterY = height / 2 - 48;

      // 0-1s: Elegant electric-blue & cyan energy trails converging behind logo
      if (elapsed <= 1.35) {
        const t = Math.min(1, elapsed / 0.95);
        const fade = elapsed > 0.9 ? Math.max(0, 1 - (elapsed - 0.9) / 0.45) : 1;
        ctx.save();
        ctx.globalAlpha = fade * 0.65;
        ctx.lineCap = 'round';
        ribbons.forEach((rb) => {
          ctx.beginPath();
          ctx.shadowBlur = 14;
          ctx.shadowColor = rb.color;
          ctx.strokeStyle = rb.color;
          ctx.lineWidth = rb.width;

          const steps = 16;
          const tailStart = Math.max(0, t - 0.38);
          for (let s = 0; s <= steps; s++) {
            const p = tailStart + ((t - tailStart) * s) / steps;
            const inv = 1 - p;
            const px = inv * inv * rb.startX + 2 * inv * p * rb.ctrlX + p * p * cx;
            const py = inv * inv * rb.startY + 2 * inv * p * rb.ctrlY + p * p * logoCenterY;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        });
        ctx.restore();
      }

      // Controlled subtle particles behind the composition
      particles.forEach((pt) => {
        if (!pt.isSweep && elapsed >= 1.0 && elapsed <= 2.4) {
          const dt = elapsed - 1.0;
          const dist = 36 + dt * pt.speed * 42;
          const px = cx + Math.cos(pt.angle) * dist;
          const py = logoCenterY + Math.sin(pt.angle) * dist;
          const alpha = Math.max(0, 1 - dt / 1.4) * 0.55;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (pt.isSweep && elapsed >= 4.0 && elapsed <= 5.0) {
          const dt = elapsed - 4.0;
          const dist = 48 + dt * pt.speed * 130;
          const px = cx + Math.cos(pt.angle) * dist;
          const py = height / 2 + Math.sin(pt.angle) * dist;
          const alpha = Math.max(0, 1 - dt / 1.0) * 0.5;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      if (elapsed < 5.0) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      clearTimeout(dismissTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [visible]);

  if (!visible) return null;

  if (reducedMotion) {
    return (
      <div
        id="nila-splash-screen"
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 select-none transition-opacity duration-300"
      >
        <img
          src={mainLogoImg}
          alt="Nila TestLab"
          className="w-40 sm:w-52 h-auto object-contain mb-4"
        />
        <h1
          className="text-3xl sm:text-5xl font-bold tracking-[0.08em] text-[#071638] text-center"
          style={{ fontFamily: "'Space Grotesk', 'Manrope', sans-serif" }}
        >
          NILA <span className="text-[#0066FF]">TESTLAB</span>
        </h1>
        <p className="mt-3 text-xs sm:text-sm font-medium tracking-[0.28em] text-slate-600">
          TEST <span className="text-[#0066FF]">•</span> LEARN <span className="text-[#0066FF]">•</span> EXCEL
        </p>
      </div>
    );
  }

  return (
    <div
      id="nila-splash-screen"
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 overflow-hidden select-none nila-anim-container-exit"
    >
      {/* Soft Background Radial Lighting */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none nila-anim-aura"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(0,207,255,0.09) 0%, rgba(112,40,255,0.05) 36%, rgba(255,255,255,0) 68%)'
        }}
      />

      {/* Canvas Layer (Strictly behind logo and typography) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Centered Unified Brand Composition */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl w-full">
        {/* 1–2s: Centered Original Nila Emblem */}
        <div className="relative w-36 h-32 sm:w-44 sm:h-38 mb-5 sm:mb-7">
          <img
            src={nilaSymbolImg}
            alt="Nila Symbol"
            className="relative w-full h-full object-contain nila-anim-emblem"
          />
          <img
            src={starSparkleImg}
            alt=""
            className="absolute -top-2 right-0 w-7 h-7 sm:w-9 sm:h-9 object-contain nila-anim-sparkle"
          />
        </div>

        {/* 2–3s: Main Brand Name — Clean Geometric Typography, Staggered Word Reveal */}
        <div className="relative overflow-hidden py-1">
          <h1
            className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 text-3xl sm:text-5xl font-bold tracking-[0.08em] leading-none text-[#071638]"
            style={{ fontFamily: "'Space Grotesk', 'Manrope', sans-serif" }}
          >
            <span className="inline-block nila-anim-word-1">NILA</span>
            <span className="inline-block text-[#0066FF] nila-anim-word-2">TESTLAB</span>
          </h1>

          {/* Subtle non-obscuring gradient light reflection across brand name */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/3 pointer-events-none nila-anim-reflect"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(0,207,255,0.28) 50%, rgba(255,255,255,0) 100%)',
              mixBlendMode: 'soft-light'
            }}
          />
        </div>

        {/* 3–4s: Tagline — Elegant Medium-Weight Typography with Clean Spacing */}
        <div className="mt-3 sm:mt-4 flex items-center justify-center gap-3 sm:gap-4 w-full max-w-md">
          <span className="hidden xs:block sm:block h-px w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#0066FF]/60 origin-right nila-anim-line" />
          <p
            className="text-[11px] sm:text-[13px] font-medium tracking-[0.28em] text-[#334155] whitespace-nowrap nila-anim-tagline"
            style={{ fontFamily: "'Inter', 'Manrope', sans-serif" }}
          >
            TEST <span className="text-[#0066FF] mx-1">•</span> LEARN <span className="text-[#0066FF] mx-1">•</span> EXCEL
          </p>
          <span className="hidden xs:block sm:block h-px w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#0066FF]/60 origin-left nila-anim-line" />
        </div>
      </div>

      {/* 4–5s: Subtle Full-Screen Flowing Gradient Sweep */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 -left-1/4 w-[150%] pointer-events-none z-20 nila-anim-sweep"
        style={{
          background:
            'linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(0,102,255,0.16) 35%, rgba(0,207,255,0.22) 50%, rgba(112,40,255,0.18) 65%, rgba(255,255,255,0) 100%)'
        }}
      />

      <span className="sr-only">Initializing Nila TestLab...</span>
    </div>
  );
};

export default SplashScreen;
