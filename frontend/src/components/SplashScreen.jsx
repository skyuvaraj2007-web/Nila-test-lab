import React, { useState, useEffect, useRef } from 'react';
import mainLogoImg from '../assets/splash/main_logo.png';
import nilaSymbolImg from '../assets/splash/nila_symbol.png';

const SPLASH_DURATION_MS = 3800;
const REDUCED_DURATION_MS = 550;
const ASSET_LOAD_FALLBACK_MS = 1200;
const HARD_FAILSAFE_MS = 5500;
const SESSION_KEY = 'nila_splash_shown';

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
    if (img.complete && img.naturalWidth > 0) {
      finish(true);
    }
  });
}

export const SplashScreen = () => {
  const [visible, setVisible] = useState(() => {
    if (splashStartedInMemory) return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch (_) {
      return true;
    }
  });
  const [assetsReady, setAssetsReady] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const completedRef = useRef(false);

  const dismissSplash = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    splashStartedInMemory = true;
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch (_) {}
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

    Promise.all([preloadImage(mainLogoImg), preloadImage(nilaSymbolImg)]).then(
      ([mainOk]) => {
        if (cancelled) return;
        clearTimeout(loadFallback);
        if (!mainOk) setLogoError(true);
        setAssetsReady(true);
      }
    );

    return () => {
      cancelled = true;
      clearTimeout(loadFallback);
      clearTimeout(hardFailsafe);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || !assetsReady) return;

    const totalMs = reducedMotion ? REDUCED_DURATION_MS : SPLASH_DURATION_MS;
    const exitStartMs = Math.max(0, totalMs - 320);

    const exitTimer = setTimeout(() => setIsExiting(true), exitStartMs);
    const doneTimer = setTimeout(dismissSplash, totalMs);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [visible, assetsReady, reducedMotion]);

  if (!visible) return null;

  if (reducedMotion) {
    return (
      <div
        id="nila-splash-screen"
        role="status"
        aria-live="polite"
        className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 select-none transition-opacity duration-300 ${
          isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {!logoError ? (
          <img
            src={mainLogoImg}
            alt="Nila TestLab"
            className="w-[min(78vw,320px)] sm:w-[min(65vw,440px)] md:w-[480px] xl:w-[540px] h-auto max-w-full object-contain"
          />
        ) : (
          <div className="text-center">
            <div className="text-3xl sm:text-5xl font-bold tracking-[0.08em] text-[#07142E]">
              Nila <span className="text-[#087BFF]">TestLab</span>
            </div>
            <p className="mt-3 text-xs sm:text-sm font-semibold tracking-[0.28em] text-[#07142E]/75">
              TEST <span className="text-[#087BFF]">•</span> LEARN <span className="text-[#6528F5]">•</span> EXCEL
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      id="nila-splash-screen"
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none px-5 sm:px-8 ${
        assetsReady ? 'nila-anim-container-exit' : 'opacity-100'
      } ${isExiting ? 'pointer-events-none' : ''}`}
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #F7FAFF 56%, #ECF3FF 100%)'
      }}
    >
      {/* Phase 1 (0–0.7s): Subtle cinematic atmosphere & electric-blue light sweep */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${assetsReady ? 'nila-anim-aura' : 'opacity-0'}`}
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(0,200,255,0.12) 0%, rgba(8,123,255,0.08) 32%, rgba(101,40,245,0.05) 54%, rgba(7,20,46,0) 74%)'
        }}
      />

      {/* Top & bottom restrained navy/electric-blue architectural accent rules */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px] pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, #07142E 0%, #087BFF 38%, #00C8FF 64%, #6528F5 100%)'
        }}
      />

      {/* Moving electric-blue light sweep across background */}
      {assetsReady && (
        <div
          aria-hidden="true"
          className="absolute inset-y-0 -left-1/3 w-1/2 pointer-events-none nila-anim-bg-sweep"
          style={{
            background:
              'linear-gradient(90deg, rgba(8,123,255,0) 0%, rgba(0,200,255,0.14) 48%, rgba(101,40,245,0.08) 72%, rgba(8,123,255,0) 100%)'
          }}
        />
      )}

      {/* Centered Brand Composition */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-[600px] mx-auto">
        <div className="relative flex items-center justify-center w-full min-h-[150px] sm:min-h-[210px] md:min-h-[240px]">
          {/* Phase 2 (0.7–1.7s): Official Nila symbol reveal + light reflection */}
          {assetsReady && !logoError && (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none nila-anim-symbol"
            >
              <div className="relative w-32 h-28 sm:w-44 sm:h-36 md:w-48 md:h-40 overflow-hidden flex items-center justify-center">
                <img
                  src={nilaSymbolImg}
                  alt=""
                  className="w-full h-full object-contain"
                />
                <div
                  className="absolute inset-y-0 -left-1/2 w-1/2 pointer-events-none nila-anim-symbol-reflect"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 50%, rgba(255,255,255,0) 100%)'
                  }}
                />
              </div>
            </div>
          )}

          {/* Phase 3 (1.7–2.7s): Complete official Nila TestLab logo revealed as one coherent composition */}
          {assetsReady && (
            <div className="relative flex items-center justify-center w-full overflow-hidden nila-anim-full-logo">
              {!logoError ? (
                <div className="relative flex items-center justify-center w-[min(82vw,320px)] sm:w-[min(68vw,440px)] md:w-[480px] xl:w-[540px]">
                  <img
                    src={mainLogoImg}
                    alt="Nila TestLab — Test Learn Excel"
                    onError={() => setLogoError(true)}
                    className="w-full h-auto max-w-full object-contain block"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 -left-1/2 w-1/3 pointer-events-none nila-anim-brand-reflect"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)'
                    }}
                  />
                </div>
              ) : (
                <div className="text-center py-4">
                  <div className="text-3xl sm:text-5xl font-bold tracking-[0.08em] text-[#07142E]">
                    Nila <span className="text-[#087BFF]">TestLab</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Phase 4 (2.7–3.5s): Tagline with elegant letter spacing & fade-slide */}
        {assetsReady && (
          <div className="mt-4 sm:mt-5 flex flex-col items-center">
            <div
              aria-hidden="true"
              className="w-24 sm:w-32 h-[2px] mb-3 rounded-full nila-anim-line"
              style={{
                background: 'linear-gradient(90deg, #087BFF 0%, #00C8FF 50%, #6528F5 100%)'
              }}
            />
            <p className="text-[11px] sm:text-xs md:text-sm font-semibold tracking-[0.28em] sm:tracking-[0.34em] text-[#07142E]/80 text-center nila-anim-tagline">
              TEST <span className="text-[#087BFF] mx-1">•</span> LEARN{' '}
              <span className="text-[#00C8FF] mx-1">•</span> EXCEL
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SplashScreen;
