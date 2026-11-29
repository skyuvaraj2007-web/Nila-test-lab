import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getBackendTargetLabel } from '../services/api';

const viewTitles = {
  dashboard: 'Workspace Dashboard',
  'lab-exercise': 'Step 1 • Lab Exercise Input',
  'question-analysis': 'Step 2 • Rule-Based AST Analysis',
  'test-case-generator': 'Step 3 • Test Suite Generator',
  'test-case-viewer': 'Step 4 & 5 • Reference & Review',
  'code-playground': 'Code Playground & Scratchpad',
  'test-execution': 'Step 6 • Test Execution Harness',
  history: 'Local Storage History',
  about: 'Platform Specifications'
};

export const Header = ({ setMobileOpen }) => {
  const {
    currentView,
    isBackendHealthy,
    selectedLanguage,
    languages,
    statement,
    saveCurrentToHistory,
    exerciseId,
    theme,
    setTheme,
    toggleTheme
  } = useApp();

  const [showHelp, setShowHelp] = useState(false);

  const currentLangObj = languages.find((l) => l.id === selectedLanguage);

  return (
    <>
      <header className="fixed top-0 right-0 left-0 lg:left-60 min-h-14 pt-[env(safe-area-inset-top,0px)] bg-white dark:bg-[#11141D] border-b border-[#E2E8F0] dark:border-[#292E3A] z-30 px-2 sm:px-4 lg:px-6 flex items-center justify-between gap-1.5 sm:gap-2 transition-colors">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-[#171B25] text-slate-600 dark:text-[#C9D2DC] shrink-0 flex items-center justify-center"
            aria-label="Open navigation"
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 text-xs min-w-0 flex-1">
            <span className="hidden xl:inline text-[11px] font-bold tracking-wider uppercase text-slate-400 dark:text-[#C9D2DC]/60 font-mono shrink-0">
              WORKBENCH
            </span>
            <span className="hidden xl:inline text-slate-300 dark:text-[#292E3A] shrink-0">/</span>
            <span className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-[#F4F6FA] truncate">
              {viewTitles[currentView] || 'Workspace'}
            </span>
            {exerciseId && (
              <span className="hidden lg:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-50 dark:bg-[#1A2030] text-blue-700 dark:text-[#8A6BFF] border border-blue-200 dark:border-[#292E3A] shrink-0">
                Active Session
              </span>
            )}
          </div>
        </div>

        {/* Right: Actions & Status */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Active Language Badge */}
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 bg-slate-100 dark:bg-[#171B25] rounded-md border border-slate-200 dark:border-[#292E3A] text-xs font-mono text-slate-700 dark:text-[#C9D2DC]">
            <span
              className={`w-2 h-2 rounded-full ${
                currentLangObj?.status === 'AVAILABLE' ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
              title={currentLangObj?.status === 'AVAILABLE' ? 'Browser WASM Active' : 'Browser WASM Unavailable'}
            />
            <span className="font-medium">{currentLangObj ? currentLangObj.name : selectedLanguage}</span>
            <span className="hidden xl:inline text-[10px] text-slate-400 dark:text-[#C9D2DC]/60">
              {currentLangObj?.status === 'AVAILABLE' ? 'WASM ONLINE' : 'WASM OFFLINE'}
            </span>
          </div>

          {/* Save to History Button */}
          {statement && (
            <button
              onClick={saveCurrentToHistory}
              title="Save active exercise to local browser IndexedDB"
              className="flex items-center gap-1 text-xs font-medium px-1.5 sm:px-2.5 py-1 rounded-md bg-[#EDF4FF] dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] hover:bg-[#DBE1FF] dark:hover:bg-[#292E3A] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">bookmark_add</span>
              <span className="hidden lg:inline">Save History</span>
            </button>
          )}

          {/* Backend Status Indicator */}
          <div
            className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-md text-xs font-mono border ${
              isBackendHealthy
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
            }`}
            title={isBackendHealthy ? `Connected to FastAPI backend (${getBackendTargetLabel()})` : `Backend connection error (${getBackendTargetLabel()})`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isBackendHealthy ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'
              }`}
            />
            <span className="hidden sm:inline">
              {isBackendHealthy ? 'API Active' : 'API Down'}
            </span>
          </div>

          {/* Compact Mobile Single-Button Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="sm:hidden p-1.5 rounded-md bg-slate-100 dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#F4F6FA] flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-base">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Desktop/Tablet Theme Selector (Dual Buttons: Light Mode / Dark Mode) */}
          <div
            id="header-theme-switcher"
            className="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A]"
            role="group"
            aria-label="Theme selector"
          >
            <button
              id="theme-light-btn"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA]'
              }`}
              aria-pressed={theme === 'light'}
              title="Activate Light Mode"
            >
              <span className="material-symbols-outlined text-sm">light_mode</span>
              <span className="hidden sm:inline">Light Mode</span>
            </button>
            <button
              id="theme-dark-btn"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#8A6BFF] text-white shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA]'
              }`}
              aria-pressed={theme === 'dark'}
              title="Activate Dark Mode"
            >
              <span className="material-symbols-outlined text-sm">dark_mode</span>
              <span className="hidden sm:inline">Dark Mode</span>
            </button>
          </div>

          {/* Legacy Theme Toggle Button for script compatibility */}
          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            className="sr-only"
            aria-label="Toggle color theme"
          >
            Toggle Theme
          </button>

          {/* Help Button */}
          <button
            onClick={() => setShowHelp(true)}
            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-[#171B25] text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA] transition-colors cursor-pointer"
            title="Workbench Guide & Architecture Specs"
            aria-label="Open help dialog"
          >
            <span className="material-symbols-outlined text-xl">help_outline</span>
          </button>
        </div>
      </header>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#11141D] rounded-xl shadow-xl max-w-xl w-full border border-slate-200 dark:border-[#292E3A] overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-[#292E3A] flex items-center justify-between bg-slate-50 dark:bg-[#151923]">
              <div className="flex items-center gap-2.5">
                <div className="logo-badge-container w-7 h-7 rounded-md bg-white border border-slate-200 dark:border-[#292E3A] p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                  <img src="/nila_logo.jpg" alt="Nila TestLab AI Logo" className="w-full h-full object-contain" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-[#F4F6FA]">Nila TestLab — System Overview</h3>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-[#F4F6FA] p-1 rounded cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-600 dark:text-[#C9D2DC] leading-relaxed">
              <div className="p-3 bg-blue-50 dark:bg-[#1A2030] border border-blue-200 dark:border-[#292E3A] rounded-lg">
                <span className="font-bold text-blue-900 dark:text-[#8A6BFF] block mb-1">
                  100% Deterministic Rule-Based Engine &amp; Normal Mode Workflow
                </span>
                Nila TestLab operates entirely in Normal Mode with zero generative AI hallucination.
                Every test case input is derived deterministically from problem boundaries and verified via trusted client-side WebAssembly reference execution.
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-[#F4F6FA] text-sm mb-1.5">7-Step Normal Mode Workflow</h4>
                <ol className="list-decimal pl-5 space-y-1 text-slate-700 dark:text-[#C9D2DC]">
                  <li><strong>1. Question Entry:</strong> Input statement, language, and STDIN/STDOUT contracts.</li>
                  <li><strong>2. Question Analysis:</strong> AST parser extracts variable constraints and grammar rules.</li>
                  <li><strong>3. Generate Test Cases:</strong> Synthesize inputs across basic, boundary, edge, invalid, and random sets.</li>
                  <li><strong>4. Reference Solution:</strong> Run trusted reference solution in Pyodide/Clang/TeaVM WASM to compute outputs.</li>
                  <li><strong>5. Review &amp; Approve:</strong> Inspect generated outputs and approve them as Verified.</li>
                  <li><strong>6. Student Execution:</strong> Score student code against verified outputs with honest compiler states.</li>
                  <li><strong>7. Export Results:</strong> Download official PDF, Word (.docx), or Excel (.xlsx) test report.</li>
                </ol>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-[#F4F6FA] text-sm mb-1.5">Security &amp; Persistence Model</h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-[#C9D2DC]">
                  <li><strong>Client-Side Isolation:</strong> Code executes entirely inside browser WebAssembly and Web Workers. No Docker, no host subprocesses.</li>
                  <li><strong>Local IndexedDB Storage:</strong> All session records and saved test suites reside locally inside your browser.</li>
                </ul>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-100 dark:border-[#292E3A] bg-slate-50 dark:bg-[#151923] flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="px-4 py-1.5 bg-[#004AC6] dark:bg-[#8A6BFF] text-white text-xs font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-[#7857e6] transition-colors cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
