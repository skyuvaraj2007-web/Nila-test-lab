import React, { useState, useEffect, useRef } from 'react';
import mainLogoImg from '../assets/splash/main_logo.png';

const SPLASH_DURATION_MS = 5000;
const REDUCED_DURATION_MS = 550;
const ASSET_LOAD_FALLBACK_MS = 1200;
const HARD_FAILSAFE_MS = 6800;
const SESSION_KEY = 'nila_splash_shown';
const PARTICLE_COLORS = ['#087BFF', '#00C8FF', '#1748FF', '#6528F5'];

let splashStartedInMemory = false;

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = src;
    if (img.complete && img.naturalWidth > 0) finish(true);
  });
}

export const SplashScreen = () => {
  const [visible, setVisible] = useState(() => {
    if (splashStartedInMemory) return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [assetsReady, setAssetsReady] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);
  const canvasRef = useRef(null);

  const dismissSplash = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    splashStartedInMemory = true;
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    splashStartedInMemory = true;

    const prefersReduced = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    setReducedMotion(prefersReduced);

    let cancelled = false;
    const hardFailsafe = setTimeout(dismissSplash, HARD_FAILSAFE_MS);
    const loadFallback = setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, ASSET_LOAD_FALLBACK_MS);

    preloadImage(mainLogoImg).then((ok) => {
      if (cancelled) return;
      clearTimeout(loadFallback);
      if (!ok) setLogoError(true);
      setAssetsReady(true);
    });

    return () => {
      cancelled = true;
      clearTimeout(loadFallback);
      clearTimeout(hardFailsafe);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || !assetsReady) return;

    const totalMs = reducedMotion ? REDUCED_DURATION_MS : SPLASH_DURATION_MS;
    const exitStartMs = Math.max(0, totalMs - 400);

    const exitTimer = setTimeout(() => setIsExiting(true), exitStartMs);
    const doneTimer = setTimeout(dismissSplash, totalMs);

    if (reducedMotion || !canvasRef.current) {
      return () => {
        clearTimeout(exitTimer);
        clearTimeout(doneTimer);
      };
    }

    // Controlled 60fps floating blue/cyan/purple particles behind the illuminated logo stage
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.45,
      r: 1.2 + Math.random() * 2.2,
      color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      phase: Math.random() * Math.PI * 2,
    }));

    const start = performance.now();
    let rafId = 0;

    const render = (now) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      const globalFade =
        elapsed < 0.5
          ? elapsed / 0.5
          : elapsed > 4.5
            ? Math.max(0, 1 - (elapsed - 4.5) / 0.5)
            : 1;

      for (const p of particles) {
        p.x = (p.x + p.vx + width) % width;
        p.y = (p.y + p.vy + height) % height;
        const pulse = 0.45 + 0.45 * Math.sin(elapsed * 2.4 + p.phase);
        ctx.save();
        ctx.globalAlpha = globalFade * pulse * 0.72;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (elapsed < 5.0) {
        rafId = requestAnimationFrame(render);
      }
    };
    rafId = requestAnimationFrame(render);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [visible, assetsReady, reducedMotion]);

  if (!visible) return null;

  if (reducedMotion) {
    return (
      <div
        id="nila-splash-screen"
        role="status"
        aria-live="polite"
        className={`fixed inset-0 z-[100] flex items-center justify-center px-6 select-none transition-opacity duration-300 ${
          isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{ background: 'radial-gradient(circle at 50% 48%, #0C1A3A 0%, #040814 75%)' }}
      >
        <div
          className="relative flex items-center justify-center rounded-3xl px-6 py-5 sm:px-10 sm:py-7"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(246,250,255,0.98) 0%, rgba(226,238,255,0.92) 68%, rgba(8,123,255,0.2) 100%)',
          }}
        >
          {!logoError ? (
            <img
              src={mainLogoImg}
              alt="Nila TestLab — Test Learn Excel"
              className="w-[min(84vw,340px)] sm:w-[min(74vw,480px)] md:w-[560px] xl:w-[620px] h-auto max-w-full object-contain"
            />
          ) : (
            <div className="text-center text-3xl sm:text-5xl font-bold text-[#07142E]">
              Nila <span className="text-[#087BFF]">TestLab</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      id="nila-splash-screen"
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none px-4 sm:px-8 ${
        assetsReady ? 'nila-anim-container-exit' : 'opacity-100'
      } ${isExiting ? 'pointer-events-none' : ''}`}
      style={{
        background:
          'radial-gradient(circle at 50% 48%, #0A1736 0%, #050B1C 48%, #02050E 100%)',
      }}
    >
      {/* 0.0–0.7s: Ambient floating blue/cyan/purple particles */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Seamless radial spotlight behind logo stage (illuminates navy typography on midnight-black background) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${assetsReady ? 'nila-dark-spotlight' : 'opacity-0'}`}
        style={{
          background:
            'radial-gradient(ellipse 52% 42% at 50% 50%, rgba(255,255,255,0.98) 0%, rgba(242,248,255,0.94) 36%, rgba(190,222,255,0.55) 56%, rgba(8,123,255,0.18) 74%, rgba(4,8,20,0) 100%)',
        }}
      />

      {/* Centered Exact-Aspect Stage */}
      <div className="relative z-10 flex items-center justify-center w-full max-w-[660px] mx-auto">
        <div
          className={`relative w-[min(90vw,340px)] sm:w-[min(80vw,500px)] md:w-[580px] xl:w-[640px] aspect-[1024/682] overflow-hidden ${
            assetsReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {assetsReady && !logoError && (
            <>
              {/* 0.7–1.5s: Main N emblem + inner white checkmark */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-emblem"
              />

              {/* 0.7–1.5s: Digital pixel squares on left */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-pixels"
              />

              {/* 0.7–1.5s: Upper star sparkle burst */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-sparkle"
              />

              {/* 1.5–2.3s: Original orbital swoosh + SVG cyan/purple trail */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-orbit"
              />
              <svg
                viewBox="0 0 1024 682"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <defs>
                  <linearGradient id="nilaOrbitGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6528F5" />
                    <stop offset="55%" stopColor="#087BFF" />
                    <stop offset="100%" stopColor="#00C8FF" />
                  </linearGradient>
                </defs>
                <path
                  d="M 65 405 C 95 470, 290 430, 385 275 C 425 210, 395 162, 235 190"
                  fill="none"
                  stroke="url(#nilaOrbitGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className="nila-orbit-stroke"
                />
              </svg>

              {/* 2.3–3.2s: "Nila" then "TestLab" wordmark reveal */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-nila"
              />
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-testlab"
              />

              {/* 3.2–4.0s: Laptop </> coding icon + circular blue checkmark */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-laptop"
              />
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-check"
              />

              {/* 4.0–4.6s: TEST • LEARN • EXCEL & horizontal decorative lines */}
              <img
                src={mainLogoImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-tagline"
              />

              {/* 4.6–5.0s: Complete unclipped official logo */}
              <img
                src={mainLogoImg}
                alt="Nila TestLab — Test Learn Excel"
                onError={() => setLogoError(true)}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-seq-complete"
              />

              {/* Coordinated light sweeps across typography (2.3–3.2s) & final wave (4.6–5.0s) */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 -left-1/3 w-1/3 pointer-events-none nila-final-wave"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(8,123,255,0) 0%, rgba(0,200,255,0.42) 48%, rgba(101,40,245,0.28) 76%, rgba(8,123,255,0) 100%)',
                }}
              />
            </>
          )}

          {assetsReady && logoError && (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <div className="text-3xl sm:text-5xl font-bold tracking-[0.08em] text-[#07142E]">
                Nila <span className="text-[#087BFF]">TestLab</span>
              </div>
              <p className="mt-3 text-xs sm:text-sm font-semibold tracking-[0.28em] text-[#07142E]/80">
                TEST • LEARN • EXCEL
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
