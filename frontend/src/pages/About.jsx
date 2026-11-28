import React from 'react';
import { useApp } from '../context/AppContext';
import { getBackendTargetLabel } from '../services/api';

export const About = () => {
  const { languages, isBackendHealthy, healthInfo } = useApp();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-teal-100 text-teal-800 rounded">
              System Specifications • Build v2.4.0
            </span>
            <span className="text-slate-400">|</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">About Nila TestLab</h1>
          </div>
          <p className="text-sm text-slate-500">
            Deterministic rule-based educational workbench for algorithmic test case synthesis and validation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <span>Deterministic Engine</span>
          </div>
        </div>
      </div>

      {/* Main Dual Grid Layout (7-col / 5-col) */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left: Rule-Based Synthesis Principles (7-col) */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          {/* Mission Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-mono mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-[#004AC6]">verified</span>
              <span>Zero-LLM Deterministic Philosophy</span>
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Nila TestLab is engineered specifically to eliminate the hallucinations, unpredictability, and
              privacy risks inherent in generative language models. Every test case, boundary limit, and
              assertion output is derived from explicit mathematical logic, grammar contracts, and deterministic
              pseudo-random generators.
            </p>

            {/* 3 Core Principles */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded bg-blue-100 text-[#004AC6] flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Deterministic Constraint Solving</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Problem bounds and invariants are solved algebraically to produce exact minimum, nominal, and maximum limits.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded bg-blue-100 text-[#004AC6] flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">AST Grammar Invariant Extraction</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Input statements are parsed into formal parameter types, identifying sliding windows, prefix sums, binary search intervals, and parity invariants.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded bg-blue-100 text-[#004AC6] flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Boundary &amp; Edge Permutation Engine</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Generates systematic combinatorial matrices for empty inputs, single element boundaries, duplicates, reverse ordering, and numeric overflow traps.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Test Category Partitions */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 font-mono mb-3">
              Standard Vector Partitions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-100">
                <span className="font-bold text-blue-900 block font-mono text-[11px]">Basic Cases</span>
                <span className="text-[11px] text-slate-600">Nominal inputs testing standard functional logic.</span>
              </div>
              <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-100">
                <span className="font-bold text-amber-900 block font-mono text-[11px]">Boundary [Min/Max]</span>
                <span className="text-[11px] text-slate-600">Upper/lower constraint endpoints and off-by-one guards.</span>
              </div>
              <div className="p-3 bg-purple-50/60 rounded-lg border border-purple-100">
                <span className="font-bold text-purple-900 block font-mono text-[11px]">Edge Singularities</span>
                <span className="text-[11px] text-slate-600">All identical elements, zero values, negative sums.</span>
              </div>
              <div className="p-3 bg-rose-50/60 rounded-lg border border-rose-100">
                <span className="font-bold text-rose-900 block font-mono text-[11px]">Defensive / Invalid</span>
                <span className="text-[11px] text-slate-600">Violations verifying error handling and input contracts.</span>
              </div>
              <div className="p-3 bg-teal-50/60 rounded-lg border border-teal-100 sm:col-span-2">
                <span className="font-bold text-teal-900 block font-mono text-[11px]">Seeded Pseudo-Random</span>
                <span className="text-[11px] text-slate-600">Deterministic LCG random vectors reproducible across any environment.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Supported Languages & Architecture Specs (5-col) */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          {/* Official Branding Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col items-center text-center">
            <div className="logo-badge-container w-48 h-24 p-2 bg-white rounded-xl border border-slate-200/80 dark:border-[#292E3A] flex items-center justify-center mb-3 shadow-xs">
              <img
                src="/nila_logo.jpg"
                alt="Nila TestLab AI Official Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">Official Platform Identity</h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Nila TestLab AI • Academic Test Case Synthesis &amp; Code Execution Engine
            </p>
          </div>

          {/* Supported Languages Status Table (Exactly 7 Languages) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
                Language Execution Status ({languages.length})
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-[#004AC6] font-semibold border border-blue-200">
                Verified Runtimes
              </span>
            </div>

            <div className="overflow-hidden border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px] uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Language</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {languages.map((l) => {
                    const isAvail = l.status === 'AVAILABLE';
                    return (
                      <tr key={l.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-2 px-3">
                          <div className="font-semibold text-slate-800">{l.name}</div>
                          <div className="text-[10px] text-slate-400 font-sans">{l.version}</div>
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                              isAvail
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                isAvail ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            {isAvail ? 'Available' : 'Not Available (Browser WASM Missing)'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-500 leading-relaxed">
              Execution runs 100% client-side via WebAssembly and browser Web Workers. Host subprocesses and external paid APIs are completely disabled.
            </p>
          </div>

          {/* Technical Architecture */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
              Architecture &amp; Security Specs
            </h2>

            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-mono">Backend Runtime:</span>
                <span className="font-mono font-semibold text-slate-800">
                  FastAPI / Uvicorn ({getBackendTargetLabel()})
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-mono">Client Framework:</span>
                <span className="font-mono font-semibold text-slate-800">React 19 + Tailwind v4</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-mono">Database:</span>
                <span className="font-mono font-semibold text-slate-800">Browser-Local IndexedDB</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-mono">Execution Security:</span>
                <span className="font-mono font-semibold text-emerald-600">
                  Client-Side WebAssembly / Web Worker
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 font-mono">Backend Health:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {isBackendHealthy ? '200 OK (Connected)' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Footer */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between text-xs text-slate-500 font-mono">
        <span>Nila TestLab v2.4.0 • Academic Test Synthesis System</span>
        <span>Zero-Tracking • 100% Client Privacy</span>
      </div>
    </div>
  );
};

export default About;

