import React, { useState, useEffect, useRef } from 'react';
import mainLogoImg from '../assets/splash/main_logo.png';
import { createSplashAudioController } from '../services/splashAudio';

const SPLASH_DURATION_MS = 8000;
const REDUCED_DURATION_MS = 600;
const ASSET_LOAD_FALLBACK_MS = 1200;
const HARD_FAILSAFE_MS = 10000;
const SESSION_KEY = 'nila_splash_shown';
const COLORS = ['#087BFF', '#00D9FF', '#702BFF', '#A855F7'];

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
  const [muted, setMuted] = useState(false);
  const [reducedMotion] = useState(() =>
    Boolean(
      typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  );
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const mutedRef = useRef(false);

  const dismissSplash = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    splashStartedInMemory = true;
    if (audioRef.current) {
      audioRef.current.cleanup();
      audioRef.current = null;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    splashStartedInMemory = true;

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
    const exitStartMs = Math.max(0, totalMs - 500);
    const exitTimer = setTimeout(() => setIsExiting(true), exitStartMs);
    const doneTimer = setTimeout(dismissSplash, totalMs);

    if (reducedMotion) {
      return () => {
        clearTimeout(exitTimer);
        clearTimeout(doneTimer);
      };
    }

    // Start Web Audio cinematic soundtrack (respecting autoplay rules)
    const audio = createSplashAudioController();
    audioRef.current = audio;
    audio.setMuted(mutedRef.current);
    audio.start();
    const unlock = () => {
      audio.unlockOnGesture();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    // 3D Perspective Canvas Engine:
    // Scene 1 (0-1.5s): Darkness, volumetric rays, dust
    // Scene 2 (1.5-3.0s): 3D metallic shards, energy streaks, circular vortex
    // Scene 3-5 (3.0-7.5s): Particle convergence -> energy pulse -> outward dispersion
    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        clearTimeout(exitTimer);
        clearTimeout(doneTimer);
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
        audio.cleanup();
      };
    }
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // 3D Metallic Fragments (for Scene 2: 1.5-3.3s)
    const shards = Array.from({ length: 18 }, (_, i) => {
      const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
      return {
        x: Math.cos(ang) * (240 + (i % 4) * 110),
        y: Math.sin(ang) * (150 + (i % 3) * 90),
        z: 900 - i * 42,
        rot: ang,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.4),
        w: 26 + (i % 4) * 14,
        h: 10 + (i % 3) * 8,
        color: COLORS[i % COLORS.length],
      };
    });

    // 3D Dust & Energy Particles
    const particles = Array.from({ length: 56 }, (_, i) => ({
      angle: (i / 56) * Math.PI * 2 + Math.random() * 0.2,
      radius: 90 + Math.random() * 420,
      z: 100 + Math.random() * 700,
      size: 1.2 + Math.random() * 2.2,
      speed: 0.6 + Math.random() * 1.4,
      color: COLORS[i % COLORS.length],
    }));

    const start = performance.now();
    let rafId = 0;

    const renderFrame = (now) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const fov = 420;

      // Scene 1-2: Volumetric light rays from center
      if (elapsed >= 0.2 && elapsed <= 4.2) {
        const rayAlpha =
          elapsed < 1.2
            ? (elapsed - 0.2) * 0.14
            : elapsed > 3.2
              ? Math.max(0, (4.2 - elapsed) * 0.14)
              : 0.14;
        ctx.save();
        ctx.globalAlpha = rayAlpha;
        for (let r = 0; r < 6; r++) {
          const a = (r / 6) * Math.PI * 2 + elapsed * 0.15;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a - 0.08) * width, cy + Math.sin(a - 0.08) * height);
          ctx.lineTo(cx + Math.cos(a + 0.08) * width, cy + Math.sin(a + 0.08) * height);
          ctx.closePath();
          const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.65);
          grad.addColorStop(0, r % 2 === 0 ? '#00D9FF' : '#702BFF');
          grad.addColorStop(1, 'rgba(2,4,11,0)');
          ctx.fillStyle = grad;
          ctx.fill();
        }
        ctx.restore();
      }

      // Scene 2 (1.5-3.4s): Rotating circular energy vortex rings
      if (elapsed >= 1.3 && elapsed <= 3.6) {
        const vProg = Math.min(1, (elapsed - 1.3) / 1.5);
        const vFade = elapsed > 2.9 ? Math.max(0, 1 - (elapsed - 2.9) / 0.7) : vProg;
        ctx.save();
        ctx.globalAlpha = vFade * 0.55;
        for (let ring = 0; ring < 3; ring++) {
          const rad = (70 + ring * 52) * (1.2 - vProg * 0.25);
          ctx.beginPath();
          ctx.strokeStyle = COLORS[ring % COLORS.length];
          ctx.lineWidth = 2.2 - ring * 0.4;
          ctx.shadowBlur = 14;
          ctx.shadowColor = COLORS[ring % COLORS.length];
          ctx.arc(
            cx,
            cy,
            rad,
            elapsed * (1.8 + ring * 0.7),
            elapsed * (1.8 + ring * 0.7) + Math.PI * 1.35
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // Scene 2 (1.4-3.2s): 3D Metallic Fragments flying past camera
      if (elapsed >= 1.4 && elapsed <= 3.3) {
        const dt = elapsed - 1.4;
        const shardFade = elapsed > 2.8 ? Math.max(0, 1 - (elapsed - 2.8) / 0.5) : Math.min(1, dt / 0.4);
        for (const s of shards) {
          const z = s.z - dt * 360;
          if (z <= 40) continue;
          const scale = fov / z;
          const sx = cx + s.x * scale;
          const sy = cy + s.y * scale;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(s.rot + dt * s.rotSpeed);
          ctx.globalAlpha = shardFade * Math.min(1, scale * 0.75);
          const g = ctx.createLinearGradient(-s.w * scale, 0, s.w * scale, 0);
          g.addColorStop(0, '#07132E');
          g.addColorStop(0.5, s.color);
          g.addColorStop(1, '#02040B');
          ctx.fillStyle = g;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 1;
          ctx.fillRect((-s.w * scale) / 2, (-s.h * scale) / 2, s.w * scale, s.h * scale);
          ctx.strokeRect((-s.w * scale) / 2, (-s.h * scale) / 2, s.w * scale, s.h * scale);
          ctx.restore();
        }
      }

      // Scene 5 (6.5-7.6s): Controlled energy pulse ring behind logo
      if (elapsed >= 6.4 && elapsed <= 7.6) {
        const pT = (elapsed - 6.4) / 1.2;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - pT) * 0.45;
        ctx.beginPath();
        ctx.strokeStyle = '#00D9FF';
        ctx.lineWidth = 3 * (1 - pT) + 0.5;
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#702BFF';
        ctx.arc(cx, cy, 80 + pT * Math.max(width, height) * 0.45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Continuous 3D Particles: Dust (0-1.5s) -> Converge (1.5-3.2s) -> Disperse (6.5-8.0s)
      const masterAlpha =
        elapsed < 0.6 ? elapsed / 0.6 : elapsed > 7.4 ? Math.max(0, (8.0 - elapsed) / 0.6) : 1;
      for (const pt of particles) {
        let curR = pt.radius;
        if (elapsed >= 1.5 && elapsed <= 3.3) {
          const conv = (elapsed - 1.5) / 1.8;
          curR = pt.radius * (1 - conv * 0.78);
        } else if (elapsed > 6.5) {
          curR = pt.radius * (0.85 + (elapsed - 6.5) * pt.speed * 0.45);
        }
        const ang = pt.angle + elapsed * 0.22 * pt.speed;
        const scale = fov / Math.max(120, pt.z - (elapsed < 3 ? elapsed * 60 : 180));
        const px = cx + Math.cos(ang) * curR * scale;
        const py = cy + Math.sin(ang) * curR * scale * 0.72;
        ctx.save();
        ctx.globalAlpha = masterAlpha * 0.7;
        ctx.fillStyle = pt.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = pt.color;
        ctx.beginPath();
        ctx.arc(px, py, pt.size * Math.min(1.8, scale), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (elapsed < 8.0) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      audio.cleanup();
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
        style={{ background: 'radial-gradient(circle at 50% 50%, #07132E 0%, #02040B 78%)' }}
      >
        <div
          className="relative flex items-center justify-center px-6 py-4"
          style={{
            background:
              'radial-gradient(ellipse 65% 58% at 50% 50%, rgba(255,255,255,0.98) 0%, rgba(235,244,255,0.92) 55%, rgba(2,4,11,0) 100%)',
          }}
        >
          {!logoError ? (
            <img
              src={mainLogoImg}
              alt="Nila TestLab — Test Learn Excel"
              className="w-[min(86vw,340px)] sm:w-[min(76vw,480px)] md:w-[560px] xl:w-[620px] h-auto max-w-full object-contain"
            />
          ) : (
            <div className="text-center text-3xl sm:text-5xl font-bold text-[#07132E]">
              Nila <span className="text-[#087BFF]">TestLab</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const toggleMute = () => {
    const next = !muted;
    mutedRef.current = next;
    setMuted(next);
    if (audioRef.current) {
      audioRef.current.unlockOnGesture();
      audioRef.current.setMuted(next);
    }
  };

  return (
    <div
      id="nila-splash-screen"
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none px-4 sm:px-8 ${
        assetsReady ? 'nila-b8-exit' : 'opacity-100'
      } ${isExiting ? 'pointer-events-none' : ''}`}
      style={{
        background: 'radial-gradient(circle at 50% 50%, #07132E 0%, #030816 45%, #02040B 100%)',
      }}
    >
      {/* 3D Perspective Particle, Shard & Vortex Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Audio Mute & Skip Intro Controls */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute intro audio' : 'Mute intro audio'}
          className="px-3 py-1.5 rounded-full text-xs font-medium text-white/80 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm transition"
        >
          {muted ? 'Sound Off' : 'Sound On'}
        </button>
        <button
          type="button"
          onClick={dismissSplash}
          className="px-3 py-1.5 rounded-full text-xs font-medium text-white/80 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm transition"
        >
          Skip Intro
        </button>
      </div>

      {/* Seamless Radial Spotlight illuminating exact dark-navy typography */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${assetsReady ? 'nila-b8-spotlight' : 'opacity-0'}`}
        style={{
          background:
            'radial-gradient(ellipse 52% 42% at 50% 50%, rgba(255,255,255,0.98) 0%, rgba(242,248,255,0.94) 36%, rgba(190,222,255,0.55) 56%, rgba(8,123,255,0.18) 74%, rgba(2,4,11,0) 100%)',
        }}
      />

      {/* Centered Exact-Aspect Stage with 3D Camera Push */}
      <div className={`relative z-10 flex items-center justify-center w-full max-w-[660px] mx-auto ${assetsReady ? 'nila-b8-camera' : ''}`}>
        <div
          className={`relative w-[min(90vw,340px)] sm:w-[min(80vw,500px)] md:w-[580px] xl:w-[640px] aspect-[1024/682] overflow-hidden ${
            assetsReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {assetsReady && !logoError && (
            <>
              {/* 3.0-4.5s: N emblem + internal checkmark */}
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-emblem" />

              {/* 3.4-4.0s: Digital pixel squares */}
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-pixels" />

              {/* 3.5-4.4s: Orbital swoosh + cyan/purple SVG stroke trail */}
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-orbit" />
              <svg viewBox="0 0 1024 682" aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none">
                <defs>
                  <linearGradient id="nilaBlockbusterOrbit" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#702BFF" />
                    <stop offset="55%" stopColor="#087BFF" />
                    <stop offset="100%" stopColor="#00D9FF" />
                  </linearGradient>
                </defs>
                <path
                  d="M 65 405 C 95 470, 290 430, 385 275 C 425 210, 395 162, 235 190"
                  fill="none"
                  stroke="url(#nilaBlockbusterOrbit)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className="nila-b8-orbit-stroke"
                />
              </svg>

              {/* 3.9-4.5s: Upper sparkle flash */}
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-sparkle" />

              {/* 4.5-6.5s: Brand wordmark + laptop icon + checkmark + tagline */}
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-nila" />
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-testlab" />
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-laptop" />
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-check" />
              <img src={mainLogoImg} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-tagline" />

              {/* 6.5-8.0s: Full unclipped official hero logo */}
              <img
                src={mainLogoImg}
                alt="Nila TestLab — Test Learn Excel"
                onError={() => setLogoError(true)}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none nila-b8-complete"
              />
            </>
          )}

          {assetsReady && logoError && (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <div className="text-3xl sm:text-5xl font-bold tracking-[0.08em] text-[#07132E]">
                Nila <span className="text-[#087BFF]">TestLab</span>
              </div>
              <p className="mt-3 text-xs sm:text-sm font-semibold tracking-[0.28em] text-[#07132E]/80">
                TEST • LEARN • EXCEL
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen coordinated light sweeps across brand reveal & final wave (no rectangular clip edge) */}
      {assetsReady && (
        <div
          aria-hidden="true"
          className="absolute inset-y-0 -left-1/3 w-1/3 pointer-events-none z-20 nila-b8-sweep"
          style={{
            background:
              'linear-gradient(90deg, rgba(8,123,255,0) 0%, rgba(0,217,255,0.28) 48%, rgba(168,85,247,0.2) 76%, rgba(8,123,255,0) 100%)',
          }}
        />
      )}
    </div>
  );
};

export default SplashScreen;
